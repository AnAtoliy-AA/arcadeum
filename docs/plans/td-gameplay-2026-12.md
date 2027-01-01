# Tower Defense gameplay upgrade (2026-12)

Goal: make Tower Defense (`tower_defense_v1`, beta) more fun and easier to play, in small PRs, highest player value first. The registry status stays `beta`.

## Audit

Method: read the engine (`packages/games-core/src/games/tower-defense`), the widget and the design spec. This audit is from code, the existing balance simulation and the unit tests; it was not play-tested in a browser.

What the game already has (so it is not on the list): four towers (arrow, cannon with splash, frost with slow, sniper), three upgrade levels, sell with a 60% refund, four enemy types with a boss every fifth wave, three lengths (6 / 12 / 20 waves), bot opponents by difficulty, a range circle on hover and selection, enemy health bars, keyboard and screen reader support, and a deterministic wave replay.

The game is turn-based: players build, then the server resolves the wave and the client replays it. "Real-time" controls therefore apply to the replay, not to the simulation.

### What feels weak

| Area          | Finding                                                                                                                        | Value  | Plan                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------ | -------------------------------------------------------------- |
| Pacing        | The wave replay plays at a fixed speed (up to about 12 s) and can only be skipped, never sped up or paused.                    | High   | PR 1: pause and 1x / 2x / 4x speed, remembered per browser     |
| Planning      | "Next wave: N enemies" tells nothing about what is coming.                                                                     | High   | PR 1: per-type preview (counts by enemy)                       |
| Variety       | Only four enemy types and no counter-play (no armored or flying enemy). Every tower is good against everything.                | High   | PR 2: armored and flying enemies, shaped so towers have roles  |
| Difficulty    | One difficulty per length. No way to make it easier for newcomers or harder for veterans, and no reason to replay after a win. | Medium | PR 3: Easy / Normal / Hard presets                             |
| Targeting     | Towers always shoot the enemy furthest along the path.                                                                         | Medium | Left: needs a tower state field and a replay projection change |
| Result screen | Shows waves survived, towers built, kills. No gold spent, no best run.                                                         | Medium | PR 4: extra stats and personal best                            |
| Phones        | Tiles are about 36 px wide on a 360 px screen, below the 44 px target. Palette buttons are fine.                               | Medium | Left: a confirm step for placement                             |
| Restart flow  | Rematch and post-match already exist through the shared end modals.                                                            | Low    | Nothing                                                        |

### Constraints found

- `simulateWave` is shared by the server, offline mode and the client replay, and the replay page re-runs it from a stored tower snapshot. Any change to enemy stats or the wave composition changes how old recorded waves play out. New state fields must be optional so old rooms and replays still load.
- Frames store an enemy type as an index into `ENEMY_TYPES`, so new types must be appended.
- Solo score sync plausibility (#1863) must be checked before any new score is submitted.

## Delivery

1. Replay speed, pause and next wave preview (this PR).
2. New enemy types and balance check with the bot.
3. Difficulty presets.
4. Result stats and best run.

## Status

| PR  | Scope                                                                                                                      | State                           |
| --- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 1   | Replay pause and speed, next wave preview                                                                                  | see PR list in the final report |
| 2   | Engine: armored and flying enemies, Tesla, targeting, difficulty, endless, stats                                           | see PR list                     |
| 3   | Lobby difficulty and endless, target mode panel, rules text                                                                | this PR                         |
| 4   | Feel and clarity: damage numbers, health colors, wave banner, invalid placement feedback, sound with mute, first-game hint | this PR                         |
| 5   | Phone play: tap then confirm placement, landscape layout, auto-start waves                                                 | this PR                         |

## Adapted items

- **Start next wave early for a gold bonus**: the game is turn-based and has no build timer, so there is no "early" to reward. The Start wave button already starts the wave as soon as every player is ready. Instead, **auto-start** (opt-in, remembered) starts each wave by itself 5 seconds after the previous one; any build, upgrade or sale restarts the countdown, and the first wave always waits.
- **Speed control** applies to the wave replay (the simulation itself is resolved on the server).
- **Volume**: effects are synthesized at one gentle fixed level and follow the global opt-in sound setting; the HUD toggle mutes them.
- **Phone tile size**: 10 columns on a 360 px screen cannot reach 44 px tiles without horizontal scrolling, so placement needs a confirm tap and the confirm and playback buttons are 44 px or larger.
  | 6 | Result screen: enemies defeated, gold spent, best run per mode and difficulty | this PR |

## Not wired on purpose

- **Leaderboard via solo score sync (#1863)**: that pipeline takes client-reported results for solo games and turns them into XP, rating and leaderboard rows after plausibility checks. Tower Defense rooms are server-authoritative (the engine decides the result and XP), so routing a second, client-attested score for the same game would add an XP and leaderboard path the server cannot verify. The personal best per mode and difficulty is therefore kept in the browser only, and the room result keeps feeding the existing leaderboards and post-match XP unchanged.
