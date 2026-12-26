# Admin guide

What each admin page does. All pages are under `/admin` (web) and every backend endpoint requires a signed-in user with the `admin` role. The sidebar order is defined in `apps/web/src/app/[locale]/(app)/admin/_components/sidebarItems.ts`. Admin actions that change money, access or content are logged; use the audit views where they exist.

Never paste user data, tokens or stream keys into tickets or chats. Everything here is also available through the admin API under `/admin/*` (see [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md)).

## Overview

| Page              | Path                       | What it is for                                                                                                                    |
| ----------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard         | `/admin`                   | Health ping, database size and collections, CPU, RAM and process metrics. Tiles link to the other pages.                          |
| Statistics        | `/admin/statistics`        | Platform statistics (users, games, activity).                                                                                     |
| Monitoring        | `/admin/monitoring`        | Server and cluster status.                                                                                                        |
| Users             | `/admin/users`             | Find users, change role, block and unblock, soft delete and restore, bulk delete. Also shows and resets a user's age declaration. |
| Moderation        | `/admin/moderation`        | Reports queue, decisions, appeals, chat word filter settings, audit log.                                                          |
| Payments          | `/admin/payments`          | Payment notes and payment monitoring. There is no receipt lookup here: see [Receipts and refunds](#receipts-and-refunds).         |
| Tournaments       | `/admin/tournaments`       | Create, edit and run tournaments, brackets and results, weekly cups and Sea Battle blitz toggles.                                 |
| Economy           | `/admin/economy`           | Runtime-editable economy and compliance settings.                                                                                 |
| Stream            | `/admin/stream`            | Control of the 24/7 live stream.                                                                                                  |
| Gem packages      | `/admin/gem-packages`      | Create, edit and delete gem packs.                                                                                                |
| Shop              | `/admin/shop`              | Catalog overrides, grant or revoke inventory items for a user.                                                                    |
| Bulk rewards      | `/admin/bulk-rewards`      | Send a reward to many users at once.                                                                                              |
| XP backfill       | `/admin/xp-backfill`       | Repair missing XP and stats.                                                                                                      |
| Games             | `/admin/games`             | Game and variant visibility.                                                                                                      |
| Game rules        | `/admin/game-rules`        | Per-game rule visibility; per-game settings are at `/admin/game-settings` in the API.                                             |
| Announcements     | `/admin/announcements`     | In-app announcement banners.                                                                                                      |
| Blocked IPs       | `/admin/blocked-ips`       | See and unblock IPs blocked by the abuse guard.                                                                                   |
| Geo block         | `/admin/geo-block`         | Admin country list for crypto payments.                                                                                           |
| Account deletions | `/admin/account-deletions` | Review, process or cancel account deletion requests.                                                                              |

## Details

### Users and age

Role changes, block and unblock, soft delete with restore, and bulk delete. A user's age declaration can be viewed and cleared (`/admin/users/:id/age`) so they are asked again; the policy itself is configured with `AGE_*` variables ([ENVIRONMENT.md](ENVIRONMENT.md)).

### Moderation queue

Users file reports; the public DSA form creates notices. For each report an admin can add notes and take an action (for example mute or ban with a duration and a statement of reasons). The affected user sees the decision and can appeal; an admin resolves the appeal or lifts the sanction. Settings control the chat word filter (`mask`, `reject`, `off`), the blocked word list and the daily report limit. Every action is written to the audit log.

### Economy

`/admin/economy` edits settings stored in MongoDB that override environment variables and code defaults. Removing an override restores the environment value. Changes apply after the cache TTL (`ECONOMY_CACHE_TTL_SECONDS`, default 60 s); "refresh cache" applies them immediately. Each key has an audit trail. Important keys:

- Rewards: coin reward per win, gem to coin rate, referral rewards
- ARC checkout: `gems_allow_arcadeum`, `shop_allow_arcadeum`, `arcadeum_discount_percent` ([ARC_PAYMENTS.md](ARC_PAYMENTS.md))
- Compliance: `sanctions_block_enabled`, `geo_block_enabled`, `vpn_detection_enabled`, `geo_block_fail_closed`, `paid_tournament_entry_enabled`, `gem_to_coin_conversion_enabled` ([legal/payments-compliance.md](legal/payments-compliance.md))
- Privacy: `account_deletion_grace_days`, `data_export_*`, `retention_*` ([privacy/data-retention.md](privacy/data-retention.md))

The full key list with defaults is `apps/be/src/economy/economy-keys.ts`.

### XP backfill

Runs in two phases and is a **dry run by default**, so always run the dry run first and read the result.

1. Credits finished live games whose post-match processing never ran (per-game XP and player stats, idempotent per session).
2. Tops up each user's XP to what their stats are worth.

Run it again with the dry-run switch off to apply. Running it twice is safe: credited sessions are marked.

### Account deletions

Lists pending, failed and completed deletion requests. An admin can process a due request now, process all due requests, or cancel a pending one. Normally the hourly job handles them after the grace period (`account_deletion_grace_days`, default 14). See [privacy/account-deletion.md](privacy/account-deletion.md) for what is erased and what is kept (for example purchase receipts, pseudonymised).

### Stream control

Edits the stream settings (enabled games and their weights, themes, maximum game length, bot difficulty and move delay, seconds between games, music volume, bitrate, banner text, join link) and queues commands for the director (start, stop, skip, restart browser; stop can wait for the running game). The page shows the director's last reported status, queued commands (pending, picked up, done, failed, expired) and an audit of changes. If the director is offline the page says so and commands wait until it polls again. The director only follows the admin settings while `STREAM_CONTROL` is on. The RTMP URL and key are never entered here: they stay in the VM env file ([apps/stream-director/README.md](../apps/stream-director/README.md)).

### Tournaments, shop, packs, announcements

Standard create, edit and remove flows. Tournament entry fees above zero are subject to the age and geo rules for paid entry. Granting or revoking shop items and wallet balances are admin-only actions and should be accompanied by a payment note when money is involved.

### Blocked IPs and geo block

Blocked IPs lists addresses blocked automatically after repeated failures; you can remove one or clear all. Geo block manages the optional admin country list for crypto payments. The sanctions baseline is always enforced by `SANCTIONED_COUNTRIES` and `SANCTIONED_REGIONS` while `sanctions_block_enabled` is on.

## Receipts and refunds

Buyers see their own receipts at **Purchases and receipts** (`/account/receipts`) and use **Need help or a refund?** on a receipt to write to support with the receipt number (`R-YYYYMMDD-XXXXXXXX`) already in the message. Admins have no receipt page: the support inbox message carries the number, and the receipt record (`purchase_receipts`, looked up by `receiptNumber`) holds the amount, method, payment reference, consent record and Terms version. Refunds are decided and paid manually. Details: [ARC_PAYMENTS.md](ARC_PAYMENTS.md#purchases-and-receipts-web).
