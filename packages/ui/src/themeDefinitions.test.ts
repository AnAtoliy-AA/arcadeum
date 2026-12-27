import { describe, expect, it } from 'vitest';
import { themeDefinitions } from './themeDefinitions';

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('text-safe colour tokens (WCAG AA)', () => {
  const tokens = ['primaryFg', 'successFg', 'warningFg', 'errorFg', 'infoFg', 'goldFg', 'accentFg'];

  for (const [name, theme] of Object.entries(themeDefinitions)) {
    for (const token of tokens) {
      it(`${name}: ${token} reaches 4.5:1 on the page background`, () => {
        expect(contrast(theme[token], theme.background)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe('filled controls on light themes (WCAG AA)', () => {
  const lightThemes = ['light', 'neonLight', 'violetLight', 'tealLight'];

  for (const name of lightThemes) {
    const theme = themeDefinitions[name];
    for (const bg of ['primary', 'primaryGradientStart', 'primaryGradientEnd']) {
      it(`${name}: primaryText on ${bg} reaches 4.5:1`, () => {
        expect(contrast(theme.primaryText, theme[bg])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
