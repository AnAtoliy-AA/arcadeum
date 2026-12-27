'use client';

import { useCallback, useEffect, useState } from 'react';
import { Checkbox } from '@arcadeum/ui/components/Checkbox/Checkbox';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { marketingApi } from '@/features/privacy/api/privacyDataApi';
import { useNotificationsStore } from '@/features/notifications/notifications.store';

type Phase = 'loading' | 'off' | 'on' | 'saving' | 'denied' | 'error';

/**
 * Opt-in for the daily reward reminder push. It is a promotional push, so
 * turning it on records explicit marketing push consent (privacy/marketing)
 * AND the notification category. If the browser refuses permission, the
 * consent is withdrawn again so nothing is stored that cannot be honoured.
 * Off by default; never pre-checked.
 */
export function ReminderOptIn({ token }: { token: string }) {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<Phase>('loading');
  const initialize = useNotificationsStore((s) => s.initialize);
  const enableCategory = useNotificationsStore((s) => s.enableCategory);
  const disableCategory = useNotificationsStore((s) => s.disableCategory);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await initialize(token);
        const marketing = await marketingApi.get(token);
        if (cancelled) return;
        const category =
          useNotificationsStore.getState().prefs.daily_reward_ready;
        setPhase(marketing.pushPromotions && category ? 'on' : 'off');
      } catch {
        if (!cancelled) setPhase('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialize, token]);

  const toggle = useCallback(
    async (next: boolean) => {
      setPhase('saving');
      try {
        if (!next) {
          await disableCategory('daily_reward_ready', token);
          setPhase('off');
          return;
        }
        await marketingApi.update({ pushPromotions: true }, token);
        await enableCategory('daily_reward_ready', token);
        const enabled =
          useNotificationsStore.getState().prefs.daily_reward_ready;
        if (!enabled) {
          await marketingApi.update({ pushPromotions: false }, token);
          setPhase('denied');
          return;
        }
        setPhase('on');
      } catch {
        setPhase('error');
      }
    },
    [disableCategory, enableCategory, token],
  );

  if (phase === 'loading') return null;

  return (
    <div
      className="rounded-xl border border-[var(--glassBorder)] px-3 py-2.5"
      data-testid="today-reminder"
    >
      <Checkbox
        checked={phase === 'on' || phase === 'saving'}
        disabled={phase === 'saving'}
        onCheckedChange={(next) => void toggle(next)}
        label={t('pages.dailyRewards.today.reminderLabel')}
        description={t('pages.dailyRewards.today.reminderConsent')}
        testId="today-reminder-checkbox"
      />
      {phase === 'denied' && (
        <p role="alert" className="mt-1 text-xs text-[var(--errorFg)]">
          {t('pages.dailyRewards.today.reminderDenied')}
        </p>
      )}
      {phase === 'error' && (
        <p role="alert" className="mt-1 text-xs text-[var(--errorFg)]">
          {t('pages.dailyRewards.today.reminderError')}
        </p>
      )}
    </div>
  );
}
