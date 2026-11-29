<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>

---

## [Contributing Guidelines](./CONTRIBUTING.md)

---

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository for the **Arcadeum Games** API Server.

## Architecture Overview

Arcadeum Games' backend follows a **modular, scalable game engine architecture** designed to support 200+ games with maximum code reuse and separation of concerns.

### Tech Stack

| Layer          | Technology                                   |
| -------------- | -------------------------------------------- |
| Framework      | NestJS 11.2                                  |
| Language       | TypeScript 5.9                               |
| Database       | MongoDB 7 + Mongoose 8.24                    |
| Cache          | Redis via `cache-manager-ioredis-yet`        |
| Queue          | BullMQ 6.3 + `@nestjs/bullmq`                |
| Validation     | class-validator + class-transformer          |
| Authentication | Passport + JWT + Google OAuth                |
| Real-time      | Socket.IO 4.8 + compressed WebSocket adapter |
| Rate Limiting  | `@nestjs/throttler` (3 tiers)                |
| Observability  | OpenTelemetry + Prometheus + Grafana         |
| Node.js        | v24+ (see `../../.nvmrc`)                    |

### Core Components

```
apps/be/
├── src/
│   ├── games/                  # Game engine architecture (97 files)
│   │   ├── engines/            # 15+ game-specific engines
│   │   ├── schemas/            # MongoDB schemas
│   │   ├── rooms/              # Room management
│   │   ├── sessions/           # Game session handling
│   │   ├── history/            # Game history
│   │   ├── replays/            # Replay system
│   │   ├── live-stats/         # Live statistics
│   │   └── async-match/        # Async/persistent games
│   ├── auth/                   # JWT auth, Google OAuth, refresh tokens
│   ├── wallet/                 # In-game wallet + Solana integration
│   ├── economy/                # Virtual economy management
│   ├── shop/                   # In-game shop
│   ├── gems/                   # Premium currency
│   ├── payments/               # Payment processing (TBC Bank, Solana Pay)
│   ├── ranking/                # ELO-based ranking
│   ├── leaderboards/           # Global & per-game leaderboards
│   ├── tournaments/            # Tournament management
│   ├── referrals/              # Referral system
│   ├── achievements/           # Achievement tracking
│   ├── battle-pass/            # Battle pass progression
│   ├── daily-rewards/          # Daily login rewards
│   ├── daily-challenges/       # Daily challenge system
│   ├── friends/                # Friend list + online status
│   ├── clans/                  # Clan/guild system
│   ├── notifications/          # Push + in-app notifications
│   ├── seasons/                # Seasonal content
│   ├── events/                 # Time-limited events
│   ├── engagement/             # Player engagement tracking
│   ├── social-rewards/         # Social sharing rewards
│   ├── announcements/          # Admin announcements
│   ├── admin/                  # Admin panel endpoints
│   ├── support/                # Support ticket system
│   ├── bulk-rewards/           # Bulk reward distribution
│   ├── chat/                   # Real-time chat
│   ├── solana/                 # Solana blockchain integration
│   ├── common/                 # Shared infrastructure
│   │   ├── adapters/           # CompressedIoAdapter (WebSocket)
│   │   ├── cache/              # Redis cache module + warmer
│   │   ├── filters/            # HTTP + all-exception filters
│   │   ├── guards/             # CSRF, IP block, geo-block, throttler
│   │   ├── interceptors/       # Request ID, message code
│   │   ├── queue/              # BullMQ job processing
│   │   ├── tracing/            # OpenTelemetry setup
│   │   └── utils/              # CORS, MongoDB URI, etc.
│   └── main.ts                 # Entry point
└── .env.example                # Environment variables template
```

### Game Engine Architecture

The backend uses a **pluggable game engine system** where each game is a self-contained engine:

- **Shared Core**: `@arcadeum/games-core` package defines the `IGameEngine` interface
- **Consistent API**: All games use the same interface (initialize, validate, execute, isGameOver, getWinners)
- **Type-Safe**: Full TypeScript support with game-specific types
- **Testable**: Each engine can be tested in isolation
- **15+ Engines**: Chess, Checkers, Backgammon, Go, Tic-Tac-Toe, Pachisi, Critical, Cascade, Hearts, Spades, Sea Battle, Texas Hold'em, Glimworm, Cat Dash, and more

See [Game Engine Architecture](./src/games/ARCHITECTURE.md) for detailed documentation.

### Backend Architecture

For a comprehensive overview of the entire backend system — including all 27+ modules, authentication, chat, payments, game engine integration, data flow, security, and scalability — see the full [Backend Architecture Documentation](../../docs/BACKEND_ARCHITECTURE.md).

## Security & Hardening

See [SECURITY.md](./SECURITY.md) for details on:

- Password hashing (bcrypt)
- JWT access tokens (15m) with refresh token rotation
- OAuth code exchange (confidential client)
- Rate limiting & brute force protections (`@nestjs/throttler`)
- Secret management and roadmap

### Auth Endpoints

| Endpoint         | Method | Description                                |
| ---------------- | ------ | ------------------------------------------ |
| `/auth/register` | POST   | Register user (email, password)            |
| `/auth/login`    | POST   | Obtain access + refresh token pair         |
| `/auth/token`    | POST   | OAuth code -> token exchange (Google/OIDC) |
| `/auth/refresh`  | POST   | Rotate refresh token, issue new pair       |
| `/auth/me`       | GET    | Test protected route (Bearer access token) |

### Refresh Tokens

Fully implemented with secure rotation:

- `refresh_token` issued alongside `accessToken` on login and OAuth.
- Rotation: each refresh invalidates the previous token.
- Storage: HttpOnly Secure cookie (web) / secure storage (mobile).
- Replay detection: rejects reused tokens.

### Password Reset Flow

Not yet implemented. Planned:

1. `POST /auth/password/request` (email) – issues time-bound reset token.
2. `POST /auth/password/reset` (token, newPassword) – validates & updates hash.

Refer to SECURITY.md for more context and roadmap details.

## Project Setup

### Prerequisites

- Node.js 26 LTS (see `../../.nvmrc`)
- pnpm
- MongoDB (local or cloud)
- Redis (required for caching, BullMQ queues, and rate limiting)

### Installation

Install dependencies from the workspace root:

```bash
pnpm install
```

### Environment Variables

Create a `.env` file in `apps/be/` to configure the server. Common variables:

```bash
# MongoDB connection
MONGODB_URI=mongodb://localhost:27017/arcadeum

# JWT configuration
AUTH_JWT_SECRET=your-secret-key
AUTH_JWT_EXPIRATION=15m

# OAuth configuration
AUTH_ISSUER=https://accounts.google.com
AUTH_ANDROID_CLIENT_ID=your-android-client-id.apps.googleusercontent.com
AUTH_IOS_CLIENT_ID=your-ios-client-id.apps.googleusercontent.com
AUTH_WEB_CLIENT_ID=your-web-client-id.apps.googleusercontent.com

# TBC Payment Gateway (if integrated)
TBC_API_BASE_URL=https://api.tbcbank.ge
TBC_CLIENT_ID=your_client_id
TBC_CLIENT_SECRET=your_client_secret
TBC_API_KEY=your_api_key
TBC_DEFAULT_CURRENCY=GEL

# Redis connection
REDIS_URL=redis://localhost:6379

# Environment
NODE_ENV=development
PORT=4000
```

## Running the Project

```bash
# development - watch mode (recommended for development)
$ pnpm --filter be start:dev

# development - without watch mode
$ pnpm --filter be start

# production mode
$ pnpm --filter be start:prod

# build for production
$ pnpm --filter be build
```

## API Documentation

The backend provides comprehensive API documentation via Swagger:

- Access at `http://localhost:4000/api` when running locally
- Automatic generation from decorators
- Interactive API explorer
- Schema validation documentation

## Running Tests

```bash
# unit tests
$ pnpm --filter be test

# e2e tests
$ pnpm --filter be test:e2e

# test coverage
$ pnpm --filter be test:cov

# watch mode for tests
$ pnpm --filter be test:watch
```

## Deployment Architecture

### 3 Parallel BE Instances

Production runs **3 parallel processes** across 2 OCI servers:

```
Internet
   │
   ▼
┌──────────────────────────────────────────────┐
│  OCI Server 1 (primary)                      │
│                                              │
│  ┌─────────────────────────────────────────┐ │
│  │  PM2 Cluster (arcadeum-be)              │ │
│  │                                         │ │
│  │  Worker 1 ─┐                            │ │
│  │  Worker 2 ─┼─ Node.js cluster (≤4)      │ │
│  │  Worker 3 ─┘  sharing port 4000         │ │
│  └─────────────────────────────────────────┘ │
│                                              │
│  ┌──────────────────┐  ┌──────────────────┐  │
│  │  arcadeum-web    │  │  arcadeum-tg-bot │  │
│  │  (Next.js :3000) │  │  (Telegram :4001)│  │
│  └──────────────────┘  └──────────────────┘  │
│                                              │
│  ┌──────────────────┐  ┌──────────────────┐  │
│  │  MongoDB         │  │  Redis           │  │
│  │  (:27017)        │  │  (:6379)         │  │
│  └──────────────────┘  └──────────────────┘  │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│  OCI Server 2 (reserve)                      │
│                                              │
│  ┌─────────────────────────────────────────┐ │
│  │  arcadeum-be-reserve (PM2)              │ │
│  │  BullMQ worker (dist/src/worker.js)     │ │
│  │  Background jobs: chess bots, async     │ │
│  │  match processing, scheduled tasks      │ │
│  └─────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```

### What Each Instance Does

| Process                     | Server   | Purpose                                                                                                                                                              | Port |
| --------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `arcadeum-be` (PM2 cluster) | Server 1 | API + WebSocket server. Handles HTTP requests, Socket.IO connections, game sessions, matchmaking. Runs N cluster workers (one per CPU core, max 4).                  | 4000 |
| `arcadeum-be-reserve`       | Server 2 | Standalone BullMQ worker. Processes background jobs: Stockfish chess bots, async match processing, scheduled tasks. Isolated so CPU-heavy jobs don't starve the API. | none |
| `arcadeum-web`              | Server 1 | Next.js SSR frontend.                                                                                                                                                | 3000 |
| `arcadeum-tg-bot`           | Server 1 | Telegram bot interface.                                                                                                                                              | 4001 |

### How It Works

**PM2 Cluster Mode** (`ecosystem.config.js`):

- Runs N Node.js workers (1 per core, max 4) sharing port 4000
- Memory: reserves ~6 GB for OS, divides remainder across workers (capped at 2 GB each)
- Auto-restarts crashed workers, graceful shutdown with `listen_timeout: 10s`

**Redis is the linchpin** for horizontal scaling. With `REDIS_URL` set, 6 subsystems become shared across all instances:

1. **Socket.IO Redis adapter** — cross-instance WebSocket broadcast (messages reach clients on any instance)
2. **Matchmaking queue** — Redis sorted sets for game matchmaking
3. **Room action locks** — distributed mutex preventing concurrent game state mutations
4. **Bot turn locks** — distributed single-flight for AI turns
5. **Rate limiting** — shared login lockout + IP block state
6. **Application cache** — shared read-only data (announcements, achievements)

**Dual MongoDB**:

- Primary (`MONGODB_OCI_URI`): Local MongoDB for live games (pool: 50 connections)
- Archive (`MONGODB_ATLAS_URI`): MongoDB Atlas for completed games/history (pool: 30 connections)

**CI/CD** (`.github/workflows/deploy-oci.yml`):

- Push to `main` triggers parallel deploys
- Server 1: `pm2 restart arcadeum-be --update-env` + `pm2 restart arcadeum-web`
- Server 2: `pm2 restart arcadeum-be-reserve` (wraps worker.js with env sourcing)

### Adding More Instances

To scale horizontally:

1. Set `REDIS_URL` (enables shared state)
2. Add servers to nginx `upstream` block with `ip_hash` for sticky sessions
3. Each server runs its own PM2 cluster
4. All connect to the same Redis + MongoDB

### Environment Configuration for Production

```bash
NODE_ENV=production
BE_PORT=4000
MONGODB_OCI_URI=mongodb://...
MONGODB_ATLAS_URI=mongodb+srv://...
REDIS_URL=redis://...
AUTH_JWT_SECRET=your-production-secret-key
RATE_STATE_BACKEND=redis
STOCKFISH_POOL_SIZE=1
SOCKET_ENCRYPTION_ENABLED=true
```

## Monitoring and Logging

### Logging Strategy

- Custom `ArcadeumLoggerService` for structured logging
- Log levels: error, warn, info, verbose, debug
- Include request IDs for traceability via `RequestIdInterceptor`
- Avoid logging sensitive information (tokens, passwords)

### Monitoring Tools

- **OpenTelemetry**: Distributed tracing with MongoDB instrumentation
- **Prometheus**: Metrics collection (exposed at `/metrics`)
- **Grafana**: Dashboard visualization (see `monitoring/grafana/`)

### Health Checks

- `/health` — Basic service health check
- `/metrics` — Prometheus metrics endpoint (proxied from OpenTelemetry)

## Performance Optimization

### Database Optimization

- Implement proper indexing for frequently queried fields
- Use connection pooling for MongoDB
- Implement caching with Redis for frequently accessed data
- Use projection to return only required fields
- Implement pagination for large datasets

### API Optimization

- Use compression (gzip) for API responses
- Implement HTTP caching headers
- Optimize API endpoints to reduce round trips
- Use WebSockets for real-time updates instead of polling
- Implement rate limiting to prevent abuse

### Memory Management

- Use streaming for large file uploads/downloads
- Implement proper garbage collection
- Monitor memory usage with process metrics
- Use cluster mode for multi-core systems

## Security Best Practices

### Authentication

- Use JWT with short expiration times (15 minutes)
- Implement refresh token rotation
- Use secure cookies for refresh tokens
- Implement rate limiting for authentication endpoints
- Use HTTPS exclusively in production

### Data Validation

- Validate all input data with class-validator
- Use DTOs for request/response modeling
- Sanitize user input
- Implement input length limits
- Use type-safe interfaces

### Network Security

- Implement CORS policy with trusted origins only
- Use security headers (X-Content-Type-Options, X-Frame-Options, CSP)
- Implement HSTS header
- Use TLS 1.2+ for all connections
- Disable insecure protocols

### Secret Management

- Store secrets in environment variables or secret manager
- Never commit secrets to version control
- Rotate secrets regularly
- Use key rotation for JWT signing keys
- Use different secrets for different environments

## Internationalization (i18n)

- Use type-safe translation keys (see [Translation Type Safety](../../docs/TRANSLATION_TYPE_SAFETY.md))
- Maintain consistent key naming conventions
- Use hierarchical structure for translation keys
- Provide fallback languages for missing translations
- Test translations with different languages and text lengths

## Code Review Checklist

Before submitting a PR, verify:

- [ ] Code follows project style guidelines
- [ ] All new code is properly documented
- [ ] Tests are included for new features and bug fixes
- [ ] Documentation is updated for user-facing changes
- [ ] No sensitive information is committed to repository
- [ ] Performance impacts are considered and optimized
- [ ] Accessibility requirements are met
- [ ] Internationalization considerations are addressed
- [ ] Security best practices are followed
- [ ] Code is clean and maintainable
- [ ] PR description clearly explains the changes
- [ ] Related issues are linked

## Support

For questions or issues with the backend API:

1. Check this documentation first
2. Review existing implementation examples
3. Create an issue with detailed description
4. Include reproduction steps and error logs

Thank you for helping us build Arcadeum Games! 🎮
