import { afterAll, beforeAll, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";

const db = new PGlite();
const creator = "50dc787f-81d4-42ee-a60d-b42887029815";
const buyer = "c5bd1b76-41df-465b-a828-3d4947766887";
const other = "cf0adfe0-e6ea-4498-95c4-9f93d68d0a53";
const product = "3ae3a580-0fb7-463b-9e0e-8a91ce18a14a";
async function login(uid: string) {
  await db.exec("reset role;set role authenticated;");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [uid]);
}
beforeAll(async () => {
  await db.exec(`
    create role anon;create role authenticated;create role service_role bypassrls;
    create schema auth;create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema auth to public;
  `);
  for (const filename of ["001_marketplace.sql", "002_storage.sql"])
    await db.exec(
      await readFile(
        new URL("../packages/database/migrations/" + filename, import.meta.url),
        "utf8",
      ),
    );
  await db.query("insert into auth.users values($1),($2),($3)", [
    buyer,
    creator,
    other,
  ]);
  await db.query(
    "insert into publisher_profiles(id,slug,display_name,biography,status) values($1,'studio','Studio','','approved')",
    [creator],
  );
  await db.query("insert into user_roles values($1,'publisher')", [creator]);
  await db.query(
    "insert into products(id,publisher_id,slug,title,description,category,price_minor,license_id) values($1,$2,'cube','Cube','A cube for testing','3D Models',0,'standard')",
    [product, creator],
  );
}, 30000);
afterAll(() => db.close());
it("keeps uploads private through cancellation, verification, publication, claim and suspension", async () => {
  const reserve = () =>
    db.query<{ id: string }>(
      "select reserve_asset($1,'Test.glb',12,$2,'1.0',$3,'{}') as id",
      [
        product,
        "a".repeat(64),
        JSON.stringify([{ name: "Blender", version: "4" }]),
      ],
    );
  await login(buyer);
  await expect(reserve()).rejects.toThrow();
  await login(creator);
  const aborted = (await reserve()).rows[0].id;
  const transition = (id: string, to: string) =>
    db.query("select transition_upload($1,$2,'test-upload')", [id, to]);
  await transition(aborted, "uploading");
  await transition(aborted, "cancelling");
  await transition(aborted, "cancelled");
  await expect(transition(aborted, "finishing")).rejects.toThrow();
  const current = (await reserve()).rows[0].id;
  await transition(current, "uploading");
  await login(other);
  expect((await db.query("select id from upload_sessions")).rows).toHaveLength(
    0,
  );
  await expect(transition(current, "finishing")).rejects.toThrow();
  await login(creator);
  await transition(current, "finishing");
  await transition(current, "completed");
  await transition(current, "completed");
  await expect(
    db.query("select finish_asset_check($1,'complete',null,1)", [current]),
  ).rejects.toThrow();
  await db.exec("reset role");
  const publish = () =>
    db.query("update products set status='published' where id=$1", [product]);
  await expect(publish()).rejects.toThrow();
  await db.query("select finish_asset_check($1,'complete',null,1)", [current]);
  await publish();
  await login(buyer);
  const download = () =>
    db.query<{ name: string }>("select authorize_asset_download($1) as name", [
      current,
    ]);
  await expect(download()).rejects.toThrow();
  await db.query("select claim_free($1)", [product]);
  expect((await download()).rows[0].name).toBe("Test.glb");
  await login(creator);
  const release = (
    await db.query<{ id: string }>(
      "select save_asset_release($1,'1.1','Updated mesh') as id",
      [product],
    )
  ).rows[0].id;
  const extra = (
    await db.query<{ id: string }>(
      "select reserve_asset($1,'Update.obj',15,$2,'1.1',$3,'{}',$4) as id",
      [
        product,
        "b".repeat(64),
        JSON.stringify([{ name: "Blender", version: "4" }]),
        release,
      ],
    )
  ).rows[0].id;
  const review = (action: string) =>
    db.query("select review_asset_release($1,$2,null)", [release, action]);
  await expect(review("submit")).rejects.toThrow();
  await transition(extra, "uploading");
  await transition(extra, "finishing");
  await transition(extra, "completed");
  await db.exec("reset role");
  await db.query(
    "select finish_asset_check($1,'failed','scanner_unavailable',4)",
    [extra],
  );
  await db.query("insert into user_roles values($1,'moderator')", [other]);
  await login(creator);
  await expect(
    db.query("select retry_asset_check($1)", [extra]),
  ).rejects.toThrow();
  await login(other);
  await db.query("select retry_asset_check($1)", [extra]);
  await db.exec("reset role");
  await db.query("select finish_asset_check($1,'complete',null,1,0)", [extra]);
  expect(
    (
      await db.query<{ state: string }>(
        "select state from asset_processing_jobs where id=$1",
        [extra],
      )
    ).rows[0].state,
  ).toBe("pending");
  await db.query("select finish_asset_check($1,'complete',null,1,1)", [extra]);
  await login(creator);
  await review("submit");
  await expect(review("approve")).rejects.toThrow();
  await login(buyer);
  await expect(
    db.query("select authorize_asset_download($1)", [extra]),
  ).rejects.toThrow();
  expect((await download()).rows[0].name).toBe("Test.glb");
  await db.exec("reset role");
  await login(other);
  await review("approve");
  await login(buyer);
  expect(
    (
      await db.query<{ name: string }>(
        "select authorize_asset_download($1) as name",
        [extra],
      )
    ).rows[0].name,
  ).toBe("Update.obj");
  await db.exec("reset role");
  await db.query("update products set status='archived' where id=$1", [
    product,
  ]);
  await login(buyer);
  expect((await download()).rows[0].name).toBe("Test.glb");
  await db.exec("reset role");
  await db.query("update products set status='suspended' where id=$1", [
    product,
  ]);
  await login(buyer);
  await expect(download()).rejects.toThrow();
});
