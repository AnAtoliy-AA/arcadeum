'use client';

import { useState } from 'react';
import { SegmentedControl } from '@arcadeum/ui';
import type { AdminReportsPage } from '../server/moderation.types';
import { AppealsPanel } from './AppealsPanel';
import { FilterSettingsPanel } from './FilterSettingsPanel';
import { ReportQueue } from './ReportQueue';
import { useAdminModT } from './useAdminModT';

type Tab = 'queue' | 'appeals' | 'settings';
const TABS: Tab[] = ['queue', 'appeals', 'settings'];

/** Admin moderation workspace: report queue, appeals, chat filter. */
export function AdminModerationView({
  initialReports,
}: {
  initialReports: AdminReportsPage | null;
}) {
  const t = useAdminModT();
  const [tab, setTab] = useState<Tab>('queue');
  return (
    <div className="flex flex-col gap-4" data-testid="admin-moderation">
      <SegmentedControl
        items={TABS.map((id) => ({
          id,
          label: t(`admin.tabs.${id}`),
          count:
            id === 'queue' && initialReports
              ? initialReports.counts.open
              : undefined,
          testId: `moderation-tab-${id}`,
        }))}
        value={tab}
        onChange={(id) => setTab(id as Tab)}
      />
      {tab === 'queue' ? <ReportQueue initial={initialReports} /> : null}
      {tab === 'appeals' ? <AppealsPanel /> : null}
      {tab === 'settings' ? <FilterSettingsPanel /> : null}
    </div>
  );
}
