'use client';

import { memo } from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface FirstTimeHintProps {
  onOpenRules: () => void;
  onDismiss: () => void;
}

/** A short "what to do now" card for a brand new game; dismissal is remembered. */
function FirstTimeHintImpl({ onOpenRules, onDismiss }: FirstTimeHintProps) {
  const { t } = useTranslation();
  return (
    <div
      role="note"
      data-testid="td-hint"
      className="flex flex-col gap-2 rounded-xl border border-[var(--primary)] bg-[var(--backgroundHover)] p-3 text-sm"
    >
      <p className="font-bold text-[var(--color)]">
        {t('games.tower_defense_v1.game.hint.title')}
      </p>
      <ol className="list-decimal space-y-0.5 pl-5 text-[var(--textSecondary)]">
        <li>{t('games.tower_defense_v1.game.hint.step1')}</li>
        <li>{t('games.tower_defense_v1.game.hint.step2')}</li>
        <li>{t('games.tower_defense_v1.game.hint.step3')}</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          className="min-h-[44px]"
          onClick={onOpenRules}
          data-testid="td-hint-rules"
        >
          {t('games.tower_defense_v1.game.hint.rules')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="min-h-[44px]"
          onClick={onDismiss}
          data-testid="td-hint-dismiss"
        >
          {t('games.tower_defense_v1.game.hint.dismiss')}
        </Button>
      </div>
    </div>
  );
}

export const FirstTimeHint = memo(FirstTimeHintImpl);
