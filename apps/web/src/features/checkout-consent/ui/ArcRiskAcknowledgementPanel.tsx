'use client';

import { useId, useState } from 'react';
import { Button, Checkbox, Notice, Typography } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { acknowledgeArcRisk } from '@/shared/api/arc-risk-ack';
import { checkoutBlockKey } from '../lib/checkout-errors';

interface ArcRiskAcknowledgementPanelProps {
  token?: string;
  onAcknowledged: () => void;
  onCancel?: () => void;
}

/**
 * One-time crypto risk disclaimer shown before the first ARC payment: value
 * can go to zero, irreversible payments, not investment advice, 18+.
 * The backend refuses to create an ARC payment request until this is saved.
 */
export function ArcRiskAcknowledgementPanel({
  token,
  onAcknowledged,
  onCancel,
}: ArcRiskAcknowledgementPanelProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const [risk, setRisk] = useState(false);
  const [notAdvice, setNotAdvice] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allTicked = risk && notAdvice && adult;

  const handleConfirm = async () => {
    if (!allTicked) {
      setError(t('wallet.checkoutConsent.arcRisk.allRequired'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await acknowledgeArcRisk(token);
      onAcknowledged();
    } catch (err) {
      const block = checkoutBlockKey(err);
      setError(
        block
          ? t(`wallet.checkoutConsent.errors.${block}`)
          : t('wallet.checkoutConsent.arcRisk.saveError'),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby={titleId}
      data-testid="arc-risk-ack-panel"
      className="flex flex-col gap-4 text-left"
    >
      <Typography id={titleId} variant="subheading" as="h2">
        {t('wallet.checkoutConsent.arcRisk.title')}
      </Typography>
      <Notice tone="warning" icon="⚠️" className="text-sm">
        {t('wallet.checkoutConsent.arcRisk.intro')}
      </Notice>
      <Checkbox
        checked={risk}
        onCheckedChange={setRisk}
        label={t('wallet.checkoutConsent.arcRisk.acceptRisk')}
        required
        testId="arc-risk-accept"
      />
      <Checkbox
        checked={notAdvice}
        onCheckedChange={setNotAdvice}
        label={t('wallet.checkoutConsent.arcRisk.notAdvice')}
        required
        testId="arc-risk-not-advice"
      />
      <Checkbox
        checked={adult}
        onCheckedChange={setAdult}
        label={t('wallet.checkoutConsent.arcRisk.adult')}
        required
        testId="arc-risk-adult"
      />
      {error && (
        <p role="alert" className="m-0 text-sm text-[var(--error)]">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <Button
          onClick={() => void handleConfirm()}
          disabled={busy}
          data-testid="arc-risk-confirm"
          className="w-full sm:w-auto"
        >
          {t('wallet.checkoutConsent.arcRisk.confirm')}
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
