import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const purchaseItemAction = vi.hoisted(() => vi.fn());
const createSolanaPayRequest = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock('../server/shop.actions', () => ({
  equipItemAction: vi.fn(),
  unequipItemAction: vi.fn(),
  purchaseItemAction,
}));
vi.mock('../lib/syncEquippedToSession', () => ({
  syncEquippedToSession: vi.fn(),
}));
vi.mock('@/features/solana-pay/hooks/useArcPricing', () => ({
  useArcPricing: () => ({
    pricing: { gemToUsdRate: 0.1, shopAllowArc: true },
    calculateArcPrice: () => 42,
  }),
}));
vi.mock('@/shared/api/solana-pay', () => ({ createSolanaPayRequest }));
vi.mock('./ShopArcPaymentOverlay', () => ({
  ShopArcPaymentOverlay: () => <div data-testid="arc-overlay" />,
}));

import { ShopCard, type ShopCardLabels } from './ShopCard';
import { useSessionStore } from '@/entities/session/store/sessionStore';
import { useSignInPromptStore } from '@/features/auth-gate';
import type { EffectiveShopItem } from '../server/shop.types';

const labels: ShopCardLabels = {
  owned: 'Owned',
  equipped: 'Equipped',
  buyEquip: 'Buy & equip',
  equip: 'Equip',
  unequip: 'Unequip',
  sell: 'Sell',
};

const ITEM: EffectiveShopItem = {
  id: 'avatar-cyber-panther',
  category: 'avatar',
  rarity: 'epic',
  nameKey: 'items.avatar.panther.name',
  descKey: 'items.avatar.panther.desc',
  assetUrl: '/test.png',
  defaultPriceAmount: 30,
  defaultPriceCurrency: 'gems',
  available: true,
  priceAmount: 30,
  priceCurrency: 'gems',
  overridden: false,
};

const renderCard = (isAuthenticated: boolean) =>
  render(
    <ShopCard
      item={ITEM}
      owned={false}
      equipped={false}
      balance={{ coins: 0, gems: 500, arcadeum: 0 }}
      labels={labels}
      onPurchaseFallback={vi.fn()}
      isAuthenticated={isAuthenticated}
    />,
  );

beforeEach(() => {
  vi.clearAllMocks();
  useSessionStore.setState((s) => ({
    snapshot: { ...s.snapshot, accessToken: null, userId: null },
  }));
  useSignInPromptStore.getState().hide();
  window.history.replaceState(null, '', '/en/shop');
});

describe('ShopCard purchase guard', () => {
  it('signed out + Buy with ARC: sign-in prompt, no payment flow', () => {
    renderCard(false);
    fireEvent.click(screen.getByTestId(`shop-card-arc-${ITEM.id}`));
    expect(useSignInPromptStore.getState()).toMatchObject({
      open: true,
      returnTo: `/en/shop?resume=arc%3A${ITEM.id}`,
    });
    expect(screen.queryByTestId('arc-overlay')).toBeNull();
    expect(createSolanaPayRequest).not.toHaveBeenCalled();
  });

  it('signed out + Buy with gems: sign-in prompt, no purchase call', () => {
    renderCard(false);
    fireEvent.click(screen.getByTestId(`shop-card-action-${ITEM.id}`));
    expect(useSignInPromptStore.getState().returnTo).toBe(
      `/en/shop?resume=buy%3A${ITEM.id}`,
    );
    expect(purchaseItemAction).not.toHaveBeenCalled();
  });

  it('signed in + Buy with ARC: opens the ARC checkout', () => {
    renderCard(true);
    fireEvent.click(screen.getByTestId(`shop-card-arc-${ITEM.id}`));
    expect(screen.getByTestId('arc-overlay')).toBeTruthy();
    expect(useSignInPromptStore.getState().open).toBe(false);
  });

  it('Enter on the ARC button does not trigger the gem purchase', () => {
    renderCard(true);
    fireEvent.keyDown(screen.getByTestId(`shop-card-arc-${ITEM.id}`), {
      key: 'Enter',
    });
    expect(purchaseItemAction).not.toHaveBeenCalled();
  });
});
