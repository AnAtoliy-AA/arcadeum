import { GlassCard } from '@arcadeum/ui';
import type { XpBackfillSessionSummary } from '../server/admin-xp-backfill.actions';
import type { adminXpBackfillEn } from '@/shared/i18n/messages/pages/admin-xp-backfill/en';

type Labels = (typeof adminXpBackfillEn)['sessions'];

interface Props {
  summary: XpBackfillSessionSummary;
  labels: Labels;
}

const formatDay = (iso: string | null) => (iso ? iso.slice(0, 10) : '?');

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-[var(--textSecondary)]">{label}</span>
      <span className="text-base font-semibold tabular-nums">{value}</span>
    </div>
  );
}

/** Phase 1 of the XP backfill: live sessions the post-match step skipped. */
export function XpBackfillSessionsSummary({ summary, labels }: Props) {
  const skipped = Object.entries(summary.skipped).filter(
    ([, count]) => (count ?? 0) > 0,
  );
  const alreadyInStats = summary.byGame.reduce(
    (sum, g) => sum + g.alreadyInStats,
    0,
  );

  return (
    <GlassCard
      className="p-4 flex flex-col gap-4 border border-[var(--borderColor)]"
      data-testid="xp-backfill-sessions"
    >
      <span className="font-semibold">{labels.title}</span>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Stat label={labels.scanned} value={summary.scannedSessions} />
        <Stat label={labels.credited} value={summary.creditedSessions} />
        <Stat label={labels.players} value={summary.players} />
        <Stat label={labels.playerResults} value={summary.playerResults} />
        <Stat label={labels.totalXp} value={summary.totalXp} />
        <Stat label={labels.alreadyInStats} value={alreadyInStats} />
        {summary.creditedSessions > 0 && (
          <Stat
            label={labels.range}
            value={`${formatDay(summary.oldestSession)} - ${formatDay(summary.newestSession)}`}
          />
        )}
        {summary.failures > 0 && (
          <Stat label={labels.failures} value={summary.failures} />
        )}
      </div>

      {summary.byGame.length === 0 ? (
        <span className="text-sm text-[var(--textSecondary)]">
          {labels.none}
        </span>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--textSecondary)]">
                <th className="py-1 pr-3 font-medium">{labels.game}</th>
                <th className="py-1 pr-3 font-medium">{labels.sessions}</th>
                <th className="py-1 pr-3 font-medium">{labels.results}</th>
                <th className="py-1 font-medium text-right">{labels.xp}</th>
              </tr>
            </thead>
            <tbody>
              {summary.byGame.map((g) => (
                <tr
                  key={g.gameId}
                  className="border-t border-[var(--borderColor)]"
                >
                  <td className="py-1 pr-3">{g.gameId}</td>
                  <td className="py-1 pr-3 tabular-nums">{g.sessions}</td>
                  <td className="py-1 pr-3 tabular-nums">
                    {g.wins} / {g.losses} / {g.draws}
                  </td>
                  <td className="py-1 text-right tabular-nums">{g.xp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {skipped.length > 0 && (
        <div className="flex flex-col gap-1 text-sm">
          <span className="text-[var(--textSecondary)]">{labels.skipped}</span>
          <span className="tabular-nums">
            {skipped.map(([reason, count]) => `${reason}: ${count}`).join(', ')}
          </span>
        </div>
      )}
    </GlassCard>
  );
}
