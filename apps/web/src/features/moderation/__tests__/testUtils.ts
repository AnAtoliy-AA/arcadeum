import { interpolate } from '@arcadeum/games-core';
import { moderationEn } from '@/shared/i18n/messages/pages/moderation/en';

/** Resolve `pages.moderation.*` keys against the English bundle. */
export function translate(
  key: string,
  params?: Record<string, string | number>,
): string {
  let cur: unknown = { pages: { moderation: moderationEn } };
  for (const p of key.split('.')) {
    if (cur && typeof cur === 'object' && p in cur) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return key;
    }
  }
  return typeof cur === 'string' ? interpolate(cur, params ?? {}) : key;
}
