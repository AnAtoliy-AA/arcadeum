import { describe, it, expect } from 'vitest';
import { en } from './en';
import { ru } from './ru';
import { es } from './es';
import { fr } from './fr';
import { by } from './by';

const locales = { en, ru, es, fr, by };

describe('contact messages make no unverifiable claims', () => {
  it.each(Object.entries(locales))(
    '%s has no hardcoded stats, uptime, SLA or on-call staff',
    (_loc, messages) => {
      const json = JSON.stringify(messages.contact);
      expect(json).not.toMatch(/2[ ,.]?840|4[.,]9 ★|99[.,]98|98 ?%/);
      expect(json).not.toMatch(/Maria|Anatoliy/);
      expect(json).not.toMatch(/status\.arcadeum\.games/);
      expect(json).not.toMatch(/⋯/);
    },
  );

  it.each(Object.entries(locales))(
    '%s FAQ answers for delete and report point to support email',
    (_loc, messages) => {
      const faq = messages.contact?.sections?.faq;
      expect(faq?.deleteAccount?.answer).toContain('{{email}}');
      expect(faq?.reportPlayer?.answer).toContain('{{email}}');
    },
  );
});
