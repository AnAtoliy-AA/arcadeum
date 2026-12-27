import { SeaBattleBot } from '@arcadeum/games-core/games/sea-battle/sea-battle-bot';
import { CELL_STATE } from '@arcadeum/games-core/games/sea-battle/sea-battle.constants';
import type {
  SeaBattlePlayer,
  SeaBattleState,
} from '@arcadeum/games-core/games/sea-battle/sea-battle.types';

const GRID = 10;
const bot = new SeaBattleBot();

/** Target board with one damaged (unsunk) ship hit at (4,4) and (4,5). */
function damagedTarget(): SeaBattlePlayer {
  const board = Array.from({ length: GRID }, () =>
    Array.from({ length: GRID }, () => CELL_STATE.EMPTY as number),
  );
  board[4][4] = CELL_STATE.HIT;
  board[4][5] = CELL_STATE.HIT;
  return {
    playerId: 'human',
    alive: true,
    board,
    shipsRemaining: 1,
    ships: [
      {
        id: 'cruiser',
        name: 'Cruiser',
        size: 3,
        cells: [
          { row: 4, col: 4 },
          { row: 4, col: 5 },
          { row: 4, col: 6 },
        ],
        hits: 2,
        sunk: false,
      },
    ],
  } as unknown as SeaBattlePlayer;
}

function stateFor(aiDifficulty: string): SeaBattleState {
  return { aiDifficulty } as unknown as SeaBattleState;
}

/** The only two cells that finish the damaged cruiser. */
const isFinishingShot = (c: { r: number; c: number }) =>
  c.r === 4 && (c.c === 3 || c.c === 6);

describe('SeaBattleBot difficulty tiers', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each(['medium', 'hard', 'expert'] as const)(
    '%s always follows up on a damaged ship',
    (level) => {
      for (let i = 0; i < 40; i++) {
        const cell = bot.pickAttackCell(stateFor(level), damagedTarget(), GRID);
        expect(cell).not.toBeNull();
        expect(isFinishingShot(cell!)).toBe(true);
      }
    },
  );

  it('easy misses the follow-up most of the time (random shot)', () => {
    // 0.9 is above the 30% smart-shot chance, so the bot falls back to a
    // uniformly random open cell: [row, col] derived from the same value.
    jest.spyOn(Math, 'random').mockReturnValue(0.9);
    const cell = bot.pickAttackCell(stateFor('easy'), damagedTarget(), GRID);
    expect(cell).not.toBeNull();
    expect(isFinishingShot(cell!)).toBe(false);
  });

  it('easy sometimes does take the follow-up (about 30% of shots)', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.1);
    const cell = bot.pickAttackCell(stateFor('easy'), damagedTarget(), GRID);
    expect(isFinishingShot(cell!)).toBe(true);
  });

  it('easy finishes damaged ships less often than expert over many shots', () => {
    let easy = 0;
    let expert = 0;
    for (let i = 0; i < 400; i++) {
      if (
        isFinishingShot(
          bot.pickAttackCell(stateFor('easy'), damagedTarget(), GRID)!,
        )
      )
        easy++;
      if (
        isFinishingShot(
          bot.pickAttackCell(stateFor('expert'), damagedTarget(), GRID)!,
        )
      )
        expert++;
    }
    expect(expert).toBe(400);
    expect(easy).toBeLessThan(200);
  });

  it('never targets a cell that was already shot, on any level', () => {
    const target = damagedTarget();
    for (const level of ['easy', 'medium', 'hard', 'expert']) {
      for (let i = 0; i < 50; i++) {
        const cell = bot.pickAttackCell(stateFor(level), target, GRID)!;
        expect(target.board[cell.r][cell.c]).toBe(CELL_STATE.EMPTY);
      }
    }
  });

  it('returns null when every cell was already shot', () => {
    const target = damagedTarget();
    for (const row of target.board) row.fill(CELL_STATE.MISS);
    expect(bot.pickAttackCell(stateFor('expert'), target, GRID)).toBeNull();
  });
});
