import {
  extractStatePlayerIds,
  isHumanCandidate,
  resolveSessionResult,
  resultFor,
  statsIncrement,
  type ResultEngine,
} from './session-backfill';

const engine = (over: Partial<ResultEngine> = {}): ResultEngine => ({
  isGameOver: () => true,
  getWinners: () => ['a'],
  getResult: () => ({ winnerIds: ['a'], isDraw: false }),
  ...over,
});

describe('session-backfill helpers', () => {
  it('isHumanCandidate rejects bots, guests and non-ObjectIds', () => {
    expect(isHumanCandidate('665f1b000000000000000001')).toBe(true);
    expect(isHumanCandidate('bot-665f1b000000000000000001')).toBe(false);
    expect(isHumanCandidate('bot_1')).toBe(false);
    expect(isHumanCandidate('anon_1234-abcd')).toBe(false);
    expect(isHumanCandidate('guest_1')).toBe(false);
    expect(isHumanCandidate('alice')).toBe(false);
  });

  it('extracts players from players/playerOrder/teams', () => {
    expect(
      extractStatePlayerIds({
        players: [{ playerId: 'a' }, 'b', { id: 'c' }],
        playerOrder: ['a', 'd'],
        teams: [{ playerIds: ['e'] }],
      }).sort(),
    ).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(extractStatePlayerIds({})).toEqual([]);
  });

  describe('resolveSessionResult', () => {
    it('prefers the stored gameResult (survives state stripping)', () => {
      expect(
        resolveSessionResult(
          { gameResult: { winnerIds: ['x'], isDraw: false } },
          engine({ isGameOver: () => false }),
        ),
      ).toEqual({ ok: true, winners: ['x'] });
    });

    it('treats a stored draw as a draw and a stored abort as skip', () => {
      expect(
        resolveSessionResult(
          { gameResult: { winnerIds: [], isDraw: true } },
          null,
        ),
      ).toEqual({ ok: true, winners: [] });
      expect(
        resolveSessionResult(
          { gameResult: { winnerIds: [], isDraw: false, aborted: true } },
          null,
        ),
      ).toEqual({ ok: false, reason: 'aborted' });
    });

    it('falls back to the engine', () => {
      expect(resolveSessionResult({}, engine())).toEqual({
        ok: true,
        winners: ['a'],
      });
      expect(
        resolveSessionResult({}, engine({ isGameOver: () => false })),
      ).toEqual({ ok: false, reason: 'not_finished' });
      expect(
        resolveSessionResult(
          {},
          engine({
            getWinners: () => [],
            getResult: () => ({ winnerIds: [], isDraw: false }),
          }),
        ),
      ).toEqual({ ok: false, reason: 'no_result' });
      expect(
        resolveSessionResult(
          {},
          engine({
            getResult: () => ({ winnerIds: [], isDraw: false, aborted: true }),
          }),
        ),
      ).toEqual({ ok: false, reason: 'aborted' });
      expect(
        resolveSessionResult(
          {},
          engine({
            isGameOver: () => {
              throw new Error('players stripped');
            },
          }),
        ),
      ).toEqual({ ok: false, reason: 'unreadable_state' });
      expect(resolveSessionResult({}, null)).toEqual({
        ok: false,
        reason: 'unknown_game',
      });
    });
  });

  it('resultFor matches the live rule (empty winners = draw)', () => {
    expect(resultFor('a', ['a'])).toBe('won');
    expect(resultFor('b', ['a'])).toBe('lost');
    expect(resultFor('a', [])).toBe('draw');
  });

  it('statsIncrement splits PvP and bot counters', () => {
    expect(statsIncrement('won', false)).toMatchObject({
      totalGames: 1,
      wins: 1,
      pvpGames: 1,
      pvpWins: 1,
      botGames: 0,
    });
    expect(statsIncrement('draw', true)).toMatchObject({
      draws: 1,
      botGames: 1,
      botDraws: 1,
      pvpGames: 0,
    });
  });
});
