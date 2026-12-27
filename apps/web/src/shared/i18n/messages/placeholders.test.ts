/**
 * Placeholder style audit.
 *
 * `formatMessage` / `interpolate` only understand `{{key}}`. Copy written as
 * `{key}` silently renders the literal text (e.g. "deleted on {date}") when
 * it goes through that formatter. Many older features still use `{key}` with
 * a manual `.replace('{key}', ...)`, so a global ban is not possible yet.
 * This test pins the rules that must hold:
 *  - the privacy bundle (all rendered with formatMessage) never uses `{key}`;
 *  - no single string mixes both styles (a sure sign of a half-migrated key);
 *  - every locale uses the same `{{key}}` set as English for privacy keys.
 */
import { describe, it, expect } from 'vitest';
import { formatMessage } from '../interpolate';
import { loadMessages } from './index';
import { SUPPORTED_LOCALES } from '../../config/locale-slugs';

type Bundle = Record<string, unknown>;

const SINGLE_BRACE = /(?<![{$])\{[A-Za-z_]\w*\}(?!\})/g;
const DOUBLE_BRACE = /\{\{\s*[A-Za-z_]\w*\s*\}\}/g;
const TIMEOUT_MS = 30_000;

function isPlainObject(v: unknown): v is Bundle {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function leaves(obj: unknown, prefix = ''): Array<[string, string]> {
  if (typeof obj === 'string') return [[prefix, obj]];
  if (!isPlainObject(obj) && !Array.isArray(obj)) return [];
  return Object.entries(obj).flatMap(([k, v]) =>
    leaves(v, prefix ? `${prefix}.${k}` : k),
  );
}

describe('i18n placeholder style', () => {
  it(
    'privacy copy only uses {{key}} placeholders in every locale',
    async () => {
      const offenders: string[] = [];
      for (const locale of SUPPORTED_LOCALES) {
        const messages = await loadMessages(locale);
        for (const [path, text] of leaves(messages.privacy)) {
          if (SINGLE_BRACE.test(text)) offenders.push(`${locale}:${path}`);
          SINGLE_BRACE.lastIndex = 0;
        }
      }
      expect(offenders).toEqual([]);
    },
    TIMEOUT_MS,
  );

  it(
    'no string anywhere mixes {key} and {{key}}',
    async () => {
      const offenders: string[] = [];
      for (const locale of SUPPORTED_LOCALES) {
        const messages = await loadMessages(locale);
        for (const [path, text] of leaves(messages)) {
          const single = text.match(SINGLE_BRACE)?.length ?? 0;
          const double = text.match(DOUBLE_BRACE)?.length ?? 0;
          if (single > 0 && double > 0) offenders.push(`${locale}:${path}`);
        }
      }
      expect(offenders).toEqual([]);
    },
    TIMEOUT_MS,
  );

  it(
    'privacy placeholders match English and leave no literal braces after formatMessage',
    async () => {
      const en = await loadMessages('en');
      const enLeaves = new Map(leaves(en.privacy));
      for (const locale of SUPPORTED_LOCALES) {
        const messages = await loadMessages(locale);
        for (const [path, text] of leaves(messages.privacy)) {
          const names = (s: string) =>
            [...s.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort();
          const expected = names(enLeaves.get(path) ?? '');
          expect(names(text), `${locale}:${path}`).toEqual(expected);
          const params = Object.fromEntries(names(text).map((n) => [n, 'X']));
          if (expected.length > 0) {
            const out = formatMessage(text, params) ?? '';
            expect(out, `${locale}:${path}`).not.toMatch(/[{}]/);
          }
        }
      }
    },
    TIMEOUT_MS,
  );
});
