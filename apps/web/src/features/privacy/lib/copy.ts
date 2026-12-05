import { en } from '@/shared/i18n/messages/privacy/en';
import type { PrivacyMessages } from '@/shared/i18n/messages/privacy';

/** Locale bundle with English as a safe fallback while messages load. */
export function privacyCopy(
  messages: { privacy?: PrivacyMessages } | null | undefined,
): PrivacyMessages {
  return messages?.privacy ?? en;
}

export function formatDate(iso: string | null, locale: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const tag = locale === 'by' ? 'be' : locale;
  return date.toLocaleDateString(tag, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
