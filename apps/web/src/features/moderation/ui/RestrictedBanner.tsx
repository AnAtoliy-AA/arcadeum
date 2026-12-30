'use client';

import { useRouter } from 'next/navigation';
import { Button, Notice } from '@arcadeum/ui';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { useRoutes } from '@/shared/config/useRoutes';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { logoutSession } from '@/entities/session/api/authApi';
import { useModT } from './useModT';

/**
 * Shown to banned people after sign-in. The session is restricted to reading
 * the statement of reasons and appealing, so this page says that plainly and
 * points to the legal information.
 */
export function RestrictedBanner() {
  const t = useModT();
  const routes = useRoutes();
  const router = useRouter();
  const session = useSessionTokens();

  const signOut = async () => {
    await logoutSession().catch(() => {});
    await session.clearTokens();
    router.replace(routes.auth);
    router.refresh();
  };

  return (
    <Notice
      tone="danger"
      role="alert"
      className="gap-3 p-5 text-base"
      data-testid="restricted-banner"
    >
      <h2 className="m-0 text-xl font-bold text-[var(--danger)]">
        {t('center.restrictedTitle')}
      </h2>
      <p className="m-0 text-sm">{t('center.restrictedBody')}</p>
      <p className="m-0 text-sm text-[var(--neutral)]">
        {t('center.restrictedHow')}
      </p>
      <div className="flex flex-wrap gap-2">
        <LinkButton href={routes.dsaContact} variant="secondary" size="sm">
          {t('center.restrictedLegal')}
        </LinkButton>
        <LinkButton href={routes.terms} variant="secondary" size="sm">
          {t('center.restrictedTerms')}
        </LinkButton>
        <Button variant="ghost" size="sm" onClick={() => void signOut()}>
          {t('center.restrictedSignOut')}
        </Button>
      </div>
    </Notice>
  );
}
