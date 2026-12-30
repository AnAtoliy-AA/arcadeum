'use client';

import { memo } from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { WaveReport } from '../types';

interface WaveSummaryProps {
  report: WaveReport;
  currentUserId: string | null;
  onDismiss: () => void;
}

function WaveSummaryImpl({
  report,
  currentUserId,
  onDismiss,
}: WaveSummaryProps) {
  const { t } = useTranslation();
  const myGold = currentUserId ? (report.goldEarned[currentUserId] ?? 0) : 0;
  return (
    <div
      role="status"
      data-testid="td-wave-summary"
      className="flex flex-col gap-1.5 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-3 text-sm"
    >
      <span className="font-bold text-[var(--color)]">
        {t('games.tower_defense_v1.game.summary.title', { wave: report.wave })}
      </span>
      <span className="text-[var(--textSecondary)]">
        {t('games.tower_defense_v1.game.summary.killed', {
          killed: report.killed,
          total: report.enemiesTotal,
        })}
        {report.leaked > 0
          ? ` · ${t('games.tower_defense_v1.game.summary.leaked', { count: report.leaked })}`
          : ''}
      </span>
      {report.baseDamage > 0 ? (
        <span className="text-[#ef4444]">
          {t('games.tower_defense_v1.game.summary.baseDamage', {
            damage: report.baseDamage,
          })}
        </span>
      ) : null}
      <span className="text-[#facc15]">
        {t('games.tower_defense_v1.game.summary.earned', { gold: myGold })}
        {' · '}
        {t('games.tower_defense_v1.game.summary.bonus', {
          gold: report.clearBonus,
        })}
      </span>
      <div>
        <Button variant="outline" size="sm" onClick={onDismiss}>
          {t('games.tower_defense_v1.game.summary.dismiss')}
        </Button>
      </div>
    </div>
  );
}

export const WaveSummary = memo(WaveSummaryImpl);
