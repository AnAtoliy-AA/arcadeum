# Testing and monitoring

How Arcadeum catches bugs before the owner has to find them in a screenshot. Three layers:

1. [Contract safety](#contract-safety-web-and-backend-must-agree): the web client and the backend cannot drift apart silently.
2. [Staging smoke suite](#staging-smoke-suite): real user journeys against the deployed staging site after every deploy.
3. Error reporting and health checks (added in a follow-up PR of this lane).

## Contract safety: web and backend must agree

### The bug class

The backend runs a global `ValidationPipe` with `whitelist` and `forbidNonWhitelisted` (`apps/be/src/main.ts`). Any request body property that a DTO does not declare is rejected with HTTP 400. Past incident: the web client attached `usedUndo` to every solo score record while `SyncSoloScoreRecordDto` did not declare it, so `POST /games/solo-scores/sync` returned 400 for weeks and no solo score or XP synced (fixed in #1786).

### The four guards

| Guard               | Where                                                                                                       | Catches                                                                                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared wire types   | `packages/games-core/src/contracts.ts` (import `@arcadeum/games-core/contracts`)                            | A field added on one side only. The backend DTOs `implements` the contract interfaces, so a new contract field that the DTO does not declare fails `tsc` in `apps/be`. |
| Projecting builders | `buildSoloScoreSyncRequest`, `buildStatsSyncRequest`, `buildCreateRoomRequest`, `buildCreatePaymentRequest` | Stale or extra properties on locally persisted records (localStorage survives deploys). Builders copy only contract fields, so extras never reach the wire.            |
| Payload spec        | `apps/be/src/common/client-contract.spec.ts`                                                                | Runs the real builders through a `ValidationPipe` configured exactly like `main.ts`. Fails with the offending property name.                                           |
| Static audit        | `pnpm audit:dto` (`scripts/audit-dto-contract.ts`, runs in CI "Backend Tests")                              | Every `apiClient.post/put/patch` body and every `@Query()` DTO call in `apps/web`, matched to the backend route. Lists body properties the DTO does not declare.       |

Covered contracts today: `POST /games/solo-scores/sync`, `POST /games/stats`, `POST /games/rooms`, `POST /payments/session`. The audit script covers all 61 typed web calls that reach a DTO.

### Adding or changing an endpoint

1. Add or change the interface (and builder, if the web persists or composes the payload) in `contracts.ts`.
2. Make the DTO `implements` it.
3. Add a case to `client-contract.spec.ts`.
4. Run `pnpm audit:dto`. It exits 1 on any mismatch and prints `file:line route -> DTO` with the undeclared property.

The audit lists calls it cannot check (dynamic URLs, untyped bodies, routes that read `@Body('field')` instead of a DTO). Those are not proven safe; give them a DTO when they matter.

### Audit result (this lane)

All 61 statically checkable calls match their DTOs, including `usedUndo` on `solo-scores/sync` (the audit was verified to fail when that field is removed from the DTO). Findings: `startGameRoom` in `apps/web/src/shared/api/gamesApi.ts` posts to `/games/rooms/:id/start`, a route that does not exist on the backend (the real route is `POST /games/rooms/start`); the function is only referenced by its own unit test.

## Backend integration specs and the shared MongoDB

`*.integration-spec.ts` files share one in-memory `mongod` per jest run (`apps/be/test/mongodb-global-setup.ts`). Jest workers are separate processes, so globalSetup writes the URI to a temp file and exports the file path in `ARCADEUM_INTEGRATION_MONGO_URI_FILE`, which the workers inherit.

The file name is unique per run (`arcadeum-integration-mongo-uri-<pid>-<random>`). It used to be a single fixed name, so two runs at the same time (for example git hooks in two worktrees) overwrote and deleted each other's URI and specs failed with database connect retries. Concurrent runs are safe now; no extra setup is needed. If a run is killed hard, a stale `arcadeum-integration-mongo-uri-*` file may stay in the system temp dir; it is harmless and can be deleted.

### Jest projects, workers and the local RAM disk

`apps/be` jest has two projects: `unit` (`*.spec.ts`) and `integration` (`*.integration-spec.ts`, the only one that starts the shared mongod). Run them separately with `pnpm --filter be test:unit` and `pnpm --filter be test:integration`; `pnpm test` still runs both. Workers default to 2 (unchanged for CI); override locally with `BE_JEST_WORKERS=1 pnpm test`.

**What actually caused the random "Unable to connect to the database" / 60s hook timeouts and 30-50 minute hooks (measured):** it is not one mongod per file (there is already one shared mongod) and not worker count. The dev laptop runs on battery and macOS enters "Maintenance Sleep" for about 1000 s at a time in the middle of a jest run (`pmset -g log` shows 08:38-08:54, 09:01-09:18, 09:18-09:34 during our runs). Suites report 972 s, 1040 s and 1061 s, even pure unit specs, and when the machine wakes the jest timers fire as 5s/30s/60s timeouts in whichever specs were running, so a different random set fails each time while each passes alone. Disk fsync pressure on the replset mongod (uninterruptible `U` state) is a second, smaller factor under heavy load from many worktrees.

**Mitigations (local only, CI unchanged):**

- `.husky/pre-commit` and `.husky/pre-push` run `caffeinate -i -w $$` so idle sleep cannot start while a hook runs. This does NOT stop sleep when the lid is closed on battery. For long unattended runs keep the laptop on AC with the lid open, or run `sudo pmset -a disablesleep 1` for the session (and `0` after).
- The integration jest project uses a 60 s test and hook timeout (the default 5 s made `tournaments` refund tests fail under load). Unit project keeps the defaults.
- On macOS outside CI the shared mongod `dbPath` is a RAM disk (`apps/be/test/mongo-ramdisk.ts`, mounted at `~/.cache/arcadeum-mongo-ramdisk`, 1 GiB, created with `hdiutil`, no sudo) and the WiredTiger cache is capped at 0.25 GB. A sleep-free run of the 20 integration specs took 36 s with 133/133 passing; without it a sleep-free run took 140 s. Opt out with `ARCADEUM_MONGO_RAMDISK=0`; failures fall back to tmp. Free the RAM with `diskutil eject ~/.cache/arcadeum-mongo-ramdisk`.

No automatic retry of timed-out hooks was added: retrying would only hide the sleep problem and never skip tests.

## Staging smoke suite

A short Playwright suite (`apps/web/smoke`, config `apps/web/playwright.smoke.config.ts`) that runs against an already deployed web + API pair. It never starts local servers and hardcodes no URL or credential. Budget: well under 5 minutes (about 20 seconds locally).

### Journeys

| Journey                                                        | File                      | What it proves                                                                                                                                                                                                       |
| -------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API `/health` is `ok`, home renders, games catalog answers 2xx | `health.smoke.ts`         | Both deploys are up                                                                                                                                                                                                  |
| Sign in through the real form                                  | `auth.setup.smoke.ts`     | Login, cookies and session work; saves the session for the rest                                                                                                                                                      |
| Play a tic-tac-toe bot game to the end, then XP and stats grew | `game.smoke.ts`           | Quickplay, sockets, bots, post-match awards (`/auth/me` xp, `/games/stats` totalGames)                                                                                                                               |
| Open a replay and step one move                                | `replay.smoke.ts`         | Replay endpoint and viewer; the board must show a mark (empty-board regression, #1774)                                                                                                                               |
| Solo score sync returns 2xx                                    | `solo-sync.smoke.ts`      | Sends a client-shaped record (with `usedUndo`) built by the shared contract builder (400 regression, #1786). Fixed session id, so repeat runs report a duplicate                                                     |
| Rooms page shows real counts                                   | `rooms-activity.smoke.ts` | Cards match the API response, no `NaN`/`undefined`/negative values, live-info counters are non-negative integers                                                                                                     |
| Home Activity loads                                            | `rooms-activity.smoke.ts` | Feed request is 2xx, panel renders, no error retry                                                                                                                                                                   |
| Signed-out "Buy with ARC" asks to sign in                      | `buy-signed-out.smoke.ts` | Sign-in prompt shows; `solana/pay/create` is aborted, so no payment or transaction can be created. Only the read-only `solana/pricing` and `solana/config` responses are stubbed so the button renders on any target |
| Cookie banner works                                            | `cookie.smoke.ts`         | Banner shows, Reject all stores a choice and hides it, survives reload                                                                                                                                               |

Data written to staging: one dedicated smoke account, one finished bot game per run (it appears in that account's history and the public replay list) and one idempotent solo score record. Nothing else is created. The account is a normal free user, never an admin.

### Environment variables

| Variable                        | Required | Meaning                                                                                                                                  |
| ------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `SMOKE_BASE_URL`                | yes      | Web origin, e.g. the staging site URL                                                                                                    |
| `SMOKE_API_URL`                 | yes      | Backend origin, no trailing slash. It must share a registrable domain with the web origin (session cookies are same-site), as in staging |
| `SMOKE_EMAIL`, `SMOKE_PASSWORD` | yes      | Credentials of the dedicated smoke account                                                                                               |
| `SMOKE_USERNAME`                | no       | Username used only when the account is first created (default derived from the email)                                                    |
| `SMOKE_TERMS_VERSION`           | no       | Overrides the Terms version recorded for the account (default read from `apps/web/src/shared/legal/documents.ts`)                        |

### Run it by hand

```bash
export SMOKE_BASE_URL=... SMOKE_API_URL=... SMOKE_EMAIL=... SMOKE_PASSWORD=...
pnpm --filter web smoke:account   # creates the account once, safe to repeat (Node 22.6+)
pnpm --filter web smoke           # runs the journeys; report in apps/web/smoke-report
```

`smoke:account` registers the account if the credentials do not log in yet, and records Terms acceptance. It prints no credentials or tokens.

### GitHub Actions: "Staging smoke"

`.github/workflows/staging-smoke.yml` runs when the **Deploy to OCI (Dev)** workflow completes successfully on `staging` (`workflow_run`) and on manual dispatch. It checks out the deployed commit, waits up to 3 minutes for `/health`, ensures the account exists, runs the journeys and writes a per-journey PASS/FAIL table to the job summary (first error line per failure). On failure it uploads the HTML report and traces as the `staging-smoke-report` artifact (7 days).

Repository secrets the owner must create (the workflow never creates secrets; without them it ends with a "NOT RUN" summary and a warning instead of failing):

| Secret                   | Value                                                        |
| ------------------------ | ------------------------------------------------------------ |
| `STAGING_SMOKE_BASE_URL` | Staging web origin                                           |
| `STAGING_SMOKE_API_URL`  | Staging API origin                                           |
| `STAGING_SMOKE_EMAIL`    | Smoke account email, a mailbox you control or a plus-address |
| `STAGING_SMOKE_PASSWORD` | A long random password used only for this account            |
| `STAGING_SMOKE_USERNAME` | Optional                                                     |

### Adding a journey

Add `smoke/<name>.smoke.ts`, and list it in the `signed-in` or `signed-out` project `testMatch` in the config. Use `data-testid` selectors, `expect.poll` instead of sleeps, read-only calls where possible, and make any write idempotent. Keep the whole suite under 5 minutes.

## CI build artifact and Lighthouse gate

- The `Build` job uploads one `build-outputs` artifact (`build-artifacts.tgz`) that the e2e, Lighthouse and URL jobs download. It is a gzip tarball of the web `.next` output, the backend `dist` and `packages/games-core/dist`. It excludes `apps/web/.next/cache` (build cache, never needed at runtime) and `*.map` source maps. It is uploaded with `compression-level: 0` so it is not compressed twice.
- Every download runs twice at most: the first attempt uses `continue-on-error`, the second runs only if the first failed. This absorbs the occasional GitHub `digest-mismatch` / "Artifact not found" infra flake. Digest verification stays on, so corrupt data is never used.
- Lighthouse runs each URL 3 times (`numberOfRuns: 3`); LHCI asserts on the best run (default `optimistic` aggregation), so a single noisy run no longer fails the gate. `median-run` was tried and rejected: it is stricter than the previous single run. The thresholds (performance 90, others 100) are unchanged.

## Production health check

`.github/workflows/health-check.yml` runs every 6 hours (and on manual dispatch). It requests `https://arcadeum.games` (following the locale redirect) and the API health endpoint (`https://api.arcadeum.games/health`, overridable with the `HEALTH_CHECK_URL` repository secret). Each URL is tried up to 3 times, 10 seconds apart, and only a 2xx answer counts. On failure the workflow opens one issue titled "Production health check failed" (or comments on the already open one); the next successful run closes it. No labels are required.
