/**
 * Next.js config overrides for local builds run by the git hooks on busy
 * machines. Nothing is overridden when the variables are unset (CI, Vercel).
 *
 * - NEXT_STATIC_GENERATION_TIMEOUT: seconds allowed per static page.
 */
export function localBuildOverrides(env: Record<string, string | undefined>): {
  staticPageGenerationTimeout?: number;
} {
  const timeout = Number(env.NEXT_STATIC_GENERATION_TIMEOUT);
  return Number.isFinite(timeout) && timeout > 0
    ? { staticPageGenerationTimeout: timeout }
    : {};
}
