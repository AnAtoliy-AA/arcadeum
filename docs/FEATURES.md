# Arcadeum Games — Implemented Features

Comprehensive list of all implemented features across the platform.

---

## 1. Games (20+)

### Multiplayer Board Games

| Game        | Players | AI Opponents            | Variants           |
| ----------- | ------- | ----------------------- | ------------------ |
| Chess       | 2       | Easy/Medium/Hard/Expert | Chess960, Timed    |
| Checkers    | 2       | Easy/Medium/Hard/Expert | Standard, Giveaway |
| Backgammon  | 2       | Easy/Medium/Hard/Expert | Standard           |
| Go          | 2       | Easy/Medium/Hard/Expert | 9x9, 13x13, 19x19  |
| Tic-Tac-Toe | 2       | Easy/Medium/Hard/Expert | 3x3 to 9x9         |
| Pachisi     | 2-4     | Easy/Medium/Hard/Expert | Standard           |
| Sea Battle  | 2-6     | Easy/Medium/Hard/Expert | Teams, Solo        |

### Multiplayer Card Games

| Game          | Players | AI Opponents            | Modes                |
| ------------- | ------- | ----------------------- | -------------------- |
| Critical      | 2-5     | Easy/Medium/Hard/Expert | Standard             |
| Cascade       | 2-5     | Easy/Medium/Hard/Expert | Classic, Pure, Speed |
| Hearts        | 4       | Easy/Medium/Hard/Expert | Standard             |
| Spades        | 4       | Easy/Medium/Hard/Expert | Standard             |
| Texas Hold'em | 2-9     | Easy/Medium/Hard/Expert | Standard             |

### Multiplayer Action Games

| Game          | Players | Modes                          |
| ------------- | ------- | ------------------------------ |
| Glimworm      | 2-10    | Classic, Battle Royale, Speed  |
| Cat Dash      | 2-4     | Standard                       |
| Tower Defense | 1-4     | Co-op, turn-based waves (beta) |

### Single-Player Puzzle Games

- Solitaire (Klondike): Turn 1 or Turn 3, a daily deal that is the same for every player each UTC day, and a separate leaderboard for each mode and each daily deal. Cards can be dragged with mouse, pen or touch (valid drop zones highlight, rejected drops snap back, reduced motion respected), as well as tapped, double-tapped to send to a foundation, or played with the keyboard
- Minesweeper (Beginner/Intermediate/Expert)
- Sudoku (Easy/Medium/Hard)
- 2048

### Game Engine Features

- Undo/Take-Back requests (accept/reject)
- Emotes (thumbs up, LOL, thinking, nice, unlucky, RIP)
- In-game chat
- History notes & annotations
- Coach mode / hints
- Chess clock
- House rules

---

## 2. Game Session & Matchmaking

- Room creation with configurable options
- Password-protected rooms
- Quickplay matchmaking (bot matches)
- Matchmaking queue for human opponents
- Room invite codes
- Challenge a friend: opaque, expiring (7 days) share links from the post-game screen that open a landing page (`/{locale}/challenge/{token}`); the friend joins as a guest with one tap, no sign-up; guests are offered sign-up to save results; the registered inviter earns a small, capped coin reward (Admin > Economy) when a registered friend, on a different network, finishes a real game (guest friends and same-network or too-short games earn nothing and suspicious ones are flagged for admins)
- Room kick player
- Room spectator/watch mode
- Room leave
- Rematch system
- AI-vs-AI simulation engine

---

## 3. Social Features

- **Friends System** — send/accept/decline requests, friends list, block users
- **Clans** — create, join, manage gaming clans
- **Chat** — 1-on-1 DMs, group chat, in-game chat, typing indicators, message history
- **Player Profiles** — public profiles at `/players/[id]`, avatars, display names, cosmetic badges
- **Community Hub** — community page, events, game nights

---

## 4. Ranking & Leaderboards

- ELO-based ranked system
- Global leaderboards (cross-game)
- Country/region leaderboards
- Real-time leaderboard updates via WebSocket
- Redis-cached leaderboard data
- Seasonal leaderboard resets

---

## 5. Progression & Rewards

- **Achievements** — unlockable achievements with popups
- **Battle Pass** — seasonal tiered reward progression
- **Daily Challenges** — gameplay challenges with completion tracking
- **Daily Rewards** — streak-based login rewards
- **Today card (home)** — one "what to do today" card: streak counter with a shield explanation (a streak freeze protects the streak once), daily challenge progress with inline claim, a gold Play now button pointing at the next unfinished challenge, and an opt-in daily reminder. The reminder is a promotional push, so enabling it records explicit push marketing consent (Privacy settings) and the `daily_reward_ready` category; the reminder cron skips every user without push consent. Off by default, never pre-checked.
- **Seasons** — time-limited competitive seasons with automated rollover
- **Rewards Hub** — centralized rewards page

---

## 6. Economy & Monetization

- **Gems** — virtual currency for in-game purchases
- **Wallet** — in-game wallet with real-time balance updates
- **Shop** — cosmetics, badges, avatar customizations
- **Payments** — real-money payment processing
- **Solana Pay** — cryptocurrency payments (QR code, wallet integration)
- **Token Page** — market cap, price chart, sparkline visualization
- **Bulk Rewards** — admin mass reward distribution

---

## 7. Tournaments & Events

- Tournament system with brackets
- Tournament notifications (cron-based)
- Public tournament listing
- Admin tournament management
- Time-limited special events
- Event badges
- Scheduled game nights

---

## 8. Real-Time (WebSocket)

- Full-duplex Socket.IO communication
- 6+ dedicated namespaces (games, chat, leaderboards, friends, wallet, clans)
- AES-GCM encryption for all socket messages
- Auto-reconnection with attempt tracking
- Connection status banner
- Live game state synchronization
- Live messaging with typing indicators
- Real-time leaderboard updates
- Live wallet balance updates
- Push notifications (browser + mobile)

---

## 9. Authentication & Security

- Email/password registration and login
- Google OAuth2
- JWT (access + refresh tokens)
- Automatic token refresh
- Password reset via email
- Login lockout (brute-force protection)
- Signup welcome rewards
- Role-based access control (admin/user)
- CSRF protection
- IP blocking
- Geo-blocking
- Rate limiting (global throttler)
- Socket JWT verification
- CORS configuration

---

## 10. Accessibility

- Screen reader support (live regions, route announcer)
- Skip-to-content link
- ARIA labels throughout
- Keyboard navigation for all game boards
- Colorblind modes (Deuteranopia, Protanopia, Tritanopia)
- High contrast mode
- Audio cues for game events
- Music player with playlist controls
- Haptic feedback (mobile)

---

## 11. Internationalization (i18n)

- 5 languages: English, Spanish, French, Russian, Belarusian
- Server-side translations (`getTranslations()`)
- Client-side translations (`useTranslation()`)
- 20+ translation namespaces
- Language switcher UI
- Automatic locale detection and redirect
- Per-locale SEO copy for every page
- Locale-specific URL slugs
- Translation completeness tests

---

## 12. Progressive Web App (PWA)

- Workbox-based service worker
- Web app manifest
- PWA install modal with instructions
- iOS App Store / Google Play download buttons
- Offline fallback page
- Offline mode (cached assets)
- Push notifications
- App update detection

---

## 13. SEO (Google Search)

### Sitemap

- Dynamic sitemap.xml with per-locale entries
- Hand-curated `lastModified` dates (not build-time)
- Per-page priority (1.0 home → 0.3 legal)
- Per-page change frequency
- hreflang for all 5 locales + `x-default`
- Blog posts emitted per-locale
- Private paths excluded

### robots.txt

- Programmatic robots.txt
- Default: allow all, disallow private paths
- Dedicated AI bot rules (see section 14)
- Sitemap reference
- Host directive

### Meta Tags

- 79+ pages with `generateMetadata()`
- Centralized `buildPageMetadata()` utility
- Locale-specific titles and descriptions
- Canonical URLs per locale
- hreflang alternate links
- Search engine verification (Google, Yandex, Bing, Yahoo)

### Open Graph

- Locale-specific OG images with unique color palettes
- 17 game-specific OG images
- Blog post OG images
- Twitter card images (`summary_large_image`, `@_arcadeum_`)

### Structured Data (JSON-LD)

- `Organization` — with founder, logo, social links
- `WebSite` — with SearchAction (sitelinks searchbox)
- `SoftwareApplication` — GameApplication category
- `VideoGame` — for each game detail page (17 games)
- `BlogPosting` — for blog articles
- `BreadcrumbList` — for navigation
- `CollectionPage` — for catalog pages
- `ProfilePage` + `Person` — for player profiles
- `VideoObject` — for YouTube embeds
- `Person` — for founders/authors (E-A-T)

### Noindex Defense-in-Depth

- Meta robots noindex
- `x-robots-tag: noindex, nofollow` header
- robots.txt disallow
- All aligned on private pages (auth, chat, settings, payments, etc.)

---

## 14. AI/LLM Search Optimization

### llms.txt

- `/public/llms.txt` — concise AI-readable site summary
- Platform description, all games with links, features, key pages

### llms-full.txt

- `/public/llms-full.txt` — extended AI documentation
- Detailed game descriptions and rules
- Feature descriptions
- Tech stack details

### AI Bot Crawl Rules (robots.txt)

Dedicated rules for each AI crawler, allowing public content:

- `GPTBot` (OpenAI)
- `ChatGPT-User` (OpenAI)
- `OAI-SearchBot` (OpenAI)
- `Google-Extended` (Google AI)
- `anthropic-ai` / `ClaudeBot` (Anthropic)
- `PerplexityBot` (Perplexity)
- `Bytespider` (ByteDance)
- `Amazonbot` (Amazon)
- `meta-externalagent` / `FacebookBot` (Meta)
- `Applebot-Extended` (Apple)

---

## 15. Analytics & Performance Monitoring

- **Vercel Analytics** — web analytics
- **Vercel Speed Insights** — performance monitoring
- **Plausible / PostHog** — analytics providers (env-gated)
- **Core Web Vitals** — LCP, INP, CLS, FCP, TTFB via `sendBeacon`
- **UTM Attribution** — first-touch + last-touch
- **Funnel Tracking** — Solo and Social conversion funnels
- **Event Tracking** — custom event system
- **API Metrics** — server-side metrics endpoint

---

## 16. Game Visual Themes

- 13 shared visual themes: adventure, cyberpunk, underwater, crime, horror, high-altitude-hike, galaxy, fantasy, western, egypt, steampunk, zen, random
- Theme adapter pattern per game
- Color palettes (primary/secondary)
- WebP background images
- CSS gradients
- Theme selector UI
- Theme persistence (cookies + localStorage)

---

## 17. Admin Dashboard

- User management (list, search, ban, unban, age declaration)
- Moderation queue: reports, decisions, appeals, chat word filter, audit log
- Account deletion requests
- XP backfill (dry run, then apply)
- 24/7 stream control
- Game visibility and configuration
- Game rules
- Economy settings and wallet management
- Gem package management
- Shop item management
- Tournament creation and management
- Payment monitoring
- Announcement system
- IP blocklist management
- Geo-block management
- Bulk rewards distribution
- Platform statistics and metrics

---

## 18. Content & Blog

- 20+ blog posts in up to 5 locales
- How-to-play guides for all 17+ games
- Annotated chess replay analysis
- Patch notes
- Platform statistics
- BlogPosting + HowTo + FAQ schemas
- Related articles (tag-based)
- Reading time and word count

---

## 19. Legal & Platform Pages

- Terms of Service (versioned, with re-acceptance prompt)
- Privacy Policy (legal bases, recipients, regional notices)
- Refund and Withdrawal Policy, Legal Notice, Accessibility Statement
- Legal documents hub, open-source licences page
- DSA contact point and illegal-content report form
- Cookie Policy and cookie consent manager
- Contact page with FAQ
- Help Center
- Support page
- Developers portal
- Community hub
- Public roadmap
- Changelog

---

## 20. Mobile App (React Native / Expo)

- Home, Games, Game Detail, Game Create, Game Rooms
- Chat list and individual chat
- History, Settings, Support, Wallet, Payment
- Auth screens (login, register, OAuth callback)
- Welcome/onboarding screen
- TV Mode (Apple TV / Android TV)
- Haptic feedback
- Push notifications
- Sentry error tracking
- EAS Build configuration

---

## 21. Shared UI Component Library (`@arcadeum/ui`)

63+ components including:

- Layout: PageLayout, Container, Section, Footer, HeroBackdrop
- Data Display: Card, GlassCard, StatTile, TrendPill
- Navigation: ProfileMenu, ModeTab, FilterChip
- Forms: Input, TextArea, Select, Toggle
- Feedback: LoadingState, EmptyState, ErrorState, Skeleton
- Overlay: Modal, ConnectionOverlay
- Media: Avatar, PlayerAvatar, MythicPortrait
- Badges: RoleBadge, StatusBadge, RankBadge, CosmeticBadge
- Game: Game, AnimatedDice, CountdownClock
- Chat: Chat, ChannelTile
- Accessibility: VisionFilters

---

## 22. Infrastructure & DevOps

- **Backend**: NestJS + MongoDB + Redis
- **Frontend**: Next.js App Router (Server Components)
- **Mobile**: React Native / Expo
- **Build**: Turborepo + pnpm workspaces
- **Testing**: Vitest (web), Jest (BE/mobile), Playwright (e2e)
- **Linting**: ESLint + Prettier
- **Git**: Commitlint (Conventional Commits) + Husky + lint-staged
- **CI/CD**: GitHub Actions
- **Containerization**: Docker (web + backend)
- **Storybook**: Component development

---

---

## 23. Recent additions (November to December 2026)

- **Chess**: server-authoritative clocks with millisecond precision, FIDE-correct draws, castling, SAN, takebacks and timeouts, resign confirmation, draw decline, early abort, real game-over reason, history navigation with keyboard, engine aids hidden from seated players, bot search in worker threads, server-validated puzzles, localized square labels and coordinate toggle
- **Tower Defense** (beta): co-op turn-based waves for 1-4 players with bot support, server-authoritative engine, deterministic wave replay on the client, landing page with SEO and OG image, offline entry, leaderboard and stream lists, i18n in all five locales, screen reader announcements for builds and waves, result stats, wave replay pause and 1x/2x/4x speed (remembered), next wave enemy preview, Easy/Normal/Hard difficulty, endless mode, armored and flying enemies, Tesla tower, per-tower target modes, damage numbers, wave banner, invalid placement feedback, synthesized sound effects with a mute toggle, first-game hint, tap-then-confirm placement on touch devices, phone landscape layout, optional auto-start of waves, result screen with enemies defeated, gold spent and a personal best run per mode and difficulty (saved in the browser)
- **Game quality** (December 2026): collapsible How to play panel in every lobby and solo game (5 locales, remembered per device), a one-line hint for each bot level (Easy to Expert), level behaviour tests for Checkers, Sea Battle and Backgammon, 721 offline Lichess (CC0) chess puzzles loaded lazily, localized Checkers board labels, and the promotion checklist in [plans/game-promotion-2026-12.md](plans/game-promotion-2026-12.md)
- **Pachisi**: 2v2 team play, 4th player fix, hints, accessibility and animation polish
- **Arcade Pet**: backend hardening, home booth, away report, accessible modals
- **Home Activity section**: live and recent activity in one feed
- **Rooms**: reworked rooms browser and create-room flow, real roster for started rooms, capacity locked at start
- **Replays**: every recorded move can be stepped through for the 14 replay-enabled engines (Tower Defense records the map, towers, wave, base health and gold per move; the wave itself is a deterministic simulation and shows its outcome, not enemy positions)
- **Post-match**: runs on leave and abandon too, idempotent stats, admin XP backfill for unrewarded live games
- **Economy and payments**: purchases require sign-in, checkout consent, ARC risk acknowledgement, purchase receipts, sanctions geo-block ([ARC_PAYMENTS.md](ARC_PAYMENTS.md))
- **Age policy**: configurable 18+ or teen mode, neutral age gate, restrictions on chat, profile, activity feed and prize tournaments
- **Privacy**: account deletion, personal data export, retention job, marketing consent ([privacy](privacy/account-deletion.md))
- **Moderation**: reports, blocks, sanctions with statements of reasons, appeals, DSA contact point
- **24/7 stream**: stream director, broadcast scenes and admin control
- **Mobile**: neutral age gate, in-app account deletion entry, real-money purchases hidden in native builds
- **Platform**: Node.js 26 LTS, pnpm 10, Next.js 16.5, immutable web releases with rollback ([deploy/web-releases.md](deploy/web-releases.md))

---

_Last updated: December 2026_
