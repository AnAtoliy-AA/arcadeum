import type { LegalDocContent, RenderedLegalDocId } from '../types';

type Loader = () => Promise<LegalDocContent>;
type LocaleLoaders = Record<'en' | 'ru' | 'by' | 'es' | 'fr', Loader>;

const LOADERS: Record<
  RenderedLegalDocId,
  Partial<LocaleLoaders> & { en: Loader }
> = {
  terms: {
    en: async () => (await import('./terms/en')).termsEn,
    ru: async () => (await import('./terms/ru')).termsRu,
    by: async () => (await import('./terms/by')).termsBy,
    es: async () => (await import('./terms/es')).termsEs,
    fr: async () => (await import('./terms/fr')).termsFr,
  },
  privacy: {
    en: async () => (await import('./privacy/en')).privacyEn,
    ru: async () => (await import('./privacy/ru')).privacyRu,
    by: async () => (await import('./privacy/by')).privacyBy,
    es: async () => (await import('./privacy/es')).privacyEs,
    fr: async () => (await import('./privacy/fr')).privacyFr,
  },
  refunds: {
    en: async () => (await import('./refunds/en')).refundsEn,
    ru: async () => (await import('./refunds/ru')).refundsRu,
    by: async () => (await import('./refunds/by')).refundsBy,
    es: async () => (await import('./refunds/es')).refundsEs,
    fr: async () => (await import('./refunds/fr')).refundsFr,
  },
  legalNotice: {
    en: async () => (await import('./legalNotice/en')).legalNoticeEn,
    ru: async () => (await import('./legalNotice/ru')).legalNoticeRu,
    by: async () => (await import('./legalNotice/by')).legalNoticeBy,
    es: async () => (await import('./legalNotice/es')).legalNoticeEs,
    fr: async () => (await import('./legalNotice/fr')).legalNoticeFr,
  },
  accessibility: {
    en: async () => (await import('./accessibility/en')).accessibilityEn,
    ru: async () => (await import('./accessibility/ru')).accessibilityRu,
    by: async () => (await import('./accessibility/by')).accessibilityBy,
    es: async () => (await import('./accessibility/es')).accessibilityEs,
    fr: async () => (await import('./accessibility/fr')).accessibilityFr,
  },
};

/** Lazy-loads one legal document for a locale (English fallback). */
export async function loadLegalDoc(
  id: RenderedLegalDocId,
  locale: string,
): Promise<LegalDocContent> {
  const loaders = LOADERS[id];
  const loader = loaders[locale as keyof LocaleLoaders] ?? loaders.en;
  return loader();
}
