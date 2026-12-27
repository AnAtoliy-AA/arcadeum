import { BackgammonBotService } from './backgammon-bot.service';
import { BackgammonEngine } from '../engines/backgammon/backgammon.engine';
import { ACTION } from '../engines/backgammon/backgammon.constants';
import { BACKGAMMON_MISTAKE_RATE } from '@arcadeum/games-core/games/backgammon/backgammon-bot';
import type { GameActionContext } from '../engines/base/game-engine.interface';

describe('BackgammonBotService', () => {
  let botService: BackgammonBotService;
  const humanId = 'user-1';
  const botId = 'bot-1';

  const makeContext = (userId: string): GameActionContext => ({
    userId,
    roomId: 'room-1',
    sessionId: 'session-1',
    timestamp: new Date(),
  });

  const makeEngine = (...rolls: Array<[number, number]>): BackgammonEngine => {
    const queue = [...rolls];
    return new BackgammonEngine(() => queue.shift() ?? [1, 1]);
  };

  beforeEach(() => {
    botService = new BackgammonBotService({} as never);
    // Medium slips up 15% of the time; pin the roll so tests stay deterministic.
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => jest.restoreAllMocks());

  it('identifies bot userIds properly', () => {
    expect(botService.isBot('bot-123')).toBe(true);
    expect(botService.isBot('user-456')).toBe(false);
  });

  it('picks a valid move from rolled dice', () => {
    const engine = makeEngine([3, 5]);
    const state = engine.initializeState([botId, humanId]);
    state.currentTurnIndex = 0;
    const rolled = engine.executeAction(
      state,
      ACTION.ROLL_DICE,
      makeContext(botId),
    );

    const move = botService.pickMove(rolled.state!, botId);
    expect(move).not.toBeNull();
    expect(typeof move?.from === 'number' || move?.from === 'bar').toBe(true);
  });

  it('prioritizes hitting opponent blot when available', () => {
    const engine = makeEngine([3, 1]);
    const state = engine.initializeState([botId, humanId]);
    state.currentTurnIndex = 0;
    state.points[20] = { playerId: humanId, count: 1 };
    state.points[23] = { playerId: botId, count: 2 };

    const rolled = engine.executeAction(
      state,
      ACTION.ROLL_DICE,
      makeContext(botId),
    );

    const move = botService.pickMove(rolled.state!, botId);
    expect(move).toEqual({ from: 23, to: 20 });
  });

  it('prioritizes bearing off when home board is clear', () => {
    const engine = makeEngine([3, 4]);
    const state = engine.initializeState([botId, humanId]);
    state.currentTurnIndex = 0;
    for (let i = 0; i < 24; i++) {
      state.points[i] = { playerId: null, count: 0 };
    }
    state.points[2] = { playerId: botId, count: 2 };
    state.borneOff[botId] = 13;

    const rolled = engine.executeAction(
      state,
      ACTION.ROLL_DICE,
      makeContext(botId),
    );

    const move = botService.pickMove(rolled.state!, botId);
    expect(move).toEqual({ from: 2, to: 'off' });
  });

  describe('difficulty levels', () => {
    function hitScenario(level: string) {
      const engine = makeEngine([3, 1]);
      const state = engine.initializeState([botId, humanId], {
        options: { aiDifficulty: level },
      });
      state.currentTurnIndex = 0;
      state.points[20] = { playerId: humanId, count: 1 };
      state.points[23] = { playerId: botId, count: 2 };
      return engine.executeAction(state, ACTION.ROLL_DICE, makeContext(botId))
        .state!;
    }

    it('expert takes the hit even when the dice are at their lowest', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0);
      expect(botService.pickMove(hitScenario('expert'), botId)).toEqual({
        from: 23,
        to: 20,
      });
    });

    it('hard plays the best move on a normal roll', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);
      expect(botService.pickMove(hitScenario('hard'), botId)).toEqual({
        from: 23,
        to: 20,
      });
    });

    it('medium slips up on a low roll but plays well on a normal one', () => {
      const state = hitScenario('medium');
      jest.spyOn(Math, 'random').mockReturnValue(0.5);
      expect(botService.pickMove(state, botId)).toEqual({ from: 23, to: 20 });
      // 0.01 < 15% mistake rate: a random legal move (index 0) is played.
      jest.spyOn(Math, 'random').mockReturnValue(0.01);
      const slip = botService.pickMove(state, botId);
      expect(slip).not.toBeNull();
      expect(slip).not.toEqual({ from: 23, to: 20 });
    });

    it('easy always plays a random legal move', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.99);
      const move = botService.pickMove(hitScenario('easy'), botId);
      expect(move).not.toBeNull();
      expect(move).not.toEqual({ from: 23, to: 20 });
    });

    it('mistake rate falls as the level rises', () => {
      const order = ['easy', 'medium', 'hard', 'expert'] as const;
      const rates = order.map((l) => BACKGAMMON_MISTAKE_RATE[l]);
      for (let i = 1; i < rates.length; i++) {
        expect(rates[i]).toBeLessThan(rates[i - 1]);
      }
      expect(BACKGAMMON_MISTAKE_RATE.expert).toBe(0);
    });
  });
});
