# Architecture

| Part                                 | Stack                                                                      | Doc                                                                                                         |
| ------------------------------------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `apps/web`                           | Next.js 16, React 19, Tailwind, Zustand                                    | [Frontend architecture](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/FRONTEND_ARCHITECTURE.md) |
| `apps/be`                            | NestJS 11, MongoDB (OCI primary + Atlas archive), Redis, BullMQ, Socket.IO | [Backend architecture](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/BACKEND_ARCHITECTURE.md)   |
| `apps/mobile`                        | Expo SDK 57, React Native 0.86                                             | [Mobile README](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/apps/mobile/README.md)                 |
| `apps/stream-director`               | Node, Chromium, ffmpeg                                                     | [Stream director](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/apps/stream-director/README.md)      |
| `apps/tg-bot`                        | NestJS Telegram bot                                                        | [Environment](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/ENVIRONMENT.md)                     |
| `packages/ui`, `packages/games-core` | Shared components and engines                                              | [Frontend architecture](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/FRONTEND_ARCHITECTURE.md) |

Realtime: [Socket architecture](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/SOCKET_ARCHITECTURE.md). The backend modules for age policy, legal, moderation, privacy, receipts, XP backfill and the stream are described in the backend doc, together with the post-match pipeline.

See also [[Games]] and [[Payments and ARC|Payments-and-ARC]].
