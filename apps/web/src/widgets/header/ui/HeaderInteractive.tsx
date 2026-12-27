'use client';

import { useMemo, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import { usePendingFriendRequestCount } from '@/shared/hooks/usePendingFriendRequestCount';
import { getNotificationsSocket } from '@/shared/lib/socket';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import {
  MenuIcon,
  CloseIcon,
  GiftIcon,
} from '@arcadeum/ui/components/Icons/index';
import { MobileLoginIndicator } from '@arcadeum/ui/components/MobileLoginIndicator/MobileLoginIndicator';
import ProfileMenu from '@/widgets/header/ui/ProfileMenu';
import dynamic from 'next/dynamic';

// Both render nothing until the user opens them, so keep them out of the
// shared first-load chunk and fetch on demand.
const MobileMenu = dynamic(() => import('@/widgets/header/ui/MobileMenu'), {
  ssr: false,
});
const LiveActivityPopover = dynamic(
  () =>
    import('@/features/live-stats/ui/LiveActivityPopover').then(
      (m) => m.LiveActivityPopover,
    ),
  { ssr: false },
);

const NotificationBell = dynamic(
  () =>
    import('@/features/notifications/NotificationBell').then(
      (m) => m.NotificationBell,
    ),
  { ssr: false },
);
import LanguageSwitcher from '@/widgets/header/ui/LanguageSwitcher';
import {
  LivePulseBadge,
  useLiveStatsWs,
  useLiveStatsStore,
} from '@/features/live-stats';

import {
  DesktopOnly,
  HeaderMobileHidden,
  MobileMenuContainer,
  NavLinkWrapper,
  NavHeaderLink,
} from './styles';
import { useHeaderAuth } from './useHeaderAuth';
import { useMobileMenu } from './useMobileMenu';
import { useIsMounted } from '@/shared/hooks/useIsMounted';

export function HeaderInteractive({
  balanceChip,
}: {
  balanceChip?: React.ReactNode;
}) {
  const isMounted = useIsMounted();
  const pathname = usePathname();
  const {
    isAuthenticated: authStatus,
    displayName,
    hydrated,
  } = useHeaderAuth();
  const isAuthenticated = hydrated ? authStatus : false;
  const { t } = useTranslation();
  const routes = useRoutes();
  const {
    isOpen: isMobileMenuOpen,
    toggle: toggleMobileMenu,
    close: closeMobileMenu,
  } = useMobileMenu();
  const pendingFriendCount = usePendingFriendRequestCount();
  const { snapshot } = useSessionTokens();

  useLiveStatsWs();
  const isLivePopoverOpen = useLiveStatsStore((s) => s.isPopoverOpen);

  useEffect(() => {
    return useLiveStatsStore.subscribe((state) => {
      if (state.isPopoverOpen) {
        closeMobileMenu();
      }
    });
  }, [closeMobileMenu]);

  const handleToggleMobileMenu = useCallback(() => {
    useLiveStatsStore.getState().setPopoverOpen(false);
    toggleMobileMenu();
  }, [toggleMobileMenu]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const s = getNotificationsSocket();
    s.auth = { token: snapshot.accessToken };
    if (!s.connected) s.connect();
  }, [isAuthenticated, snapshot.accessToken]);

  const navItems = useMemo(
    () => [
      { href: routes.games, label: t('navigation.gamesTab') },
      { href: routes.rooms, label: t('navigation.roomsTab') },
      { href: routes.leaderboards, label: t('navigation.leaderboardsTab') },
      {
        href: routes.shop,
        label: t('navigation.shopTab'),
        icon: <GiftIcon size={16} />,
        accent: true,
      },
    ],
    [t, routes],
  );

  const mobileNavItems = useMemo(
    () => [
      ...navItems,
      { href: routes.friends, label: t('navigation.friendsTab') },
      { href: routes.chats, label: t('navigation.chatsTab') },
      { href: routes.history, label: t('navigation.historyTab') },
      { href: routes.stats, label: t('navigation.statsTab') },
      { href: routes.settings, label: t('navigation.settingsTab') },
    ],
    [navItems, t, routes],
  );

  return (
    <>
      <nav className="nav-styled" aria-label="Main navigation">
        {isMounted &&
          navItems.map((item) => (
            <NavLinkWrapper key={item.label}>
              <NavHeaderLink
                href={item.href}
                variant="ghost"
                size="sm"
                isActive={pathname === item.href}
                accent={item.accent}
                icon={item.icon}
                data-testid={`nav-${item.href.split('/').filter(Boolean).pop() ?? 'home'}`}
                data-active={pathname === item.href ? 'true' : undefined}
              >
                {item.label}
              </NavHeaderLink>
            </NavLinkWrapper>
          ))}
      </nav>

      <div className="actions-styled">
        {isMounted && (
          <>
            <div className="relative inline-flex items-center">
              <LivePulseBadge />
              {isLivePopoverOpen && <LiveActivityPopover />}
            </div>

            {isAuthenticated && (
              <HeaderMobileHidden>{balanceChip}</HeaderMobileHidden>
            )}

            {!isAuthenticated && (
              <HeaderMobileHidden>
                <LanguageSwitcher
                  data-testid="header-language-switcher"
                  className="header-language-switcher"
                />
              </HeaderMobileHidden>
            )}

            {isAuthenticated && (
              <HeaderMobileHidden>
                <NotificationBell />
              </HeaderMobileHidden>
            )}

            <HeaderMobileHidden>
              <ProfileMenu />
            </HeaderMobileHidden>

            {!isAuthenticated && (
              <DesktopOnly>
                <LinkButton
                  variant="primary"
                  size="sm"
                  href="/auth"
                  data-testid="desktop-login-button"
                >
                  {t('common.actions.login')}
                </LinkButton>
              </DesktopOnly>
            )}

            <HeaderMobileHidden>
              <MobileLoginIndicator
                href={isAuthenticated ? routes.settings : routes.auth}
                isAuthenticated={isAuthenticated}
                title={
                  isAuthenticated ? displayName || 'Logged in' : 'Not logged in'
                }
                data-testid="mobile-login-indicator"
              />
            </HeaderMobileHidden>

            <MobileMenuContainer className="mobile-menu-container">
              <Button
                variant="icon"
                size="md"
                onClick={handleToggleMobileMenu}
                aria-label="Toggle menu"
                aria-expanded={isMobileMenuOpen}
                data-mobile-menu-button
                data-testid="mobile-menu-button"
              >
                {isMobileMenuOpen ? (
                  <CloseIcon size={20} />
                ) : (
                  <MenuIcon size={20} />
                )}
              </Button>
            </MobileMenuContainer>
          </>
        )}
      </div>

      {isMobileMenuOpen && (
        <MobileMenu
          navItems={mobileNavItems}
          pendingFriendCount={pendingFriendCount}
        />
      )}
    </>
  );
}
