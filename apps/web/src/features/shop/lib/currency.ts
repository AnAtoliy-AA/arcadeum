import type { ShopPriceCurrency } from '../server/shop.types';

export const CURRENCY_COLOR: Record<ShopPriceCurrency, string> = {
  coins: 'var(--goldFg)',
  gems: 'color-mix(in srgb, #a78bfa 45%, var(--color))',
  arcadeum: 'var(--successFg)',
};

export const CURRENCY_GLYPH: Record<ShopPriceCurrency, string> = {
  coins: '🪙',
  gems: '💎',
  arcadeum: '◎',
};
