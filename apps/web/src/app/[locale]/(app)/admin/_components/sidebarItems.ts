export interface AdminSidebarItem {
  id:
    | 'dashboard'
    | 'statistics'
    | 'monitoring'
    | 'users'
    | 'payments'
    | 'announcements'
    | 'tournaments'
    | 'economy'
    | 'stream'
    | 'gemPackages'
    | 'shop'
    | 'games'
    | 'gameRules'
    | 'bulkRewards'
    | 'xpBackfill'
    | 'blockedIps'
    | 'geoBlock'
    | 'moderation'
    | 'accountDeletions';
  href: string | null;
  enabled: boolean;
}

export const ADMIN_SIDEBAR_ITEMS: readonly AdminSidebarItem[] = [
  { id: 'dashboard', href: '/admin', enabled: true },
  { id: 'statistics', href: '/admin/statistics', enabled: true },
  { id: 'monitoring', href: '/admin/monitoring', enabled: true },
  { id: 'users', href: '/admin/users', enabled: true },
  { id: 'moderation', href: '/admin/moderation', enabled: true },
  { id: 'payments', href: '/admin/payments', enabled: true },
  { id: 'tournaments', href: '/admin/tournaments', enabled: true },
  { id: 'economy', href: '/admin/economy', enabled: true },
  { id: 'stream', href: '/admin/stream', enabled: true },
  { id: 'gemPackages', href: '/admin/gem-packages', enabled: true },
  { id: 'shop', href: '/admin/shop', enabled: true },
  { id: 'bulkRewards', href: '/admin/bulk-rewards', enabled: true },
  { id: 'xpBackfill', href: '/admin/xp-backfill', enabled: true },
  { id: 'games', href: '/admin/games', enabled: true },
  { id: 'gameRules', href: '/admin/game-rules', enabled: true },
  { id: 'announcements', href: '/admin/announcements', enabled: true },
  { id: 'blockedIps', href: '/admin/blocked-ips', enabled: true },
  { id: 'geoBlock', href: '/admin/geo-block', enabled: true },
  {
    id: 'accountDeletions',
    href: '/admin/account-deletions',
    enabled: true,
  },
];
