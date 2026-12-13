import { TowerDefenseBotService } from './tower-defense-bot.service';
import { TowerDefenseEngine } from '../engines/tower-defense/tower-defense.engine';
import type { TowerDefenseState } from '../engines/tower-defense/tower-defense.types';
import type { TowerDefenseService } from './tower-defense.service';
import type { GameSessionSummary } from '../sessions/game-sessions.service';

const engine = new TowerDefenseEngine();

const ctx = (userId: string) => ({
  userId,
  roomId: 'r1',
  sessionId: 's1',
  timestamp: new Date(),
});

/** A stateful fake service that runs every action through the real engine. */
function harness(
  players: string[],
  sessionOptions: Record<string, unknown> = {},
) {
  let state: TowerDefenseState = engine.initializeState(players, {
    options: { theme: 'adventure', mode: 'quick', aiDifficulty: 'expert' },
  });
  state.currentTurnIndex = 0;
  state.roundStarterIndex = 0;

  const run = (userId: string, action: string, payload?: unknown) => {
    const res = engine.executeAction(state, action, ctx(userId), payload);
    if (!res.success) throw new Error(res.error);
    state = res.state!;
    return session();
  };
  const session = (): GameSessionSummary =>
    ({
      id: 's1',
      roomId: 'r1',
      status: state.phase === 'game_over' ? 'completed' : 'active',
      state,
      options: sessionOptions,
    }) as unknown as GameSessionSummary;

  const service = {
    placeTower: jest.fn((u: string, _r: string, p: unknown) =>
      Promise.resolve(run(u, 'place_tower', p)),
    ),
    upgradeTower: jest.fn((u: string, _r: string, towerId: number) =>
      Promise.resolve(run(u, 'upgrade_tower', { towerId })),
    ),
    endTurn: jest.fn((u: string) => Promise.resolve(run(u, 'end_turn'))),
    completeSession: jest.fn().mockResolvedValue(undefined),
  };
  const bot = new TowerDefenseBotService(
    service as unknown as TowerDefenseService,
    null,
  );
  return { bot, service, session, getState: () => state };
}

/** Runs a checkAndPlay chain to completion under fake timers. */
async function play(
  bot: TowerDefenseBotService,
  session: GameSessionSummary,
  ms = 120_000,
) {
  const p = bot.checkAndPlay(session);
  await jest.advanceTimersByTimeAsync(ms);
  await p;
}

/** AI vs AI session options: the bot may play with no human seated. */
const AI = { aiVsAi: true, aiMoveDelayMs: 100 };

describe('TowerDefenseBotService', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('builds, then ends its turn, which resolves the wave for a solo bot', async () => {
    const { bot, service, session, getState } = harness(['bot-1'], AI);
    await play(bot, session());
    expect(service.placeTower).toHaveBeenCalled();
    expect(service.endTurn).toHaveBeenCalledTimes(1);
    expect(getState().towers.length).toBeGreaterThan(0);
    expect(getState().wave).toBe(2);
    expect(getState().towers.every((t) => t.ownerId === 'bot-1')).toBe(true);
  });

  it('hands the clock to the human after the bot ends its turn', async () => {
    const { bot, service, session, getState } = harness(['bot-1', 'human']);
    await play(bot, session());
    expect(service.endTurn).toHaveBeenCalledTimes(1);
    expect(getState().wave).toBe(1);
    expect(getState().playerOrder[getState().currentTurnIndex]).toBe('human');
    expect(getState().endedThisRound).toEqual(['bot-1']);
  });

  it('does nothing when it is not a bot turn', async () => {
    const { bot, service, session } = harness(['human', 'bot-1']);
    await play(bot, session());
    expect(service.placeTower).not.toHaveBeenCalled();
    expect(service.endTurn).not.toHaveBeenCalled();
  });

  it('ignores sessions that are not active', async () => {
    const { bot, service, session } = harness(['bot-1']);
    await play(bot, { ...session(), status: 'completed' });
    expect(service.endTurn).not.toHaveBeenCalled();
  });

  it('completes a bots-only session that is not AI vs AI', async () => {
    const { bot, service, session } = harness(['bot-1', 'bot-2']);
    await play(bot, session());
    expect(service.completeSession).toHaveBeenCalledWith('s1', 'r1');
    expect(service.placeTower).not.toHaveBeenCalled();
  });

  it('keeps playing an AI vs AI session with no humans', async () => {
    const { bot, service, session } = harness(['bot-1', 'bot-2'], {
      aiVsAi: true,
      aiMoveDelayMs: 1000,
    });
    await play(bot, session());
    expect(service.completeSession).not.toHaveBeenCalled();
    expect(service.endTurn).toHaveBeenCalled();
  });

  it('waits the fixed AI vs AI delay before the first action', async () => {
    const { bot, service, session } = harness(['bot-1'], {
      aiVsAi: true,
      aiMoveDelayMs: 2000,
    });
    const p = bot.checkAndPlay(session());
    await jest.advanceTimersByTimeAsync(1999);
    expect(service.placeTower).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    expect(service.placeTower).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(120_000);
    await p;
  });

  it('runs exactly one chain when triggered concurrently', async () => {
    const { bot, service, session } = harness(['bot-1'], AI);
    const s = session();
    const a = bot.checkAndPlay(s);
    const b = bot.checkAndPlay(s);
    const c = bot.checkAndPlay(s);
    await jest.advanceTimersByTimeAsync(120_000);
    await Promise.all([a, b, c]);
    expect(service.endTurn).toHaveBeenCalledTimes(1);
  });

  it('never stalls: with no move to make it still ends its turn', async () => {
    const { bot, service, session } = harness(['bot-1'], AI);
    jest.spyOn(bot, 'pickMove').mockReturnValue(null);
    await play(bot, session());
    expect(service.placeTower).not.toHaveBeenCalled();
    expect(service.endTurn).toHaveBeenCalledTimes(1);
  });

  it('logs a failed action and releases the lock for the next trigger', async () => {
    const { bot, service, session } = harness(['bot-1'], AI);
    service.placeTower.mockRejectedValueOnce(new Error('boom'));
    await play(bot, session());
    expect(service.endTurn).not.toHaveBeenCalled();
    // The lock was released: a later trigger plays the turn normally.
    await play(bot, session());
    expect(service.endTurn).toHaveBeenCalledTimes(1);
  });

  it('plays a full game against itself using only legal actions', async () => {
    const { bot, service, session, getState } = harness(['bot-1', 'bot-2'], {
      aiVsAi: true,
      aiMoveDelayMs: 500,
    });
    let guard = 0;
    while (getState().phase !== 'game_over' && guard++ < 200) {
      await play(bot, session(), 30_000);
    }
    expect(getState().phase).toBe('game_over');
    expect(['victory', 'defeat']).toContain(getState().result);
    expect(service.completeSession).not.toHaveBeenCalled();
  });
});
