import type { Instrumentation } from 'next';

/**
 * Reports server-side render, route handler and server action errors to the
 * configured Sentry-compatible endpoint (SENTRY_DSN). Without a DSN this does
 * nothing. Only the route path is sent: no headers, cookies or query string.
 */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { reportServerError } = await import('@/shared/error-reporting/server');
  const digest =
    typeof error === 'object' && error !== null && 'digest' in error
      ? String((error as { digest?: unknown }).digest)
      : undefined;
  reportServerError(error, {
    tags: {
      routeType: context.routeType,
      routePath: context.routePath,
      ...(digest ? { digest } : {}),
    },
    request: { method: request.method, url: request.path },
  });
};
