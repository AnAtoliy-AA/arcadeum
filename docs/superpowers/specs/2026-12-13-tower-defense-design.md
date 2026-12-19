# Tower Defense (`tower_defense_v1`) - design

## Summary

Co-op, turn-based tower defense for 1-4 players on a fixed 10x7 map. Players take
build turns in sequence; when the last living player ends their turn the server
resolves the wave with a deterministic simulation. The team wins by surviving
every wave of the chosen mode and loses together if the shared base falls.

Decided with the requester: **turn-based waves, co-op, 1-4 players, survive N waves.**

## Why turn-based

The session engine contract is `executeAction(state, action, ctx, payload)`.
Real-time tower defense would need a tick engine (like Glimworm), which is
excluded from AI-vs-AI and offline mode. A turn-based design reuses the whole
pipeline: gateway, bot service, AI-vs-AI spectating, offline play, rematch.

## Rules

- Map: 10x7, one winding path (28 cells) from spawn to base. Towers go on any
  free non-path tile.
- Modes (`options.mode`): `quick` 6 waves, `classic` 12, `marathon` 20.
- Start: 120 gold per player, base health 20.
- Turn actions: `place_tower`, `upgrade_tower` (own towers, max level 3),
  `sell_tower` (60% refund), `end_turn`, `forfeit`.
- Round: every living player ends their turn once; the opener rotates each round.
- Waves: deterministic composition (grunts, runners from wave 2, tanks from
  wave 3, a boss every 5th wave). Enemy hit points grow with the wave
  (linear + quadratic term) and slightly with party size.
- Kills pay the tower owner; everyone gets a clear bonus per wave.
- Result: victory for all living players, or defeat for everyone (never a draw).

| Tower  | Cost | Range | Damage | Cooldown | Notes         |
| ------ | ---- | ----- | ------ | -------- | ------------- |
| Arrow  | 40   | 2     | 8      | 1        | cheap, fast   |
| Cannon | 75   | 2     | 22     | 2        | splash r=1    |
| Frost  | 60   | 2     | 3      | 1        | slows 3 steps |
| Sniper | 100  | 4     | 45     | 3        | long range    |

## Architecture

- `packages/games-core/src/games/tower-defense/`: pure engine, wave simulation
  (`simulateWave`), validators, map, and bot core. No framework imports, so the
  backend, the web offline mode and the replay animation share one source of truth.
- `apps/be/src/games/tower-defense/` + `tower-defense.gateway.ts`: thin Nest
  service, bot service (single-flight `BotTurnLock`, AI-vs-AI pacing), gateway
  (`towerDefense.session.*`).
- `apps/web/src/widgets/StrategyGames/TowerDefenseGame/`: widget. The client does
  **not** receive animation frames: it re-runs `simulateWave` on the report's tower
  snapshot (`useWaveReplay`), so state stays small and the replay always matches the server.

## Balance

Tuned by running the bot (all difficulties, 1/2/4 players, every mode) against the
engine. Target: `quick` is an easy intro, `classic` is beatable by good play,
`marathon` hits a wall around waves 16-20 even for the strongest bot. The 42 free
tiles cap total defense, so party-size scaling is deliberately small.

## Not in this change (follow-ups)

- Sound effects (needs audio assets registered per game).
- Replay projection (`packages/games-core/src/replay`): replays degrade to unsupported.
- Tutorial steps, Playwright e2e, mobile screen.
- Visual verification of the stream layout (`gameLayout.ts` verdict is `followup`).
