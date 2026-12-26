# Account deletion

Engineering notes for self-service account deletion (GDPR Art. 17, CCPA
right to delete, Apple App Store guideline 5.1.1(v), Google Play account
deletion policy). This is not legal advice; the owner decisions below must
be confirmed by the business.

## Flow

1. The signed-in user opens **Settings > Your privacy > Delete account** (web
   `/settings#privacy`, public link `/account/delete`, or the mobile settings
   screen).
2. They type their username and re-authenticate:
   - with their current password, or
   - for passwordless accounts (Google, Apple, Discord, magic link), by
     signing in again: a fresh login within
     `account_deletion_reauth_window_minutes` is accepted. Only a real login
     starts a new refresh-token chain, so a stolen session cannot fake it.
3. `POST /privacy/account-deletion` creates a `pending` request scheduled
   `account_deletion_grace_days` later and emails the user (when SMTP is set).
4. During the grace period the account works normally and the user can cancel
   with `DELETE /privacy/account-deletion`.
5. An hourly cron (`AccountDeletionCron`) erases due requests. Failed runs are
   marked `failed` and retried; erasure is idempotent.

With `account_deletion_grace_days = 0` the account is erased immediately.

## What is deleted

The declarative plan lives in `apps/be/src/privacy/erasure/erasure-plan.ts`.

- Deleted: auth, profile and wallet-balance records, sessions and refresh
  tokens, magic links, password reset tokens, push subscriptions, notification
  preferences and notifications, friendships, sent chat messages, referrals,
  pets, achievements, daily rewards and challenges, inventory, battle pass,
  activity feed, engagement events, leaderboard, ranking, stats and chess
  records, support contact messages sent from the account email.
- Removed from shared records: chat participant lists, weekly leagues, events,
  tournament registrations, clans (leadership passes to the longest-standing
  member, an empty clan is deleted).
- Anonymised, kept: game replays and room chat logs show "Deleted user"; season
  champions lose their username.
- The user document stays as an anonymous tombstone (`deleted_<id>`, an
  unusable password, `deletedAt` set) so that retained records never resolve to
  a real identity.

### Shared records, caches and the second database

These copies cannot be found with a plain `userId` match, so they have their own
steps (`erasure/shared-record-erasure.ts`, `erasure/redis-erasure.service.ts`):

- **Chess clubs** (`chess_clubs`, string ids): a plain member or admin is removed
  from the lists. An owner hands the club to the longest-standing admin, else the
  longest-standing member (list order is join order), who becomes an admin. A
  club left with nobody is deleted. This is the same rule as social clans.
- **Clan war logs** keep player names as plain text without a user id. Every
  `playerName` / `opponentName` equal to the user's username or display name is
  replaced with "Deleted user". The match is deliberately broad: a player with the
  same name is anonymised too, because leaving a name behind is the worse error.
- **Hosted room names** ("<name>'s game #4") are rewritten for rooms the user
  hosted, and the event MVP name is cleared.
- **Both databases**: live game data (rooms, replays, chess clubs, stats) is on the
  OCI database while the default connection is Atlas. The plan now runs against
  both; without Atlas the second pass is a harmless no-op.
- **Redis**: leaderboard and chess matchmaking sorted sets (the leaderboard sets
  have no TTL), presence, matchmaking queue entries (they hold the IP address),
  login lockout counters (keyed by email) and every other key that embeds the user
  id (BullMQ and Socket.IO adapter keys are left alone). Redis errors fail the run
  so the request is retried; the sweep runs before the user tombstone so a retry
  still knows the original email and names.

### Not erased (known remainder)

- **Application and web server logs** (stdout, reverse proxy and hosting
  provider logs) can contain IP addresses, user ids and usernames. They are not
  searchable per user; they age out with the log rotation of the host (set it to
  30 days or less) and are not part of the database erasure.
- **Backups and snapshots** of MongoDB and Redis expire with their own rotation;
  erased data is not restored into live systems (re-run erasure after a restore).
- **Short-lived Redis and HTTP response caches** and **queued BullMQ job payloads**
  expire on their own TTL (seconds to minutes) and are not swept one by one.
- **Moderation records** (reports, sanctions, audit log) are kept as the DSA
  statement-of-reasons record, linked to the tombstone only.
- **Third parties** that already received data (PayPal, email provider, Discord
  support webhook) keep it under their own retention; see the privacy policy.

## Other lanes

Erasure also calls `AgePolicyService.deleteForUser` (age declarations are
deleted) and `ReceiptsService.pseudonymiseUser` (purchase receipts keep
amounts, dates and references for `RECEIPT_RETENTION_YEARS`, without the
user id or email). Terms acceptance history is deleted through
`LegalService.deleteForUser`.

## What is kept

Wallet transactions, gem purchases, payment notes and redeemed on-chain
signatures are kept, linked only to the anonymous tombstone, because tax and
accounting law usually requires them. Completed deletion requests are kept
(user id and timestamps only) as the record that the request was honoured.

## Configuration

| Key (admin economy settings / env)                                                  | Default | Meaning                                             |
| ----------------------------------------------------------------------------------- | ------- | --------------------------------------------------- |
| `account_deletion_grace_days` / `ACCOUNT_DELETION_GRACE_DAYS`                       | 14      | Days before erasure; 0 erases immediately           |
| `account_deletion_reauth_window_minutes` / `ACCOUNT_DELETION_REAUTH_WINDOW_MINUTES` | 15      | How recent a fresh sign-in must be without password |

## Admin

`/admin/account-deletions` (admin role): list requests by status, start an
erasure for a user (for requests received by email), process a request now,
cancel a pending request, or run all due requests.

## Owner decisions

- Grace period length (default 14 days).
- Retention period for payment records of deleted users (tax law, usually 5 to
  10 years); a retention job for them is a follow-up.
- Virtual currency balances (coins, gems, ARC) are forfeited on deletion; the
  terms should say so. On-chain tokens already withdrawn are outside our control.
- Whether chat messages the user sent should be deleted (current default) or
  kept anonymised for the other participants.
