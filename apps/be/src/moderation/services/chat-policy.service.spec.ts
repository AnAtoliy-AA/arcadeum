import { ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { WsException } from '@nestjs/websockets';
import { ChatPolicyService, chatRestrictionFrom } from './chat-policy.service';
import type { ModerationSettingsService } from './moderation-settings.service';

const chain = <T>(value: T) => ({
  sort: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  lean: jest.fn().mockReturnThis(),
  exec: jest.fn().mockResolvedValue(value),
});

describe('ChatPolicyService', () => {
  const sender = new Types.ObjectId().toHexString();
  const receiver = new Types.ObjectId().toHexString();
  let sanctionModel: { findOne: jest.Mock };
  let userModel: { exists: jest.Mock; findById: jest.Mock; find: jest.Mock };
  let settings: { filterChat: jest.Mock };
  let service: ChatPolicyService;

  beforeEach(() => {
    sanctionModel = { findOne: jest.fn(() => chain(null)) };
    userModel = {
      exists: jest.fn(() => chain(null)),
      findById: jest.fn(() => chain({ blockedUsers: ['a'] })),
      find: jest.fn(() => chain([{ _id: new Types.ObjectId() }])),
    };
    settings = {
      filterChat: jest.fn((text: string) =>
        Promise.resolve({ allowed: true, text, flagged: false }),
      ),
    };
    service = new ChatPolicyService(
      sanctionModel as never,
      userModel as never,
      settings as unknown as ModerationSettingsService,
    );
  });

  it('allows clean messages and returns filtered text', async () => {
    settings.filterChat.mockResolvedValueOnce({
      allowed: true,
      text: '****',
      flagged: true,
    });
    await expect(
      service.checkOutgoing(sender, 'damn', [receiver]),
    ).resolves.toEqual({ allowed: true, text: '****', flagged: true });
  });

  it('refuses muted senders and reports the mute end', async () => {
    const until = new Date(Date.now() + 60_000);
    sanctionModel.findOne.mockReturnValueOnce(chain({ until }));
    await expect(service.checkOutgoing(sender, 'hi')).resolves.toEqual({
      allowed: false,
      reason: 'muted',
      mutedUntil: until.toISOString(),
    });
  });

  it('caches mute lookups and invalidates on demand', async () => {
    await service.getActiveMute(sender);
    await service.getActiveMute(sender);
    expect(sanctionModel.findOne).toHaveBeenCalledTimes(1);
    service.invalidateMute(sender);
    await service.getActiveMute(sender);
    expect(sanctionModel.findOne).toHaveBeenCalledTimes(2);
  });

  it('refuses direct messages between blocked users', async () => {
    userModel.exists.mockReturnValueOnce(chain({ _id: receiver }));
    await expect(
      service.checkOutgoing(sender, 'hi', [receiver]),
    ).resolves.toEqual({ allowed: false, reason: 'blocked' });
  });

  it('refuses filtered messages in reject mode', async () => {
    settings.filterChat.mockResolvedValueOnce({
      allowed: false,
      reason: 'filtered',
    });
    await expect(service.checkOutgoing(sender, 'x')).resolves.toEqual({
      allowed: false,
      reason: 'filtered',
    });
  });

  it('enforceHttp throws a 403 with the restriction payload', async () => {
    settings.filterChat.mockResolvedValueOnce({
      allowed: false,
      reason: 'filtered',
    });
    await expect(service.enforceHttp(sender, 'x')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('lists both directions of block relations', async () => {
    const ids = await service.getBlockRelations(sender);
    expect(ids).toHaveLength(2);
    expect(ids).toContain('a');
  });

  it('ignores invalid ids when checking blocks', async () => {
    await expect(service.isBlockedBetween('guest-1', receiver)).resolves.toBe(
      false,
    );
    expect(userModel.exists).not.toHaveBeenCalled();
  });

  it('extracts restriction payloads from thrown errors', async () => {
    settings.filterChat.mockResolvedValueOnce({
      allowed: false,
      reason: 'filtered',
    });
    const err = await service
      .enforce(sender, 'x', [], (p) => new WsException(p))
      .catch((e: unknown) => e);
    expect(chatRestrictionFrom(err)).toEqual({
      message: 'chat_restricted',
      reason: 'filtered',
      mutedUntil: null,
    });
    expect(chatRestrictionFrom(new Error('boom'))).toBeNull();
  });
});
