import { PageTitle, Typography } from '@arcadeum/ui';
import { requireAdmin } from '@/entities/session/api/requireAdmin';
import { getTranslations } from '@/shared/i18n/server';
import { adminModerationEn } from '@/shared/i18n/messages/pages/admin-moderation/en';
import { AdminModerationView } from '@/features/admin-moderation/ui/AdminModerationView';
import { listReportsAction } from '@/features/admin-moderation/server/moderation.actions';

interface AdminModerationMessages {
  pages?: { moderation?: { admin?: { title?: string; subtitle?: string } } };
}

export default async function AdminModerationPage() {
  await requireAdmin();

  const messages = (await getTranslations()) as AdminModerationMessages;
  const t = messages.pages?.moderation?.admin ?? {};
  // A failed fetch becomes null; the client shows an error state with retry.
  const first = await listReportsAction({ status: 'open', page: 1 });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <PageTitle size="lg" gradient>
          {t.title ?? adminModerationEn.title}
        </PageTitle>
        <Typography variant="body" uiSize="md" alpha="high">
          {t.subtitle ?? adminModerationEn.subtitle}
        </Typography>
      </div>
      <AdminModerationView initialReports={first.ok ? first.data : null} />
    </div>
  );
}
