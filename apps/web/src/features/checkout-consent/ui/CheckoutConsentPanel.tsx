'use client';

import { useId, useState } from 'react';
import { Button, Checkbox, Typography } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { pricesIncludeTax } from '@/shared/config/checkout-config';

export interface CheckoutConsentPanelProps {
  /** What is being bought, e.g. "Starter pack (550 gems)". */
  itemLabel: string;
  /** Final amount, already formatted for the locale (e.g. "$4.99"). */
  totalLabel: string;
  /** ISO currency code or token ticker charged (e.g. "USD", "ARC"). */
  currency: string;
  /** Fiat checkouts show the tax line; crypto shows only the amount. */
  showTaxLine?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
  busy?: boolean;
  confirmLabel?: string;
}

/**
 * Final review step before a real-money purchase: item, total and currency,
 * the tax statement, the virtual-currency notice and the explicit (never
 * pre-ticked) immediate-delivery / withdrawal-waiver confirmation.
 */
export function CheckoutConsentPanel({
  itemLabel,
  totalLabel,
  currency,
  showTaxLine = true,
  onConfirm,
  onCancel,
  busy = false,
  confirmLabel,
}: CheckoutConsentPanelProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const [waiver, setWaiver] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleConfirm = () => {
    if (!waiver) {
      setShowError(true);
      return;
    }
    onConfirm();
  };

  return (
    <section
      aria-labelledby={titleId}
      data-testid="checkout-consent-panel"
      className="flex flex-col gap-4 text-left"
    >
      <Typography id={titleId} variant="subheading" as="h2">
        {t('wallet.checkoutConsent.title')}
      </Typography>

      <dl className="flex flex-col gap-2 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-[var(--textSecondary)]">
            {t('wallet.checkoutConsent.item')}
          </dt>
          <dd className="m-0 text-right font-semibold text-[var(--color)]">
            {itemLabel}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[var(--textSecondary)]">
            {t('wallet.checkoutConsent.total')}
          </dt>
          <dd
            className="m-0 text-right text-base font-bold text-[var(--color)]"
            data-testid="checkout-total"
          >
            {totalLabel} {currency}
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-1 text-xs leading-5 text-[var(--textSecondary)]">
        {showTaxLine && (
          <p className="m-0" data-testid="checkout-tax-line">
            {pricesIncludeTax()
              ? t('wallet.checkoutConsent.taxIncluded')
              : t('wallet.checkoutConsent.taxMayApply')}
          </p>
        )}
        {showTaxLine && (
          <p className="m-0">
            {t('wallet.checkoutConsent.currencyNote', { currency })}
          </p>
        )}
        <p className="m-0" data-testid="checkout-virtual-currency-notice">
          {t('wallet.checkoutConsent.virtualCurrencyNotice')}
        </p>
      </div>

      <Checkbox
        checked={waiver}
        onCheckedChange={(next) => {
          setWaiver(next);
          if (next) setShowError(false);
        }}
        label={t('wallet.checkoutConsent.waiverLabel')}
        required
        error={
          showError ? t('wallet.checkoutConsent.waiverRequired') : undefined
        }
        testId="checkout-waiver-checkbox"
      />

      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <Button
          onClick={handleConfirm}
          disabled={busy}
          data-testid="checkout-confirm"
          className="w-full sm:w-auto"
        >
          {confirmLabel ?? t('wallet.checkoutConsent.confirm')}
        </Button>
        {onCancel && (
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={busy}
            className="w-full sm:w-auto"
          >
            {t('wallet.checkoutConsent.cancel')}
          </Button>
        )}
      </div>
    </section>
  );
}
