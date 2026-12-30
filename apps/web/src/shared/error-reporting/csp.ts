/**
 * CSP `connect-src` origins for browser error reporting: the host of
 * NEXT_PUBLIC_SENTRY_DSN, or nothing when reporting is off. Imported by
 * next.config.ts, so it must stay dependency-free.
 */
export function sentryCspOrigins(
  dsn: string | undefined = process.env.NEXT_PUBLIC_SENTRY_DSN,
): string[] {
  const match = /^(https?):\/\/[^@/\s]+@([^/\s]+)\//.exec(dsn?.trim() ?? '');
  return match ? [`${match[1]}://${match[2]}`] : [];
}
