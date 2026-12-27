import { Types } from 'mongoose';
import { DailyRewardsNotificationCron } from './daily-rewards.notification.cron';
import type { NotificationDispatcher } from '../notifications/notifications.dispatcher';
import type { NotificationsService } from '../notifications/notifications.service';
import type { MarketingConsentService } from '../privacy/marketing/marketing-consent.service';

const ONE_HOUR_MS = 60 * 60 * 1000;

function buildCron(overrides: {
  optedIn: Types.ObjectId[];
  matchingDocs: Array<{ userId: Types.ObjectId; updatedAt: Date }>;
  /** Hex ids with push marketing consent; defaults to every matching doc. */
  consented?: string[];
}) {
  const findExec = jest.fn().mockResolvedValue(overrides.matchingDocs);
  const modelFind = jest.fn().mockReturnValue({
    lean: jest.fn().mockReturnValue({ exec: findExec }),
  });
  const model = { find: modelFind } as unknown as ConstructorParameters<
    typeof DailyRewardsNotificationCron
  >[0];

  const dispatcher = {
    dispatch: jest.fn().mockResolvedValue(undefined),
    dispatchMany: jest.fn().mockResolvedValue(undefined),
  } as unknown as NotificationDispatcher;
  const notifications = {
    listUserIdsWithCategoryEnabled: jest
      .fn()
      .mockResolvedValue(overrides.optedIn),
    getTimezones: jest.fn().mockResolvedValue(new Map()),
  } as unknown as NotificationsService;

  const consented =
    overrides.consented ??
    overrides.matchingDocs.map((d) => d.userId.toHexString());
  const marketing = {
    consentedUserIds: jest
      .fn()
      .mockImplementation((ids: string[]) =>
        Promise.resolve(new Set(ids.filter((id) => consented.includes(id)))),
      ),
  } as unknown as MarketingConsentService;

  const cron = new DailyRewardsNotificationCron(
    model,
    dispatcher,
    notifications,
    marketing,
  );
  return { cron, dispatcher, notifications, modelFind, marketing };
}

describe('DailyRewardsNotificationCron', () => {
  it('skips work when no users are opted in', async () => {
    const { cron, modelFind } = buildCron({ optedIn: [], matchingDocs: [] });
    await cron.run();
    expect(modelFind).not.toHaveBeenCalled();
  });

  it('dispatches one notification per due user', async () => {
    const a = new Types.ObjectId();
    const b = new Types.ObjectId();
    const { cron, dispatcher } = buildCron({
      optedIn: [a, b],
      matchingDocs: [
        { userId: a, updatedAt: new Date(Date.now() - 24 * ONE_HOUR_MS) },
        { userId: b, updatedAt: new Date(Date.now() - 24 * ONE_HOUR_MS) },
      ],
    });
    const sent = await cron.notifyDueUsers([a, b]);
    expect(sent).toBe(2);
    // One batched fan-out instead of a serial dispatch per user; the cron
    // already filtered opted-in users, so the pref re-check is skipped.
    expect(dispatcher.dispatchMany).toHaveBeenCalledTimes(1);
    expect(dispatcher.dispatchMany).toHaveBeenCalledWith(
      [a.toHexString(), b.toHexString()],
      expect.objectContaining({
        category: 'daily_reward_ready',
        titleKey: 'notifications.daily_reward_ready.title',
        bodyKey: 'notifications.daily_reward_ready.body',
        url: '/daily-rewards',
        skipCategoryCheck: true,
      }),
    );
  });

  it('never sends the reminder to users without push marketing consent', async () => {
    const a = new Types.ObjectId();
    const b = new Types.ObjectId();
    const { cron, dispatcher, marketing } = buildCron({
      optedIn: [a, b],
      consented: [b.toHexString()],
      matchingDocs: [
        { userId: a, updatedAt: new Date(Date.now() - 24 * ONE_HOUR_MS) },
        { userId: b, updatedAt: new Date(Date.now() - 24 * ONE_HOUR_MS) },
      ],
    });
    const sent = await cron.notifyDueUsers([a, b]);
    expect(sent).toBe(1);
    expect(marketing.consentedUserIds).toHaveBeenCalledWith(
      [a.toHexString(), b.toHexString()],
      'push',
    );
    expect(dispatcher.dispatchMany).toHaveBeenCalledWith(
      [b.toHexString()],
      expect.any(Object),
    );
  });

  it('sends nothing when nobody consented', async () => {
    const a = new Types.ObjectId();
    const { cron, dispatcher } = buildCron({
      optedIn: [a],
      consented: [],
      matchingDocs: [
        { userId: a, updatedAt: new Date(Date.now() - 24 * ONE_HOUR_MS) },
      ],
    });
    expect(await cron.notifyDueUsers([a])).toBe(0);
    expect(dispatcher.dispatchMany).not.toHaveBeenCalled();
  });

  it('queries between 23 and 25 hours ago and only for opted-in users', async () => {
    const a = new Types.ObjectId();
    const { cron, modelFind } = buildCron({
      optedIn: [a],
      matchingDocs: [],
    });
    await cron.notifyDueUsers([a]);
    const calls = modelFind.mock.calls as unknown as Array<
      [
        {
          userId: { $in: Types.ObjectId[] };
          updatedAt: { $gte: Date; $lte: Date };
        },
      ]
    >;
    const filter = calls[0][0];
    expect(filter.userId.$in).toEqual([a]);
    const window =
      filter.updatedAt.$lte.getTime() - filter.updatedAt.$gte.getTime();
    expect(window).toBe(2 * ONE_HOUR_MS);
  });

  it('does NOT throw when the dispatcher fails for one user (run wrapper)', async () => {
    const a = new Types.ObjectId();
    const { cron, dispatcher } = buildCron({
      optedIn: [a],
      matchingDocs: [
        { userId: a, updatedAt: new Date(Date.now() - 24 * ONE_HOUR_MS) },
      ],
    });
    (dispatcher.dispatchMany as jest.Mock).mockRejectedValue(new Error('boom'));
    await expect(cron.run()).resolves.toBeUndefined();
  });
});
