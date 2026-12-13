'use client';

import { useCallback } from 'react';
import { ArcPurchaseFlow } from '@/features/solana-pay/ui/ArcPurchaseFlow';
import { apiClient } from '@/shared/lib/api-client';
import { resumeIntent } from '@/features/auth-gate';

interface BuyItemWithArcProps {
  itemId: string;
  priceAmount: number;
  purchaseId: string;
  token?: string;
  /** Shown on the review step. */
  itemLabel: string;
  onPurchased?: () => void;
  onCancel?: () => void;
}

export function BuyItemWithArc({
  itemId,
  priceAmount,
  purchaseId,
  token,
  itemLabel,
  onPurchased,
  onCancel,
}: BuyItemWithArcProps) {
  const deliver = useCallback(
    async (signature: string) => {
      await apiClient.post(
        '/shop/purchase-with-wallet',
        { itemId, purchaseId, signature },
        { token },
      );
    },
    [itemId, purchaseId, token],
  );

  return (
    <ArcPurchaseFlow
      amount={priceAmount}
      deliver={deliver}
      successKey="successItem"
      itemLabel={itemLabel}
      purpose="shop"
      subjectId={itemId}
      token={token}
      onPurchased={onPurchased}
      onCancel={onCancel}
      resume={resumeIntent('arc', itemId)}
    />
  );
}
