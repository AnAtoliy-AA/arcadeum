// Error reporting configuration. Off unless a Sentry-compatible DSN is set.
//
//  - NEXT_PUBLIC_SENTRY_DSN: browser reports (inlined at build time). Also
//    gated on cookie consent for analytics, see ErrorReporterClient.
//  - SENTRY_DSN: server reports (Next.js server runtime, read at run time).
//  - SENTRY_ENVIRONMENT / NEXT_PUBLIC_SENTRY_ENVIRONMENT: label such as
//    `staging` or `production`.
//  - SENTRY_RELEASE / NEXT_PUBLIC_SENTRY_RELEASE: optional build identifier.

function trim(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const clientErrorReportingConfig = {
  dsn: trim(process.env.NEXT_PUBLIC_SENTRY_DSN),
  environment:
    trim(process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT) ??
    trim(process.env.NODE_ENV),
  release: trim(process.env.NEXT_PUBLIC_SENTRY_RELEASE),
};

export function readServerErrorReportingConfig(): {
  dsn: string | undefined;
  environment: string | undefined;
  release: string | undefined;
} {
  return {
    dsn: trim(process.env.SENTRY_DSN),
    environment:
      trim(process.env.SENTRY_ENVIRONMENT) ?? trim(process.env.NODE_ENV),
    release: trim(process.env.SENTRY_RELEASE),
  };
}
