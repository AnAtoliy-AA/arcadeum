import { requireAdmin } from '@/entities/session/api/requireAdmin';
import { getTranslations } from '@/shared/i18n/server';
import { getAdminStatisticsData } from '@/features/admin-statistics/server/admin-statistics.server';
import { getChallengeStats } from '@/features/admin-statistics/server/challenge-stats.server';
import {
  StatsChallengeFunnel,
  type StatsChallengeTranslations,
} from '@/features/admin-statistics/ui/StatsChallengeFunnel';
import {
  AdminStatisticsView,
  type AdminStatisticsTranslations,
} from '@/features/admin-statistics/ui/AdminStatisticsView';

interface AdminPageTranslations {
  statistics?: AdminStatisticsTranslations & {
    challenges?: StatsChallengeTranslations;
  };
}

export default async function AdminStatisticsPage() {
  await requireAdmin();

  const [messages, data, challengeStats] = await Promise.all([
    getTranslations(),
    getAdminStatisticsData(),
    getChallengeStats(30),
  ]);

  const adminTranslations = messages.pages?.admin as
    AdminPageTranslations | undefined;

  return (
    <>
      <AdminStatisticsView data={data} t={adminTranslations?.statistics} />
      <div className="mx-auto w-full max-w-[1400px] px-4 pb-8">
        <StatsChallengeFunnel
          stats={challengeStats}
          t={adminTranslations?.statistics?.challenges}
        />
      </div>
    </>
  );
}
