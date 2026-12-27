# Arcadeum Games

Free online multiplayer board, card and puzzle games with bots, friends, ranked play, tournaments and replays. Web, mobile and a 24/7 live stream, all in one Turborepo monorepo.

**Live:** [https://arcadeum.games](https://arcadeum.games/) | **Docs:** [docs/README.md](docs/README.md)

## What is in the repo

| Path                   | What it is                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `apps/web`             | Next.js 16 web app (App Router, React 19, Tailwind, Zustand, Socket.IO client)               |
| `apps/be`              | NestJS 11 API and WebSocket gateways, game engines, payments, moderation, privacy tooling    |
| `apps/mobile`          | Expo SDK 57 / React Native 0.86 app (iOS, Android)                                           |
| `apps/stream-director` | Node service that runs a 24/7 bot-vs-bot live stream (Chromium + ffmpeg to an RTMP endpoint) |
| `apps/tg-bot`          | NestJS Telegram bot that monitors PumpFun transactions and posts alerts                      |
| `packages/ui`          | `@arcadeum/ui`: shared Tailwind component library                                            |
| `packages/games-core`  | Framework-agnostic game engines and bot cores                                                |
| `bots/task-bot`        | Task automation bot                                                                          |
| `docs`, `scripts`      | Documentation and maintenance scripts                                                        |

## Features

- **Games**: Chess, Checkers, Backgammon, Go, Tic-Tac-Toe, Pachisi, Sea Battle, Critical, Cascade, Hearts, Spades, Texas Hold'em, Glimworm, Arcade Pet, plus single-player Solitaire, Minesweeper, Sudoku and 2048. Each game has a status in `apps/web/src/features/games/registry.ts` (active, beta, experimental, coming soon).
- **Chess**: server-authoritative clocks with millisecond precision, FIDE draw/castling/SAN rules, takebacks, resign confirmation and draw declines, early abort, bot search in worker threads, puzzles validated on the server, move history navigation, analysis board.
- **Pachisi**: 2v2 team play and up to four players.
- **Arcade Pet**: pets with a home booth, away reports and milestone rewards.
- **Social and progression**: friends, clans, chat, emotes, XP and levels, achievements, battle pass, daily rewards and challenges, leagues, seasons, leaderboards.
- **Home Activity section**: live and recent activity combined in one feed.
- **Rooms and matchmaking**: rooms browser, quickplay with bot fallback, human queue, invites, spectators, rematch.
- **Tournaments**: brackets, weekly cups, optional paid entry (age and geo gated).
- **Replays**: step through every recorded move for all games.
- **Economy**: coins, gems, shop, PayPal gem packs and **ARC** (Solana SPL token) payments, purchase receipts. See [docs/ARC_PAYMENTS.md](docs/ARC_PAYMENTS.md).
- **Compliance**: age policy and age gate, cookie consent, versioned Terms and legal documents, DSA moderation (reports, appeals, contact point), account deletion, data export and retention, marketing consent. See [docs/legal](docs/legal/REVIEW_NOTES.md) and [docs/privacy](docs/privacy/account-deletion.md).
- **24/7 stream**: `apps/stream-director` plus admin control at `/admin/stream`. See [apps/stream-director/README.md](apps/stream-director/README.md).
- **Internationalisation**: `en`, `ru`, `es`, `fr`, `by`. PWA and offline play.

The full list is in [docs/FEATURES.md](docs/FEATURES.md); plans are in [docs/ROADMAP.md](docs/ROADMAP.md).

## Tech stack

| Area     | Choice                                                                                             |
| -------- | -------------------------------------------------------------------------------------------------- |
| Runtime  | Node.js 26 LTS (pinned in `.nvmrc`, `engines.node` is `26.x`)                                      |
| Packages | pnpm 10.34.9 (`packageManager`), Turborepo 2, workspaces in `pnpm-workspace.yaml`                  |
| Web      | Next.js 16.5, React 19.3, TypeScript 5.9, Tailwind 3, Zustand 5                                    |
| Backend  | NestJS 11, Mongoose 8 on MongoDB (dual: OCI-local and Atlas archive), Redis 7, BullMQ, Socket.IO 4 |
| Mobile   | Expo SDK 57, React Native 0.86, Expo Router, React Query                                           |
| Tests    | Vitest 4 (web, ui), Jest (be, mobile, stream-director, tg-bot), Playwright (web e2e)               |
| Tooling  | ESLint, Prettier, Husky, lint-staged, commitlint 21                                                |

Source code is TypeScript (`any` is banned by lint rules and project rules).

## Quick start

```bash
nvm use                 # Node 26 from .nvmrc
npm i -g pnpm@10.34.9   # corepack is not bundled with Node 25+
pnpm install
cp apps/be/.env.example apps/be/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env.local   # only for mobile work
pnpm dev                # web :3000 and backend :4000
```

You need MongoDB and Redis for the backend (`docker compose up` in the repo root starts both, see `docker-compose.yml`). Required and optional variables are listed in [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md).

Run one app at a time:

```bash
pnpm --filter web dev
pnpm --filter be dev
pnpm --filter mobile dev      # Expo
pnpm stream:dry-run           # stream director against stubs, no platform needed
```

## Scripts

| Command                     | What it does                                            |
| --------------------------- | ------------------------------------------------------- |
| `pnpm dev`                  | Web and backend in watch mode (turbo, parallel)         |
| `pnpm build`                | Build everything                                        |
| `pnpm lint` / `pnpm format` | Lint / format                                           |
| `pnpm test`                 | Unit tests across the workspace                         |
| `pnpm check-file-length`    | Fail if a source file is over 500 lines                 |
| `pnpm check-translations`   | Verify every i18n key exists in all locales             |
| `pnpm docs:check`           | Validate Markdown links in the repo                     |
| `pnpm changelog`            | Regenerate `CHANGELOG.md` (generated, do not hand edit) |

## Testing

- Web: `pnpm --filter web test` (Vitest), `pnpm --filter web test:e2e` (Playwright)
- Backend: `pnpm --filter be test` (Jest), `pnpm --filter be test:e2e`
- Mobile: `pnpm --filter mobile test` (Jest)
- Stream director: `pnpm stream:test`
- Staging smoke suite (runs after each staging deploy): `pnpm --filter web smoke`, see [docs/TESTING_AND_MONITORING.md](docs/TESTING_AND_MONITORING.md)
- Web/backend contract audit: `pnpm audit:dto` (see [docs/TESTING_AND_MONITORING.md](docs/TESTING_AND_MONITORING.md))
- Rules: no timeouts or delays in tests (use `waitFor`, `expect.poll` or fake timers), no `any`.

## Commits, branches, PRs, hooks

- Branches: `ARC-XXX/<type>/<short-name>` or `ARC-XXX-<short-name>` (ARC-000 when there is no ticket). Work from `develop`.
- Commits and PR titles use Conventional Commits. PRs to `develop` use `<type>(scope): subject`, PRs to `staging` start with `demo:`, PRs to `main` start with `release:`. Never push to `main`, `staging` or `develop` directly, never force-push, never amend (add a new commit).
- Husky hooks: `commit-msg` runs commitlint; `pre-commit` runs the file-length check, translation check, lint-staged and ESLint on staged TypeScript; `pre-push` blocks protected branches, builds, and runs backend and web unit tests. Do not bypass hooks.
- All CI checks must pass before merging. Details in [CONTRIBUTING.md](CONTRIBUTING.md).

## Deployment overview

- **Web**: production and staging web run on the OCI VMs under pm2 as immutable release directories with automatic rollback ([docs/deploy/web-releases.md](docs/deploy/web-releases.md)). A Vercel deploy hook also fires on pushes to `main` (`.github/workflows/deploy-web.yml`).
- **Backend, bots, stream director**: GitHub Actions deploy to the OCI VMs (`deploy-oci.yml` for `main`, `deploy-oci-dev.yml` for `staging`).
- **Branch flow**: `develop` (integration) -> `staging` (demo) -> `main` (release). See [docs/releases/RELEASE_CHECKLIST.md](docs/releases/RELEASE_CHECKLIST.md).
- **Mobile**: Expo EAS builds (`deploy-mobile.yml`); `eas.json` pins Node and pnpm. Real-money purchases are hidden in native builds until store in-app purchases exist.
- **Node 26 on the VMs**: runbook and status in [docs/deploy/node-upgrade.md](docs/deploy/node-upgrade.md).

## Documentation

Start at [docs/README.md](docs/README.md): architecture (backend, frontend, sockets), environment variables, ARC payments, legal and privacy notes, admin guide, deploy runbooks and the wiki pages in `docs/wiki`.

Other root files: [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [CHANGELOG.md](CHANGELOG.md).

## License

MIT, see [LICENSE](LICENSE).
