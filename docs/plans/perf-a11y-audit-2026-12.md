# Performance and accessibility audit (December 2026)

Scope: home, games list, game landing (tic-tac-toe), rooms, shop, activity, replays, auth, terms and privacy for Lighthouse; the same plus signed-in profile, wallet and settings for axe.

## Method

- Local production build (`next build`, Turbopack) served with `next start`, against the BE with an in-memory MongoDB. Chromium from Playwright, Lighthouse 12 (mobile = default emulation with simulated slow 4G and 4x CPU slowdown, desktop preset). One run per page, so mobile scores carry about +-5 noise.
- Bundle sizes come from `.next/diagnostics/route-bundle-stats.json`, written by `next build`. `ANALYZE=true` (`@next/bundle-analyzer`) does nothing under Turbopack; use `next experimental-analyze -o`.
- axe: `@axe-core/playwright`, tags wcag2a/2aa/21a/21aa/22aa, fails on serious and critical. See `apps/web/e2e/axe-key-pages.spec.ts`.

## Findings (before)

1. Every page ships 1.9 MB of HTML (350 KB gzip). About 255 KB gzip of that is two things:
   - `experimental.inlineCss` put the whole 417 KB stylesheet into the HTML twice (a `<style>` tag and again inside the RSC payload): about 120 KB gzip.
   - `initialMessages` serialises the whole i18n bundle of the locale into every page: 450 KB raw, 134 KB gzip. The `games` namespace (221 KB raw) and `pages` (112 KB raw) are 75% of it.
2. Shared client JS is about 1.15 MB uncompressed on every route (24 chunks present in 90% of routes). The pet companion widget was statically imported in the global shell.
3. CLS: auth 0.79, replays 0.38, rooms 0.33 (desktop), activity 0.10. The shifting node is the footer: when a route swaps its skeleton for real content, a visible footer is pushed down.
4. Mobile LCP is 5 to 6 s on most pages. The LCP element is the cookie consent paragraph (server rendered, by design) and the delay is hydration of the shared JS under 4x CPU slowdown. Home LCP is the hero image.
5. Accessibility (axe, serious):
   - `color-contrast`: brand `primary` is dark so white-on-primary buttons pass, but it was also used as text on dark backgrounds (3.55:1 in the default teal dark theme). Status colours and hard-coded pale colours failed on light themes.
   - `label-content-name-mismatch` on every page (pet "Register" button) and on the activity game filter (Select).
   - `definition-list` (game landing facts), `scrollable-region-focusable` (settings downloads list).
6. Lighthouse SEO 69 on rooms, shop and auth is intentional (private pages are noindex).
7. Static assets: `/_next/static` is already immutable-cached; fonts are self-hosted and preloaded.

## Changes

| Change                                                                                                                                                           | Effect                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `inlineCss: false`                                                                                                                                               | HTML 349 KB -> 161 KB gzip per page; CSS is a cacheable external file                           |
| Pet widget loaded with `next/dynamic` (`ssr: false`)                                                                                                             | First-load JS -134 KB uncompressed on every route (home 1318 -> 1185 KB, terms 1155 -> 1020 KB) |
| `.layout-main { min-height: 100svh }`                                                                                                                            | CLS 0 on all re-measured pages (auth 0.79 -> 0, replays 0.38 -> 0, rooms 0.33 -> 0)             |
| Text-safe tokens `primaryFg`, `successFg`, `warningFg`, `errorFg`, `infoFg`, `goldFg` in every theme (unit tested at 4.5:1) used for text colour classes         | Default dark theme: no serious axe violations on the key pages                                  |
| `Select` accessible name includes the visible value; pet register button named by its visible text; hero facts `dl` structure; settings downloads list focusable | `label-content-name-mismatch`, `definition-list`, `scrollable-region-focusable` gone            |
| Badge, ErrorState, FormGroup and friends made light-theme aware                                                                                                  | Fewer light-theme contrast failures                                                             |

## Results (before -> after, local, single runs)

| Page                | Performance | Accessibility | CLS            | LCP ms       | Transfer KB  |
| ------------------- | ----------- | ------------- | -------------- | ------------ | ------------ |
| mobile home         | 76 -> 78    | 100 -> 100    | 0 -> 0         | 5651 -> 5189 | 1221 -> 1029 |
| mobile games        | 75 -> 76    | 100 -> 100    | 0 -> 0         | 5484 -> 5574 | 1263 -> 1073 |
| mobile ttt-landing  | 75 -> 79    | 93 -> 100     | 0 -> 0         | 5793 -> 4884 | 1382 -> 1206 |
| mobile rooms        | 75 -> 81    | 100 -> 100    | 0 -> 0         | 6158 -> 4471 | 1168 -> 971  |
| mobile shop         | 72 -> 81    | 100 -> 100    | 0 -> 0         | 6464 -> 4737 | 1668 -> 991  |
| mobile activity     | 73 -> 81    | 100 -> 100    | 0.102 -> 0     | 6161 -> 4745 | 1155 -> 962  |
| mobile replays      | 59 -> 81    | 96 -> 100     | 0.381 -> 0     | 5351 -> 4738 | 1141 -> 948  |
| mobile auth         | 54 -> 81    | 100 -> 100    | 0.79 -> 0      | 5342 -> 4662 | 1198 -> 1005 |
| mobile terms        | 92 -> 81    | 100 -> 100    | 0 -> 0         | 2936 -> 4661 | 1142 -> 951  |
| mobile privacy      | 79 -> 81    | 100 -> 100    | 0 -> 0         | 4953 -> 4734 | 1143 -> 952  |
| desktop home        | 97 -> 99    | 100 -> 100    | 0.004 -> 0.003 | 1232 -> 991  | 1579 -> 1383 |
| desktop games       | 99 -> 99    | 100 -> 100    | 0 -> 0         | 1025 -> 971  | 1787 -> 1597 |
| desktop ttt-landing | 98 -> 99    | 93 -> 100     | 0 -> 0         | 1080 -> 948  | 1719 -> 1539 |
| desktop rooms       | 82 -> 99    | 100 -> 100    | 0.33 -> 0      | 1025 -> 1041 | 1511 -> 1314 |
| desktop shop        | 94 -> 98    | 100 -> 100    | 0 -> 0         | 1582 -> 1081 | 1698 -> 1357 |
| desktop activity    | 97 -> 99    | 100 -> 100    | 0.013 -> 0     | 1297 -> 946  | 1498 -> 1306 |
| desktop replays     | 99 -> 99    | 96 -> 100     | 0.034 -> 0     | 1040 -> 930  | 1484 -> 1292 |
| desktop auth        | 76 -> 99    | 100 -> 100    | 0.587 -> 0     | 1012 -> 929  | 1540 -> 1348 |
| desktop terms       | 100 -> 99   | 100 -> 100    | 0 -> 0         | 574 -> 931   | 1500 -> 1309 |
| desktop privacy     | 100 -> 99   | 100 -> 100    | 0 -> 0         | 815 -> 906   | 502 -> 1295  |

## Known gaps and what is left

- Light themes: the contrast gaps are closed, see Follow-up 4 below. `LIGHT_THEME_GAPS` no longer exists in the axe spec; every key page is enforced in every theme pair.
- The i18n payload (134 KB gzip per page) is the largest remaining HTML cost. Fixing it needs per-route namespaces (a scoped provider) so `games` and `pages` are sent only where client components read them. Not attempted: every client `t()` call site would need checking in 5 locales.
- Mobile LCP is still about 4.5 s in the slow-4G lab profile, bound by hydration of about 1 MB of shared JS. Next candidates: socket registry and `RootModals` hosts on static pages, header notification code.
- Not measured: INP (needs field data; Vercel Speed Insights is installed), the signed-in game board, keyboard play and `aria-live` move announcements for boards, touch target sizes, 200% zoom.
- No CI performance gate was added: single Lighthouse runs vary by several points, so a gate would be flaky. A per-route first-load JS budget read from `route-bundle-stats.json` is the stable option once the numbers settle.

## Follow-up 1: per-route translations (PERF-A11Y-2)

The root layout used to serialise the whole i18n bundle (450 KB raw) into every page. It now serialises a shell bundle and routes add what they read (`apps/web/src/shared/i18n/scope.ts`, `RouteMessages.tsx`):

- `games`: shared keys (lobby, create, landing, ...) plus `name`, `description` and `summary` of each game stay in the shell. The rest of a game (`chess_v1.landing`, `rules`, ...) and the card `table` namespace come from a segment `layout.tsx` (`<RouteMessages games={['chess_v1']}>`). Room, results, replay, offline and challenge routes use `games="all"`.
- `pages`: only keys read by client components that are mounted on many routes stay in the shell (see `SHELL_PAGES_KEYS`). `admin*`, `blog`, `community`, `cookies`, `help`, `leaderboards`, `rewards`, `roadmap` and `changelog` come from their segment layout.
- `seo` is read on the server only and is no longer serialised. Stream scenes keep the full bundle.
- Safety net: when a client `t()` call misses a key in `games` or `pages`, the provider loads the full bundle once (`ensureFull`), so a missed scope costs a short flash and never a broken page. Add a scope to the segment layout when you see it.

Verification: server-rendered text of 65 routes in `en` and `ru` (about 130 pages: home, games, 20 game landings, auth, shop, rooms, legal pages, ...) was extracted from a build with the full bundle and from a build with the shell bundle and compared: no differences. Not covered: routes that need a signed-in user or live rooms (rooms/[id], results, replay, admin pages); they use `games="all"` or the fallback.

| Page (mobile Lighthouse, 2 runs each, local) | HTML gzip before -> after | Transfer KB before -> after | FCP ms before -> after       | LCP ms before -> after       |
| -------------------------------------------- | ------------------------- | --------------------------- | ---------------------------- | ---------------------------- |
| home                                         | 182 -> 96 KB              | 1082 -> 915                 | 2255 -> 1660 to 1800         | 5418 to 5758 -> 5565 to 7165 |
| tic-tac-toe landing                          | 179 -> 103 KB             | 1264 -> 1107                | 2105 to 2254 -> 1955         | 5116 to 5120 -> 5493 to 5501 |
| rooms                                        | 161 -> 74 KB              | 1017 -> 850                 | 1953 to 2105 -> 1654 to 1804 | 4734 to 4808 -> 4432 to 4435 |

HTML shrinks by 45 to 55% and first paint improves by about 400 ms. LCP does not move on home and the game landing (within the +-10% noise of single local runs): it is bound by hydration of the shared JS, which this change does not touch.

## Follow-up 4: light theme contrast (LIGHT-THEME)

All entries of `LIGHT_THEME_GAPS` were fixed and the list was removed from `apps/web/e2e/axe-key-pages.spec.ts`, so CI now enforces chess, game create (light and dark), shop, replays, auth forgot, cookies, leaderboards, help, profile, wallet (light and dark), settings and the neonLight game landing.

Causes and fixes (tokens and shared components, no per-page overrides):

| Cause                                                                                                                                                  | Fix                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hard-coded dark-theme text colours (`text-amber-300`, `text-cyan-400`, `#f472b6`, `rgba(180,180,200,.7)`, `rgba(255,255,255,.6)`, `opacity-[.6]` text) | `goldFg`, `primaryFg`, `textSecondary`, `color` tokens. New token `accentFg` (pink, tested at 4.5:1 in every theme) in `themeDefinitions.ts` and `tokens.scss`                                                                                                     |
| Tier colours (rank badges, reward ladder) used as raw accent hues                                                                                      | Text is `color-mix(in srgb, <accent> 35%, var(--color))`, border and fill keep the pure accent                                                                                                                                                                     |
| Dark-only shared components: `TableOfContents`, `EnergyBar` value label, `MythicSpotlight`, player avatar disc and card                                | `TableOfContents` uses glass tokens; `EnergyBar` label sits on a pill; `MythicSpotlight` is a dark card that re-scopes its text tokens; avatar disc and card chrome use an opaque slate base instead of 55% alpha (light initials on a light page were unreadable) |
| neonLight `primary` `#0891b2` with white text (3.7:1)                                                                                                  | `primary` `#0e7490`, gradient `#155e75` to `#0e7490`; tealLight gradient end `#0d9488` to `#0f766e`. New unit test: `primaryText` on the filled colours of all light themes is >= 4.5:1                                                                            |
| Game create gold accent used as text on light                                                                                                          | `--gc-accent-text` (`goldFg`) for the room badge, change link, disclosure and required star; the scrollable summary rail is focusable and named                                                                                                                    |
| Disabled catalog cards dimmed with `opacity-70` (text fails)                                                                                           | `saturate-50` instead                                                                                                                                                                                                                                              |
| Shop hero and stage used 55 to 85% alpha dark panels over a light page                                                                                 | Opaque panels                                                                                                                                                                                                                                                      |

Axe spec changes: results include the failing node's colours and ratio (`failureSummary`), and the scan first waits for finite CSS transitions and animations and, on `/en/games`, scrolls through the page so `content-visibility: auto` cards are rendered. Without that, axe sampled half-faded theme transitions (contrast 1.15) and flaked.

Not covered: the wallet page failure in the default dark theme that the earlier audit saw only in CI could not be reproduced locally with a live backend and mocked session (it passes), and it is now enforced; if it comes back in CI the failing nodes are printed with their colours. The sticky play bar on game landings and the featured game cards on home still need a separate a11y pass (name mismatch and fade-in contrast when scrolling); they were not part of the gap list.

## Follow-up 3: game boards for keyboard and screen readers (PERF-A11Y-3)

Shared pieces already existed (`useBoardKeyboardNavigation`, `LiveRegion` in `apps/web/src/shared/lib/a11y.tsx`, `BOARD_CELL_FOCUS_CLASS`). This pass fixes the gaps found on tic-tac-toe and chess.

- **Tic-tac-toe**
  - Taken cells were `disabled` buttons, so arrow-key navigation could not move onto or past them and a screen reader skipped their mark. They now use `aria-disabled` and stay focusable; Enter/Space on a taken cell or out of turn does nothing.
  - The grid is navigable even when it is not your turn (read-only browsing); only activation is guarded.
  - Cell names are localized (`games.tic_tac_toe_v1.a11y.cellEmpty` / `cellMark`, 1-based "Row 2, column 2: empty"), and the board has a localized description with the key hints.
  - Cells sit in `role="row"` wrappers (`display: contents`) so the grid has a valid ARIA structure.
  - The live region now says what happened ("Bot 1 played O on B2. Your turn", "You won!"). The move is derived on the client by diffing the board (`lib/moveAnnouncement.ts`), so engines and the BE are unchanged. Joining a game in progress stays silent, and the infinity board growing is not mistaken for a move.
  - `prefers-reduced-motion` disables the mark pop, winning pulse and highlight pulse.
- **Chess** already had roving focus, square labels and reduced-motion handling. Added the move to the live region ("Bot 1 played Nf6. Check"), via `useChessA11yAnnouncement`; the notation is filled in when the server confirms an optimistic move.
- **Focus ring**: `BOARD_CELL_FOCUS_CLASS` used `outline-solid`, which does not exist in Tailwind 3, so the ring fell back to the browser default style. It is now `outline` (solid, 2px, `--primary`) on tic-tac-toe, chess and checkers.
- **Tests**: unit tests for the move diffing and phrases, and two Playwright specs with a mocked socket: `board-keyboard-tic-tac-toe.spec.ts` (a full game against a scripted bot using only the keyboard, including arrowing over taken cells and the win announcement) and `board-keyboard-chess.spec.ts` (select, deselect, move e2 to e4, hear the move).

- **Checkers**: cells are `role="gridcell"` (were `button`) with `aria-disabled`, the board stays browsable out of turn, transitions are `motion-safe`, and the live region announces moves ("Bot 1 moved c3 to d4 and captured 1") derived from a board diff (`lib/moveAnnouncement.ts`). Spec: `board-keyboard-checkers.spec.ts` (uses the shared `e2e/fixtures/board-game-room.ts` helper).

- **Sea battle**: removed the window-level key handler (`useKeyboardNavigation`, arrows/WASD plus Enter on the whole page). It ran next to the grid's own roving focus, so Enter fired twice and Space/Enter on any focused button on your turn fired a shot. The opponent grids now use only the roving focus, stay browsable out of turn, and have localized names ("Bot 1's board", "c3, miss"; `games.sea_battle_v1.a11y`). The live region announces what happened ("Shot at c3 on Bot 1's board: miss. Your turn", "A ship on ... board was sunk") from a snapshot diff (`lib/shotAnnouncement.ts`). Also added the missing `table.lobby.players` key that the shared lobby config reads. Spec: `board-keyboard-sea-battle.spec.ts`.

- **Go**: intersections had no accessible name and taken points were `disabled` buttons. They now have localized names ("D4: black stone", "ko" points flagged; columns skip I as in the visible labels), `aria-disabled` instead of `disabled`, the board stays browsable out of turn, the "Self-capture!" and "Capture N" hover hints are localized, pulses and transitions are `motion-safe`, and the live region announces the stone placed and any captures ("Bot 1 played white at D4 and captured 2. Your turn"). Spec: `board-keyboard-go.spec.ts`.

- **Backgammon**: points had no role or name. They are now `gridcell`s in a `grid` with rows, named ("Point 24: 2 of your checkers", plus "selected" and "legal move, hits a checker" while choosing a destination), and the board is browsable out of turn. The global Space shortcut (play the only legal move) no longer fires when focus is on a point, the bar, the bear-off zone or a button, where it used to double-handle. The "Roll Dice" label is localized and animations are `motion-safe`. The live region announces rolls and moves ("Bot 1 rolled 3 and 5", "You moved a checker from 24 to 21 and hit a checker"). Spec: `board-keyboard-backgammon.spec.ts`.

- **Pachisi** already had named token buttons, roll/capture/home announcements and arrow cycling between movable tokens. Fixed the window-level Space shortcut (pass turn, or move the only movable token): it ignored only text inputs, so Space on a focused Leave or Rules button passed the turn instead of pressing the button; it now ignores any focused button, link or select. Token buttons get the shared board focus ring and `motion-safe` transitions. Spec: `board-keyboard-pachisi.spec.ts`.

Not done yet: the solo puzzle boards (minesweeper, sudoku, 2048, solitaire, chess puzzles) and tower defense have grids and labels but no move announcements or keyboard specs yet.

Not done yet (next PRs): the same pass for go, backgammon, pachisi and the other grid boards.

Not done yet (next PRs): the same pass for checkers, go, sea battle, backgammon and the other grid boards; the move announcement for those. Checkers, go and backgammon already use the shared keyboard hook.

## Follow-up 2: shared JS and mobile layout (PERF-MOBILE)

### Shared JS (first-load) analysis

Method: `productionBrowserSourceMaps: true` on a throwaway build, then summing `sourcesContent` per package and per source file over the `firstLoadChunkPaths` of `/[locale]` in `.next/diagnostics/route-bundle-stats.json` (`next experimental-analyze` writes a binary format that is harder to script). Sizes below are original source bytes, so they rank modules but are about 2.5x the minified size.

- Framework (`next` client + `react-dom` + RSC runtime): about 1.7 MB of the 3.4 MB of source in the home first-load set (about half of the minified bytes). Not reducible by app code.
- Already lazy: analytics and Speed Insights (`next/dynamic`), pet widget, root modals, consent settings dialog. Sentry has no client SDK (plain `fetch` reporter, 10 KB source). No wallet/Solana adapters, charts or stream widgets are in the shared set.
- `@arcadeum/ui` had no `sideEffects` field, so the bundler kept every re-exported module that any import chain touched (`BoardDiagram`, `AnimatedDice`, `PracticeDrillBoard`, `MultiSelectDropdown`, ...). Declaring `"sideEffects": ["**/*.css", "**/*.scss"]` lets Turbopack drop unused modules.
- Header: `MobileMenu` and `LiveActivityPopover` render nothing until opened, and the PWA install modal/banner and the offline prompt only appear after a trigger. All are now `next/dynamic` (`ssr: false`).
- Still in the shared set and left alone: `socket.io-client` (about 95 KB source, imported synchronously by about 50 modules), header `ProfileMenu` (desktop only but part of the layout shift budget), session store and API client.

| Route first-load JS (uncompressed) | before  | after          |
| ---------------------------------- | ------- | -------------- |
| home `/[locale]`                   | 1213 KB | 1039 KB (-14%) |
| rooms                              | 1032 KB | 855 KB (-17%)  |
| tic-tac-toe landing                | 1203 KB | 1068 KB (-11%) |
| terms                              | 1031 KB | 832 KB (-19%)  |

### Lab measurement (mobile Lighthouse, local, median of 3, no BE)

| Page                | LCP ms before -> after                | FCP ms       | TBT ms            | Perf           |
| ------------------- | ------------------------------------- | ------------ | ----------------- | -------------- |
| home                | 5562 -> 5134                          | 1803 -> 1810 | 51 -> 155 (noisy) | 78 -> 78       |
| tic-tac-toe landing | 4817 -> 4610                          | 1954 -> 1960 | 94 -> 263 (noisy) | 80 -> 77       |
| rooms               | 4508 -> 4119                          | 1803 -> 1506 | 93 -> 116         | 83 -> 85       |
| terms               | 4359 -> 4180 (4060 in a quiet re-run) | 1804 -> 1654 | 32 -> 35          | 84 -> 83 to 86 |

LCP improves 4 to 9%. TBT varied between runs on the busy machine (a quiet re-run of the new build gave 31 to 52 ms on terms and home), so treat TBT as unchanged.

Why LCP stays near 4 s: on non-home pages the LCP element is the SSR cookie banner paragraph. In a real (unthrottled) Chromium it is painted at the same time as the first contentful paint (LCP = FCP = 172 ms in a trace with a 4x CPU throttle), so real users do not wait for hydration. Lighthouse's simulated LCP is derived from the request graph and scales with the JS bytes in flight, which is why it still tracks bundle size. The next real cuts are `socket.io-client` (lazy connection after idle) and the home-only components that get hoisted into the shared chunk. INP is a field metric; Vercel Speed Insights collects it.

## Follow-up 5: solo puzzle games

Keyboard and screen reader support for Minesweeper, Sudoku, 2048 and the chess puzzles is described in [puzzle-games-a11y-2026-12.md](./puzzle-games-a11y-2026-12.md).

### Touch targets and 320px reflow

Measured with a Playwright script on a production build (390px and 320px, touch emulation): every visible `a`, `button`, `input` and `[role=tab]` below 44px in either direction. Fixed on phones (`max-sm:` and `@media (pointer: coarse)`, desktop density is unchanged):

- `@arcadeum/ui`: Button `sm` and `auto` (36px -> 44px), chip variant (28px -> 44px), `Select` and `MultiSelectDropdown` `sm`/`md`, `SearchInput` `sm`, `FilterChip` (`min-h-11`), footer social icons (40px -> 44px). Modal close buttons and the chat send button use Button `sm`, so they follow.
- Header: logo link (32px -> 44px), live pulse badge (36px -> 44px), mobile menu login button (was squeezed to 26px by `flex-col` shrinking; now `shrink-0`).
- Pages: game card offline badge, games and rooms filter pills, participation menu, shop top-up and rewards CTA, auth password toggle, remember me, forgot password and magic link, daily reward CTA, game landing section nav, breadcrumbs, live stats pills and theme switcher, replay filters, leaderboard scope tabs and climbers rail, legal table of contents rows, pet companion trigger.
- Reflow: `/en/leaderboards` scrolled horizontally at 320px by 32px (`min-w-[360px]` podium, `min-w-[280px]` rails and a non-wrapping squad row). Those minimum widths now apply from `sm` up, and cards take the full row below it.
- Not changed: the home carousel position dots (21x4, decorative pagination that is also reachable with the arrows and swipe), the board diagram cells on the chess landing (illustration, not controls) and inline text links inside paragraphs (WCAG 2.5.8 inline exception).

`apps/web/e2e/mobile-layout.spec.ts` gates this: no horizontal scroll at 320px on 13 key pages, no horizontal scroll with text enlarged to 200% on 4 pages, primary controls at least 44px on 7 pages, the mobile menu and a game dialog. Not covered: signed-in chat and room screens (they need a live room), browser zoom at 200% (320px reflow is the stricter check, 400% zoom of a 1280px window is 320 CSS px).
