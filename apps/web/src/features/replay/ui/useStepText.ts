'use client';

import { useCallback } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { describeStep } from '../lib/describeStep';
import type { TimelineStep } from '../lib/timeline.types';

/** Localized one-line description of a step ('' for the start position). */
export function useStepText() {
  const { t } = useTranslation();
  return useCallback(
    (prev: TimelineStep | null, step: TimelineStep): string => {
      const d = describeStep(prev, step);
      if (!d) return '';
      if (d.kind === 'text') return d.text;
      return t(`games.replay.viewer.actions.${d.key}`, d.params);
    },
    [t],
  );
}
