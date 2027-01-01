'use client';

import { memo, useMemo } from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useSoundSetting } from '@/shared/hooks/useSoundSetting';
import { ENEMY_TYPES } from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import { waveComposition } from '@arcadeum/games-core/games/tower-defense/tower-defense.sim';
import {
  ENEMY_GLYPH_BY_TYPE,
  REPLAY_SPEEDS,
  type ReplaySpeed,
} from '../lib/constants';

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
  speed: ReplaySpeed;
  paused: boolean;
  onSetSpeed: (speed: ReplaySpeed) => void;
  onTogglePause: () => void;
  autoStart: boolean;
  onToggleAutoStart: () => void;
  /** Seconds until the wave starts by itself; null when no countdown runs. */
  autoStartLeft: number | null;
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
  speed,
  paused,
  onSetSpeed,
  onTogglePause,
  autoStart,
  onToggleAutoStart,
  autoStartLeft,
}: WaveHudProps) {
  const { t } = useTranslation();
  const { soundEnabled, setSoundEnabled } = useSoundSetting();
  const upcoming = useMemo(() => waveComposition(wave), [wave]);
  const hasBoss = upcoming.includes('boss');
  const preview = useMemo(
    () =>
      ENEMY_TYPES.map((type) => ({
        type,
        count: upcoming.filter((e) => e === type).length,
      })).filter((e) => e.count > 0),
    [upcoming],
  );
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
          {totalWaves > 0
            ? t('games.tower_defense_v1.game.waveLabel', {
                wave: Math.min(wave, totalWaves),
                total: totalWaves,
              })
            : t('games.tower_defense_v1.game.waveLabelEndless', { wave })}
        </span>
        <button
          type="button"
          data-testid="td-sound"
          aria-pressed={soundEnabled}
          aria-label={t('games.tower_defense_v1.game.sound')}
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--glassBorder)] text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
        >
          <span aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
        </button>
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
              background: low
                ? '#ef4444'
                : healthPct <= 60
                  ? '#facc15'
                  : '#22c55e',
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
            <div
              role="group"
              aria-label={t('games.tower_defense_v1.game.playback')}
              className="flex flex-wrap items-center gap-2"
            >
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px] min-w-[44px]"
                aria-pressed={paused}
                onClick={onTogglePause}
                data-testid="td-pause"
              >
                {paused
                  ? t('games.tower_defense_v1.game.resume')
                  : t('games.tower_defense_v1.game.pause')}
              </Button>
              {REPLAY_SPEEDS.map((s) => (
                <Button
                  key={s}
                  variant={s === speed ? 'primary' : 'outline'}
                  size="sm"
                  className="min-h-[44px] min-w-[44px]"
                  aria-pressed={s === speed}
                  aria-label={t('games.tower_defense_v1.game.speedAria', {
                    speed: s,
                  })}
                  onClick={() => onSetSpeed(s)}
                  data-testid={`td-speed-${s}`}
                >
                  {s}x
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px]"
                onClick={onSkipReplay}
              >
                {t('games.tower_defense_v1.game.skip')}
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {canEndTurn && endsRound ? (
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-[var(--textSecondary)]">
                  <input
                    type="checkbox"
                    checked={autoStart}
                    onChange={onToggleAutoStart}
                    data-testid="td-auto-start"
                    className="h-5 w-5 accent-[var(--primary)]"
                  />
                  {autoStartLeft !== null
                    ? t('games.tower_defense_v1.game.autoStartIn', {
                        seconds: autoStartLeft,
                      })
                    : t('games.tower_defense_v1.game.autoStart')}
                </label>
              ) : null}
              <Button
                variant="primary"
                size="sm"
                className="min-h-[44px]"
                disabled={!canEndTurn}
                onClick={onEndTurn}
                data-testid="td-end-turn"
              >
                {endsRound
                  ? t('games.tower_defense_v1.game.startWave')
                  : t('games.tower_defense_v1.game.endTurn')}
              </Button>
            </div>
          )}
        </div>
      ) : null}

      {!isGameOver && !replaying ? (
        <ul
          data-testid="td-wave-preview"
          aria-label={t('games.tower_defense_v1.game.previewLabel', { wave })}
          className="flex flex-wrap gap-1.5 text-xs text-[var(--color)]"
        >
          {preview.map(({ type, count }) => (
            <li
              key={type}
              className="flex items-center gap-1 rounded-full border border-[var(--glassBorder)] px-2 py-0.5"
            >
              <span aria-hidden="true">{ENEMY_GLYPH_BY_TYPE[type]}</span>
              <span>
                {count} {t(`games.tower_defense_v1.enemies.${type}`)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export const WaveHud = memo(WaveHudImpl);
