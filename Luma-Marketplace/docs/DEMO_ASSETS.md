# Optional local demonstration catalog

Use a disposable local Supabase project and apply the marketplace migrations first. From a SQL session connected to that project, run the SQL in `packages/database/seed-demo.sql`. With psql launched from the repository root, run:

```sql
\set ON_ERROR_STOP on
\i packages/database/seed-demo.sql
```

The file creates a fictional Luma Lab creator profile and four free, explicitly labeled demonstration listings. The fictional identity has an address in the reserved `.invalid` domain and no sign-in credentials. The seed can run repeatedly. It is intentionally separate from the migration path and should be excluded from deployment. Each fixture includes concept artwork, and the Wayfinder page also references a public animated relay design study.

## Private source files

| Listing | Original sample | Contents |
| --- | --- | --- |
| Wayfinder Scout | `scripts/demo-assets/wayfinder-scout.obj` | Named drone and relay blockouts, untextured and Y-up |
| Verdant Passage | `scripts/demo-assets/verdant-passage.obj` | Three modular masonry arches, including a ruined span |
| Glacial Matter | `scripts/demo-assets/glacial-matter.gltf` | Four PBR sphere swatches with an embedded geometry buffer |
| Pulse Circuit | `scripts/demo-assets/pulse-circuit.wav` | Original two-bar plucked synth loop, 120 BPM, 44.1 kHz stereo PCM |

The files are generated from original geometry and sound synthesis. The editorial covers illustrate creative direction. Full-resolution concept scenes, textures and synthesizer hardware are outside the contents of the upload fixtures.

Reproduce the files and their byte counts and SHA-256 digests from the repository root:

```sh
node scripts/demo-assets/generate.mjs
```

The resulting `scripts/demo-assets/manifest.json` identifies exact file contents. Keep upload fixtures outside every public web directory.

## Test licensed delivery

1. Provision the documented Supabase, private R2, Redis, worker and scanning services.
2. Register an ordinary test user through the application. Apply to publish, then approve that application with a moderator account.
3. With the approved publisher account, create a separate draft listing for a sample and specify its actual contents. For the OBJ and glTF fixtures, select Blender. For the WAV fixture, select a compatible audio application or engine.
4. Upload the matching file through the draft’s upload manager. Enter version 1.0 and the software compatibility metadata. Let the ordinary scan and verification jobs finish. Scanner support for each format determines which samples can progress.
5. Submit the verified listing, approve it using a separate moderation account, then publish it. A different customer can now claim it and initiate a download from their library. Compare the downloaded file’s SHA-256 digest with the manifest.
6. Repeat the download request with an account that has no entitlement and confirm that it is denied.

The four seeded catalog pages allow discovery and free-claim testing before object storage is configured. They carry no verified delivery variants. Testing the complete delivery path requires the uploaded drafts above.

