import { describe, it, expect } from 'vitest';
import {
  contactLinkForReceipt,
  formatReceiptAmount,
  formatReceiptDate,
  itemSummary,
} from './format';

describe('receipt formatting', () => {
  it('formats USD cents and ARC tokens', () => {
    expect(formatReceiptAmount(499, 'USD', 'en')).toBe('$4.99');
    expect(formatReceiptAmount(1200, 'ARC', 'en')).toBe('1,200 ARC');
  });

  it('returns an empty date for bad input', () => {
    expect(formatReceiptDate(null, 'en')).toBe('');
    expect(formatReceiptDate('nope', 'en')).toBe('');
    expect(formatReceiptDate('2026-11-29T10:00:00.000Z', 'en')).toContain(
      '2026',
    );
  });

  it('summarises items', () => {
    const more = (n: number) => `+${n}`;
    expect(itemSummary([], more)).toBe('');
    expect(itemSummary([{ description: 'Gem pack', quantity: 2 }], more)).toBe(
      'Gem pack x 2',
    );
    expect(
      itemSummary(
        [
          { description: 'A', quantity: 1 },
          { description: 'B', quantity: 1 },
        ],
        more,
      ),
    ).toBe('A, +1');
  });

  it('prefills the contact form with the receipt number', () => {
    const href = contactLinkForReceipt('/en/contact', 'R-20261101-AAAAAAAA', {
      subject: 'Help with receipt {{number}}',
      message: 'Receipt number: {{number}}\n\nHow can we help? ',
    });
    const url = new URL(href, 'https://x.test');
    expect(url.pathname).toBe('/en/contact');
    expect(url.searchParams.get('subject')).toBe(
      'Help with receipt R-20261101-AAAAAAAA',
    );
    expect(url.searchParams.get('message')).toContain('R-20261101-AAAAAAAA');
  });
});
