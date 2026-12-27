'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@arcadeum/ui/components/Modal/Modal';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { Checkbox } from '@arcadeum/ui';
import { useSessionStore } from '@/entities/session/store/sessionStore';
import { useLanguage } from '@/shared/i18n';
import { useRoutes } from '@/shared/config/useRoutes';
import { formatLegalDate, LEGAL_DOCUMENTS } from '@/shared/legal/documents';
import {
  acceptCurrentTerms,
  fetchTermsAcceptance,
  needsTermsAcceptance,
  type TermsAcceptance,
} from '../api';

const TITLE_ID = 'terms-acceptance-title';
const HINT_ID = 'terms-acceptance-hint';

/**
 * Asks a signed-in user to accept the current Terms of Service when they
 * have not accepted this version yet (new Terms, or an account created
 * before versioned acceptance existed). Fails open: if the check cannot be
 * made, nothing is shown.
 */
export function TermsAcceptancePrompt() {
  const accessToken = useSessionStore((s) => s.snapshot.accessToken);
  const userId = useSessionStore((s) => s.snapshot.userId);
  const { messages, locale } = useLanguage();
  const routes = useRoutes();
  const t = messages.legal?.termsPrompt;

  // Keyed by user so a different account never reuses a stale result.
  const [loaded, setLoaded] = useState<{
    userId: string;
    acceptance: TermsAcceptance;
  } | null>(null);
  const acceptance =
    loaded && loaded.userId === userId ? loaded.acceptance : null;
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!accessToken || !userId) return;
    let cancelled = false;
    fetchTermsAcceptance()
      .then((a) => {
        if (!cancelled) setLoaded({ userId, acceptance: a });
      })
      .catch(() => {
        // Fail open: never lock users out because the check failed.
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken, userId]);

  const onAccept = useCallback(async () => {
    setSaving(true);
    setError(false);
    try {
      const saved = await acceptCurrentTerms('prompt');
      if (userId) setLoaded({ userId, acceptance: saved });
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }, [userId]);

  const onSignOut = useCallback(async () => {
    const { logoutSession } = await import('@/entities/session/api/authApi');
    await logoutSession().catch(() => {});
    await useSessionStore.getState().clearTokens();
    window.location.replace('/');
  }, []);

  const open = Boolean(accessToken) && needsTermsAcceptance(acceptance);
  if (!open) return null;

  const isFirst = !acceptance?.version;
  const updated = formatLegalDate(LEGAL_DOCUMENTS.terms.updated, locale);

  return (
    <Modal open={open} ariaLabelledBy={TITLE_ID}>
      <ModalContent maxWidth={460} data-testid="terms-acceptance-prompt">
        <ModalHeader>
          <ModalTitle id={TITLE_ID}>
            {isFirst
              ? (t?.firstTitle ?? 'Please review our Terms')
              : (t?.updatedTitle ?? 'We updated our Terms')}
          </ModalTitle>
        </ModalHeader>
        <ModalBody>
          <div className="flex flex-col gap-4 text-sm text-[var(--textSecondary)]">
            <p className="m-0">
              {(
                t?.body ??
                'To keep using your account, please read and accept the Terms of Service (updated {{date}}).'
              ).replace('{{date}}', updated)}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <Link
                href={routes.terms}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[var(--primaryFg)] underline"
              >
                {t?.termsLink ?? 'Terms of Service'}
              </Link>
              <Link
                href={routes.privacy}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[var(--primaryFg)] underline"
              >
                {t?.privacyLink ?? 'Privacy Policy'}
              </Link>
            </div>
            <Checkbox
              checked={checked}
              onCheckedChange={setChecked}
              label={
                t?.checkbox ?? 'I have read and accept the Terms of Service.'
              }
              required
              testId="terms-acceptance-checkbox"
              error={
                error
                  ? (t?.error ??
                    'Could not save your choice. Please try again.')
                  : undefined
              }
            />
            <p className="m-0 text-xs">
              {t?.declineHint ??
                'If you do not accept, you can sign out and ask us to delete your account.'}
            </p>
          </div>
        </ModalBody>
        <ModalFooter>
          <div className="flex w-full flex-col gap-2">
            <Button
              variant="primary"
              fullWidth
              disabled={!checked || saving}
              loading={saving}
              onClick={onAccept}
              aria-describedby={checked ? undefined : HINT_ID}
              className="disabled:shadow-none disabled:saturate-50"
              data-testid="terms-acceptance-accept"
            >
              {saving
                ? (t?.saving ?? 'Saving...')
                : (t?.accept ?? 'Accept and continue')}
            </Button>
            {!checked && (
              <p
                id={HINT_ID}
                className="m-0 text-center text-xs text-[var(--textSecondary)]"
                data-testid="terms-acceptance-hint"
              >
                {t?.acceptHint ?? 'Tick the box above to continue.'}
              </p>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="mx-auto min-h-[44px] rounded-lg px-3 text-[13px] font-semibold text-[var(--textSecondary)] underline-offset-4 hover:text-[var(--color)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
              data-testid="terms-acceptance-signout"
            >
              {t?.signOut ?? 'Sign out'}
            </button>
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
