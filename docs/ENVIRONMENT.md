# Environment variables

Reference assembled from the code and the `.env.example` files. Never commit real values. Examples with placeholder values live next to each app:

| File                                      | Copy to                                                   |
| ----------------------------------------- | --------------------------------------------------------- |
| `apps/be/.env.example`                    | `apps/be/.env`                                            |
| `apps/web/.env.example`                   | `apps/web/.env.local`                                     |
| `apps/mobile/.env.example`                | `apps/mobile/.env.local`                                  |
| `apps/tg-bot/.env.example`                | `apps/tg-bot/.env`                                        |
| `apps/stream-director/stream.env.example` | `/etc/arcadeum-stream/stream.env` on the VM (`chmod 600`) |
| `.env.example` (repo root)                | `.env` (shorts factory scripts only)                      |

"Required" means the process refuses to start or a feature is unusable without it. Everything else is optional with the default shown.

## Backend (`apps/be`)

The backend validates its required variables at startup (`apps/be/src/common/config/env-validator.ts`).

### Core, database, auth

| Variable                                                                                                          | Purpose                                                                                                                                                                                                                    | Default                                            | Required                        |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------- |
| `NODE_ENV`                                                                                                        | `development` or `production`                                                                                                                                                                                              | `development`                                      | no                              |
| `BE_PORT` / `PORT`                                                                                                | HTTP port                                                                                                                                                                                                                  | `4000`                                             | no                              |
| `MONGODB_OCI_URI`                                                                                                 | Primary MongoDB (live games)                                                                                                                                                                                               | none                                               | **yes**                         |
| `MONGODB_ATLAS_URI`                                                                                               | Archive MongoDB (completed games, history)                                                                                                                                                                                 | none                                               | recommended                     |
| `MONGODB_MAX_POOL_SIZE`                                                                                           | Mongo connection pool size                                                                                                                                                                                                 | `50`                                               | no                              |
| `AUTH_JWT_SECRET`                                                                                                 | Signs access tokens; also the fallback key for PII encryption                                                                                                                                                              | none                                               | **yes**                         |
| `OAUTH_WEB_CLIENT_ID`, `OAUTH_WEB_CLIENT_SECRET`                                                                  | Google OAuth (web)                                                                                                                                                                                                         | none                                               | **yes**                         |
| `OAUTH_ISSUER`, `OAUTH_WEB_REDIRECT_URI`, `OAUTH_WEB_ALLOWED_ORIGINS`                                             | OAuth issuer and redirect settings                                                                                                                                                                                         | Google, `localhost:3000`                           | no                              |
| `OAUTH_ANDROID_CLIENT_ID`, `OAUTH_IOS_CLIENT_ID`, `APPLE_CLIENT_ID`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | Other sign-in providers                                                                                                                                                                                                    | none                                               | only if the provider is enabled |
| `REFRESH_TOKEN_TTL_DAYS`, `REFRESH_TOKEN_GRACE_SECONDS`                                                           | Refresh token lifetime and rotation grace                                                                                                                                                                                  | `7` days                                           | no                              |
| `REFRESH_LEGACY_SCAN_LIMIT`                                                                                       | Bcrypt compares per `POST /auth/refresh` for a legacy dotless refresh token (reachable without authentication). `0` retires the legacy format                                                                              | `5`                                                | no                              |
| `COOKIE_DOMAIN`                                                                                                   | Auth cookie domain, e.g. a parent domain; auto-detected when unset                                                                                                                                                         | auto                                               | no                              |
| `ALLOWED_ORIGINS`                                                                                                 | CORS and socket origins                                                                                                                                                                                                    | none                                               | production                      |
| `ANONYMOUS_ID_SECRET`                                                                                             | Signs guest ids (HMAC-SHA256, domain separated). **Production refuses to start when it is empty or shorter than 32 characters**; dev and test may leave it empty (ids stay unsigned). Generate with `openssl rand -hex 32` | unset                                              | yes in production               |
| `ANONYMOUS_ID_ENFORCE`                                                                                            | `true` rejects guest ids that are not server signed (HTTP and the games socket); off by default so existing guests can migrate first. Inert without a secret                                                               | `false`                                            | no                              |
| `PII_ENCRYPTION_KEY`, `PII_INDEX_KEY`                                                                             | Encrypt PII at rest, blind index key                                                                                                                                                                                       | falls back to `AUTH_JWT_SECRET` outside production | production                      |
| `REDIS_URL` (or `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`)                                                     | Redis for cache, BullMQ, matchmaking, socket adapter                                                                                                                                                                       | in-memory fallback for cache                       | needed for multi-instance       |
| `RATE_STATE_BACKEND`                                                                                              | `redis` shares lockout and IP block state; unset is in-memory                                                                                                                                                              | in-memory                                          | no                              |
| `APP_CACHE_TTL_SECONDS`, `SHOP_CACHE_TTL_SECONDS`, `ECONOMY_CACHE_TTL_SECONDS`                                    | Cache TTLs                                                                                                                                                                                                                 | `60`                                               | no                              |
| `IP_BLOCK_FAILURE_THRESHOLD`, `IP_BLOCK_WINDOW_MS`, `IP_BLOCK_DURATION_MS`, `IP_BLOCK_SEVERE_DURATION_MS`         | Abuse IP blocking                                                                                                                                                                                                          | `100`, 60 s, 15 min, 1 h                           | no                              |
| `TRUST_CF_CONNECTING_IP`                                                                                          | `true` trusts the Cloudflare client IP header                                                                                                                                                                              | off                                                | no                              |
| `VPN_CHECK_API_KEY`                                                                                               | Key for the VPN check used by the geo block                                                                                                                                                                                | unset                                              | no                              |
| `API_PUBLIC_URL`, `WEB_BASE_URL`, `NEXT_PUBLIC_WEB_URL`                                                           | Absolute URLs used in emails and links                                                                                                                                                                                     | none                                               | for emails                      |
| `METRICS_ENABLED`                                                                                                 | `true` serves Prometheus metrics at `/metrics` (port 9464)                                                                                                                                                                 | off                                                | no                              |
| `OTEL_ENABLED`, `OTEL_EXPORTER_OTLP_ENDPOINT`                                                                     | OpenTelemetry tracing                                                                                                                                                                                                      | off                                                | no                              |
| `SENTRY_DSN`                                                                                                      | Error reporting                                                                                                                                                                                                            | unset                                              | no                              |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`                                                          | Web push keys (public key must match `NEXT_PUBLIC_VAPID_PUBLIC_KEY`)                                                                                                                                                       | unset (no OS push)                                 | no                              |

### Realtime and gameplay

| Variable                                                                                      | Purpose                                                               | Default                    |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------- |
| `SOCKET_ENCRYPTION_ENABLED`                                                                   | AES-256-GCM on socket payloads (the key is delivered over the socket) | `true`                     |
| `SOCKET_ENCRYPTION_KEY`                                                                       | Encryption key; required when encryption is enabled                   | none                       |
| `SOCKET_IO_REDIS_KEY`                                                                         | Redis key prefix for the socket adapter                               | built in                   |
| `MATCHMAKING_TIMEOUT_MS`                                                                      | Wait before a bot fills a quickplay match                             | `30000`                    |
| `STOCKFISH_PATH`, `STOCKFISH_POOL_SIZE`                                                       | Chess engine binary and worker pool                                   | bundled, `1`               |
| `SYZYGY_ENABLED`                                                                              | Enable 7-piece tablebases                                             | `false`                    |
| `SEASON_RESET_ANCHOR`, `SEASON_RESET_FACTOR`                                                  | Season reset schedule and rating compression                          | see `seasons.constants.ts` |
| `LEADERBOARDS_AUTO_SEED`, `LEADERBOARDS_CAPTURE_DISABLED`, `LEADERBOARDS_CAPTURE_INTERVAL_MS` | Leaderboard seeding and snapshot loop                                 | on                         |

### Economy and rewards

Every economy value has an environment fallback and an admin override at `/admin/economy` (stored in MongoDB, cached for `ECONOMY_CACHE_TTL_SECONDS`). Removing the override restores the environment value, then the code default. The full key list with defaults is `apps/be/src/economy/economy-keys.ts`.

| Variable                                    | Purpose                                                                            | Default             |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------- |
| `GAME_WIN_COIN_REWARD`                      | Coins per game win                                                                 | `50`                |
| `GEM_TO_COIN_RATE`                          | Coins per gem                                                                      | `100`               |
| `REFERRAL_REWARD_COINS_PER`                 | Coins per referral                                                                 | `50`                |
| `CHALLENGE_INVITER_REWARD_COINS`            | Coins the inviter earns once when a challenged friend finishes a game (0 disables) | `20`                |
| `CHALLENGE_INVITER_DAILY_CAP_COINS`         | Max challenge reward coins per inviter per UTC day                                 | `100`               |
| `REFERRAL_TIER_1_BONUS_COINS`, `_2_`, `_3_` | Bonus at 3/5/10 invites                                                            | `100`, `200`, `500` |

### Payments, ARC, receipts

| Variable                                                                                                                      | Purpose                                                                                                                                                                                             | Default        | Required                   |
| ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | -------------------------- |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_API_BASE_URL`                                                             | PayPal gem packs (sandbox URL by default)                                                                                                                                                           | none           | for PayPal                 |
| `PAYPAL_WEBHOOK_ID`                                                                                                           | Id of the PayPal webhook subscribed to `PAYMENT.CAPTURE.REFUNDED`, `PAYMENT.CAPTURE.REVERSED` and `CUSTOMER.DISPUTE.CREATED` (URL `/payments/paypal/webhook`). Without it every webhook is rejected | none           | for PayPal refunds         |
| `PAYPAL_RETURN_URL`, `PAYPAL_CANCEL_URL`, `PAYPAL_GEM_RETURN_URL`, `PAYPAL_GEM_CANCEL_URL`, `PAYPAL_BRAND_NAME`, `APP_NAME`   | Checkout redirects and brand                                                                                                                                                                        | localhost      | for PayPal                 |
| `ARCADEUM_MINT_ADDRESS`                                                                                                       | ARC mint; missing or invalid disables ARC payments                                                                                                                                                  | none           | for ARC                    |
| `SOLANA_TREASURY_ADDRESS`                                                                                                     | Must equal the public key of `SOLANA_PRIVATE_KEY`                                                                                                                                                   | none           | for ARC                    |
| `SOLANA_PRIVATE_KEY`                                                                                                          | Platform wallet secret (JSON array)                                                                                                                                                                 | none           | for ARC                    |
| `SOLANA_RPC_URL`, `SOLANA_RPC_FALLBACK_URLS`                                                                                  | RPC endpoints; use a paid RPC in staging and production                                                                                                                                             | public mainnet | no                         |
| `SOLANA_CLUSTER`                                                                                                              | Explorer cluster for receipt links: `mainnet-beta` or `devnet` (default: inferred from `SOLANA_RPC_URL`)                                                                                            | mainnet        | no                         |
| `ARCADEUM_POOL_ADDRESS`                                                                                                       | Pool override for price charts                                                                                                                                                                      | built in       | no                         |
| `ARC_TX_MAX_AGE_SECONDS`                                                                                                      | Reject older deposits (0 disables)                                                                                                                                                                  | `1800`         | no                         |
| `ARC_PAYMENT_TOLERANCE_PERCENT`                                                                                               | Accept payments up to this percent below quote (0-10)                                                                                                                                               | `0`            | no                         |
| `RECEIPT_RETENTION_YEARS`                                                                                                     | Years a purchase receipt is kept, also after account deletion                                                                                                                                       | `10`           | no                         |
| `RECEIPT_PSEUDONYM_SECRET`                                                                                                    | Keyed pseudonym on receipts of deleted accounts                                                                                                                                                     | none           | production                 |
| `LEGAL_ENTITY_NAME`, `LEGAL_ENTITY_ADDRESS`, `LEGAL_ENTITY_REGISTRATION_NUMBER`, `LEGAL_ENTITY_TAX_ID`, `LEGAL_CONTACT_EMAIL` | Seller identity printed on receipts (placeholders until the owner fills them)                                                                                                                       | placeholder    | before launch              |
| `COMPANY_POSTAL_ADDRESS`                                                                                                      | Postal address in marketing emails                                                                                                                                                                  | unset          | if marketing email is sent |

ARC checkout is switched on with the economy settings `gems_allow_arcadeum` and `shop_allow_arcadeum`. See [ARC_PAYMENTS.md](ARC_PAYMENTS.md).

### Compliance: sanctions, geo, age

Owner decisions. Defaults are conservative. Background in [legal/payments-compliance.md](legal/payments-compliance.md).

| Variable                                                                                  | Purpose                                                                                                                                    | Default            |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| `SANCTIONED_COUNTRIES`                                                                    | ISO 3166-1 codes blocked for every real-money and ARC payment                                                                              | `CU,IR,KP,SY`      |
| `SANCTIONED_REGIONS`                                                                      | ISO 3166-2 regions blocked the same way                                                                                                    | `UA-43,UA-40`      |
| `PAID_TOURNAMENT_BLOCKED_COUNTRIES`                                                       | Countries where paid tournament entry is disabled                                                                                          | none               |
| `SANCTIONS_BLOCK_ENABLED`                                                                 | Master switch (economy setting)                                                                                                            | `1`                |
| `GEO_BLOCK_FAIL_CLOSED`                                                                   | Crypto scope only: block when the country cannot be determined (economy setting). Payments always fail closed                              | `0`                |
| `GEO_LOOKUP_URL`                                                                          | HTTPS geo provider URL, `{ip}` placeholder, ip-api compatible JSON. Required in production (the plain HTTP ip-api.com default is dev only) | dev: ip-api.com    |
| `GEO_LOOKUP_API_KEY`                                                                      | Optional provider key, sent as the `key` query parameter                                                                                   | none               |
| `GEM_TO_COIN_CONVERSION_ENABLED`, `PAID_TOURNAMENT_ENTRY_ENABLED`                         | Compliance switches (economy settings)                                                                                                     | `1`                |
| `AGE_POLICY_MODE`                                                                         | `adults_only` (18+) or `teen_mode` (13+ with restricted mode below the digital consent age)                                                | `adults_only`      |
| `AGE_ADULT_AGE`, `AGE_TEEN_MINIMUM_AGE`                                                   | Adult age and minimum age in teen mode                                                                                                     | `18`, `13`         |
| `AGE_DEFAULT_CONSENT_AGE`, `AGE_UNKNOWN_COUNTRY_CONSENT_AGE`, `AGE_CONSENT_AGE_OVERRIDES` | Digital consent age (EU/EEA/UK are 16); overrides like `FR:15,AT:14`                                                                       | `13`, `16`, none   |
| `AGE_PURCHASE_MIN_AGE`, `AGE_CRYPTO_MIN_AGE`, `AGE_PRIZE_TOURNAMENT_MIN_AGE`              | Minimum age per capability                                                                                                                 | `18`               |
| `AGE_MINOR_CHAT_MODE`, `AGE_MINOR_PUBLIC_CHAT`                                            | Chat for minors: `friends` or `off`; public chat allowed                                                                                   | `friends`, `false` |
| `AGE_UNDECLARED_POLICY`                                                                   | `restricted` or `allow` for accounts that have not answered the age prompt                                                                 | `restricted`       |
| `AGE_REQUIRE_AT_REGISTRATION`                                                             | Require age at sign-up                                                                                                                     | `false`            |
| `AGE_GUEST_CONFIRMATION_TTL_DAYS`                                                         | How long a guest age confirmation lasts                                                                                                    | `30`               |

### Privacy, retention, moderation

These are economy keys (admin editable at `/admin/economy`) with the environment names below. `0` disables a retention rule. See [privacy/data-retention.md](privacy/data-retention.md).

| Variable                                                   | Purpose                                                                                | Default    |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------- |
| `ACCOUNT_DELETION_GRACE_DAYS`                              | Days between a deletion request and erasure (0 = immediately)                          | `14`       |
| `ACCOUNT_DELETION_REAUTH_WINDOW_MINUTES`                   | How recent a sign-in must be to confirm deletion without a password                    | `15`       |
| `DATA_EXPORT_LINK_TTL_HOURS`, `DATA_EXPORT_COOLDOWN_HOURS` | Export download link validity and minimum gap between exports                          | `48`, `24` |
| `RETENTION_GUEST_DATA_DAYS`                                | Guest player data                                                                      | `30`       |
| `RETENTION_REFRESH_TOKEN_GRACE_DAYS`                       | Expired sessions                                                                       | `7`        |
| `RETENTION_ENGAGEMENT_EVENT_DAYS`                          | Analytics events                                                                       | `395`      |
| `RETENTION_SUPPORT_CONTACT_DAYS`                           | Contact form messages                                                                  | `730`      |
| `RETENTION_PAYMENT_RECORDS_DAYS`                           | Payment records of deleted accounts                                                    | `3650`     |
| `RETENTION_INACTIVE_ACCOUNT_DAYS`                          | Inactive accounts get a deletion request (0 = off)                                     | `0`        |
| `CHAT_FILTER_MODE`                                         | Chat word filter mode: `mask`, `reject` or `off` (editable in the moderation settings) | `mask`     |
| `CHAT_BLOCKED_WORDS`                                       | Comma separated extra blocked words                                                    | none       |
| `MODERATION_MAX_REPORTS_PER_DAY`                           | Reports one user may file per day                                                      | `20`       |

### Support and email

| Variable                                                        | Purpose                                                                 | Default                       |
| --------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------- |
| `SUPPORT_EMAIL`                                                 | Inbox for contact-form submissions                                      | set in `.env.example`         |
| `DISCORD_SUPPORT_WEBHOOK_URL`                                   | Instant triage ping (use separate webhooks for dev and prod)            | unset                         |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Outgoing email (Gmail SMTP with an app password)                        | Gmail, 587                    |
| `SUPPORT_INTERNAL_TOKEN`                                        | Shared secret with the web server action; must match the web value      | none (required in production) |
| `E2E`                                                           | `true` only in e2e runs: skips real delivery and the contact rate limit | unset                         |

### Live stream

| Variable               | Purpose                                                                                                                 | Default         |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------- |
| `STREAM_SERVICE_TOKEN` | Shared secret (24+ chars) the stream director sends as a bearer token; if unset the director uses the stream user's JWT | unset           |
| `STREAM_BOT_USERNAME`  | Username of the dedicated stream user                                                                                   | `arcadeum_live` |

The RTMP URL and stream key are never configured on the backend. They stay in the stream VM's env file.

## Web (`apps/web`)

All `NEXT_PUBLIC_*` values are inlined into the client bundle: never put secrets there.

### Connectivity and auth

| Variable                                                                                                                    | Purpose                                                                      | Default                 | Required    |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------- | ----------- |
| `NEXT_PUBLIC_API_BASE_URL`                                                                                                  | Backend base URL                                                             | `http://localhost:4000` | **yes**     |
| `NEXT_PUBLIC_API_FALLBACK_URL`                                                                                              | Reserve backend for client failover                                          | unset                   | no          |
| `NEXT_PUBLIC_WS_BASE_URL`                                                                                                   | Socket base URL                                                              | API base URL            | no          |
| `NEXT_PUBLIC_SOCKET_ENCRYPTION_ENABLED`                                                                                     | Must match the backend flag                                                  | `true`                  | no          |
| `NEXT_PUBLIC_AUTH_WEB_REDIRECT_URL`, `NEXT_PUBLIC_AUTH_ISSUER`, `NEXT_PUBLIC_AUTH_WEB_CLIENT_ID`, `NEXT_PUBLIC_AUTH_SCOPES` | OAuth config                                                                 | Google, localhost       | for sign-in |
| `NEXT_PUBLIC_APPLE_CLIENT_ID`, `NEXT_PUBLIC_DISCORD_CLIENT_ID`                                                              | Other providers                                                              | unset                   | optional    |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`                                                                                              | Web push public key                                                          | unset                   | no          |
| `SUPPORT_INTERNAL_TOKEN`                                                                                                    | Server only, sent to the backend contact endpoint; same value as the backend | none                    | production  |
| `BACKEND_URL`                                                                                                               | Server-side backend URL override                                             | API base URL            | no          |
| `WEB_PORT`                                                                                                                  | Dev server port                                                              | `3000`                  | no          |

### Site, brand, SEO, social

| Variable                                                                                                                                                 | Purpose                          | Default                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------ |
| `NEXT_PUBLIC_APP_NAME`                                                                                                                                   | Brand name                       | `Arcadeum Games`         |
| `NEXT_PUBLIC_SITE_URL`                                                                                                                                   | Canonical site URL               | `https://arcadeum.games` |
| `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_PRIVACY_EMAIL`, `NEXT_PUBLIC_SUPPORT_URL`                                                                      | Public contact points            | unset                    |
| `NEXT_PUBLIC_SOCIAL_*` (`INSTAGRAM`, `FACEBOOK`, `YOUTUBE`, `TIKTOK`, `LINKEDIN`, `LINKEDIN_DEVELOPER`, `THREADS`, `X`, `DISCORD`, `GITHUB`, `TELEGRAM`) | Footer and structured-data links | unset                    |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_YANDEX_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`, `NEXT_PUBLIC_YAHOO_SITE_VERIFICATION`   | Search console meta tags         | unset                    |
| `NEXT_PUBLIC_DOWNLOAD_IOS`, `NEXT_PUBLIC_DOWNLOAD_ANDROID`                                                                                               | Store links                      | unset                    |
| `NEXT_PUBLIC_PRESENTATION_VIDEO_ID`, `NEXT_PUBLIC_VIDEO_UPLOAD_DATE`, `NEXT_PUBLIC_WORKING_HOURS`                                                        | Landing page extras              | unset                    |
| `NEXT_PUBLIC_STREAM_JOIN_URL`                                                                                                                            | "Join" link on the stream scenes | built in                 |
| `NEXT_PUBLIC_EMBED_ALLOWED_ORIGINS`                                                                                                                      | Origins allowed to embed the app | none                     |
| `NEXT_PUBLIC_CDN_URL`                                                                                                                                    | CDN for static assets            | unset                    |

### Legal, company and DSA settings

Used by the legal documents (Terms, Refund Policy, Legal Notice, Accessibility Statement, Privacy Policy) and the footer. Leave empty until confirmed: pages then show "[not yet provided]". Source: `apps/web/src/shared/config/legal-config.ts` and `app-config.ts`; owner decisions in [legal/REVIEW_NOTES.md](legal/REVIEW_NOTES.md).

| Variable                                                             | Meaning                                                                                                   | Default          |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------- |
| `NEXT_PUBLIC_LEGAL_NAME`                                             | Legal name of the operator                                                                                | built-in default |
| `NEXT_PUBLIC_LEGAL_FORM`                                             | Legal form                                                                                                | none             |
| `NEXT_PUBLIC_LEGAL_REG_NUMBER` (falls back to `NEXT_PUBLIC_ID_CODE`) | Registration number                                                                                       | none             |
| `NEXT_PUBLIC_LEGAL_REGISTER`                                         | Register that issued the number                                                                           | none             |
| `NEXT_PUBLIC_LEGAL_VAT_ID`                                           | VAT or tax id                                                                                             | none             |
| `NEXT_PUBLIC_LEGAL_ADDRESS`                                          | Registered address                                                                                        | none             |
| `NEXT_PUBLIC_LEGAL_REPRESENTATIVE`                                   | Person responsible                                                                                        | none             |
| `NEXT_PUBLIC_LEGAL_PHONE`                                            | Phone for the legal notice (optional)                                                                     | none             |
| `NEXT_PUBLIC_LEGAL_EMAIL`                                            | Address for legal notices                                                                                 | support email    |
| `NEXT_PUBLIC_DPO_CONTACT`                                            | Data Protection Officer, if appointed                                                                     | none             |
| `NEXT_PUBLIC_EU_REPRESENTATIVE`, `NEXT_PUBLIC_UK_REPRESENTATIVE`     | GDPR Art. 27 representatives                                                                              | none             |
| `NEXT_PUBLIC_SUPERVISORY_AUTHORITY`                                  | Lead privacy authority for complaints                                                                     | none             |
| `NEXT_PUBLIC_GOVERNING_LAW`                                          | Governing law of the Terms                                                                                | `Georgia`        |
| `NEXT_PUBLIC_MIN_AGE`                                                | Fallback minimum age when `GET /age/policy` is unreachable                                                | `18`             |
| `NEXT_PUBLIC_REFUND_UNUSED_DAYS`                                     | Days to refund unused virtual currency on request (0 hides the section)                                   | `14`             |
| `NEXT_PUBLIC_PRICES_INCLUDE_TAX`                                     | Checkout shows tax-inclusive prices; set `false` only if a provider adds tax on top                       | `true`           |
| `NEXT_PUBLIC_DSA_CONTACT_EMAIL`                                      | DSA single point of contact (Art. 11/12)                                                                  | privacy email    |
| `NEXT_PUBLIC_DSA_CONTACT_LANGUAGES`                                  | Languages accepted, comma separated                                                                       | `English`        |
| `NEXT_PUBLIC_DSA_RESPONSE_TIME`                                      | Free text response time promise; empty means no promise                                                   | none             |
| `NEXT_PUBLIC_DSA_LEGAL_REPRESENTATIVE`                               | DSA Art. 13 legal representative, if appointed                                                            | none             |
| `TOKEN_MARKET_DATA_ENABLED`                                          | Server only. Show market cap, chart and trading link on `/token` (can be a regulated financial promotion) | `false`          |
| `ARCADEUM_MINT_ADDRESS`, `NEXT_PUBLIC_ARC_POOL_ADDRESS`              | Token info display on the web                                                                             | placeholders     |

### Analytics and cookies

| Variable                                                         | Purpose                                                         | Default                       |
| ---------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------- |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER`                                 | `plausible`, `posthog` or empty/`none` (no third-party scripts) | empty                         |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `NEXT_PUBLIC_PLAUSIBLE_API_HOST` | Plausible                                                       | unset, `https://plausible.io` |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`            | PostHog                                                         | unset, EU cloud               |
| `NEXT_PUBLIC_COOKIELESS_ANALYTICS_REQUIRES_CONSENT`              | `false` lets cookieless analytics run without consent           | `true`                        |

Every provider waits for "analytics" consent from the cookie banner.

### Development and test only

`NEXT_PUBLIC_DEV_WAKE_THRESHOLD_MS`, `NEXT_PUBLIC_LOG_LEVEL`, `NEXT_PUBLIC_E2E`, `NEXT_PUBLIC_USE_LEADERBOARD_MOCK`, `GENERATE_REPLAY_FIXTURES`.

## Mobile (`apps/mobile`)

| Variable                                                                                                                                                                 | Purpose                                                                                   | Default                 | Required    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ----------------------- | ----------- |
| `EXPO_PUBLIC_API_BASE_URL`                                                                                                                                               | Backend base URL                                                                          | `http://localhost:4000` | **yes**     |
| `EXPO_PUBLIC_APP_NAME`                                                                                                                                                   | App name                                                                                  | unset                   | no          |
| `EXPO_PUBLIC_SOCKET_ENCRYPTION_ENABLED`                                                                                                                                  | Must match the backend                                                                    | `true`                  | no          |
| `AUTH_ISSUER`, `AUTH_ANDROID_CLIENT_ID`, `AUTH_ANDROID_REDIRECT_SCHEME`, `AUTH_IOS_CLIENT_ID`, `AUTH_IOS_REDIRECT_SCHEME`, `AUTH_WEB_CLIENT_ID`, `AUTH_WEB_REDIRECT_URL` | OIDC sign-in                                                                              | Google issuer           | for sign-in |
| `EXPO_PUBLIC_SUPPORT_URL`, `EXPO_PUBLIC_SUPPORT_COFFEE_URL`, `EXPO_PUBLIC_SUPPORT_IBAN`                                                                                  | Support links                                                                             | unset                   | no          |
| `EXPO_PUBLIC_NATIVE_PURCHASES_ENABLED`                                                                                                                                   | Real-money purchases in native iOS/Android builds. Off until store in-app purchases exist | `false`                 | no          |
| `PORT`                                                                                                                                                                   | Metro port                                                                                | `8081`                  | no          |

## Stream director (`apps/stream-director`)

Validated with a zod schema in `apps/stream-director/src/config.ts`; invalid values fail fast. Full commented list: `apps/stream-director/stream.env.example`.

| Variable                                                                                                                   | Purpose                                                                         | Default                                                                     |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `STREAM_RTMP_URL`                                                                                                          | Ingest URL. Unset means dry run (local mp4)                                     | unset                                                                       |
| `STREAM_KEY_FILE` (preferred) or `STREAM_KEY`                                                                              | Stream key, kept on the VM only                                                 | unset                                                                       |
| `STREAM_BE_URL`, `STREAM_WEB_URL`                                                                                          | Backend and web URLs                                                            | none                                                                        |
| `STREAM_BOT_EMAIL`, `STREAM_BOT_PASSWORD`                                                                                  | Credentials of the stream user                                                  | none                                                                        |
| `STREAM_SERVICE_TOKEN`                                                                                                     | Same value as the backend; used instead of the user JWT                         | unset                                                                       |
| `STREAM_CONTROL`, `STREAM_CONTROL_POLL_SECONDS`, `STREAM_STATUS_REPORT_SECONDS`                                            | Follow the admin settings at `/admin/stream`                                    | `1`, `5`, `10`                                                              |
| `STREAM_PROFILE`, `STREAM_VIDEO_KBPS`, `STREAM_X264_PRESET`, `STREAM_NICE`                                                 | Video quality (`lite` 720p25, `standard` 720p30, `hd` 1080p30) and CPU priority | code default `standard` and nice `0`; the example file sets `lite` and `10` |
| `STREAM_MUSIC_DIR`                                                                                                         | Licensed music tracks (none are shipped)                                        | none                                                                        |
| `STREAM_KILL_FILE`, `STREAM_STATUS_FILE`, `STREAM_STATUS_PORT`, `STREAM_ALERT_WEBHOOK_URL`, `STREAM_RECYCLE_BROWSER_EVERY` | Operations                                                                      | see example file                                                            |

## Telegram bot (`apps/tg-bot`)

| Variable                                                           | Purpose                              | Default                             |
| ------------------------------------------------------------------ | ------------------------------------ | ----------------------------------- |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`                           | Bot token and target chat            | none (required)                     |
| `SHORTS_FACTORY_ADMIN_CHAT_ID`, `TELEGRAM_DM_CHAT_ID`              | Approval and health-alert DMs        | unset                               |
| `SOLANA_RPC_URL`, `SOLANA_WS_URL`                                  | Solana endpoints                     | public mainnet                      |
| `PUMPFUN_MINT_ADDRESS`, `PUMPFUN_PROGRAM_ID`, `TOKEN_TOTAL_SUPPLY` | Token to monitor                     | none, mainnet program, `1000000000` |
| `POLL_INTERVAL_MS`, `MAX_TX_AGE_SECONDS`                           | Polling and startup freshness        | `10000`, `300`                      |
| `TG_BOT_PORT`                                                      | Health check port                    | `4001`                              |
| `BE_URL`, `DISCORD_WEBHOOK_URL`                                    | Backend health monitoring and alerts | unset                               |

## Repo root and packages

The root `.env.example` configures the shorts factory scripts only (`SHORTS_CDN_URL`, `POSTIZ_*`, `TG_BOT_URL`, `SHORTS_FACTORY_*`, `BE_URL`). `packages/ui` uses `STORYBOOK_PORT` and `PORT` (`6007`).

## Keeping this file correct

When you add a variable, add it to the relevant `.env.example` and to the table here in the same PR. Prefer a `ConfigService` read (backend) and a documented default.
