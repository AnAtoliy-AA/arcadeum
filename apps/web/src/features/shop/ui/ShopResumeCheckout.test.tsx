import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));
vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));
vi.mock('@/features/solana-pay/hooks/useArcPricing', () => ({
  useArcPricing: () => ({
    pricing: { gemToUsdRate: 0.1, shopAllowArc: true },
    calculateArcPrice: () => 42,
  }),
}));
vi.mock('./ShopArcPaymentOverlay', () => ({
  ShopArcPaymentOverlay: (p: { itemId: string; arcPrice: number }) => (
    <div data-testid="arc-overlay">{`${p.itemId}:${p.arcPrice}`}</div>
  ),
}));

import { ShopResumeCheckout } from './ShopResumeCheckout';
import type { EffectiveShopItem } from '../server/shop.types';

const ITEM: EffectiveShopItem = {
  id: 'avatar-cyber-eagle',
  category: 'avatar',
  rarity: 'epic',
  nameKey: 'items.avatar.eagle.name',
  descKey: 'items.avatar.eagle.desc',
  assetUrl: '/test.png',
  defaultPriceAmount: 40,
  defaultPriceCurrency: 'gems',
  available: true,
  priceAmount: 40,
  priceCurrency: 'gems',
  overridden: false,
};

const renderResume = (
  isAuthenticated: boolean,
  owned: ReadonlySet<string> = new Set(),
  onResumeBuy = vi.fn(),
) =>
  render(
    <ShopResumeCheckout
      catalog={[ITEM]}
      ownedIds={owned}
      isAuthenticated={isAuthenticated}
      onResumeBuy={onResumeBuy}
    />,
  );

beforeEach(() => {
  window.history.replaceState(null, '', `/en/shop?resume=arc%3A${ITEM.id}`);
});

describe('ShopResumeCheckout', () => {
  it('reopens the ARC checkout for the item after sign-in and clears the param', () => {
    renderResume(true);
    expect(screen.getByTestId('arc-overlay').textContent).toBe(`${ITEM.id}:42`);
    expect(window.location.search).toBe('');
  });

  it('does nothing while still signed out', () => {
    renderResume(false);
    expect(screen.queryByTestId('arc-overlay')).toBeNull();
    expect(window.location.search).toContain('resume=');
  });

  it('skips items the user already owns', () => {
    renderResume(true, new Set([ITEM.id]));
    expect(screen.queryByTestId('arc-overlay')).toBeNull();
  });

  it('reopens the gems confirm dialog for buy intents', () => {
    window.history.replaceState(null, '', `/en/shop?resume=buy%3A${ITEM.id}`);
    const onResumeBuy = vi.fn();
    renderResume(true, new Set(), onResumeBuy);
    expect(onResumeBuy).toHaveBeenCalledWith(ITEM);
    expect(screen.queryByTestId('arc-overlay')).toBeNull();
  });
});
