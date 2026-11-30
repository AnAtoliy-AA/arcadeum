import 'server-only';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/shared/i18n';
import { getTranslations } from '@/shared/i18n/server';
import { formatMessage } from '@/shared/i18n/interpolate';
import { moderationDsaEn } from '@/shared/i18n/messages/pages/moderation-dsa/en';
import { appConfig } from '@/shared/config/app-config';

export type DsaMessages = typeof moderationDsaEn;

interface ModerationMessages {
  pages?: { moderation?: Partial<DsaMessages> };
}

/** Load the DSA/notice strings for a locale with English fallback. */
export async function loadDsaMessages(
  rawLocale: string,
): Promise<{ locale: Locale; m: DsaMessages; appName: string }> {
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const messages = (await getTranslations(locale)) as ModerationMessages;
  const mod = messages.pages?.moderation;
  return {
    locale,
    m: {
      dsa: { ...moderationDsaEn.dsa, ...(mod?.dsa ?? {}) },
      notice: { ...moderationDsaEn.notice, ...(mod?.notice ?? {}) },
    },
    appName: appConfig.appName,
  };
}

/** `{{appName}}` interpolation for page copy. */
export const withApp = (text: string, appName: string): string =>
  formatMessage(text, { appName }) ?? text;
