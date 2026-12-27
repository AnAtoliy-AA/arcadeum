import { ConflictException, ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { SanctionsService } from './sanctions.service';
import type { ChatPolicyService } from './chat-policy.service';
import type { ModerationAuditService } from './moderation-audit.service';
import type { ModerationNotifier } from './moderation-notifier.service';

const chain = <T>(value: T) => ({
  select: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  lean: jest.fn().mockReturnThis(),
  exec: jest.fn().mockResolvedValue(value),
});
const execOk = () => ({ exec: jest.fn().mockResolvedValue({}) });

describe('SanctionsService', () => {
  const userId = new Types.ObjectId().toHexString();
  const modId = new Types.ObjectId().toHexString();

  let sanctionModel: Record<string, jest.Mock>;
  let userModel: Record<string, jest.Mock>;
  let profileModel: Record<string, jest.Mock>;
  let messageModel: Record<string, jest.Mock>;
  let roomModel: Record<string, jest.Mock>;
  let chatPolicy: { invalidateMute: jest.Mock };
  let audit: { record: jest.Mock };
  let notifier: { notifyDecision: jest.Mock; notifyAppealOutcome: jest.Mock };
  let sessions: { onAccountBlocked: jest.Mock; onAccountUnblocked: jest.Mock };
  let service: SanctionsService;

  beforeEach(() => {
    sanctionModel = {
      create: jest.fn((doc: Record<string, unknown>) => {
        const full = {
          ...doc,
          _id: new Types.ObjectId(),
          createdAt: new Date(),
        };
        return Promise.resolve({ ...full, toObject: () => full });
      }),
      find: jest.fn(() => chain([])),
      findById: jest.fn(),
      findOne: jest.fn(),
      exists: jest.fn(() => chain(null)),
    };
    userModel = {
      findById: jest.fn(() => chain({ role: 'free' })),
      updateOne: jest.fn(execOk),
    };
    profileModel = { updateOne: jest.fn(execOk) };
    messageModel = { deleteOne: jest.fn(execOk) };
    roomModel = { updateOne: jest.fn(execOk) };
    chatPolicy = { invalidateMute: jest.fn() };
    audit = { record: jest.fn().mockResolvedValue(undefined) };
    notifier = {
      notifyDecision: jest.fn().mockResolvedValue(undefined),
      notifyAppealOutcome: jest.fn().mockResolvedValue(undefined),
    };
    sessions = {
      onAccountBlocked: jest.fn().mockResolvedValue(undefined),
      onAccountUnblocked: jest.fn(),
    };
    service = new SanctionsService(
      sanctionModel as never,
      userModel as never,
      profileModel as never,
      messageModel as never,
      roomModel as never,
      { updateOne: jest.fn(execOk) } as never,
      chatPolicy as unknown as ChatPolicyService,
      audit as unknown as ModerationAuditService,
      notifier as unknown as ModerationNotifier,
      sessions as never,
    );
  });

  const base = {
    userId,
    moderatorId: modId,
    statement: 'Repeated insults in chat.',
    ground: 'terms_violation' as const,
  };

  it('mutes for the requested period, audits and notifies', async () => {
    const before = Date.now();
    const s = await service.apply({
      ...base,
      action: 'mute',
      durationHours: 2,
    });
    const until = (s.until as Date).getTime();
    expect(until).toBeGreaterThanOrEqual(before + 2 * 3600_000);
    expect(s.active).toBe(true);
    expect(chatPolicy.invalidateMute).toHaveBeenCalledWith(userId);
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'sanction.mute' }),
    );
    expect(notifier.notifyDecision).toHaveBeenCalledWith(userId, String(s._id));
  });

  it('bans by blocking the account', async () => {
    await service.apply({ ...base, action: 'ban' });
    expect(userModel.updateOne).toHaveBeenCalledWith(
      { _id: { $eq: new Types.ObjectId(userId) } },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Jest asymmetric matcher
      { $set: expect.objectContaining({ isBlocked: true }) },
    );
  });

  it('a ban ends open sessions: tokens, status cache and sockets', async () => {
    await service.apply({ ...base, action: 'ban' });
    expect(sessions.onAccountBlocked).toHaveBeenCalledWith(userId);
  });

  it('a mute does not end sessions', async () => {
    await service.apply({ ...base, action: 'mute', durationHours: 1 });
    expect(sessions.onAccountBlocked).not.toHaveBeenCalled();
  });

  it('an expired timed ban lifts the block and frees the account at once', async () => {
    const d = doc({ action: 'ban' });
    sanctionModel.find.mockReturnValueOnce(chain([{ _id: d._id }]));
    sanctionModel.findById.mockReturnValue({ exec: () => Promise.resolve(d) });
    await service.expireSanctions();
    expect(userModel.updateOne).toHaveBeenCalledWith(expect.anything(), {
      $set: { isBlocked: false, blockedAt: null, blockedReason: null },
    });
    expect(sessions.onAccountUnblocked).toHaveBeenCalledWith(userId);
  });

  it('resets username on both user and profile documents', async () => {
    await service.apply({ ...base, action: 'reset_username' });
    const call = userModel.updateOne.mock.calls[0] as unknown[];
    const set = (call[1] as { $set: { username: string } }).$set;
    expect(set.username).toMatch(/^player_[0-9a-f]{8}$/);
    expect(profileModel.updateOne).toHaveBeenCalled();
  });

  it('removes a reported room chat message', async () => {
    await service.apply({
      ...base,
      action: 'remove_content',
      report: {
        _id: new Types.ObjectId(),
        targetType: 'room_message',
        targetId: 'm1',
        roomId: 'r1',
        snapshot: { content: 'x', capturedAt: new Date() },
      },
    });
    expect(roomModel.updateOne).toHaveBeenCalledWith(
      { _id: 'r1' },
      { $pull: { chatLogs: { id: 'm1' } } },
    );
  });

  it('never sanctions admins or yourself', async () => {
    userModel.findById.mockReturnValueOnce(chain({ role: 'admin' }));
    await expect(
      service.apply({ ...base, action: 'warn' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      service.apply({ ...base, moderatorId: userId, action: 'warn' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  const doc = (over: Record<string, unknown> = {}) => {
    const d: Record<string, unknown> = {
      _id: new Types.ObjectId(),
      userId,
      action: 'ban',
      active: true,
      moderatorId: modId,
      appealStatus: 'none',
      appeal: null,
      statement: 's',
      ground: 'terms_violation',
      createdAt: new Date(),
      ...over,
    };
    d.save = jest.fn().mockResolvedValue(d);
    d.toObject = () => d;
    return d;
  };

  it('accepts one appeal and refuses a second', async () => {
    const d = doc();
    sanctionModel.findOne.mockReturnValue({ exec: () => Promise.resolve(d) });
    const view = await service.submitAppeal(userId, String(d._id), 'Not me');
    expect(view.appealStatus).toBe('pending');
    await expect(
      service.submitAppeal(userId, String(d._id), 'again'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('reversing an appeal lifts the ban and notifies', async () => {
    const d = doc({
      appealStatus: 'pending',
      appeal: { text: 't', submittedAt: new Date() },
    });
    sanctionModel.findById.mockReturnValue({ exec: () => Promise.resolve(d) });
    const view = await service.resolveAppeal(
      String(d._id),
      'other-mod',
      'reversed',
      'Evidence was insufficient.',
    );
    expect(view.appealStatus).toBe('reversed');
    expect(d.active).toBe(false);
    expect(userModel.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({ _id: { $eq: new Types.ObjectId(userId) } }),
      { $set: { isBlocked: false, blockedAt: null, blockedReason: null } },
    );
    expect(notifier.notifyAppealOutcome).toHaveBeenCalledWith(
      userId,
      String(d._id),
      'reversed',
    );
  });

  it('expires temporary sanctions', async () => {
    const d = doc({ action: 'mute' });
    sanctionModel.find.mockReturnValueOnce(chain([{ _id: d._id }]));
    sanctionModel.findById.mockReturnValue({ exec: () => Promise.resolve(d) });
    await expect(service.expireSanctions()).resolves.toBe(1);
    expect(d.active).toBe(false);
    expect(chatPolicy.invalidateMute).toHaveBeenCalledWith(userId);
  });
});
