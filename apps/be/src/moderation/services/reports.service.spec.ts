import {
  BadRequestException,
  ForbiddenException,
  HttpException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { ReportsService } from './reports.service';
import type { ModerationSettingsService } from './moderation-settings.service';

const chain = <T>(value: T) => ({
  select: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  lean: jest.fn().mockReturnThis(),
  exec: jest.fn().mockResolvedValue(value),
});

const firstArg = (m: jest.Mock): Record<string, unknown> =>
  (m.mock.calls[0] as unknown[])[0] as Record<string, unknown>;

describe('ReportsService', () => {
  const reporter = new Types.ObjectId().toHexString();
  const offender = new Types.ObjectId().toHexString();
  const messageId = new Types.ObjectId().toHexString();
  const roomId = new Types.ObjectId().toHexString();

  let reportModel: {
    findOne: jest.Mock;
    countDocuments: jest.Mock;
    create: jest.Mock;
    find: jest.Mock;
  };
  let userModel: { findById: jest.Mock };
  let messageModel: { findById: jest.Mock };
  let roomModel: { findById: jest.Mock };
  let sessionModel: { findOne: jest.Mock };
  let service: ReportsService;

  beforeEach(() => {
    reportModel = {
      findOne: jest.fn(() => chain(null)),
      countDocuments: jest.fn(() => ({ exec: jest.fn().mockResolvedValue(0) })),
      create: jest.fn((doc: Record<string, unknown>) =>
        Promise.resolve({
          ...doc,
          _id: new Types.ObjectId(),
          createdAt: new Date('2026-11-01T00:00:00Z'),
        }),
      ),
      find: jest.fn(() => chain([])),
    };
    userModel = {
      findById: jest.fn(() =>
        chain({ _id: new Types.ObjectId(offender), username: 'bad' }),
      ),
    };
    messageModel = {
      findById: jest.fn(() =>
        chain({
          chatId: 'chat-1',
          senderId: offender,
          senderUsername: 'bad',
          receiverIds: [reporter],
          content: 'rude words',
          timestamp: new Date('2026-11-01T00:00:00Z'),
        }),
      ),
    };
    roomModel = {
      findById: jest.fn(() =>
        chain({
          name: 'Room',
          hostId: offender,
          participants: [{ userId: reporter }],
          chatLogs: [
            {
              id: 'm1',
              senderId: offender,
              senderName: 'bad',
              message: 'spam spam',
              createdAt: '2026-11-01T00:00:00Z',
            },
          ],
        }),
      ),
    };
    sessionModel = {
      findOne: jest.fn(() =>
        chain({
          state: {
            logs: [
              {
                id: 's1',
                type: 'message',
                senderId: offender,
                senderName: 'bad',
                message: 'in-game insult',
                scope: 'all',
              },
            ],
          },
        }),
      ),
    };
    const settings = {
      get: jest.fn().mockResolvedValue({ maxReportsPerDay: 3 }),
    } as unknown as ModerationSettingsService;
    service = new ReportsService(
      reportModel as never,
      userModel as never,
      messageModel as never,
      roomModel as never,
      sessionModel as never,
      settings,
    );
  });

  it('stores a chat message report with a snapshot of the content', async () => {
    const res = await service.createReport(reporter, {
      targetType: 'chat_message',
      targetId: messageId,
      reason: 'harassment',
      details: 'keeps insulting me',
    });
    expect(res.duplicate).toBe(false);
    expect(res.reference).toMatch(/^R-[A-Z0-9]{8}$/);
    const created = firstArg(reportModel.create);
    expect(created).toMatchObject({
      reporterId: reporter,
      targetUserId: offender,
      chatId: 'chat-1',
      reason: 'harassment',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Jest asymmetric matcher
      snapshot: expect.objectContaining({ content: 'rude words' }),
    });
  });

  it('rejects reports on messages the reporter cannot see', async () => {
    messageModel.findById.mockReturnValueOnce(
      chain({ senderId: offender, receiverIds: ['someone-else'] }),
    );
    await expect(
      service.createReport(reporter, {
        targetType: 'chat_message',
        targetId: messageId,
        reason: 'spam',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('captures room chat messages', async () => {
    await service.createReport(reporter, {
      targetType: 'room_message',
      targetId: 'm1',
      roomId,
      reason: 'spam',
    });
    expect(firstArg(reportModel.create)).toMatchObject({
      targetUserId: offender,
      roomId,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Jest asymmetric matcher
      snapshot: expect.objectContaining({ content: 'spam spam' }),
    });
  });

  it('falls back to in-game session chat and lets spectators report public messages', async () => {
    roomModel.findById.mockReturnValueOnce(
      chain({ name: 'Room', hostId: offender, participants: [], chatLogs: [] }),
    );
    await service.createReport(reporter, {
      targetType: 'room_message',
      targetId: 's1',
      roomId,
      reason: 'harassment',
    });
    expect(firstArg(reportModel.create)).toMatchObject({
      targetUserId: offender,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Jest asymmetric matcher
      snapshot: expect.objectContaining({ content: 'in-game insult' }),
    });
  });

  it('returns the existing open report instead of duplicating', async () => {
    const existingId = new Types.ObjectId();
    reportModel.findOne.mockReturnValueOnce(
      chain({ _id: existingId, reference: 'R-EXISTING' }),
    );
    await expect(
      service.createReport(reporter, {
        targetType: 'user',
        targetId: offender,
        reason: 'spam',
      }),
    ).resolves.toEqual({
      id: String(existingId),
      reference: 'R-EXISTING',
      duplicate: true,
    });
    expect(reportModel.create).not.toHaveBeenCalled();
  });

  it('enforces the daily report cap', async () => {
    reportModel.countDocuments.mockReturnValueOnce({
      exec: jest.fn().mockResolvedValue(3),
    });
    const err = await service
      .createReport(reporter, {
        targetType: 'user',
        targetId: offender,
        reason: 'spam',
      })
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(HttpException);
    expect((err as HttpException).getStatus()).toBe(429);
  });

  it('refuses self-reports', async () => {
    await expect(
      service.createReport(offender, {
        targetType: 'user',
        targetId: offender,
        reason: 'spam',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('requires name and email for notices except child safety', async () => {
    const base = {
      location: 'https://arcadeum.games/profile/x',
      explanation: 'This profile shares stolen personal data of a person.',
      goodFaith: true as const,
    };
    await expect(
      service.submitNotice({ ...base, reason: 'illegal_content' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    const receipt = await service.submitNotice({
      ...base,
      reason: 'child_safety',
    });
    expect(receipt.reference).toMatch(/^N-/);
    expect(firstArg(reportModel.create)).toMatchObject({
      reporterId: null,
      targetType: 'illegal_content_notice',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Jest asymmetric matcher
      notice: expect.objectContaining({ goodFaith: true, email: null }),
    });
  });

  it('maps own reports to coarse outcomes only', async () => {
    reportModel.find.mockReturnValueOnce(
      chain([
        {
          _id: new Types.ObjectId(),
          reference: 'R-1',
          targetType: 'user',
          reason: 'spam',
          status: 'actioned',
          createdAt: new Date(),
          resolution: { resolvedAt: new Date(), action: 'ban' },
        },
      ]),
    );
    const [mine] = await service.listMine(reporter);
    expect(mine.outcome).toBe('action_taken');
    expect(mine).not.toHaveProperty('resolution');
  });
});
