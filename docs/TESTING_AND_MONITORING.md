# Testing and monitoring

How Arcadeum catches bugs before the owner has to find them in a screenshot. Three layers:

1. [Contract safety](#contract-safety-web-and-backend-must-agree): the web client and the backend cannot drift apart silently.
2. Staging smoke suite (added in a follow-up PR of this lane).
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
