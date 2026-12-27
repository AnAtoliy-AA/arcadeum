import {
  createErrorReporter,
  type CaptureContext,
  type ErrorReporter,
} from '@arcadeum/games-core/error-reporting';
import { clientErrorReportingConfig } from './config';

let reporter: ErrorReporter | undefined;
let allowed = false;

function getReporter(): ErrorReporter {
  if (!reporter) {
    reporter = createErrorReporter({
      ...clientErrorReportingConfig,
      platform: 'javascript',
      app: 'web-client',
      transport: (url, init) => fetch(url, { ...init, keepalive: true }),
    });
  }
  return reporter;
}

/** True when a DSN is configured at build time. */
export function isClientErrorReportingConfigured(): boolean {
  return !!clientErrorReportingConfig.dsn;
}

/** Called by ErrorReporterClient whenever analytics consent changes. */
export function setClientErrorReportingAllowed(value: boolean): void {
  allowed = value;
}

/**
 * Reports a browser error. Does nothing unless a DSN is configured AND the
 * visitor consented to analytics cookies. Only the pathname is sent (no query
 * string, no cookies, no storage).
 */
export function reportClientError(
  error: unknown,
  context?: CaptureContext,
): void {
  if (!allowed || !isClientErrorReportingConfigured()) return;
  const path =
    typeof window !== 'undefined' ? window.location.pathname : undefined;
  getReporter().captureException(error, {
    request: path ? { method: 'GET', url: path } : undefined,
    ...context,
  });
}

/** Test hook. */
export function resetClientReporterForTests(): void {
  reporter = undefined;
  allowed = false;
}
