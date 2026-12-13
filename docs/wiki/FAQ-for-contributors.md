# FAQ for contributors

**Which branch do I use?** Branch from `develop`: `ARC-XXX/<type>/<name>` (`ARC-000` without a ticket). Open the PR against `develop`.

**PR title format?** `<type>(scope): subject`. PRs to `staging` start with `demo:`, PRs to `main` with `release:`.

**How are PRs merged?** With a merge commit, after every check passes. No squash, no force-push, no amend.

**Can I skip the hooks?** No. Husky runs commitlint, file-length (500 lines), translation check, lint-staged, and build plus unit tests on push.

**Where do I put text?** In the i18n files (`en`, `ru`, `es`, `fr`, `by`); no em dashes in app copy.

**TypeScript rules?** TypeScript only, no `any`.

**Where is the CHANGELOG?** Generated. Do not edit it.

More: [CONTRIBUTING](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/CONTRIBUTING.md), [AGENTS.md](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/AGENTS.md), [environment reference](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/ENVIRONMENT.md). Start at [[Getting started|Getting-started]].
