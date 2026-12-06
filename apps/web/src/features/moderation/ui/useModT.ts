'use client';

import {
  useTranslation,
  type TranslationKey,
} from '@/shared/i18n/useTranslation';

const PREFIX = 'pages.moderation.';

/**
 * Translator scoped to `pages.moderation`. Keys are often built from
 * validated enums (reasons, outcomes, actions), which the strict key type
 * cannot follow, hence the single cast below.
 */
export function useModT() {
  const { t } = useTranslation();
  return (key: string, params?: Record<string, string | number>): string =>
    // Keys are always under pages.moderation and exist in all 5 locales.
    t(`${PREFIX}${key}` as TranslationKey, params);
}

export type ModT = ReturnType<typeof useModT>;
