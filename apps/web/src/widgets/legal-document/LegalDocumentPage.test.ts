import { describe, it, expect } from 'vitest';
import { applyLegalConfig } from './LegalDocumentPage';
import { refundsEn } from '@/shared/legal/docs/refunds/en';
import { termsEn } from '@/shared/legal/docs/terms/en';

describe('applyLegalConfig', () => {
  it('keeps the unused-currency promise when refund days are set', () => {
    const doc = applyLegalConfig('refunds', refundsEn, {
      refundUnusedDays: 14,
    });
    expect(doc.sections.some((s) => s.id === 'unusedCurrency')).toBe(true);
  });

  it('hides the unused-currency promise when refund days are 0', () => {
    const doc = applyLegalConfig('refunds', refundsEn, { refundUnusedDays: 0 });
    expect(doc.sections.some((s) => s.id === 'unusedCurrency')).toBe(false);
    expect(doc.sections.some((s) => s.id === 'withdrawal')).toBe(true);
  });

  it('leaves other documents unchanged', () => {
    expect(applyLegalConfig('terms', termsEn, { refundUnusedDays: 0 })).toBe(
      termsEn,
    );
  });
});
