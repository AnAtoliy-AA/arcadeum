'use client';

import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { useRoutes } from '@/shared/config/useRoutes';
import { useModT } from './useModT';

/** Settings entry point to "Reports and decisions". */
export function ModerationCenterLink() {
  const t = useModT();
  const routes = useRoutes();
  return (
    <div className="flex justify-start">
      <LinkButton
        href={routes.moderationCenter}
        variant="secondary"
        size="sm"
        data-testid="moderation-center-link"
      >
        {t('center.link')}
      </LinkButton>
    </div>
  );
}
