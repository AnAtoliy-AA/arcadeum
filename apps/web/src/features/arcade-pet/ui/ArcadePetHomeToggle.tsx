import React from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface ArcadePetHomeToggleProps {
  isAtHome: boolean;
  onToggle: () => void;
}

/**
 * Full-width toggle that puts every pet to rest at home (growth paused,
 * hunger drops slower) or wakes them up. Text wraps instead of clipping so
 * long translations and narrow phones stay readable. `shrink-0` matters:
 * Button is `overflow-hidden`, so inside the scrolling flex-column panel it
 * would otherwise be squeezed to one line and clip its text.
 */
export const ArcadePetHomeToggle: React.FC<ArcadePetHomeToggleProps> = ({
  isAtHome,
  onToggle,
}) => {
  const { t } = useTranslation();
  const label = isAtHome
    ? t('arcadePetCompanion.homeResting')
    : t('arcadePetCompanion.homeRest');
  const hint = isAtHome
    ? t('arcadePetCompanion.homeRestingHint')
    : t('arcadePetCompanion.homeRestHint');

  return (
    <Button
      variant="glass"
      size="auto"
      fullWidth
      padding="px-3 py-2.5"
      data-testid="arcade-pet-home-toggle-btn"
      data-at-home={isAtHome ? 'true' : 'false'}
      aria-pressed={isAtHome}
      onClick={onToggle}
      className="shrink-0 gap-3 normal-case"
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--backgroundHover)] text-lg"
      >
        {isAtHome ? '💤' : '🏠'}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
        <span
          data-testid="arcade-pet-home-toggle-label"
          className="break-words text-xs font-bold leading-snug text-[var(--color)]"
        >
          {label}
        </span>
        <span
          data-testid="arcade-pet-home-toggle-hint"
          className="break-words text-xs font-normal leading-snug text-[var(--textSecondary)]"
        >
          {hint}
        </span>
      </span>
      {isAtHome && (
        <span
          data-testid="arcade-pet-home-toggle-action"
          className="shrink-0 self-center rounded-full border border-[var(--primary)] px-2.5 py-1 text-xs font-bold text-[var(--primaryFg)]"
        >
          ☀️ {t('arcadePetCompanion.homeWake')}
        </span>
      )}
    </Button>
  );
};
