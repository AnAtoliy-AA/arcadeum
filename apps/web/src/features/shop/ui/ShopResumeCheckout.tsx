'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useTranslation,
  type TranslationKey,
} from '@/shared/i18n/useTranslation';
import { useRequireSession, useResumeIntent } from '@/features/auth-gate';
import { useArcPricing } from '@/features/solana-pay/hooks/useArcPricing';
import { ShopArcPaymentOverlay } from './ShopArcPaymentOverlay';
import { uuid } from './shopCardStyles';
import type { EffectiveShopItem } from '../server/shop.types';

interface ShopResumeCheckoutProps {
  catalog: EffectiveShopItem[];
  ownedIds: ReadonlySet<string>;
  isAuthenticated?: boolean;
  /** Reopen the gems/coins confirm dialog for this item. */
  onResumeBuy: (item: EffectiveShopItem) => void;
}

/**
 * A signed-out user who pressed Buy / ARC was sent to sign in with
 * `?resume=arc:<id>` (or `buy:<id>`). Back on the shop with a session, this
 * reopens the same purchase. The ARC overlay runs the full flow again, so
 * the age policy and the ARC risk acknowledgement still apply.
 */
export function ShopResumeCheckout({
  catalog,
  ownedIds,
  isAuthenticated,
  onResumeBuy,
}: ShopResumeCheckoutProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { isSignedIn } = useRequireSession(isAuthenticated);
  const { pricing, calculateArcPrice } = useArcPricing();
  const [arcItem, setArcItem] = useState<EffectiveShopItem | null>(null);
  const [purchaseId, setPurchaseId] = useState<string>('');

  useResumeIntent(isSignedIn, ({ kind, subjectId }) => {
    const item = catalog.find((c) => c.id === subjectId && c.available);
    if (!item || ownedIds.has(item.id) || item.purchasable === false) return;
    if (kind === 'buy') {
      onResumeBuy(item);
    } else if (kind === 'arc' && item.priceCurrency === 'gems') {
      setPurchaseId(uuid());
      setArcItem(item);
    }
  });

  if (!arcItem || pricing?.shopAllowArc === false) return null;
  const arcPrice = calculateArcPrice(
    arcItem.priceAmount * (pricing?.gemToUsdRate ?? 0.1),
  );
  // Wait for live ARC pricing before showing the checkout.
  if (!(arcPrice > 0)) return null;

  return (
    <ShopArcPaymentOverlay
      itemId={arcItem.id}
      itemLabel={String(t(`pages.shop.${arcItem.nameKey}` as TranslationKey))}
      arcPrice={arcPrice}
      purchaseId={purchaseId}
      onPurchased={() => {
        setArcItem(null);
        router.refresh();
      }}
      onCancel={() => setArcItem(null)}
    />
  );
}
