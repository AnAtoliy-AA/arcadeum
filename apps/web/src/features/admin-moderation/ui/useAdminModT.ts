'use client';

import {
  useTranslation,
  type TranslationKey,
} from '@/shared/i18n/useTranslation';

const PREFIX = 'pages.moderation.';

/**
 * Translator scoped to `pages.moderation`. Admin strings are under
 * `admin.*`; reasons, target types and grounds are shared with the user UI.
 * Keys are built from validated enums, hence the single cast below.
 */
export function useAdminModT() {
  const { t } = useTranslation();
  return (key: string, params?: Record<string, string | number>): string =>
    // Keys always exist under pages.moderation in all 5 locales.
    t(`${PREFIX}${key}` as TranslationKey, params);
}

export type AdminModT = ReturnType<typeof useAdminModT>;
