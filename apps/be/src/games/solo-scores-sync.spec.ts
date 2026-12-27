import { SoloScoresService } from './solo-scores.service';
import type { SoloRecordInput } from './solo-score-plausibility';

const rec = (over: Partial<SoloRecordInput> = {}): SoloRecordInput => ({
  gameId: 'minesweeper',
  difficulty: 'easy',
  score: 100,
  moves: 20,
  durationMs: 30_000,
  result: 'won',
  sessionId: 's1',
  timestamp: Date.now() - 1000,
  ...over,
});

function build(usedToday: Array<{ _id: string; n: number }> = []) {
  const model = {
    find: jest.fn().mockReturnValue({
      select: () => ({ lean: () => ({ exec: () => Promise.resolve([]) }) }),
    }),
    bulkWrite: jest.fn().mockResolvedValue({}),
    aggregate: jest
      .fn()
      .mockReturnValue({ exec: () => Promise.resolve(usedToday) }),
  };
  const rating = { recordResult: jest.fn() };
  const xp = {
    getXpReward: jest.fn().mockResolvedValue(10),
    awardXp: jest.fn(),
  };
  const svc = new SoloScoresService(
    model as never,
    {} as never,
    rating as never,
    xp as never,
  );
  return { svc, model, xp, rating };
}

describe('SoloScoresService.syncScores abuse protection', () => {
  it('awards XP once for a sessionId repeated inside one batch', async () => {
    const { svc, xp } = build();
    const res = await svc.syncScores(
      'u1',
      Array.from({ length: 50 }, () => rec()),
    );
    expect(res.synced).toBe(1);
    expect(res.duplicates).toBe(49);
    expect(xp.awardXp).toHaveBeenCalledTimes(1);
  });

  it('rejects impossible results without XP or writes', async () => {
    const { svc, xp, model } = build();
    const res = await svc.syncScores('u1', [
      rec({ sessionId: 'a', durationMs: 5 }),
      rec({ sessionId: 'b', score: 1e12 }),
      rec({ sessionId: 'c', timestamp: Date.now() + 3_600_000 }),
      rec({ sessionId: 'd', timestamp: 1 }),
      rec({ sessionId: 'e', score: Number.NaN }),
    ]);
    expect(res.synced).toBe(0);
    expect(res.rejected).toBe(5);
    expect(model.bulkWrite).not.toHaveBeenCalled();
    expect(xp.awardXp).not.toHaveBeenCalled();
  });

  it('caps XP-awarding sessions per game per day', async () => {
    const { svc, xp } = build([{ _id: 'minesweeper', n: 60 + 3 }]);
    const res = await svc.syncScores(
      'u1',
      [1, 2, 3].map((i) => rec({ sessionId: `x${i}` })),
    );
    expect(res.synced).toBe(3);
    expect(xp.awardXp).not.toHaveBeenCalled();
  });

  it('still accepts usedUndo records (no XP, row kept)', async () => {
    const { svc, xp, model } = build();
    const res = await svc.syncScores('u1', [rec({ usedUndo: true } as never)]);
    expect(res.synced).toBe(1);
    expect(model.bulkWrite).toHaveBeenCalled();
    expect(xp.awardXp).not.toHaveBeenCalled();
  });
});
