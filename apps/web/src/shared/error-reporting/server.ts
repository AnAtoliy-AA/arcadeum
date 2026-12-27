import {
  createErrorReporter,
  type CaptureContext,
  type ErrorReporter,
} from '@arcadeum/games-core/error-reporting';
import { readServerErrorReportingConfig } from './config';

let cached: ErrorReporter | undefined;

function serverReporter(): ErrorReporter {
  if (!cached) {
    const config = readServerErrorReportingConfig();
    cached = createErrorReporter({
      ...config,
      platform: 'node',
      app: 'web-server',
      transport: (url, init) => fetch(url, init),
    });
  }
  return cached;
}

/** Reports a server-side error. No-op without SENTRY_DSN. Never throws. */
export function reportServerError(
  error: unknown,
  context?: CaptureContext,
): void {
  serverReporter().captureException(error, context);
}

/** Test hook: forget the cached reporter so env changes take effect. */
export function resetServerReporterForTests(): void {
  cached = undefined;
}
