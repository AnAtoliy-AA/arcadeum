import type { Metadata } from 'next';
import { PageTitle } from '@arcadeum/ui';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import {
  loadDsaMessages,
  withApp,
} from '@/features/moderation/server/dsaMessages';
import { IllegalContentForm } from '@/features/moderation/ui/IllegalContentForm';

export const dynamic = 'force-static';
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { m, appName } = await loadDsaMessages(locale);
  return {
    title: m.notice.title,
    description: withApp(m.notice.metaDescription, appName),
  };
}

/** Public "Report illegal content" form (DSA Art. 16 notice and action). */
export default async function ReportContentPage({ params }: Props) {
  const { locale } = await params;
  const { m, appName } = await loadDsaMessages(locale);
  return (
    <PageLayout>
      <div
        className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8"
        data-testid="report-content-page"
      >
        <PageTitle size="lg" gradient>
          {m.notice.title}
        </PageTitle>
        <IllegalContentForm appName={appName} />
      </div>
    </PageLayout>
  );
}
