'use client';

import { memo, useMemo } from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { waveComposition } from '@arcadeum/games-core/games/tower-defense/tower-defense.sim';

interface WaveHudProps {
  wave: number;
  totalWaves: number;
  baseHealth: number;
  maxBaseHealth: number;
  gold: number;
  /** The wave animation is playing. */
  replaying: boolean;
  /** Shown on the end-turn button: "Start wave" when this ends the round. */
  endsRound: boolean;
  canEndTurn: boolean;
  isGameOver: boolean;
  onEndTurn: () => void;
  onSkipReplay: () => void;
}

function WaveHudImpl({
  wave,
  totalWaves,
  baseHealth,
  maxBaseHealth,
  gold,
  replaying,
  endsRound,
  canEndTurn,
  isGameOver,
  onEndTurn,
  onSkipReplay,
}: WaveHudProps) {
  const { t } = useTranslation();
  const upcoming = useMemo(() => waveComposition(wave), [wave]);
  const hasBoss = upcoming.includes('boss');
  const healthPct = Math.max(
    0,
    Math.min(100, (baseHealth / maxBaseHealth) * 100),
  );
  const low = healthPct <= 30;

  return (
    <div
      data-testid="td-hud"
      className="flex flex-col gap-2 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-bold text-[var(--color)]">
          {t('games.tower_defense_v1.game.waveLabel', {
            wave: Math.min(wave, totalWaves),
            total: totalWaves,
          })}
        </span>
        <span
          data-testid="td-gold"
          className="font-bold text-[#facc15]"
          aria-label={t('games.tower_defense_v1.game.goldLabel')}
        >
          {'🪙 '}
          {gold}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span aria-hidden="true">🏰</span>
        <div
          role="progressbar"
          aria-label={t('games.tower_defense_v1.game.baseLabel')}
          aria-valuemin={0}
          aria-valuemax={maxBaseHealth}
          aria-valuenow={baseHealth}
          className="h-3 flex-1 overflow-hidden rounded-full bg-black/30"
        >
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${healthPct}%`,
              background: low ? '#ef4444' : '#22c55e',
            }}
          />
        </div>
        <span className="min-w-[3ch] text-right text-xs font-bold text-[var(--color)]">
          {baseHealth}
        </span>
      </div>

      {!isGameOver ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[var(--textSecondary)]">
            {replaying
              ? t('games.tower_defense_v1.game.replaying', { wave: wave - 1 })
              : hasBoss
                ? `${t('games.tower_defense_v1.game.bossIncoming')} · ${t('games.tower_defense_v1.game.nextWave', { count: upcoming.length })}`
                : t('games.tower_defense_v1.game.nextWave', {
                    count: upcoming.length,
                  })}
          </p>
          {replaying ? (
            <Button variant="outline" size="sm" onClick={onSkipReplay}>
              {t('games.tower_defense_v1.game.skip')}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              disabled={!canEndTurn}
              onClick={onEndTurn}
              data-testid="td-end-turn"
            >
              {endsRound
                ? t('games.tower_defense_v1.game.startWave')
                : t('games.tower_defense_v1.game.endTurn')}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

export const WaveHud = memo(WaveHudImpl);
