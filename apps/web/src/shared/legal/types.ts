/** Internal pages a legal document may link to. */
export type LegalLinkTarget =
  | 'terms'
  | 'privacy'
  | 'cookies'
  | 'contact'
  | 'settings'
  | 'privacySettings'
  | 'refunds'
  | 'legalNotice'
  | 'accessibility';

/** One renderable block of a legal document section. */
export type LegalBlock =
  | { p: string }
  | { list: string[] }
  | { note: string }
  | { link: LegalLinkTarget; label: string };

export type LegalSection = {
  /** Stable anchor id, identical across locales. */
  id: string;
  title: string;
  blocks: LegalBlock[];
};

export type LegalDocContent = {
  title: string;
  summary: string;
  sections: LegalSection[];
};

export type LegalDocId =
  'terms' | 'privacy' | 'refunds' | 'legalNotice' | 'accessibility';

export type LegalLocale = 'en' | 'ru' | 'es' | 'fr' | 'by';

/** Documents whose content is rendered from `docs/` (Privacy follows). */
export type RenderedLegalDocId = Exclude<LegalDocId, 'privacy'>;
