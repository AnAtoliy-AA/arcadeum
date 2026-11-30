import { describe, it, expect } from 'vitest';
import { interpolateLegal, legalPlaceholders } from './interpolate';
import { formatLegalDate, LEGAL_DOCUMENTS } from './documents';
import { readLegalConfig } from '@/shared/config/legal-config';

describe('interpolateLegal', () => {
  it('replaces known values', () => {
    expect(interpolateLegal('Hi {{name}}', { name: 'Ann' }, '[x]')).toBe(
      'Hi Ann',
    );
  });

  it('marks missing or blank values instead of inventing them', () => {
    expect(
      interpolateLegal('{{a}} / {{b}}', { a: '  ', b: undefined }, '[x]'),
    ).toBe('[x] / [x]');
  });
});

describe('readLegalConfig', () => {
  it('leaves company facts undefined when env is empty', () => {
    const c = readLegalConfig({});
    expect(c.address).toBeUndefined();
    expect(c.vatId).toBeUndefined();
    expect(c.dpoContact).toBeUndefined();
    expect(c.minAge).toBe(18);
    expect(c.governingLaw).toBe('Georgia');
  });

  it('reads values from env and validates the minimum age', () => {
    const c = readLegalConfig({
      NEXT_PUBLIC_LEGAL_ADDRESS: ' 1 Main St ',
      NEXT_PUBLIC_MIN_AGE: '16',
      NEXT_PUBLIC_GOVERNING_LAW: 'Ireland',
    });
    expect(c.address).toBe('1 Main St');
    expect(c.minAge).toBe(16);
    expect(c.governingLaw).toBe('Ireland');
    expect(readLegalConfig({ NEXT_PUBLIC_MIN_AGE: '5' }).minAge).toBe(18);
    expect(readLegalConfig({ NEXT_PUBLIC_MIN_AGE: 'abc' }).minAge).toBe(18);
  });

  it('parses the refund promise days with a 14-day default', () => {
    expect(readLegalConfig({}).refundUnusedDays).toBe(14);
    expect(
      readLegalConfig({ NEXT_PUBLIC_REFUND_UNUSED_DAYS: '0' }).refundUnusedDays,
    ).toBe(0);
    expect(
      readLegalConfig({ NEXT_PUBLIC_REFUND_UNUSED_DAYS: '-3' })
        .refundUnusedDays,
    ).toBe(14);
  });

  it('maps config into placeholders', () => {
    const v = legalPlaceholders(readLegalConfig({}));
    expect(v.minAge).toBe('18');
    expect(v.refundDays).toBe('14');
    expect(v.address).toBeUndefined();
  });
});

describe('documents', () => {
  it('uses ISO dates for versions', () => {
    for (const meta of Object.values(LEGAL_DOCUMENTS)) {
      expect(meta.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(meta.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(meta.updated >= meta.version).toBe(true);
    }
  });

  it('formats dates per locale', () => {
    expect(formatLegalDate('2026-12-01', 'en')).toBe('December 1, 2026');
    expect(formatLegalDate('2026-12-01', 'by')).toMatch(/2026/);
    expect(formatLegalDate('bad', 'en')).toBe('bad');
  });
});
