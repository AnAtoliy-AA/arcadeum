import { Logger } from '@nestjs/common';
import {
  createErrorReporter,
  type CaptureContext,
  type ErrorReporter,
} from '@arcadeum/games-core/error-reporting';

/**
 * Backend error reporting. Off unless a Sentry-compatible DSN is configured
 * (SENTRY_DSN); see docs/TESTING_AND_MONITORING.md. Payloads are scrubbed of
 * tokens, cookies, emails and query strings before leaving the process.
 */
export interface ErrorReportingSettings {
  dsn?: string;
  environment?: string;
  release?: string;
}

const logger = new Logger('ErrorReporting');
const OFF: ErrorReporter = {
  enabled: false,
  captureException: () => undefined,
};

let reporter: ErrorReporter = OFF;
let handlersInstalled = false;

/** Configures the process-wide reporter. Safe to call more than once. */
export function initErrorReporting(settings: ErrorReportingSettings): void {
  reporter = createErrorReporter({
    dsn: settings.dsn?.trim() || undefined,
    environment: settings.environment,
    release: settings.release,
    platform: 'node',
    app: 'be',
    transport: (url, init) => fetch(url, init),
  });
  if (reporter.enabled) {
    logger.log(
      `Error reporting enabled (environment: ${settings.environment ?? 'unset'})`,
    );
  }
}

export function isErrorReportingEnabled(): boolean {
  return reporter.enabled;
}

/** Reports an error. No-op when disabled. Never throws. */
export function reportError(error: unknown, context?: CaptureContext): void {
  reporter.captureException(error, context);
}

/**
 * Forwards crashes that bypass Nest's exception filters. Handlers only observe;
 * Node's default behaviour for uncaught errors is unchanged except that the
 * process is not silently kept alive by this module.
 */
export function installProcessErrorHandlers(): void {
  if (handlersInstalled || !reporter.enabled) return;
  handlersInstalled = true;
  process.on('unhandledRejection', (reason) => {
    reportError(reason, { tags: { source: 'unhandledRejection' } });
  });
  process.on('uncaughtExceptionMonitor', (error) => {
    reportError(error, {
      level: 'fatal',
      tags: { source: 'uncaughtException' },
    });
  });
}

/** Test hook. */
export function resetErrorReportingForTests(): void {
  reporter = OFF;
  handlersInstalled = false;
}
