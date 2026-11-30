import { describe, it, expect } from 'vitest';
import type { LegalBlock, LegalDocContent } from '../types';
import { termsEn } from './terms/en';
import { termsRu } from './terms/ru';
import { termsBy } from './terms/by';
import { termsEs } from './terms/es';
import { termsFr } from './terms/fr';
import { loadTermsDoc } from './terms';

const KNOWN_PLACEHOLDERS = new Set([
  'appName',
  'legalName',
  'legalForm',
  'registrationNumber',
  'register',
  'vatId',
  'address',
  'representative',
  'phone',
  'email',
  'supportEmail',
  'privacyEmail',
  'legalEmail',
  'dpoContact',
  'euRepresentative',
  'ukRepresentative',
  'supervisoryAuthority',
  'governingLaw',
  'minAge',
  'workingHours',
]);

const docs: Record<string, Record<string, LegalDocContent>> = {
  terms: { en: termsEn, ru: termsRu, by: termsBy, es: termsEs, fr: termsFr },
};

function blockTexts(b: LegalBlock): string[] {
  if ('p' in b) return [b.p];
  if ('list' in b) return b.list;
  if ('note' in b) return [b.note];
  return [b.label];
}

function shape(doc: LegalDocContent) {
  return doc.sections.map((s) => ({
    id: s.id,
    blocks: s.blocks.map((b) =>
      'list' in b
        ? `list:${b.list.length}`
        : 'link' in b
          ? `link:${b.link}`
          : Object.keys(b)[0],
    ),
  }));
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();
}

describe.each(Object.entries(docs))('%s document', (_name, locales) => {
  const en = locales.en;

  it.each(Object.entries(locales))(
    '%s has the same structure as English',
    (_loc, doc) => {
      expect(shape(doc)).toEqual(shape(en));
    },
  );

  it.each(Object.entries(locales))(
    '%s uses the same placeholders as English in every block',
    (_loc, doc) => {
      doc.sections.forEach((s, si) => {
        s.blocks.forEach((b, bi) => {
          const enBlock = en.sections[si].blocks[bi];
          expect(placeholders(blockTexts(b).join(' '))).toEqual(
            placeholders(blockTexts(enBlock).join(' ')),
          );
        });
      });
    },
  );

  it.each(Object.entries(locales))(
    '%s has no em dashes, no empty text and only known placeholders',
    (_loc, doc) => {
      const texts = [
        doc.title,
        doc.summary,
        ...doc.sections.flatMap((s) => [
          s.title,
          ...s.blocks.flatMap(blockTexts),
        ]),
      ];
      for (const t of texts) {
        expect(t.trim().length).toBeGreaterThan(0);
        expect(t).not.toContain('—');
        for (const p of placeholders(t)) {
          expect(KNOWN_PLACEHOLDERS.has(p)).toBe(true);
        }
      }
    },
  );

  it('has unique section ids', () => {
    const ids = en.sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('loadTermsDoc', () => {
  it('loads the requested locale and falls back to English', async () => {
    expect((await loadTermsDoc('fr')).title).toBe(termsFr.title);
    expect((await loadTermsDoc('xx')).title).toBe(termsEn.title);
  });
});
