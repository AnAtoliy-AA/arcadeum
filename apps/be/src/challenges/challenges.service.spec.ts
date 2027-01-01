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
  let rewardDayModel: { findOneAndUpdate: jest.Mock; updateOne: jest.Mock };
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
    rewardDayModel = {
      findOneAndUpdate: jest.fn().mockResolvedValue({ total: 20 }),
      updateOne: jest.fn().mockResolvedValue({}),
    };
    service = new ChallengesService(
      challengeModel as never,
      roomModel as never,
      userModel as never,
      wallet as never,
      { getNumber: (k: string) => Promise.resolve(settings[k] ?? 0) } as never,
      rewardDayModel as never,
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
    const friend = new Types.ObjectId().toHexString();
    const open = {
      _id: new Types.ObjectId(),
      inviterId,
      inviterIsGuest: false,
      gameId: 'chess_v1',
      inviterIpHash: 'inviter-ip',
      visitors: [{ userId: friend, ipHash: 'friend-ip' }],
    };
    const run = (
      players: string[] = [inviterId, friend],
      durationMs: number | undefined = 60_000,
    ) => service.onRoomGameCompleted(roomId, players, durationMs);
    const blockedWith = (reason: string) =>
      expect(challengeModel.updateOne).toHaveBeenCalledWith(
        { _id: open._id },
        {
          $set: expect.objectContaining({
            blockedReason: reason,
          }) as unknown,
        },
      );
    beforeEach(() => {
      challengeModel.find.mockReturnValue(chain([open]));
    });

    it('pays the inviter once when a registered friend finished', async () => {
      await run();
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
      await run([inviterId, 'bot_1']);
      expect(wallet.credit).not.toHaveBeenCalled();
      expect(challengeModel.findOneAndUpdate).not.toHaveBeenCalled();
    });

    it('never pays for a guest friend', async () => {
      await run([inviterId, 'anon_abcd1234']);
      expect(wallet.credit).not.toHaveBeenCalled();
      blockedWith('friend_guest');
    });

    it('blocks and flags a friend on the inviter network', async () => {
      challengeModel.find.mockReturnValue(
        chain([
          { ...open, visitors: [{ userId: friend, ipHash: 'inviter-ip' }] },
        ]),
      );
      await run();
      expect(wallet.credit).not.toHaveBeenCalled();
      blockedWith('same_ip');
    });

    it('blocks a friend who never opened the link', async () => {
      challengeModel.find.mockReturnValue(chain([{ ...open, visitors: [] }]));
      await run();
      expect(wallet.credit).not.toHaveBeenCalled();
      blockedWith('no_link_visit');
    });

    it('blocks and flags a game that was too short', async () => {
      await run([inviterId, friend], 3_000);
      expect(wallet.credit).not.toHaveBeenCalled();
      blockedWith('too_short');
    });

    it('caps rewards per network per day', async () => {
      challengeModel.countDocuments.mockResolvedValue(3);
      await run();
      expect(wallet.credit).not.toHaveBeenCalled();
      blockedWith('ip_cap');
    });

    it('does not repay the same inviter and friend pair', async () => {
      challengeModel.countDocuments
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(1);
      await run();
      expect(wallet.credit).not.toHaveBeenCalled();
      blockedWith('pair_repeat');
    });

    it('skips payout when the atomic daily budget is exhausted', async () => {
      rewardDayModel.findOneAndUpdate.mockResolvedValue(null);
      await run();
      expect(wallet.credit).not.toHaveBeenCalled();
      blockedWith('daily_cap');
    });

    it('treats a duplicate-key race on the day row as cap reached', async () => {
      rewardDayModel.findOneAndUpdate.mockRejectedValue({ code: 11000 });
      await run();
      expect(wallet.credit).not.toHaveBeenCalled();
    });

    it('releases the reserved budget when the wallet credit fails', async () => {
      wallet.credit.mockRejectedValue(new Error('boom'));
      await run();
      expect(rewardDayModel.updateOne).toHaveBeenCalledWith(
        expect.any(Object),
        { $inc: { total: -20 } },
      );
    });

    it('never pays guest inviters or when disabled', async () => {
      challengeModel.find.mockReturnValue(
        chain([{ ...open, inviterIsGuest: true }]),
      );
      await run();
      settings.challenge_inviter_reward_coins = 0;
      challengeModel.find.mockReturnValue(chain([open]));
      await run();
      expect(wallet.credit).not.toHaveBeenCalled();
    });

    it('does not double pay when the claim is lost', async () => {
      challengeModel.findOneAndUpdate.mockResolvedValue(null);
      await run();
      expect(wallet.credit).not.toHaveBeenCalled();
    });
  });
});
