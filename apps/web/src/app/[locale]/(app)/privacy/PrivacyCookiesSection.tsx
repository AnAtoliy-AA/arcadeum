'use client';

import Link from 'next/link';
import { GlassCard, Typography } from '@arcadeum/ui';
import type { PrivacyMessages } from '@/shared/i18n/types';
import { useRoutes } from '@/shared/config/useRoutes';
import { CookieSettingsButton } from '@/features/consent/ui/CookieSettingsButton';

type CookiesSection = NonNullable<
  NonNullable<PrivacyMessages['sections']>['cookies']
>;

/** Section 8: cookies, linking the cookie policy and the consent dialog. */
export function PrivacyCookiesSection({ s }: { s?: CookiesSection }) {
  const routes = useRoutes();
  return (
    <GlassCard
      id="section-cookies"
      className="p-7 bg-[var(--glassBg)] border-[var(--glassBorder)] rounded-2xl flex flex-col gap-4"
    >
      <Typography
        variant="heading"
        uiSize="md"
        className="font-bold text-[var(--color)]"
      >
        {s?.title}
      </Typography>
      <Typography
        variant="body"
        uiSize="md"
        alpha="high"
        className="text-[var(--textSecondary)] leading-relaxed"
      >
        {s?.content}
      </Typography>
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href={routes.cookies}
          className="text-sm font-semibold text-[var(--color)] underline underline-offset-2 hover:text-[var(--primaryFg)]"
          data-testid="privacy-cookie-policy-link"
        >
          {s?.policyLink}
        </Link>
        {s?.settingsButton ? (
          <CookieSettingsButton
            label={s.settingsButton}
            testId="privacy-cookie-settings"
          />
        ) : null}
      </div>
    </GlassCard>
  );
}
