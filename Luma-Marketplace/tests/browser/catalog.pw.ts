import { expect, test, type Page } from "@playwright/test";

async function expectViewportFit(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}

test("browse an asset, inspect its preview, and visit its creator", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "Wayfinder Scout", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Wayfinder Scout",
  );
  await expect(page.locator("dd")).toHaveText(
    ["Free", "Blender, Maya", "standard"],
    { ignoreCase: true },
  );
  await expectViewportFit(page);
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.getByRole("button", { name: "Reset view" })).toBeVisible({
    timeout: 45_000,
  });

  await page.getByRole("link", { name: "Luma Lab" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Luma Lab");
  await expect(
    page.getByText("Fictional studio", { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(4);
  await expectViewportFit(page);
  await page.getByRole("link", { name: "Pulse Circuit", exact: true }).click();
  await expect(page.getByAltText("Pulse Circuit cover artwork")).toBeVisible();
  await expect(page.getByRole("button", { name: "Explore in 3D" })).toHaveCount(
    0,
  );
});

test("a failed preview keeps the screenshot and can be retried", async ({
  page,
}) => {
  await page.route("**/previews/orbital-relay.glb", (route) => route.abort());
  await page.goto("/assets/wayfinder-scout");
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(
    page.getByRole("button", { name: "Retry 3D preview" }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .getByAltText("Asset preview screenshot")
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.unroute("**/previews/orbital-relay.glb");
  await page.getByRole("button", { name: "Retry 3D preview" }).click();
  await expect(page.getByRole("button", { name: "Reset view" })).toBeVisible({
    timeout: 45_000,
  });
});

test("missing public records return HTTP 404", async ({ page }) => {
  for (const path of [
    "/assets/missing-asset",
    "/creators/missing-creator",
    "/creators/luma-lab?page=2",
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Page unavailable" }),
    ).toBeVisible();
  }
});

test("search results and empty filters lead back into the catalog", async ({
  page,
}) => {
  await page.goto("/discover?q=Wayfinder");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Wayfinder Scout", exact: true }),
  ).toBeVisible();
  await page.goto("/discover?q=no-matching-listing");
  await expect(
    page.getByRole("heading", { name: "No assets found" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
});
