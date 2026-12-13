# Getting started

Full version: [README](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/README.md#quick-start) and [environment variables](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/ENVIRONMENT.md).

1. Use Node.js 26 LTS (`.nvmrc`) and pnpm 10.34.9 (`npm i -g pnpm@10.34.9`; corepack is not bundled with Node 25+).
2. `pnpm install`
3. Start MongoDB and Redis (`docker compose up` in the repo root, or your own).
4. Copy the examples: `apps/be/.env.example` to `apps/be/.env`, `apps/web/.env.example` to `apps/web/.env.local`, and `apps/mobile/.env.example` to `apps/mobile/.env.local` for mobile work. Required values are marked in the [environment reference](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/ENVIRONMENT.md).
5. `pnpm dev` starts the web app on :3000 and the backend on :4000. Mobile: `pnpm --filter mobile dev`.

Tests: `pnpm test`, web e2e `pnpm --filter web test:e2e`. Checks run by the hooks: `pnpm check-file-length`, `pnpm check-translations`, `pnpm docs:check`.

Next: [[FAQ for contributors|FAQ-for-contributors]].
