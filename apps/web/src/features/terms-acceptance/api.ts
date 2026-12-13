import { apiClient } from '@/shared/lib/api-client';
import { CURRENT_TERMS_VERSION } from '@/shared/legal/documents';

export type TermsAcceptance = {
  version: string | null;
  acceptedAt: string | null;
};

export type TermsAcceptanceSource = 'signup' | 'prompt';

let pendingSignup: Promise<void> | null = null;

/**
 * Records acceptance of the current Terms right after a successful
 * sign-up. Call `beginSignupAcceptance()` before registering so the
 * re-acceptance prompt waits for this write instead of flashing.
 */
export function beginSignupAcceptance(): (registered: boolean) => void {
  let finish: () => void = () => {};
  pendingSignup = new Promise<void>((resolve) => {
    finish = resolve;
  });
  return (registered: boolean) => {
    const done = () => {
      finish();
      pendingSignup = null;
    };
    if (!registered) {
      done();
      return;
    }
    acceptCurrentTerms('signup')
      .catch(() => {})
      .finally(done);
  };
}

export async function fetchTermsAcceptance(): Promise<TermsAcceptance> {
  if (pendingSignup) await pendingSignup;
  return apiClient.fetch<TermsAcceptance>('/legal/terms-acceptance', {
    cache: 'no-store',
  });
}

export async function acceptCurrentTerms(
  source: TermsAcceptanceSource,
): Promise<TermsAcceptance> {
  return apiClient.fetch<TermsAcceptance>('/legal/terms-acceptance', {
    method: 'POST',
    data: { version: CURRENT_TERMS_VERSION, source },
  });
}

/** True when the user still has to accept the current Terms version. */
export function needsTermsAcceptance(
  acceptance: TermsAcceptance | null,
  current: string = CURRENT_TERMS_VERSION,
): boolean {
  if (!acceptance) return false;
  return !acceptance.version || acceptance.version < current;
}
