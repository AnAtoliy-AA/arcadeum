import { ModerationSettingsService } from './moderation-settings.service';
import type { ConfigService } from '@nestjs/config';

const chain = <T>(value: T) => ({
  lean: jest.fn().mockReturnThis(),
  exec: jest.fn().mockResolvedValue(value),
});

describe('ModerationSettingsService', () => {
  const build = (
    doc: Record<string, unknown> | null,
    env: Record<string, string> = {},
  ) => {
    const model = {
      findOne: jest.fn(() => chain(doc)),
      updateOne: jest.fn(() => ({ exec: jest.fn().mockResolvedValue({}) })),
    };
    const config = { get: jest.fn((k: string) => env[k]) };
    return {
      model,
      service: new ModerationSettingsService(
        model as never,
        config as unknown as ConfigService,
      ),
    };
  };

  it('defaults to mask mode and 20 reports per day', async () => {
    const { service } = build(null);
    const s = await service.get();
    expect(s.chatFilterMode).toBe('mask');
    expect(s.maxReportsPerDay).toBe(20);
    await expect(service.filterChat('what the fuck')).resolves.toEqual({
      allowed: true,
      text: 'what the ****',
      flagged: true,
    });
  });

  it('uses env fallbacks when no admin settings exist', async () => {
    const { service } = build(null, {
      CHAT_FILTER_MODE: 'reject',
      CHAT_BLOCKED_WORDS: 'noob, scrub',
      MODERATION_MAX_REPORTS_PER_DAY: '5',
    });
    const s = await service.get();
    expect(s.maxReportsPerDay).toBe(5);
    expect(s.blockedWords).toEqual(['noob', 'scrub']);
    await expect(service.filterChat('noob')).resolves.toEqual({
      allowed: false,
      reason: 'filtered',
    });
  });

  it('admin settings override env and can turn the filter off', async () => {
    const { service } = build(
      { chatFilterMode: 'off', maxReportsPerDay: 3 },
      { CHAT_FILTER_MODE: 'reject' },
    );
    await expect(service.filterChat('shit')).resolves.toEqual({
      allowed: true,
      text: 'shit',
      flagged: false,
    });
    expect((await service.get()).maxReportsPerDay).toBe(3);
  });

  it('cleans words on update and clears the cache', async () => {
    const { service, model } = build(null);
    await service.get();
    await service.update(
      { blockedWords: [' Foo ', 'foo', ''], chatFilterMode: 'reject' },
      'admin1',
    );
    expect(model.updateOne).toHaveBeenCalledWith(
      { key: 'global' },
      {
        $set: {
          updatedBy: 'admin1',
          chatFilterMode: 'reject',
          blockedWords: ['foo'],
        },
      },
      { upsert: true },
    );
    expect(model.findOne).toHaveBeenCalledTimes(2);
  });
});
