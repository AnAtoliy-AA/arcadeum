import type { Model } from 'mongoose';
import type { User } from '../../auth/schemas/user.schema';
import { expectNoPrivateData } from '../../common/testing/privacy-scan';
import type { AgePolicyService } from '../../age-policy';
import type { GameRoom } from '../schemas/game-room.schema';
import type { GameEngineRegistry } from '../engines/registry/game-engine.registry';
import { GameHistoryBuilderService } from './game-history-builder.service';

const users = [
  {
    _id: { toString: () => '65a000000000000000000001' },
    username: 'alice',
    displayName: 'Alice',
    email: 'alice@example.com',
  },
  {
    _id: { toString: () => '65a000000000000000000002' },
    username: 'bob',
    displayName: null,
    email: 'bob@example.com',
  },
];

describe('game history participants privacy', () => {
  it('never returns co-player e-mail addresses', async () => {
    const model = {
      find: jest.fn((_q: unknown) => ({
        select: () => ({
          lean: () => ({ exec: () => Promise.resolve(users) }),
        }),
      })),
    } as unknown as Model<User>;
    const service = new GameHistoryBuilderService(
      model,
      {} as GameEngineRegistry,
    );
    const room = {
      hostId: '65a000000000000000000001',
      participants: [{ userId: '65a000000000000000000002' }],
    } as unknown as GameRoom;

    const summaries = await service.getParticipantSummaries(room);

    expect(summaries.map((s) => s.username)).toEqual(['Alice', 'bob']);
    expectNoPrivateData(summaries);
  });

  it('masks private co-players but never the viewer', async () => {
    const model = {
      find: jest.fn((_q: unknown) => ({
        select: () => ({
          lean: () => ({ exec: () => Promise.resolve(users) }),
        }),
      })),
    } as unknown as Model<User>;
    const agePolicy = {
      filterHidden: jest
        .fn()
        .mockResolvedValue(
          new Set(['65a000000000000000000001', '65a000000000000000000002']),
        ),
    } as unknown as AgePolicyService;
    const service = new GameHistoryBuilderService(
      model,
      {} as GameEngineRegistry,
      agePolicy,
    );
    const room = {
      hostId: '65a000000000000000000001',
      participants: [{ userId: '65a000000000000000000002' }],
    } as unknown as GameRoom;

    const summaries = await service.getParticipantSummaries(
      room,
      '65a000000000000000000002',
    );

    expect(summaries[0]).toMatchObject({
      username: 'Private player',
      displayName: null,
      isPrivate: true,
    });
    expect(summaries[1]).toMatchObject({ username: 'bob' });
    expect(summaries[1].isPrivate).toBeUndefined();
  });
});
