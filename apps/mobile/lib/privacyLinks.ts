import Constants from 'expo-constants';

type AppExtra = {
  router?: { origin?: string | null };
};

export type PrivacyLinks = {
  /** Privacy policy page. */
  policy: string;
  /** Web Settings > Your privacy (export, marketing choices). */
  manage: string;
  /** Account deletion page (also the public deletion URL for the stores). */
  deleteAccount: string;
};

const FALLBACK_ORIGIN = 'http://localhost:3000';

/** Web origin from `EXPO_PUBLIC_APP_ORIGIN` (exposed as `extra.router.origin`). */
export function getWebOrigin(): string {
  const extra = (Constants.expoConfig?.extra ?? Constants.manifestExtra) as
    AppExtra | undefined;
  const origin = extra?.router?.origin?.trim();
  return origin && /^https?:\/\//i.test(origin)
    ? origin.replace(/\/$/, '')
    : FALLBACK_ORIGIN;
}

/**
 * Unprefixed paths: the web proxy redirects them to the visitor's locale and
 * localized slug, so one URL works for every language.
 */
export function getPrivacyLinks(): PrivacyLinks {
  const origin = getWebOrigin();
  return {
    policy: `${origin}/privacy`,
    manage: `${origin}/settings#privacy`,
    deleteAccount: `${origin}/account/delete`,
  };
}
