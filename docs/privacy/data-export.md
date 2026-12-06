# Personal data export

Engineering notes for the data export (GDPR Art. 15 right of access and
Art. 20 portability, CCPA right to know). Not legal advice.

## Flow

1. The signed-in user asks for an export in **Settings > Your privacy**
   (`POST /privacy/data-export`, returns `202`).
2. The export is generated in the background (immediately, and by
   `DataExportCron` every 5 minutes as a fallback), stored gzip-compressed in
   `data_export_requests`.
3. When it is ready, the client calls `POST /privacy/data-export/:id/link` to
   get a download token. Each call rotates the token, so an older link stops
   working.
4. `GET /privacy/data-export/download?token=...` returns
   `arcadeum-data-export-YYYY-MM-DD.json`. This endpoint is unauthenticated by
   design (a browser or the mobile app opens it directly); access is granted
   by a 256-bit random token stored only as a hash, valid until the export
   expires.
5. After `data_export_link_ttl_hours` the payload and token are deleted and
   the request is marked `expired`.

## Contents

One JSON document (`format: arcadeum-personal-data-export`, `version: 1`):

- `account`: the user document.
- `collections`: every record linked to the user, using the same collection
  map as account deletion (`apps/be/src/privacy/erasure/erasure-plan.ts`), so
  export and erasure cannot drift apart. For shared records (game replays,
  rooms, chats, leagues, events, tournaments) only the user's own entries are
  included, never other players' data.
- Purchase receipts (`ReceiptsService.listForUser`) and the age
  declaration (`AgePolicyService.exportForUser`), and the Terms acceptance
  history (`LegalService.listForUser`).
- Retained records: wallet transactions, gem purchases, payment notes,
  redeemed on-chain signatures, deletion requests.

Passwords, token hashes, encryption keys and push subscription keys are never
included.

## Limits and configuration

| Key (admin economy settings / env)                          | Default | Meaning                                  |
| ----------------------------------------------------------- | ------- | ---------------------------------------- |
| `data_export_link_ttl_hours` / `DATA_EXPORT_LINK_TTL_HOURS` | 48      | How long the download works              |
| `data_export_cooldown_hours` / `DATA_EXPORT_COOLDOWN_HOURS` | 24      | Minimum time between two export requests |

Requests are also throttled per IP. A failed export can be retried at once.
Each collection is capped at 20,000 records and the compressed file at 15 MB;
a larger export fails with `EXPORT_TOO_LARGE` and needs manual handling.

## Owner decisions

- The file is a single JSON document rather than a zip archive (no new
  dependency; one file needs no archive). Switch to a zip if the business
  wants per-collection files.
- Whether to also email the user when the export is ready (needs reliable
  SMTP).
