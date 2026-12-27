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

## Sudoku

| Key                 | Action                                                        |
| ------------------- | ------------------------------------------------------------- |
| Tab                 | Moves focus onto the grid (one tab stop, not 81)              |
| Arrow keys          | Move between cells; the selection follows the focus           |
| 1 to 9              | Enter that number (or a pencil mark in notes mode)            |
| Backspace or Delete | Clear the cell                                                |
| N                   | Toggle notes mode                                             |
| Ctrl or Cmd + Z     | Undo                                                          |
| Enter or Space      | Select the cell (in digit-first mode: place the active digit) |

- Focus lands on a cell instead of a wrapper `div`, so the focus ring is on the cell (`BOARD_CELL_FOCUS_CLASS`). Moving the selection with the arrows moves DOM focus with it (only while focus is already inside the grid).
- Names are localized and positional: "Row 1, column 3: 4, given", "Row 1, column 1: empty", "Row 1, column 2: empty, notes 3 5", with ", conflicts with another cell" when the error highlight is on. The grid has a description with the key hints, plus a visible hint line on wide screens.
- Live region (`lib/announcement.ts`, unit tested): "Row 2 column 4 set to 7", "Row 2 column 4 cleared", "Note 5 added at row 2 column 4", "Not correct. Mistakes: 1" (a wrong digit is rejected by the engine, so it is placed at the selected cell), "Puzzle solved! Every cell is correct". A new puzzle and reopening a saved one are silent.
- Reduced motion: board and cell transitions and the hint pulse are `motion-safe`.
- Spec: `e2e/puzzle-keyboard-sudoku.spec.ts` (seeded saved puzzle, keyboard only).

## 2048

| Key                   | Action                                                                              |
| --------------------- | ----------------------------------------------------------------------------------- |
| Arrow keys or W A S D | Slide all tiles in that direction                                                   |
| Ctrl or Cmd + Z       | Undo                                                                                |
| Tab, then the pad     | Phone pad buttons ("Move up", ...) are real, labelled buttons, the swipe equivalent |

- Moves already worked from the keyboard through a `window` listener. Fixed: it swallowed browser shortcuts (Ctrl+S, Ctrl+D, Alt+Arrow were taken as WASD or arrows) and fired while a select, dialog or text field had focus. Those are now left alone.
- The grid is a tab stop with a focus ring and a description of the keys. Every tile, empty ones too, is a `gridcell` named by position and value ("Row 1, column 1: 8", "Row 4, column 4: empty"); empty tiles used to have no role, which left the grid with invalid children.
- Live region (`lib/announcement.ts`, unit tested; the merge is computed from the board before the move, so the engine and score are untouched): "Merged 8 and 8, score 116", "Merged 3 pairs, biggest 32, score 240", "Slid down. Score 116", "Nothing moved left", "You reached 2048! Score 2048", "Game over, no moves left. Score 1024".
- The phone pad labels ("Move Up" was hard-coded English) and the "or" / "to slide" hint are localized.
- Reduced motion: the tile pop, slide transitions, press scale and the 2048+ pulse are `motion-safe`.
- Spec: `e2e/puzzle-keyboard-2048.spec.ts`.

## Chess puzzles

The puzzle board is the shared `ChessBoard` (roving focus on the squares, arrows, Enter or Space to pick a piece and then its target, Escape to cancel, localized square names, reduced motion), so this pass covers what was missing around it.

| Key            | Action                                                             |
| -------------- | ------------------------------------------------------------------ |
| Arrow keys     | Move between squares                                               |
| Enter or Space | Pick a piece, then drop it on a highlighted legal square           |
| Escape         | Cancel the selection                                               |
| H, R, S        | Hint, retry, show solution                                         |
| F, Z, B, P     | Flip board, zen mode, blindfold, peek                              |
| Enter or Space | After a solve or a miss, with focus outside the board: next puzzle |

- Bug fixed: the page-wide shortcut handler treated Enter and Space on any focused control as "next puzzle" (once a puzzle was solved or failed), so activating a square or a button also skipped the puzzle, and Ctrl+S, Ctrl+R and friends triggered "show solution" and "retry". Enter and Space now belong to the focused square, button or link, and shortcuts with Ctrl, Cmd or Alt are left to the browser and screen reader.
- The board name is localized and carries the key hints (it was hard-coded "Chess puzzle board"); a visible hint line shows the keys on wide screens (`games.chess_v1.puzzleA11y`).
- Live region (`lib/puzzleAnnouncement.ts`, unit tested; derived from the phase, last move and hint, so the solving logic is untouched): "New puzzle. You play white. Find the best move", "Correct move", "Opponent moved f8 to f7. Your turn", "Puzzle solved", "Not the solution. Press R to try again", "Puzzle reset. Your turn", "Showing the solution", "Hint: look at the piece on c4". The initial puzzle is silent.
- Spec: `e2e/puzzle-keyboard-chess.spec.ts` solves today's daily puzzle with the keyboard, then checks the wrong-move and retry path and the hint button.
- Not covered here: Puzzle Rush and Puzzle Duel use the same board (named, keyboard playable, shortcuts fixed) but have no live announcements of their own yet. Several labels in the puzzle controls (for example "Get Hint", "Flip [F]") are still hard-coded English.
