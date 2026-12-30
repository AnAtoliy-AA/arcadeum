import { GlassCard } from '@arcadeum/ui/components/GlassCard/GlassCard';
import { Typography } from '@arcadeum/ui/components/Typography/Typography';
import { GithubIcon } from './ContactView.icons';
import { appConfig } from '@/shared/config/app-config';
import type { ContactMessages } from '@/shared/i18n/messages/legal/types';

export type ContactSidePanelProps = {
  side?: ContactMessages['sections'] extends infer S
    ? S extends { side?: infer V }
      ? V
      : never
    : never;
  workingHours: string;
};

const LABEL_CHIP_CLASS =
  'text-[11px] font-semibold tracking-[1.4px] uppercase text-[var(--textSecondary)]';

export function ContactSidePanel({
  side,
  workingHours,
}: ContactSidePanelProps) {
  return (
    <div className="flex flex-col flex-1 min-w-0 gap-4">
      <GlassCard>
        <div className="flex flex-col items-stretch gap-2">
          <div className="flex justify-between items-center gap-3 text-[13.5px]">
            <Typography alpha="high">
              {side?.workingHours ?? 'Working hours'}
            </Typography>
            <Typography weight="700">{workingHours}</Typography>
          </div>
          <div className="flex justify-between items-center gap-3 text-[13.5px]">
            <Typography alpha="high">
              {side?.responseTime ?? 'Typical reply time'}
            </Typography>
            <Typography weight="700">
              {side?.responseTimeValue ?? 'Up to 2 business days'}
            </Typography>
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        <span className={LABEL_CHIP_CLASS}>
          {side?.devsLabel ?? 'For developers'}
        </span>
        <Typography variant="heading" uiSize="md" className="mt-2">
          {side?.devsTitle ?? 'Bugs & integration'}
        </Typography>
        <Typography variant="body" alpha="high" className="mt-1">
          {side?.devsBody ??
            'Reproducible bugs, API issues, and SDK questions are tracked in GitHub.'}
        </Typography>
        {appConfig.social.github ? (
          <div className="flex flex-col items-stretch -mt-3">
            <a
              href={appConfig.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-[14px] py-[10px] rounded-[12px] border border-[var(--glassBorder)] bg-[var(--glassBg)] text-[var(--color)] no-underline text-[14px] font-medium"
            >
              <GithubIcon />
              <span>{side?.openIssue ?? 'Open an issue'}</span>
            </a>
          </div>
        ) : null}
      </GlassCard>

      <GlassCard>
        <span className={LABEL_CHIP_CLASS}>
          {side?.press ?? 'Press & partnerships'}
        </span>
        <Typography weight="700" className="mt-2">
          <a
            href={`mailto:${appConfig.supportEmail}`}
            className="text-[var(--primaryFg)] underline"
          >
            {appConfig.supportEmail}
          </a>
        </Typography>
        <Typography variant="caption" alpha="high" className="mt-1">
          {side?.pressBody ?? 'For media, creators, and partner studios.'}
        </Typography>
      </GlassCard>
    </div>
  );
}
