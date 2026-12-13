'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { ErrorState } from '@arcadeum/ui/components/ErrorState/ErrorState';
import { LoadingState } from '@arcadeum/ui/components/LoadingState/LoadingState';
import { Notice } from '@arcadeum/ui/components/Notice/Notice';
import { formatMessage, useLanguage } from '@/shared/i18n';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { useRoutes } from '@/shared/config/useRoutes';
import type { RequestAccountDeletionPayload } from '../api/accountDeletionApi';
import { useAccountDeletion } from '../model/useAccountDeletion';
import { formatDate, privacyCopy } from '../lib/copy';
import { signOutLocally } from '../lib/signOut';
import { AccountDeletionForm } from './AccountDeletionForm';

function ItemList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-[18px] font-semibold text-[var(--color)]">{title}</h2>
      <ul className="flex list-disc flex-col gap-1 pl-5 text-[16px] text-[var(--color)] opacity-85">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The full deletion flow for `/account/delete` (also the public URL given to
 * the app stores). Works signed out: it explains the process and asks the
 * visitor to sign in first.
 */
export function AccountDeletionPanel() {
  const { locale, messages } = useLanguage();
  const copy = privacyCopy(messages).deletePage;
  const router = useRouter();
  const routes = useRoutes();
  const { snapshot, hydrated } = useSessionTokens();
  const token = snapshot.accessToken;
  const deletion = useAccountDeletion(token);
  const [done, setDone] = useState(false);

  const handleSubmit = useCallback(
    async (payload: RequestAccountDeletionPayload) => {
      const next = await deletion.request(payload);
      // With a zero-day grace period the BE erases right away and reports
      // no pending request: sign out and show the confirmation.
      if (next && next.status === 'none') {
        await signOutLocally();
        setDone(true);
      }
    },
    [deletion],
  );

  const handleReauth = useCallback(async () => {
    await signOutLocally();
    router.push(routes.auth);
  }, [router, routes.auth]);

  const graceDays = deletion.status?.graceDays ?? null;
  const explanation = (
    <div className="flex flex-col gap-5">
      <p className="text-[16px] text-[var(--color)] opacity-85">{copy.intro}</p>
      <ItemList title={copy.deletedTitle} items={copy.deletedItems} />
      <ItemList title={copy.keptTitle} items={copy.keptItems} />
      {graceDays !== null && (
        <div className="flex flex-col gap-2">
          <h2 className="text-[18px] font-semibold text-[var(--color)]">
            {copy.graceTitle}
          </h2>
          <p className="text-[16px] text-[var(--color)] opacity-85">
            {graceDays > 0
              ? formatMessage(copy.graceText, { days: graceDays })
              : copy.graceNone}
          </p>
        </div>
      )}
    </div>
  );

  let action: React.ReactNode;
  if (done) {
    action = (
      <Notice tone="success" role="status">
        <span data-testid="account-deletion-done">
          <strong>{copy.doneTitle}</strong> {copy.doneText}
        </span>
      </Notice>
    );
  } else if (!hydrated) {
    action = <LoadingState message={copy.loading} />;
  } else if (!token) {
    action = (
      <div
        className="flex flex-col gap-3"
        data-testid="account-deletion-signin"
      >
        <p className="text-[16px] text-[var(--color)]">{copy.signInPrompt}</p>
        <LinkButton href={routes.auth} variant="primary" size="md">
          {copy.signIn}
        </LinkButton>
      </div>
    );
  } else if (
    deletion.loadState === 'loading' ||
    deletion.loadState === 'idle'
  ) {
    action = <LoadingState message={copy.loading} />;
  } else if (deletion.loadState === 'error') {
    action = (
      <ErrorState
        message={copy.errors.load}
        onRetry={deletion.reload}
        retryLabel={copy.retry}
      />
    );
  } else if (deletion.status?.status === 'pending') {
    const pendingText = privacyCopy(messages).deletion.pendingText;
    action = (
      <div
        className="flex flex-col gap-3"
        data-testid="account-deletion-pending"
      >
        <Notice tone="warning" role="status">
          <strong>{copy.pendingTitle}</strong>{' '}
          {formatMessage(pendingText, {
            date: formatDate(deletion.status.scheduledFor, locale),
          })}
        </Notice>
        <Button
          variant="secondary"
          onClick={() => void deletion.cancel()}
          disabled={deletion.submitting}
          data-testid="account-deletion-cancel"
        >
          {privacyCopy(messages).deletion.cancel}
        </Button>
      </div>
    );
  } else {
    action = (
      <AccountDeletionForm
        copy={copy}
        username={snapshot.username ?? ''}
        submitting={deletion.submitting}
        error={deletion.submitError}
        onSubmit={(payload) => void handleSubmit(payload)}
        onReauth={() => void handleReauth()}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {explanation}
      <section aria-live="polite" className="flex flex-col gap-4">
        {action}
      </section>
      <LinkButton
        href={`${routes.settings}#privacy`}
        variant="secondary"
        size="sm"
      >
        {copy.backToSettings}
      </LinkButton>
    </div>
  );
}
