/**
 * The Privacy Policy provider list must match the engineering inventory in
 * docs/legal/SUBPROCESSORS.md in every locale. This test fails when a provider
 * the code really uses is missing from a language, or when a locale has a
 * different number of listed providers than English.
 */
import { describe, expect, it } from 'vitest';
import { privacyEn } from './en';
import { privacyRu } from './ru';
import { privacyBy } from './by';
import { privacyEs } from './es';
import { privacyFr } from './fr';

type Block = { list?: string[] };
type Section = { id: string; blocks: Block[] };

function recipients(doc: { sections: Section[] }): string[] {
  const section = doc.sections.find((s) => s.id === 'recipients');
  return (section?.blocks ?? []).flatMap((b) => b.list ?? []);
}

const LOCALES = {
  en: privacyEn,
  ru: privacyRu,
  by: privacyBy,
  es: privacyEs,
  fr: privacyFr,
} as const;

/** Provider names that are written the same way in every language. */
const REQUIRED_PROVIDERS = [
  'Vercel',
  'Oracle',
  'MongoDB',
  'Cloudflare',
  'PostHog',
  'Plausible',
  'PayPal',
  'Discord',
  'Sentry',
  'ip-api.com',
  'IPQualityScore',
  'Solana',
  'goqr.me',
  'Telegram',
  'YouTube',
];

describe('privacy policy recipients', () => {
  const englishCount = recipients(privacyEn as never).length;

  it.each(Object.entries(LOCALES))('%s names every provider', (_l, doc) => {
    const text = recipients(doc as never).join('\n');
    for (const provider of REQUIRED_PROVIDERS) {
      expect(text, provider).toContain(provider);
    }
  });

  it.each(Object.entries(LOCALES))(
    '%s lists as many providers as English',
    (_l, doc) => {
      expect(recipients(doc as never)).toHaveLength(englishCount);
    },
  );

  it('English matches the providers in docs/legal/SUBPROCESSORS.md', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- node fs in a test
    const fs = require('node:fs') as typeof import('node:fs');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require('node:path') as typeof import('node:path');
    const doc = fs.readFileSync(
      path.resolve(
        __dirname,
        '../../../../../../../docs/legal/SUBPROCESSORS.md',
      ),
      'utf8',
    );
    for (const provider of REQUIRED_PROVIDERS) {
      expect(doc.toLowerCase(), provider).toContain(provider.toLowerCase());
    }
  });
});
