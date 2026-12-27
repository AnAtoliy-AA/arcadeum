'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { formatCurrency, formatNumber } from '@/shared/i18n/formatters';
import { DEFAULT_LOCALE, type Locale } from '@/shared/config/locale-slugs';
import type { GemPackagePublic } from '../server/gems.types';
import { BuyGemsButton } from './BuyGemsButton';
import { BuyGemsWithArc } from './BuyGemsWithArc';
import { useArcPricing } from '@/features/solana-pay/hooks/useArcPricing';
import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  resumeIntent,
  useRequireSession,
  useResumeIntent,
} from '@/features/auth-gate';

interface GemPackageCardProps {
  pkg: GemPackagePublic;
  locale?: Locale;
  isAuthenticated?: boolean;
  token?: string;
}

export function GemPackageCard({
  pkg,
  locale = DEFAULT_LOCALE,
  isAuthenticated = true,
  token,
}: GemPackageCardProps) {
  const { t } = useTranslation();
  const [showArcPayment, setShowArcPayment] = useState(false);
  // Set when the user comes back from sign-in to finish an ARC purchase;
  // the checkout opens once live ARC pricing is known.
  const [resumeArc, setResumeArc] = useState(false);
  const { pricing, calculateArcPrice } = useArcPricing();
  const { isSignedIn, requireSession } = useRequireSession(isAuthenticated);
  useResumeIntent(
    isSignedIn,
    () => setResumeArc(true),
    (intent) => intent.kind === 'gems-arc' && intent.subjectId === pkg.id,
  );

  const priceUsd = pkg.priceUsdCents / 100;
  const priceDisplay = formatCurrency(priceUsd, locale, 'USD');
  const totalGems = pkg['gems'] + pkg['bonusGems'];
  const fmt = (n: number) => formatNumber(n, locale);
  const itemLabel = `${pkg.name} (${t('wallet.checkoutConsent.card.totalGems', { count: fmt(totalGems) })})`;
  const arcPrice = calculateArcPrice(priceUsd);
  const arcUsdEquivalent =
    priceUsd * (1 - (pricing?.discountPercent ?? 0) / 100);

  const closeArc = () => {
    setShowArcPayment(false);
    setResumeArc(false);
  };

  const arcOpen =
    showArcPayment ||
    (resumeArc && arcPrice > 0 && pricing?.gemsAllowArc !== false);

  if (arcOpen) {
    return createPortal(
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.9)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          overflow: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <div
          data-testid={`gem-package-card-${pkg.id}`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            padding: '20px',
            borderRadius: '16px',
            background: 'rgba(20,20,30,0.98)',
            border: '1px solid rgba(124,58,237,0.3)',
            width: '100%',
            maxWidth: '360px',
            margin: 'auto',
          }}
        >
          <BuyGemsWithArc
            packageId={pkg.id}
            itemLabel={itemLabel}
            amount={arcPrice}
            token={token}
            onPurchased={closeArc}
            onCancel={closeArc}
          />
        </div>
      </div>,
      document.body,
    );
  }

  return (
    <div
      data-testid={`gem-package-card-${pkg.id}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '20px',
        borderRadius: '12px',
        background: 'rgba(124,58,237,0.05)',
        border: '1px solid rgba(124,58,237,0.2)',
        minWidth: '180px',
        flex: '1 1 180px',
      }}
    >
      {/* Package name */}
      <div
        data-testid="package-name"
        style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color)' }}
      >
        {pkg.name}
      </div>

      {/* Gems count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span
          style={{
            fontSize: '28px',
            fontWeight: 700,
            color: 'var(--primaryFg)',
          }}
        >
          {fmt(pkg['gems'])}
        </span>
        <span style={{ fontSize: '13px', color: 'var(--textSecondary)' }}>
          {t('wallet.checkoutConsent.card.gems')}
        </span>

        {/* Bonus badge */}
        {pkg.bonusGems > 0 && (
          <span
            data-testid="bonus-badge"
            style={{
              padding: '2px 8px',
              borderRadius: '999px',
              background: 'rgba(251,191,36,0.15)',
              color: 'var(--goldFg)',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            {t('wallet.checkoutConsent.card.bonus', {
              count: fmt(pkg.bonusGems),
            })}
          </span>
        )}
      </div>

      {/* Total (if bonus) */}
      {pkg.bonusGems > 0 && (
        <div style={{ fontSize: '12px', color: 'var(--textSecondary)' }}>
          {t('wallet.checkoutConsent.card.totalGems', {
            count: fmt(totalGems),
          })}
        </div>
      )}

      {/* Price + Buy buttons — pinned to the bottom */}
      <div
        style={{
          marginTop: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <div
          data-testid="package-price"
          style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color)' }}
        >
          {priceDisplay}{' '}
          <span
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--textSecondary)',
            }}
          >
            USD
          </span>
        </div>

        {arcPrice > 0 && pricing?.gemsAllowArc !== false && (
          <div
            data-testid="arc-price"
            style={{
              fontSize: '14px',
              color: 'var(--successFg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            <span>
              {t('wallet.checkoutConsent.card.orArc', {
                amount: fmt(arcPrice),
              })}
            </span>
            {arcUsdEquivalent < priceUsd && (
              <span style={{ fontSize: '11px', color: 'var(--textSecondary)' }}>
                ~{arcUsdEquivalent.toFixed(2)} USDC
              </span>
            )}
          </div>
        )}

        <BuyGemsButton
          packageId={pkg.id}
          itemLabel={itemLabel}
          totalLabel={priceDisplay}
          isAuthenticated={isAuthenticated}
        />

        {arcPrice > 0 && pricing?.gemsAllowArc !== false && (
          <button
            type="button"
            data-testid={`gem-package-arc-${pkg.id}`}
            onClick={() => {
              // No payment request without a session: sign in first.
              if (
                !requireSession({ resume: resumeIntent('gems-arc', pkg.id) })
              ) {
                return;
              }
              setShowArcPayment(true);
            }}
            style={{
              width: '100%',
              padding: '10px 16px',
              borderRadius: '8px',
              border: 'none',
              background: '#22c55e',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 600,
            }}
          >
            {t('wallet.checkoutConsent.card.payWithArc')}
          </button>
        )}
      </div>
    </div>
  );
}
