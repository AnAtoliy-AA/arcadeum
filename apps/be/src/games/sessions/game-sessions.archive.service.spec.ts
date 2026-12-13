import { Types } from 'mongoose';
import { GameSessionsArchiveService } from './game-sessions.archive.service';

describe('GameSessionsArchiveService.loadSessionFromAtlas', () => {
  const build = (status: 'active' | 'completed') => {
    const create = jest.fn((doc: Record<string, unknown>) =>
      Promise.resolve({
        ...doc,
        _id: new Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    const atlasDoc = {
      roomId: 'room-1',
      gameId: 'chess_v1',
      engine: 'chess_v1',
      state: {},
      status,
      createdAt: new Date('2026-01-01'),
    };
    const atlasModel = {
      findOne: () => ({
        sort: () => ({
          lean: () => ({ exec: () => Promise.resolve(atlasDoc) }),
        }),
      }),
    };
    const svc = new GameSessionsArchiveService(
      { create } as never,
      atlasModel as never,
    );
    return { svc, create };
  };

  it('marks a reloaded completed session as already post-match processed', async () => {
    const { svc, create } = build('completed');
    await svc.loadSessionFromAtlas('room-1');
    expect(create.mock.calls[0][0].postMatchProcessedAt).toBeInstanceOf(Date);
  });

  it('leaves a reloaded active session eligible for post-match', async () => {
    const { svc, create } = build('active');
    await svc.loadSessionFromAtlas('room-1');
    expect(create.mock.calls[0][0]).not.toHaveProperty('postMatchProcessedAt');
  });
});
