import type { LegalDocContent } from '../../types';

/** Lazy-loads the Terms of Service for one locale (English fallback). */
export async function loadTermsDoc(locale: string): Promise<LegalDocContent> {
  switch (locale) {
    case 'ru':
      return (await import('./ru')).termsRu;
    case 'by':
      return (await import('./by')).termsBy;
    case 'es':
      return (await import('./es')).termsEs;
    case 'fr':
      return (await import('./fr')).termsFr;
    default:
      return (await import('./en')).termsEn;
  }
}
