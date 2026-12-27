# Arcadeum documentation

Index of the docs in this repository. Start with the root [README](../README.md) for the project overview and quick start.

## Get started

- [Root README](../README.md): overview, stack, quick start, scripts, deploy summary
- [Environment variables](ENVIRONMENT.md): every variable by app, with defaults and which are required
- [Analytics and funnel events](ANALYTICS.md): consent-gated events, funnel definition, attribution
- [Contributing](../CONTRIBUTING.md): branches, commits, PR titles, hooks, merge policy
- [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md): rules for AI coding agents (same rules as contributors)
- [Translation type safety](TRANSLATION_TYPE_SAFETY.md)

## Product

- [Features](FEATURES.md): what is implemented today
- [Roadmap](ROADMAP.md): current state, done items and what is next
- [Improvements backlog](IMPROVEMENTS.md)

## Architecture

- [Backend architecture](BACKEND_ARCHITECTURE.md)
- [Frontend architecture](FRONTEND_ARCHITECTURE.md)
- [Socket architecture](SOCKET_ARCHITECTURE.md)
- [Task bot flow](TASK-BOT-FLOW.md)
- [Mobile parity and store compliance](MOBILE_PARITY.md)
- Per-app notes: [web](../apps/web/README.md), [backend](../apps/be/README.md), [mobile](../apps/mobile/README.md), [stream director](../apps/stream-director/README.md)

## Payments

- [ARC token payments](ARC_PAYMENTS.md)
- [TBC integration guide](tbc_integration_guide.md)
- [Payments compliance](legal/payments-compliance.md)

## Legal, privacy and compliance

- [Legal documents: review notes for the owner](legal/REVIEW_NOTES.md)
- [Account deletion](privacy/account-deletion.md)
- [Data export](privacy/data-export.md)
- [Data retention](privacy/data-retention.md)
- [Marketing consent](privacy/marketing-consent.md)
- [Private players in public lists](privacy/public-visibility.md)
- [Restricted sessions (banned accounts can appeal)](privacy/restricted-sessions.md)

## Operations

- [Admin guide](ADMIN_GUIDE.md): what each admin page does
- [Testing and monitoring](TESTING_AND_MONITORING.md): contract safety, staging smoke suite, error reporting, health checks
- [Wiki pages](wiki/README.md): sources of the GitHub wiki (short guides that point back here)

## Deploy and operations

- [Web releases on the OCI VMs](deploy/web-releases.md)
- [Node.js 26 upgrade runbook](deploy/node-upgrade.md)
- [OCI migration plan](oci-migration-plan.md)
- [Release checklist](releases/RELEASE_CHECKLIST.md) and [release notes](releases/README.md)
- [Security audit playbooks](security-skills/README.md)
- [Security review, December 2026](security/review-2026-12.md)

## Design plans and specs

Dated design documents live in [plans](plans/2026-09-06-chess-feature-expansion.md), [specs](specs/2026-04-02-sea-battle-ui-redesign-design.md) and [handoffs](handoffs/performance_optimisations.md). They record decisions at the time they were written and are not kept up to date.

## Keeping docs correct

- Update docs in the same PR as the behaviour change.
- `CHANGELOG.md` is generated: do not edit it.
- Run `pnpm docs:check` to validate Markdown links.
