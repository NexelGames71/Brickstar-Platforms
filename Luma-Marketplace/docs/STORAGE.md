# Private uploads and licensed delivery

The web server reserves files in PostgreSQL and signs individual R2 multipart PUT requests. Asset bytes travel directly from the publisher to R2. Only the authorization and processing services receive storage credentials.

| Setting                                            | Value or purpose                                                         |
| -------------------------------------------------- | ------------------------------------------------------------------------ |
| R2_ACCOUNT_ID                                      | Cloudflare account ID                                                    |
| R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY             | Bucket-scoped S3 credentials                                             |
| R2_PRIVATE_BUCKET                                  | Private bucket for originals and verified copies                         |
| ASSET_SCANNER_URL                                  | Worker-only internal scanner origin, e.g. http://127.0.0.1:8091          |
| ASSET_SCANNER_TOKEN                                | Random secret of at least 32 characters shared by the scanner and worker |
| SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, REDIS_URL | Worker-only database and queue connections                               |

Create a private R2 bucket, disable public access and add a bucket-level CORS rule permitting PUT from the **exact web origin**. Permit Content-Type and the browser's required request headers. The server obtains ETags from R2. Configure a lifecycle rule to abort incomplete multipart uploads after one day and expire originals under `originals/` after 30 days. Set operational alerts for scanner job age well before original retention expires. Limit web and worker credentials to the necessary bucket. Production should use separate identities where supported.

## Upload lifecycle

1. An approved publisher reserves a variant belonging to an editable listing. PostgreSQL serializes reservations, caps each file at 128 MiB, reserves at most 5 GiB per publisher, and permits 12 active reservations and 100 starts per day.
2. The server creates a private multipart session under a generated UUID. The browser receives 5-minute URLs for 8 MiB parts. Each URL signs the part number, upload ID, exact content length and object key. A session expires in 24 hours.
3. The browser computes SHA-256 incrementally, displays progress after each uploaded part and can resume the same file and metadata on the same browser. It retains a session ID locally. Cancellation attempts to abort the active upload and keeps already completed files.
4. Finalization checks the owner, obtains parts from R2, verifies their sizes and sequence, and completes the upload. Retrying completion recognizes the already completed object and its reservation metadata. A single database transaction puts the variant in quarantine and inserts the processing job.
5. The worker reconciles pending jobs with BullMQ, streams the immutable original to an isolated scanner, then conditionally copies the checked ETag to `published/<UUID>`. The copy remains private until the job records a verified result and a moderator releases the listing. Terminal verification failures keep files inaccessible. Object keys, signed URLs and raw scanner output must stay out of logs.
6. A download POST validates the user's active entitlement, the variant's verification/release records and suspension state. It records an authorization event and signs the chosen variant for 60 seconds. A recorded authorization describes a link issuance attempt, independent of transfer completion. Archived assets remain accessible to entitled users.

## Version updates

Published listings stay available during an update. In Studio, create a new version with release notes, upload the replacement or additional formats into that version and submit it once verification finishes. Moderators see the format, filename, size, compatibility and check result. Returning a version records private feedback. Approval releases the verified files and appends the release notes to the product history in one transaction. Submitting and reviewing a version both record audit events. Earlier released variants remain selectable by existing license holders.

## Scanner deployment

From the repository root:

```sh
docker compose --env-file .env -f apps/worker/src/scanner/compose.yaml up --build -d
pnpm worker
```

The separate signature updater downloads definitions. The scanner mounts the signatures read-only, binds its local port to loopback and uses an isolated Docker network, bounded CPU, memory, process count and temporary storage. For a remote worker, use private networking with authenticated TLS. Keep source credentials and Redis access out of the scanner. The inspector reads headers and archive members without extracting them to a filesystem or executing scripts. Each scanner accepts one file at a time and times out after 170 seconds. ClamAV errors, missing or stale signatures, unsupported validators and service outages keep the object in quarantine. Start a second scanner/worker pair for additional throughput.

The worker retries a transient verification failure four times with exponential backoff. Failed jobs remain visible in the database and in BullMQ's bounded failed queue. After restoring the dependency, a moderator can use Retry verification in Administration. The database records the operator, restarts only a quarantined dependency failure and assigns a fresh queue generation. A late response from an earlier generation cannot complete the new check. If the original has expired, request a replacement upload.

Use distinct storage for reviewed public screenshots and generated preview derivatives, and never give public access to the private asset bucket. The current delivery pipeline supplies downloadable files. Screenshot/video ingestion, automatic derivatives, object orphan accounting and a full recovery drill remain separate operational work.

[Cloudflare multipart uploads](https://developers.cloudflare.com/r2/objects/upload-objects/) · [Cloudflare presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/) · [BullMQ retries](https://docs.bullmq.io/guide/retrying-failing-jobs) · [ClamAV scanner](https://docs.clamav.net/manual/Usage/Scanning.html)
