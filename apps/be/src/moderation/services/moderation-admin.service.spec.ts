import { BadRequestException, ConflictException } from '@nestjs/common';
import { Types } from 'mongoose';
import { ModerationAdminService } from './moderation-admin.service';
import type { SanctionsService } from './sanctions.service';
import type { ModerationAuditService } from './moderation-audit.service';
import type { ModerationNotifier } from './moderation-notifier.service';

const chain = <T>(value: T) => ({
  select: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  lean: jest.fn().mockReturnThis(),
  exec: jest.fn().mockResolvedValue(value),
});

describe('ModerationAdminService', () => {
  const reporter = new Types.ObjectId().toHexString();
  const offender = new Types.ObjectId().toHexString();
  const reportId = new Types.ObjectId();
  const report = (over: Record<string, unknown> = {}) => ({
    _id: reportId,
    reference: 'R-ABC',
    reporterId: reporter,
    targetType: 'chat_message',
    targetId: 'msg',
    targetUserId: offender,
    roomId: null,
    chatId: 'c',
    reason: 'harassment',
    details: '',
    snapshot: { content: 'x', capturedAt: new Date() },
    notice: null,
    status: 'open',
    resolution: null,
    notes: [],
    createdAt: new Date(),
    ...over,
  });

  let reportModel: Record<string, jest.Mock>;
  let sanctions: { apply: jest.Mock };
  let audit: { record: jest.Mock };
  let notifier: { notifyReportOutcome: jest.Mock };
  let service: ModerationAdminService;

  beforeEach(() => {
    reportModel = {
      findById: jest.fn(() => chain(report())),
      find: jest.fn(() => chain([report()])),
      countDocuments: jest.fn(() => ({ exec: jest.fn().mockResolvedValue(1) })),
      aggregate: jest.fn(() => ({
        exec: jest.fn().mockResolvedValue([{ _id: 'open', n: 4 }]),
      })),
      updateOne: jest.fn(() => ({ exec: jest.fn().mockResolvedValue({}) })),
    };
    const userModel = {
      find: jest.fn(() =>
        chain([{ _id: new Types.ObjectId(offender), username: 'bad' }]),
      ),
    };
    sanctions = {
      apply: jest.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
    };
    audit = { record: jest.fn().mockResolvedValue(undefined) };
    notifier = { notifyReportOutcome: jest.fn().mockResolvedValue(undefined) };
    service = new ModerationAdminService(
      reportModel as never,
      { find: jest.fn(() => chain([])) } as never,
      userModel as never,
      sanctions as unknown as SanctionsService,
      audit as unknown as ModerationAuditService,
      notifier as unknown as ModerationNotifier,
    );
  });

  it('lists reports with status counts and user names', async () => {
    const page = await service.list({ status: 'open' });
    expect(page.counts).toEqual({ open: 4, actioned: 0, dismissed: 0 });
    expect(page.items[0].targetUserName).toBe('bad');
    expect(reportModel.find).toHaveBeenCalledWith({ status: { $eq: 'open' } });
  });

  it('dismisses without sanction and tells the reporter', async () => {
    await service.act(String(reportId), 'mod', { action: 'dismiss' });
    expect(sanctions.apply).not.toHaveBeenCalled();
    expect(reportModel.updateOne).toHaveBeenCalledWith(
      { _id: reportId, status: 'open' },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Jest asymmetric matcher
      { $set: expect.objectContaining({ status: 'dismissed' }) },
    );
    expect(notifier.notifyReportOutcome).toHaveBeenCalledWith(
      reporter,
      'R-ABC',
      'no_action',
    );
  });

  it('applies a sanction with the statement of reasons', async () => {
    await service.act(String(reportId), 'mod', {
      action: 'mute',
      durationHours: 24,
      statement: 'Insults',
      ground: 'terms_violation',
      note: 'second offence',
    });
    expect(sanctions.apply).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'mute',
        userId: offender,
        statement: 'Insults',
        durationHours: 24,
      }),
    );
    expect(notifier.notifyReportOutcome).toHaveBeenCalledWith(
      reporter,
      'R-ABC',
      'action_taken',
    );
  });

  it('refuses to act twice on the same report', async () => {
    reportModel.findById.mockReturnValueOnce(
      chain(report({ status: 'dismissed' })),
    );
    await expect(
      service.act(String(reportId), 'mod', { action: 'dismiss' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('requires a target user for sanctions (e.g. external notices)', async () => {
    reportModel.findById.mockReturnValueOnce(
      chain(report({ targetUserId: null, reporterId: null })),
    );
    await expect(
      service.act(String(reportId), 'mod', {
        action: 'warn',
        statement: 's',
        ground: 'illegal_content',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
