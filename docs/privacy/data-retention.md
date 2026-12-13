# Data retention

Scheduled data minimisation (GDPR Art. 5(1)(e) storage limitation). Not legal
advice: every period below is an owner decision and must match the Privacy
Policy.

`RetentionCron` runs `RetentionService.run()` daily at 04:00 (one hour after
the existing `CleanupCron`). Each rule is independent; a failing rule is logged
and reported as `-1` without stopping the others. Setting a value to `0`
disables that rule.

| Rule                                    | Key (admin economy settings / env)                                          | Default   |
| --------------------------------------- | --------------------------------------------------------------------------- | --------- |
| Guest (anonymous player) data           | `retention_guest_data_days` / `RETENTION_GUEST_DATA_DAYS`                   | 30 days   |
| Expired sessions (refresh tokens)       | `retention_refresh_token_grace_days` / `RETENTION_REFRESH_TOKEN_GRACE_DAYS` | 7 days    |
| Engagement (analytics) events           | `retention_engagement_event_days` / `RETENTION_ENGAGEMENT_EVENT_DAYS`       | 395 days  |
| Contact form messages (name, email, IP) | `retention_support_contact_days` / `RETENTION_SUPPORT_CONTACT_DAYS`         | 730 days  |
| Payment records of deleted accounts     | `retention_payment_records_days` / `RETENTION_PAYMENT_RECORDS_DAYS`         | 3650 days |
| Inactive accounts                       | `retention_inactive_account_days` / `RETENTION_INACTIVE_ACCOUNT_DAYS`       | 0 (off)   |

## Details

- **Guest data**: records whose `userId` is a guest identity (`anon_*`,
  `guest_*`) in stats, scores, ratings, history, activity feed, engagement,
  leaderboards, rankings and chess records, last updated before the cutoff
  (the ObjectId time is used where a schema has no timestamps). Guest game
  rooms are already removed by `CleanupService`.
- **Expired sessions**: refresh tokens past `expiresAt` plus the grace period
  (revoked tokens already have a TTL index).
- **Payment records**: wallet transactions, gem purchases and payment notes
  of accounts deleted longer ago than the period.
- **Inactive accounts**: accounts with no sign-in and no update since the
  cutoff (admins excluded, 100 per run) get a normal deletion request with the
  grace period and an email notice; signing in and cancelling keeps the
  account.

Already handled elsewhere: magic links, password reset tokens and
notifications have TTL indexes; push subscriptions expire after 90 days;
completed game sessions, rooms and chat messages are removed by
`CleanupService` (`cleanup_*_days`). Application logs (stdout, Sentry) are
outside the database and need retention settings in those tools.
