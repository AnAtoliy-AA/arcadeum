/** Internal pages a legal document may link to. */
export type LegalLinkTarget =
  'terms' | 'privacy' | 'cookies' | 'contact' | 'settings' | 'privacySettings';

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

export type LegalDocId = 'terms' | 'privacy';

export type LegalLocale = 'en' | 'ru' | 'es' | 'fr' | 'by';
