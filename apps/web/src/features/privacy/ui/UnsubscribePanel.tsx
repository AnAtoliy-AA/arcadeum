'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { Notice } from '@arcadeum/ui/components/Notice/Notice';
import { LoadingState } from '@arcadeum/ui/components/LoadingState/LoadingState';
import { useLanguage } from '@/shared/i18n';
import { useRoutes } from '@/shared/config/useRoutes';
import { marketingApi } from '../api/privacyDataApi';
import { privacyCopy } from '../lib/copy';

type Outcome = 'done' | 'invalid';

/**
 * Target of the unsubscribe link in marketing emails. Works without
 * signing in; the signed token can only switch marketing email off.
 */
export function UnsubscribePanel() {
  const { messages } = useLanguage();
  const copy = privacyCopy(messages).unsubscribe;
  const routes = useRoutes();
  const token = useSearchParams()?.get('token') ?? '';
  const [outcome, setOutcome] = useState<{
    token: string;
    value: Outcome;
  } | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    marketingApi
      .unsubscribe(token)
      .then(() => {
        if (active) setOutcome({ token, value: 'done' });
      })
      .catch(() => {
        if (active) setOutcome({ token, value: 'invalid' });
      });
    return () => {
      active = false;
    };
  }, [token]);

  const result = outcome?.token === token ? outcome.value : null;

  let body: React.ReactNode;
  if (!token) {
    body = (
      <Notice tone="warning" role="alert">
        <span data-testid="unsubscribe-missing">{copy.missing}</span>
      </Notice>
    );
  } else if (!result) {
    body = <LoadingState message={copy.working} />;
  } else if (result === 'done') {
    body = (
      <Notice tone="success" role="status">
        <span data-testid="unsubscribe-done">
          <strong>{copy.doneTitle}</strong> {copy.doneText}
        </span>
      </Notice>
    );
  } else {
    body = (
      <Notice tone="danger" role="alert">
        <span data-testid="unsubscribe-invalid">{copy.invalid}</span>
      </Notice>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div aria-live="polite">{body}</div>
      <LinkButton
        href={`${routes.settings}#privacy`}
        variant="secondary"
        size="sm"
      >
        {copy.manage}
      </LinkButton>
    </div>
  );
}
