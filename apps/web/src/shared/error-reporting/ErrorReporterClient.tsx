'use client';

// Browser error reporting, opt-in twice: a DSN must be configured at build
// time (NEXT_PUBLIC_SENTRY_DSN) and the visitor must have allowed analytics
// cookies. Renders nothing. Uncaught errors and unhandled rejections are
// forwarded only while consent is granted; withdrawing consent stops it.

import { useEffect } from 'react';
import { isAllowed } from '@/features/consent/model/consent';
import { useConsentStore } from '@/features/consent/model/consentStore';
import {
  isClientErrorReportingConfigured,
  reportClientError,
  setClientErrorReportingAllowed,
} from './client';

export function ErrorReporterClient() {
  const ready = useConsentStore((s) => s.ready);
  const record = useConsentStore((s) => s.record);
  const regime = useConsentStore((s) => s.regime);
  const gpc = useConsentStore((s) => s.gpc);
  const init = useConsentStore((s) => s.init);
  const configured = isClientErrorReportingConfigured();

  useEffect(() => {
    if (configured) init();
  }, [configured, init]);

  const consented = ready && isAllowed({ record, regime, gpc }, 'analytics');

  useEffect(() => {
    if (!configured) return undefined;
    setClientErrorReportingAllowed(consented);
    if (!consented) return undefined;

    const onError = (event: ErrorEvent) => {
      reportClientError(event.error ?? event.message, {
        tags: { source: 'window.onerror' },
      });
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      reportClientError(event.reason, {
        tags: { source: 'unhandledrejection' },
      });
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, [configured, consented]);

  return null;
}
