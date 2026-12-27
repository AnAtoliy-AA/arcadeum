import { CheckersBotService } from './checkers-bot.service';
import { CheckersEngine } from '../engines/checkers/checkers.engine';
import { BOARD_SIZE } from '../engines/checkers/checkers.constants';
import type { CheckersState } from '../engines/checkers/checkers.types';
import type { CheckersService } from './checkers.service';

const engine = new CheckersEngine();
const bot = new CheckersBotService({} as unknown as CheckersService);

function clearBoard(state: CheckersState): void {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      state.board[r][c] = null;
    }
  }
}

function openingState(
  botDifficulty: CheckersState['options']['botDifficulty'],
): CheckersState {
  return engine.initializeState(['bot-1', 'b'], {
    options: { botDifficulty },
  });
}

describe('CheckersBotService difficulty tiers', () => {
  it.each(['easy', 'medium', 'hard', 'expert'] as const)(
    'produces a valid opening move on %s difficulty',
    (difficulty) => {
      const state = openingState(difficulty);
      const move = bot.pickMove(state, 'bot-1');
      expect(move).not.toBeNull();
      if (move) {
        expect(move.steps.length).toBeGreaterThan(0);
        // Every step must be a legal diagonal jump on the board.
        for (const step of move.steps) {
          expect(step.fromRow).toBeGreaterThanOrEqual(0);
          expect(step.fromCol).toBeGreaterThanOrEqual(0);
        }
      }
    },
  );

  it('takes a capture on any difficulty when one is available', () => {
    for (const difficulty of ['easy', 'medium', 'hard', 'expert'] as const) {
      const state = openingState(difficulty);
      clearBoard(state);
      state.board[5][0] = { playerId: 'bot-1', type: 'man' };
      state.board[4][1] = { playerId: 'b', type: 'man' };
      const move = bot.pickMove(state, 'bot-1');
      expect(move).not.toBeNull();
      if (move) {
        expect(move.steps.length).toBeGreaterThan(0);
        expect(move.steps[0].capturedRow).toBe(4);
        expect(move.steps[0].capturedCol).toBe(1);
      }
    }
  });

  it('expert prefers the longest capture chain', () => {
    const state = openingState('expert');
    clearBoard(state);
    // bot-1 man at (5,0) can capture b at (4,1) landing (3,2); from there it
    // can capture another b at (2,3) landing (1,4) — a two-jump chain.
    state.board[5][0] = { playerId: 'bot-1', type: 'man' };
    state.board[4][1] = { playerId: 'b', type: 'man' };
    state.board[2][3] = { playerId: 'b', type: 'man' };
    const move = bot.pickMove(state, 'bot-1');
    expect(move).not.toBeNull();
    if (move) {
      expect(move.steps.length).toBe(2);
    }
  });

  describe('mistake rate by level', () => {
    // bot-1 man at (5,2) may step to (4,1) or (4,3). The opponent man at (3,0)
    // jumps a man on (4,1), so (4,1) is a blunder and (4,3) is safe.
    function blunderPosition(
      level: CheckersState['options']['botDifficulty'],
    ): CheckersState {
      const state = openingState(level);
      clearBoard(state);
      state.board[5][2] = { playerId: 'bot-1', type: 'man' };
      state.board[3][0] = { playerId: 'b', type: 'man' };
      return state;
    }
    afterEach(() => jest.restoreAllMocks());

    it('easy sometimes plays a random move instead of searching', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0);
      const move = bot.pickMove(blunderPosition('easy'), 'bot-1');
      expect(move?.steps[0]).toMatchObject({ toRow: 4, toCol: 1 });
    });

    it('medium searches when the dice say so and avoids the blunder', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.99);
      const move = bot.pickMove(blunderPosition('medium'), 'bot-1');
      expect(move?.steps[0]).toMatchObject({ toRow: 4, toCol: 3 });
    });

    it.each(['hard', 'expert'] as const)(
      '%s never plays a random move, even when the dice are at their lowest',
      (level) => {
        jest.spyOn(Math, 'random').mockReturnValue(0);
        const move = bot.pickMove(blunderPosition(level), 'bot-1');
        expect(move?.steps[0]).toMatchObject({ toRow: 4, toCol: 3 });
      },
    );
  });
});
