# Puzzle bank data

`lichess-puzzle-bank.json` holds 700+ tactical puzzles selected from the
[Lichess puzzle database](https://database.lichess.org/#puzzles), released under
**CC0 (public domain)**. No attribution is required; we credit Lichess anyway.

- Format: `[id, fen, "uci moves", rating, "themes"]`. `fen` is the position the
  player sees (the opponent's lead-in move is already applied), `moves[0]` is the
  player's first move.
- Themes: mateIn1, mateIn2, mateIn3, fork, pin, backRankMate, skewer,
  deflection, smotheredMate, sacrifice, endgame. Ratings span about 600-2700.
- Every line is replayed through the game engine at build time, so each puzzle
  is legal from its FEN.
- Loaded lazily (`loadPuzzleBank()` in `../lib/puzzle-bank.ts`); no runtime API.
- Rebuild with `scripts/build-lichess-puzzle-bank.ts` (see its header).
