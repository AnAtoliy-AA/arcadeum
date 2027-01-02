# Arcadeum Games Backend Architecture

## Overview

The Arcadeum Games backend is a **NestJS 11** microservice architecture designed to power a multi-game platform with real-time capabilities, user authentication, payments, virtual economy, and social features. The architecture follows a modular design with clear separation of concerns, making it scalable and maintainable.

## Core Architecture Principles

1. **Modular Design**: Each feature area is implemented as a separate NestJS module (27+ modules)
2. **Layered Architecture**: Clear separation between controllers, services, repositories, and utilities
3. **Real-time Communication**: WebSocket-based communication for real-time game interactions via Socket.IO with compression
4. **Event-Driven**: BullMQ job queues for asynchronous processing (Redis-backed)
5. **Type Safety**: Full TypeScript implementation with interfaces and DTOs for type safety
6. **Security First**: JWT authentication, role-based access control, CSRF protection, and input validation
7. **Observability**: OpenTelemetry tracing with Prometheus metrics and Grafana dashboards

## Component Architecture

### 1. Authentication Module (`src/auth/`)

- **Controllers**: Handle HTTP endpoints for login, registration, and token refresh
- **Services**:
  - `AuthService`: Core authentication logic
  - `OAuthClientService`: Handles OAuth providers (Google)
  - `RefreshTokenService`: Manages refresh tokens with rotation
- **Strategies**:
  - `JwtStrategy`: JWT-based authentication
  - `GoogleOAuthStrategy`: Google OAuth2 integration
- **DTOs**: `LoginDto`, `RegisterDto`, `RefreshTokenRequestDto`, `TokenExchangeDto`
- **Schemas**: `UserSchema`, `RefreshTokenSchema`
- **Guards**: JwtAuthGuard, optional auth for anonymous users
- **Features**: Anonymous user support (`anon_*` IDs), refresh token rotation, replay detection
- **Guest ids (review M10)**: the server signs guest ids. `POST /auth/guest/session` (public, 10 per minute) returns `{ anonymousId, signature }`, the HMAC of the id with `ANONYMOUS_ID_SECRET` (domain separated, constant time check in `auth/guest/guest-id.util.ts`). A legacy unsigned id sent as `legacyAnonymousId` is adopted once (first claim wins in `guest_id_claims`, so existing guests keep their local data); an already claimed id gets a fresh one. Web keeps the signature in `localStorage` and a cookie and sends `x-anonymous-signature` (HTTP) and `anonSig` (games socket handshake). `JwtOptionalAuthGuard` always gives guests role `guest` and sets `guestVerified`; with `ANONYMOUS_ID_ENFORCE=true` unsigned or forged ids get no identity (HTTP) or a per connection id (sockets). Production startup fails when `ANONYMOUS_ID_SECRET` is shorter than 32 characters (`common/config/env-validator.ts`). Rollout: deploy, let clients migrate, then flip `ANONYMOUS_ID_ENFORCE`.

### 2. Chat Module (`src/chat/`)

- **Controller**: HTTP endpoints for chat management
- **Gateway**: WebSocket gateway for real-time chat
- **Service**: Manages chat logic, message persistence, and notifications
- **DTOs**: `ChatDto`, `CreateChatDto`, `MessageDto`
- **Schemas**: `ChatSchema`, `MessageSchema`
- **Helper Service**: `ChatHelperService` for utility functions

### 3. Games Module (`src/games/`) — Core Component

The games module is the most complex part of the backend (97 files), featuring a pluggable game engine architecture.

#### Game Engine Registry

- **GameEngineRegistry**: Central registry that manages all available game engines
- **BaseGameEngine**: Abstract base class defining the interface for all game engines (from `@arcadeum/games-core`)
- **GameEngineInterface**: TypeScript interface defining required methods

#### Supported Game Engines

- **Board Games**: Chess, Checkers, Backgammon, Go, Tic-Tac-Toe, Pachisi, Chess Puzzles
- **Card Games**: Critical, Cascade, Hearts, Spades
- **Action Games**: Glimworm, Cat Dash
- **Strategy Games**: Sea Battle, Texas Hold'em

#### Game Management Components

- **GamesController**: HTTP endpoints for game management
- **GamesGateway**: WebSocket gateway for real-time game updates
- **GamesService**: Business logic for game creation, joining, and management
- **GamesRealtimeService**: Handles real-time game state synchronization
- **GamesRematchService**: Manages rematch functionality
- **GameRooms**: `GameRoomsService`, `GameRoomsMapper`, `GameRoomsQuery`, `GameRoomsRematchService`
- **GameSessions**: `GameSessionsService` — manages game session lifecycle
- **History**: `GameHistoryService`, `GameHistoryBuilderService`, `GameHistoryStatsService`
- **LiveStats**: Real-time game statistics
- **AsyncMatch**: Async/persistent games
- **BotWatchdog**: Bot health monitoring

### 4. Wallet Module (`src/wallet/`)

- In-game wallet management with virtual currency
- Solana blockchain integration for real tokens
- Transaction history and balance tracking

### 5. Economy Module (`src/economy/`)

- Virtual economy management
- Currency earning and spending rules
- Economy settings admin controls

### 6. Shop Module (`src/shop/`)

- In-game shop for purchasing items
- Item management and inventory

### 7. Gems Module (`src/gems/`)

- Premium currency management
- Gem earning and spending

### 8. Payments Module (`src/payments/`)

- **Controller**: HTTP endpoints for payment operations
- **Service**: Manages payment processing logic
- **DTOs**: `CreatePaymentDto`, `CreateSubscriptionDto`, `CreateNoteDto`
- **Schema**: `PaymentNoteSchema`
- **Integration**: TBC Bank payment gateway, Solana Pay

### 9. Ranking Module (`src/ranking/`)

- ELO-based ranking system
- Player skill rating and matchmaking

### 10. Leaderboards Module (`src/leaderboards/`)

- Global and per-game leaderboards
- Time-based rankings (daily, weekly, all-time)

### 11. Tournaments Module (`src/tournaments/`)

- Tournament creation and management
- Bracket systems and prize distribution

### 11b. Challenges Module (`src/challenges/`)

"Challenge a friend" links. `POST /challenges` (guests allowed, throttled 10/min, 20 links per inviter per day, caller must sit in the room) returns an opaque token; the public URL carries no user id, name or room id. Links expire after 7 days (TTL index) and show `ended` once the room completes. `GET /challenges/:token` is a PII-free preview (game id, status, inviter display name for registered inviters). `POST /challenges/:token/accept` counts the visit and returns the room id and invite code to join. `GamePostMatchService` calls `onRoomGameCompleted`: when a friend finishes a game in the room, the registered inviter earns `challenge_inviter_reward_coins` once, bounded by `challenge_inviter_daily_cap_coins` per UTC day (both editable in Admin > Economy, wallet reason `challenge_reward`). Guest inviters are never paid. Anti-farming rules (review M9): the reward is only paid when the friend is a registered account (not a guest id), opened the link (visit recorded with a salted IP hash, never the raw IP), is not on the inviter's network, and the game lasted at least 20 s. Limits: 3 rewards per network and 3 per friend account per UTC day, one reward per inviter and friend pair per 7 days. The daily coin cap is enforced atomically with a conditional `$inc` on a per inviter per day counter (`challenge_reward_days`), so parallel payouts cannot overshoot it. A blocked payout stores `blockedReason`; suspicious reasons (`same_ip`, `too_short`, `ip_cap`, `friend_cap`, `pair_repeat`) set `flagged` and log a warning. `GET /challenges/admin/stats?days=30` (admin) reports created / accepted / completed / rewarded, and `GET /challenges/admin/flagged?limit=50` lists flagged challenges. Known limit: a friend on another network (VPN, mobile data) cannot be told apart from a real one; the small amount and the caps bound the damage.

### 12. Referrals Module (`src/referrals/`)

- **Controller**: HTTP endpoints for referral system
- **Service**: Manages referral logic, rewards, and tracking
- **Schemas**: `ReferralSchema`, `ReferralRewardSchema`
- **BadgeController**: Manages referral badges and achievements

### 13. Achievements Module (`src/achievements/`)

- Achievement tracking and unlocking
- Progress-based and milestone achievements

### 14. Battle Pass Module (`src/battle-pass/`)

- Seasonal battle pass progression
- Tier rewards and challenges

### 15. Daily Rewards Module (`src/daily-rewards/`)

- Daily login reward system
- Streak tracking and escalating rewards

### 16. Daily Challenges Module (`src/daily-challenges/`)

- Daily challenge generation and tracking
- Challenge completion rewards

### 17. Friends Module (`src/friends/`)

- Friend list management
- Online status tracking
- Friend requests and blocking

### 18. Clans Module (`src/clans/`)

- Clan/guild creation and management
- Clan membership and roles
- Clan chat and activities

### 19. Notifications Module (`src/notifications/`)

- Push notifications (web-push)
- In-app notification system
- Notification preferences

### 20. Seasons Module (`src/seasons/`)

- Seasonal content management
- Season resets and rewards

### 21. Events Module (`src/events/`)

- Time-limited event management
- Event schedules and rewards

### 22. Engagement Module (`src/engagement/`)

- Player engagement tracking
- Retention analytics

### 23. Social Rewards Module (`src/social-rewards/`)

- Social sharing rewards
- Community engagement incentives

### 24. Announcements Module (`src/announcements/`)

- Admin announcement system
- In-app notification banners

### 25. Admin Module (`src/admin/`)

- Admin panel endpoints
- User management, game visibility, economy settings
- Color variants and visibility tiers

### 26. Support Module (`src/support/`)

- Support ticket system
- Help center integration

### 27. Bulk Rewards Module (`src/bulk-rewards/`)

- Bulk reward distribution
- Admin tools for mass rewards

### 28. Solana Module (`src/solana/`)

- Solana blockchain integration
- Token operations and wallet connection

### 29. Age Policy Module (`src/age-policy/`)

- Configurable `AgePolicyService` (`AGE_*` settings, see [ENVIRONMENT.md](ENVIRONMENT.md)): `adults_only` (18+, default) or `teen_mode` (13+, restricted below the local digital consent age)
- Public API: `GET /age/policy`, `GET /age/status`, `POST /age/declaration`, `GET`/`POST /age/guest` (guest confirmation)
- `@RequireAgeCapability('purchase' | 'crypto' | ...)` guard (`AgeCapabilityGuard`) on payment, ARC, shop wallet and paid tournament endpoints; `ChatAgePolicyService` limits chat for minors
- Admin: `GET`/`DELETE /admin/users/:id/age` to inspect or reset a user's age declaration
- Public lists mask private accounts as "Private player" through `filterHidden` ([privacy/public-visibility.md](privacy/public-visibility.md))

### 30. Legal Module (`src/legal/`)

- Records the accepted Terms of Service version per user (`GET`/`POST /legal/terms-acceptance`); the web prompts again after a new version
- The legal texts themselves are server-rendered in `apps/web/src/shared/legal` (see [legal/REVIEW_NOTES.md](legal/REVIEW_NOTES.md))

### 31. Moderation Module (`src/moderation/`)

- DSA-oriented notice and action flow: user reports (`POST /moderation/reports`), sanctions (mute, ban) with a statement of reasons (`GET /moderation/decisions`), appeals (`POST /moderation/decisions/:id/appeal`)
- Public illegal-content notice form and status lookup (`POST /moderation/notices`, `GET /moderation/notices/:reference`), rate limited per IP; the DSA contact point is configured with `NEXT_PUBLIC_DSA_*`
- Chat word filter (`ChatPolicyService`, modes `mask`, `reject`, `off`) with admin settings
- Admin queue under `/admin/moderation`: reports, actions, notes, appeal resolution, lifting sanctions, audit log, settings
- **Bans end open sessions** (`src/auth/sessions/`): `AccountStatusService` answers "may this account hold a session?" (banned, suspended, age-locked or deleted) from a 15 second in-process cache, so the database is hit at most once per user per window. `JwtStrategy` flags blocked accounts, `JwtAuthGuard` answers 401 `ACCOUNT_BLOCKED` unless the route carries `@AllowBlocked()` (age status and declaration, moderation decisions and appeals, data export, account deletion, `GET /auth/me`), and `JwtOptionalAuthGuard` treats them as guests. On a ban (moderation sanction, admin block or soft delete, age lock) `SessionRevocationService` marks the account blocked at once, revokes its refresh tokens and closes its live sockets in every namespace and instance. Timed bans lift through the `expireSanctions` cron (every 10 minutes), which also clears the cache; other instances converge within the cache window.

### 32. Privacy Module (`src/privacy/`)

- **Account deletion**: `POST`/`DELETE /privacy/account-deletion`, grace period, hourly `AccountDeletionCron`, declarative erasure plan; admin endpoints under `/admin/account-deletions` ([privacy/account-deletion.md](privacy/account-deletion.md))
- **Data export**: `/privacy/data-export` with a hashed download token and a fallback cron every 5 minutes ([privacy/data-export.md](privacy/data-export.md))
- **Retention**: `RetentionCron` daily at 04:00, per-rule periods from economy settings ([privacy/data-retention.md](privacy/data-retention.md))
- **Marketing consent**: `/privacy/marketing` plus unsubscribe and RFC 8058 one-click endpoints, consent history as proof ([privacy/marketing-consent.md](privacy/marketing-consent.md))

### 33. Receipts and Checkout Consent (`src/payments/receipts/`)

- Purchase receipts (`GET /payments/receipts`) with seller identity, tax-inclusive flag, withdrawal-waiver and virtual-currency notice timestamps and the accepted Terms version
- Checkout consent and ARC risk acknowledgement (`GET`/`POST /payments/arc-risk-ack`, 18+ capability required); the acknowledgement must be repeated after a wording version bump
- Receipts are kept for `RECEIPT_RETENTION_YEARS` (default 10), pseudonymised after account deletion, and purged by a daily 04:00 cron

### 34. XP Module (`src/xp/`)

- XP settings, level rewards and prestige endpoints
- **Backfill**: `POST /admin/xp-backfill` (dry run unless `dryRun=false`). Phase 1 credits finished live sessions that the post-match step never processed (idempotent via a session marker); phase 2 tops up each user's XP to what their stats are worth

### 35. Stream Module (`src/stream/`)

- Admin control of the 24/7 stream: settings, status, audit and a command queue (`/admin/stream/*`)
- Service endpoints for the stream director (`/stream/*`), authenticated by `STREAM_SERVICE_TOKEN` or the stream user's JWT. The RTMP URL and key never reach the backend

## Post-match pipeline (`src/games/game-post-match.service.ts`)

`processCompletedSession` is the single entry point for a finished live game (win, draw, leave or abandon). It first claims the session atomically (`claimPostMatchProcessing`), so retries, reconnects and duplicate completion signals never double-award. Then it:

1. For an aborted game (for example chess before both sides moved): closes the room, syncs the leaderboard and archives. No rating, rewards or stats.
2. Otherwise: records the ranked result (rooms that are ranked), closes the room, syncs leaderboards, resolves winners and pays the win reward, archives the session to Atlas, creates the replay, then runs the per-player completion step (stats, XP, daily challenges, achievements, activity feed, clan wars, pet treats).

Bots never receive rewards and solo-vs-bot matches pay no coins. Sessions the step missed are repaired by the XP backfill above.

## Common Infrastructure (`src/common/`)

- **Adapters**: `CompressedIoAdapter` — compressed WebSocket adapter
- **Cache**: Redis cache module with cache warmer (`cache-manager-ioredis-yet`)
- **Config**: Environment validation at startup
- **Filters**: `AllExceptionsFilter`, `HttpExceptionFilter`
- **Guards**: `IpBlockGuard`, `CsrfGuard`, `GeoBlockGuard`, `GlobalThrottlerGuard`
- **Interceptors**: `RequestIdInterceptor`, `MessageCodeInterceptor`
- **Logger**: Custom `Arcadeum GamesLoggerService`
- **Providers**: MongoDB connection providers (OCI primary + Atlas optional)
- **Queue**: BullMQ job processing (Redis-backed)
- **Rate State**: Rate limiting state management
- **Schemas**: Shared Mongoose schemas
- **Tracing**: OpenTelemetry setup with MongoDB instrumentation
- **Utils**: CORS, MongoDB URI, etc.

## Data Flow

```
Client → HTTP/WebSocket → Controller → Service → Repository → MongoDB
              ↑                         ↓
              └── BullMQ Jobs ←──── Redis Queue
              └── External Services ←──┘
```

## Error Handling

- **Global Exception Filter**: `AllExceptionsFilter` and `HttpExceptionFilter` catch and standardize error responses
- **Message Code System**: `MessageCodeInterceptor` defines standardized error codes and messages
- **Logger**: `Arcadeum GamesLoggerService` provides structured logging throughout the application

## Security

- **Authentication**: JWT-based with refresh token rotation (15-minute access tokens)
- **Anonymous Users**: Optional auth with `anon_*` IDs
- **Authorization**: Role-based access control
- **Input Validation**: DTO validation using class-validator with `ValidationPipe` (whitelist, forbidNonWhitelisted)
- **Rate Limiting**: 3 tiers via `@nestjs/throttler`:
  - Default: 100 requests/minute
  - Auth: 10 requests/minute
  - Strict: 5 requests/hour with 1-minute block
- **CSRF Protection**: Global CsrfGuard on all routes
- **IP Blocking**: IpBlockGuard for blocking malicious IPs
- **Geo-blocking**: GeoBlockGuard for geographic restrictions
- **WebSocket Encryption**: AES-GCM with runtime key exchange
- **CSP Headers**: Content-Security-Policy via Helmet
- **Body Size Limit**: 1 MB max request body
- **Environment Validation**: Startup validation of required env vars

## Scalability Considerations

1. **Stateless Services**: Authentication and game services are designed to be stateless
2. **Dual MongoDB**: OCI (primary) + Atlas (optional fallback) with separate connection names
3. **Redis Caching**: Implemented via `cache-manager-ioredis-yet` with cache warmer
4. **BullMQ Queues**: Redis-backed job processing for async tasks
5. **WebSocket Scaling**: CompressedIoAdapter with Redis pub/sub for multi-instance support
6. **Load Balancing**: Nginx load balancer for dual BE instances (see `docker-compose.yml`)
7. **OpenTelemetry**: Distributed tracing across services
8. **Prometheus Metrics**: Exposed at `/metrics` endpoint

## Monitoring & Observability

- **OpenTelemetry**: Tracing with MongoDB instrumentation
- **Prometheus**: Metrics collection (exposed at `/metrics`)
- **Grafana**: Dashboard visualization (see `monitoring/grafana/`)
- **Health Check**: `/health` endpoint
- **Custom Logger**: `Arcadeum GamesLoggerService` with request ID traceability

## Deployment

- **Docker**: Multi-service `docker-compose.yml` with Redis, MongoDB, BE (x2 instances), Nginx, Worker
- **PM2**: Process management for production
- **OCI**: Primary cloud deployment
- **Render**: Alternative deployment target
- **CI/CD**: 24 GitHub Actions workflows for automated testing and deployment

---

## Architecture Diagram

```mermaid
graph TD
    %% ====== LAYERS ======
    subgraph "1. Clients"
        A[Web App · Mobile App · Telegram Bot]
    end

    subgraph "2. API Gateway"
        B["REST / WebSocket<br/>CompressedIoAdapter<br/>Helmet · CORS · CSP"]
    end

    subgraph "3. Auth & Security"
        C["JWT + OAuth (Google)<br/>Refresh Token Rotation<br/>CsrfGuard · IpBlockGuard<br/>GlobalThrottlerGuard"]
    end

    subgraph "4. Core Modules"
        D[Games · Auth · Chat · Payments]
        E[Wallet · Economy · Shop · Gems]
        F[Ranking · Leaderboards · Tournaments]
        G[Referrals · Achievements · Battle Pass]
        H[Friends · Clans · Notifications]
        I[Daily Rewards · Daily Challenges · Seasons]
        J[Events · Engagement · Social Rewards]
        K[Announcements · Admin · Support · Bulk Rewards]
    end

    subgraph "5. Game Engines"
        L["IGameEngine Interface<br/>(@arcadeum/games-core)"]
        M[Chess · Checkers · Backgammon · Go]
        N[Critical · Cascade · Hearts · Spades]
        O[Sea Battle · Tic-Tac-Toe · Pachisi]
        P[Glimworm · Cat Dash · Texas Hold'em]
    end

    subgraph "6. Infrastructure"
        Q["Redis Cache<br/>(cache-manager-ioredis-yet)"]
        R["BullMQ Queues<br/>(Async Jobs)"]
        S["Dual MongoDB<br/>(OCI Primary + Atlas)"]
        T["OpenTelemetry<br/>Prometheus · Grafana"]
    end

    %% ====== FLOWS ======
    A --> B
    B --> C
    B --> D
    B --> E
    B --> F
    B --> G
    B --> H
    B --> I
    B --> J
    B --> K

    D --> L
    L --> M
    L --> N
    L --> O
    L --> P

    D --> Q
    D --> R
    D --> S
    D --> T
    E --> Q
    E --> S
    F --> Q
    F --> S

    %% ====== STYLING ======
    style A fill:#e6f7ff,stroke:#1890ff
    style B fill:#e6ffe6,stroke:#52c41a
    style C fill:#fff0f6,stroke:#eb2f96
    style D fill:#fff7e6,stroke:#fa8c16
    style E fill:#fff7e6,stroke:#fa8c16
    style F fill:#fff7e6,stroke:#fa8c16
    style G fill:#fff7e6,stroke:#fa8c16
    style H fill:#fff7e6,stroke:#fa8c16
    style I fill:#fff7e6,stroke:#fa8c16
    style J fill:#fff7e6,stroke:#fa8c16
    style K fill:#fff7e6,stroke:#fa8c16
    style L fill:#f9f0ff,stroke:#722ed1
    style M fill:#f6ffed,stroke:#52c41a
    style N fill:#f6ffed,stroke:#52c41a
    style O fill:#f6ffed,stroke:#52c41a
    style P fill:#f6ffed,stroke:#52c41a
    style Q fill:#f5f5f5,stroke:#d9d9d9
    style R fill:#f5f5f5,stroke:#d9d9d9
    style S fill:#f5f5f5,stroke:#d9d9d9
    style T fill:#f5f5f5,stroke:#d9d9d9

    classDef module fill:#f9f9f9,stroke:#ccc,stroke-width:1px;
    class D,E,F,G,H,I,J,K module
```

> Render this diagram in any Markdown viewer that supports Mermaid (GitHub, VS Code with Mermaid plugin, or [Mermaid Live Editor](https://mermaid.live)).

## Documentation References

- [Games Architecture](../apps/be/src/games/ARCHITECTURE.md)
- [Games Final Architecture](../apps/be/src/games/FINAL-ARCHITECTURE.md)
- [Games Refactoring Plan](../apps/be/src/games/REFACTORING.md)
- [Socket Architecture](./SOCKET_ARCHITECTURE.md)
- [Security](../apps/be/SECURITY.md)
