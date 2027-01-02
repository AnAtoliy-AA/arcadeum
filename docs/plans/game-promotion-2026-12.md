# Game promotion readiness (December 2026)

Status ladder in `apps/web/src/features/games/registry.ts`: `experimental` -> `beta` -> `active`.
This document is the checklist for the owner. **Nothing here flips a status.** After soak time, promote
with the one-line change shown per game.

How this was checked: code, unit and e2e specs in the repository, plus the new tests added with this
document. Live play on a phone, in a real browser and with real users was **not** exercised from this
workspace; those items are marked "verify by hand" and are what soak time is for.

## Checklist used for every game

| Item                      | What "pass" means                                                              |
| ------------------------- | ------------------------------------------------------------------------------ |
| Rules complete and tested | Engine spec covers the rules; no known open rule bug                           |
| Bot levels                | Easy / Medium / Hard / Expert behave differently and each has a test           |
| Replays (#1774)           | Game has a replay projection (`packages/games-core/src/replay`) and a viewer   |
| Post-match XP and stats   | Shared session pipeline (#1673, #1776): idempotent stats, XP on completion     |
| Phone usability           | Board fits 390px wide, touch targets at least 44px, no horizontal scroll       |
| Board accessibility       | Keyboard navigation, readable labels, localized screen reader text             |
| Landing page              | `/games/<slug>` with SEO, FAQ and play buttons in 5 locales                    |
| How to play               | Collapsible panel before the first move, rules in 5 locales (added in this PR) |
| Known bugs                | None open that blocks a fair match                                             |

Replays exist for 14 engines: tic-tac-toe, chess, checkers, go, sea battle, backgammon, pachisi, cat dash,
critical, cascade, hearts, spades, Texas Hold'em and Tower Defense. Glimworm and the four solo games have none.
Solo games are single player and report to the solo leaderboards instead of the match history.

## Verdicts

### Chess (`experimental`) - ready to promote to `beta`

- Rules: complete (castling, en passant, promotion, draws, Chess960 and 5 variants, clocks). 15 backend specs,
  68 web unit tests, 12 e2e specs.
- Bots: 20 personalities plus the lobby levels; Stockfish 19 for hints and analysis; level tests in
  `chess-bot.service.spec.ts`.
- Replays: yes. Post-match XP and stats: yes (shared pipeline).
- Premove: already shipped (`useChessPremoves`). Board has keyboard input (`ChessKeyboardInput`), labelled
  squares and a localized promotion dialog.
- New in this work: 721 offline puzzles (see below), localized puzzle theme chips, localized piece rules text,
  How to play panel.
- Not done, listed for the owner: **rematch colour swap** (the new room seats the host first, so the colour
  order is decided by seat order in `games.rematch.service.ts` and room membership; swapping safely needs a
  rematch-room change plus a test with real sockets) and **Chess960 bot** (the bot searches legal moves, but
  the opening book assumes the standard start; confirm bot play in a Chess960 room by hand before advertising it).
- Verify by hand during soak: a full game on a phone, a timed game to flag, one resignation and one draw offer.

One-line change:

```ts
// registry.ts, chess_v1
status: 'experimental',  ->  status: 'beta',
```

### Checkers (`experimental`) - ready to promote to `beta`; blocked for `active` by one test

- Rules: forced captures, multi-jump, king promotion and variants (`checkers.engine.spec.ts`,
  `checkers-variants.spec.ts`, 600+ lines of specs).
- Bots: all levels have a depth and a noise rate. New tests: easy plays a random move on a low roll, medium
  avoids a one-move blunder, hard and expert never play a random move, expert takes the longest chain.
- Replays: yes. XP and stats: yes.
- Accessibility fixed here: square labels were English only ("empty", "king"); they are now localized and
  announce "selected". The board already had keyboard navigation.
- Blocker for `active`: only one e2e spec exists (weekly cup UI). Add a gameplay e2e (start vs bot, make a
  capture, finish) before the last promotion.

One-line change:

```ts
// registry.ts, checkers_v1
status: 'experimental',  ->  status: 'beta',
```

### Tower Defense (`beta`) - blocked

- Rules, bot (3 tiers) and service have specs (5 backend, 4 web).
- Replay projection: **done** (`projectTowerDefense`, a `tower_defense` snapshot per move: towers, wave, base health,
  gold and kills per player, last wave outcome; the viewer has a map board). Tested with a real bot-played game
  fixture. Enemies are not stored per step (the wave is a deterministic simulation resolved in one `end_turn`),
  so a replay shows the wave result, not enemy movement.
- Gameplay e2e: **done** (`apps/web/e2e/tower-defense-gameplay.spec.ts`, chromium, mocked socket with real engine
  states): picks a tower and places it with the mouse, places another with the keyboard (roving focus, Enter), ends
  the turn, sees the wave summary, reaches the defeat and victory screens with the new stats grid (waves survived,
  towers built, kills) and checks that the profile (XP) is re-read on game end. Also covers phone width (390px, no
  horizontal scroll, palette buttons at least 44px high) and the stream scene.
- Accessibility: the map grid now has real `row` elements, and a live region announces your builds, upgrades and
  sales, the wave result (defeated, base health), your turn and the final result (5 locales).
- Gameplay shorts entry (`scripts/shorts-factory/gameplay.js`, `tower-defense`): its selectors (`td-board`,
  `td-end-turn`, `td-palette-*`, `td-tile-*`) all exist and are exercised by the e2e above, and the stream scene
  (`/stream/{roomId}`) renders the board inside the 16:9 capture. **Not verified**: a real shorts render (needs the
  bot account, ffmpeg and a running stack) and a real `stream-director` run; the stub director was not run.
- Phone usability: board fits 390px with no horizontal scroll (e2e). A real-device pass is still owed.
- Gameplay upgrade (`docs/plans/td-gameplay-2026-12.md`): replay pause and speed, next wave preview, armored and flying enemies, Tesla tower, target modes, Easy/Normal/Hard, endless mode, damage numbers, wave banner, sound with mute, first-game hint, tap-then-confirm placement on phones, landscape layout, auto-start waves and a richer result screen with a personal best. Balance is now checked by simulated bot runs per difficulty. Landing copy (5 locales) mentions the new towers, modes and difficulties. The registry status stays `beta`.
- Remaining before `active`: a manual phone pass (the tap-then-confirm flow and the landscape layout are unit tested but not run on a real device), soak time and a look at the new balance by the owner.

### Beta games, quick table

| Game        | Tests (BE / web / e2e) | Bot levels                                  | Replay | Verdict                                                          |
| ----------- | ---------------------- | ------------------------------------------- | ------ | ---------------------------------------------------------------- |
| Sea Battle  | 8 / 15 / 20            | easy, medium, hard, expert (new test added) | yes    | Ready for `active`; verify team mode on a phone                  |
| Pachisi     | 4 / 12 / 6             | easy, medium, expert                        | yes    | Ready for `active`                                               |
| Cascade     | 4 / 5 / 2              | mistake rate per level (tests exist)        | yes    | Ready for `active`                                               |
| Tic-Tac-Toe | 4 / 2 / 0 own          | easy, medium, hard, expert (tests exist)    | yes    | Ready for `active` after one e2e                                 |
| Go          | 2 / 3 / 3              | easy, medium, hard/expert                   | yes    | Needs more engine specs (scoring edge cases) before `active`     |
| Hearts      | 5 / 2 / 1              | easy, medium, hard                          | yes    | Ready for `active` after soak; hard and expert are the same tier |
| Spades      | 3 / 2 / 1              | easy, medium, hard                          | yes    | Ready for `active` after soak; hard and expert are the same tier |
| Glimworm    | 13 / 3 / 1             | bots yes                                    | no     | Blocked: no replay, no level tests                               |
| Solitaire   | 0 / 5 / 0              | none (solo)                                 | n/a    | Ready after soak; solo games rely on the solo leaderboard        |
| Minesweeper | 0 / 2 / 0              | difficulty is the board size                | n/a    | Ready after soak                                                 |
| Sudoku      | 0 / 2 / 0              | difficulty is the puzzle grade              | n/a    | Ready after soak                                                 |
| 2048        | 0 / 2 / 1              | none (solo)                                 | n/a    | Ready after soak                                                 |

Notes:

- Backgammon is already `active`. Its bot had only "easy = random, everything else the same". It now has a mistake
  rate per level (easy always random, medium 15%, hard 3%, expert 0%), and coach hints force expert so hints do
  not change.
- "Ready" above means "no code blocker found"; it does not replace the soak time or a manual phone pass.

## Practice levels

Every lobby with bots shows **Easy, Medium, Hard, Expert** (`LobbySetupSection`) and, new, a one-line hint
under the selector that says what changes ("Often misses good moves", "Rarely makes mistakes"). The hint text
is in 5 locales (`games.lobby.difficultyHint*`). Stored legacy levels (beginner, strong, master and so on) map
onto the nearest of the four.

Level behaviour tests (all deterministic through a mocked random roll):

| Game        | Test file                                                        | What is proven                                                   |
| ----------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- |
| Checkers    | `apps/be/src/games/checkers/checkers-bot-difficulty.spec.ts`     | Easy can play a random move, hard/expert never do, expert chains |
| Sea Battle  | `apps/be/src/games/sea-battle/sea-battle-bot-difficulty.spec.ts` | Medium to expert always finish a hit ship; easy usually does not |
| Backgammon  | `apps/be/src/games/backgammon/backgammon-bot.service.spec.ts`    | Mistake rate falls with level, expert always takes the hit       |
| Tic-Tac-Toe | `tic-tac-toe-bot-difficulty.spec.ts` (existing)                  | Expert wins and blocks                                           |
| Cascade     | `cascade-bot-difficulty.spec.ts` (existing)                      | Mistake rate per level                                           |

Games with only three real tiers (Hearts, Spades) show four buttons; Hard and Expert are the same play today.
Adding a distinct Expert there needs card counting, which is not a cheap change.

## Chess puzzles

- Source: Lichess puzzle database, **CC0** (public domain), checked on database.lichess.org on 2026-12-27.
- 721 puzzles, ratings about 600 to 2700, themes: mate in 1, 2 and 3, forks, pins, back rank mate, skewers,
  deflection, smothered mate, sacrifices, endgames. Built by `scripts/build-lichess-puzzle-bank.ts`, which replays
  every line through the game engine, so each puzzle is legal from its FEN.
- Stored as compact JSON (80 KB) in `apps/web/src/features/chess/data/`, loaded lazily on first use. No runtime
  call to Lichess or any other API.
- Used when the server has no puzzle for the request (server puzzles stay primary), for the daily puzzle
  fallback (rotates through the bank, one per UTC day, ratings 800 to 1800) and for Puzzle Rush and duels.
- Puzzle rating progression already exists (`puzzle-rating.ts`, rating chart); the daily puzzle and streak
  already exist. The theme chips are now localized and include "Mate in 3".
- To seed the same puzzles into the server database, convert the JSON with the existing seed script format
  (`scripts/seed-chess-puzzles.mjs`); this was not run because it writes to a database.

## One-line promotion changes (for the owner, after soak)

```diff
- chess_v1:      status: 'experimental'
+ chess_v1:      status: 'beta'
- checkers_v1:   status: 'experimental'
+ checkers_v1:   status: 'beta'
```
