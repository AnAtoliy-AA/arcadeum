# Solo puzzle games: keyboard and screen reader (PUZZLE-A11Y)

Follows the board pass in `perf-a11y-audit-2026-12.md` (Follow-up 3). Scope: the solo puzzle and grid games Minesweeper, Sudoku, 2048 and the chess puzzles. Solitaire (drag and drop) and Tower Defense are covered by other work. Rules, scoring and puzzle data are unchanged.

Shared pieces: `useBoardKeyboardNavigation` and `LiveRegion` (`apps/web/src/shared/lib/a11y.tsx`), `BOARD_CELL_FOCUS_CLASS` (`shared/lib/keyboard-navigation.ts`). Announcements are derived on the client by diffing the state, so stores and engines are untouched. Every new string exists in `en`, `ru`, `es`, `fr` and `by`.

## Minesweeper

| Key                  | Action                                                                    |
| -------------------- | ------------------------------------------------------------------------- |
| Tab                  | Moves focus onto the board (one tab stop, not 81 to 352)                  |
| Arrow keys, Home/End | Move between cells (Home/End: first/last column of the row)               |
| Enter or Space       | Reveal the cell (on an open number: chord). In flag mode: toggle the flag |
| F                    | Flag or unflag the cell (inside the board F does not toggle fullscreen)   |

- Cells keep `role="gridcell"` and use roving focus. Names are localized and positional: "Row 2, column 4: hidden / flagged / mine / revealed, 3 adjacent mines". The board has a description with the key hints, and a visible hint line on wide screens.
- Live region: "Revealed 3", "Revealed an empty cell", "Revealed 12 cells", "Mine flagged. 9 mines left", "Flag removed. 10 mines left", "Puzzle solved! You cleared every safe cell", "Boom! You hit a mine. Game over" (`lib/announcement.ts`, unit tested). Reopening a saved game, new games and undo are silent.
- Reduced motion: cell transitions, the press scale and the chord-target scale are `motion-safe`.
- Focus ring: `BOARD_CELL_FOCUS_CLASS` (2px solid `--primary`).
- Spec: `e2e/puzzle-keyboard-minesweeper.spec.ts` (seeded saved game, keyboard only).
