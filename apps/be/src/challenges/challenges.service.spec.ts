import {
  ForbiddenException,
  GoneException,
  HttpException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { ChallengesService } from './challenges.service';

const chain = (value: unknown) => {
  const c: Record<string, jest.Mock> = {};
  c.select = jest.fn().mockReturnValue(c);
  c.lean = jest.fn().mockReturnValue(c);
  c.exec = jest.fn().mockResolvedValue(value);
  return c;
};

describe('ChallengesService', () => {
  const roomId = new Types.ObjectId().toHexString();
  const inviterId = new Types.ObjectId().toHexString();
  let challengeModel: Record<string, jest.Mock>;
  let roomModel: { findById: jest.Mock };
  let userModel: { findById: jest.Mock };
  let wallet: { credit: jest.Mock };
  let settings: Record<string, number>;
  let service: ChallengesService;

  const room = (over: Record<string, unknown> = {}) => ({
    gameId: 'chess_v1',
    inviteCode: 'ABCD1234',
    status: 'lobby',
    hostId: inviterId,
    participants: [{ userId: inviterId }],
    ...over,
  });

  beforeEach(() => {
    settings = {
      challenge_inviter_reward_coins: 20,
      challenge_inviter_daily_cap_coins: 100,
    };
    challengeModel = {
      findOne: jest.fn().mockReturnValue(chain(null)),
      find: jest.fn(),
      countDocuments: jest.fn().mockResolvedValue(0),
      create: jest
        .fn()
        .mockImplementation((d: Record<string, unknown>) =>
          Promise.resolve({ toObject: () => d }),
        ),
      updateOne: jest.fn().mockResolvedValue({}),
      findOneAndUpdate: jest.fn().mockResolvedValue({ _id: 'c1' }),
      aggregate: jest.fn().mockResolvedValue([]),
    };
    roomModel = { findById: jest.fn().mockReturnValue(chain(room())) };
    userModel = { findById: jest.fn().mockReturnValue(chain(null)) };
    wallet = { credit: jest.fn().mockResolvedValue({}) };
    service = new ChallengesService(
      challengeModel as never,
      roomModel as never,
      userModel as never,
      wallet as never,
      { getNumber: (k: string) => Promise.resolve(settings[k] ?? 0) } as never,
    );
  });

  it('creates an opaque link with a 7 day expiry', async () => {
    const out = await service.create(
      { userId: inviterId, anonymous: false },
      roomId,
      'post_game',
    );
    expect(out.token).toMatch(/^[A-Za-z0-9_-]{12}$/);
    expect(out.token).not.toContain(inviterId);
    const ttl = new Date(out.expiresAt).getTime() - Date.now();
    expect(ttl).toBeGreaterThan(6.9 * 86400000);
  });

  it('rejects callers who are not in the room', async () => {
    await expect(
      service.create({ userId: 'someone', anonymous: false }, roomId),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('enforces the daily creation limit', async () => {
    challengeModel.countDocuments.mockResolvedValue(20);
    await expect(
      service.create({ userId: inviterId, anonymous: false }, roomId),
    ).rejects.toBeInstanceOf(HttpException);
  });

  it('reuses an active link for the same room', async () => {
    challengeModel.findOne.mockReturnValue(
      chain({
        token: 'tok123456789',
        gameId: 'chess_v1',
        expiresAt: new Date(),
      }),
    );
    const out = await service.create(
      { userId: inviterId, anonymous: false },
      roomId,
    );
    expect(out.token).toBe('tok123456789');
    expect(challengeModel.create).not.toHaveBeenCalled();
  });

  it('refuses to accept an expired challenge', async () => {
    challengeModel.findOne.mockReturnValue(
      chain({
        roomId,
        gameId: 'chess_v1',
        expiresAt: new Date(Date.now() - 1),
      }),
    );
    await expect(
      service.accept('tok123456789', 'anon_1'),
    ).rejects.toBeInstanceOf(GoneException);
  });

  it('rejects malformed tokens', async () => {
    await expect(service.getPublic('../etc')).rejects.toThrow('not found');
  });

  describe('onRoomGameCompleted', () => {
    const open = {
      _id: new Types.ObjectId(),
      inviterId,
      inviterIsGuest: false,
      gameId: 'chess_v1',
    };
    beforeEach(() => {
      challengeModel.find.mockReturnValue(chain([open]));
    });

    it('pays the inviter once when a friend finished', async () => {
      await service.onRoomGameCompleted(roomId, [inviterId, 'friend']);
      expect(wallet.credit).toHaveBeenCalledWith(
        inviterId,
        'coins',
        20,
        'challenge_reward',
        `challenge-${String(open._id)}-reward`,
        expect.any(Object),
      );
    });

    it('does not pay when only the inviter and bots played', async () => {
      await service.onRoomGameCompleted(roomId, [inviterId, 'bot_1']);
      expect(wallet.credit).not.toHaveBeenCalled();
      expect(challengeModel.findOneAndUpdate).not.toHaveBeenCalled();
    });

    it('skips payout above the daily cap', async () => {
      challengeModel.aggregate.mockResolvedValue([{ total: 90 }]);
      await service.onRoomGameCompleted(roomId, [inviterId, 'friend']);
      expect(wallet.credit).not.toHaveBeenCalled();
    });

    it('never pays guest inviters or when disabled', async () => {
      challengeModel.find.mockReturnValue(
        chain([{ ...open, inviterIsGuest: true }]),
      );
      await service.onRoomGameCompleted(roomId, [inviterId, 'friend']);
      settings.challenge_inviter_reward_coins = 0;
      challengeModel.find.mockReturnValue(chain([open]));
      await service.onRoomGameCompleted(roomId, [inviterId, 'friend']);
      expect(wallet.credit).not.toHaveBeenCalled();
    });

    it('does not double pay when the claim is lost', async () => {
      challengeModel.findOneAndUpdate.mockResolvedValue(null);
      await service.onRoomGameCompleted(roomId, [inviterId, 'friend']);
      expect(wallet.credit).not.toHaveBeenCalled();
    });
  });
});
