'use client';
import {
  DiscordIcon,
  FacebookIcon,
  GithubIcon,
  InstagramIcon,
  LinkedInIcon,
  SupportIcon,
  TelegramIcon,
  ThreadsIcon,
  TikTokIcon,
  XIcon,
  YouTubeIcon,
} from '@arcadeum/ui/components/Icons/index';
import { Footer, type SocialLink } from '@arcadeum/ui/components/Footer/Footer';
import { appConfig } from '@/shared/config/app-config';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import { useConsentStore } from '@/features/consent/model/consentStore';

const SOCIAL_MAPPING = [
  { id: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { id: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { id: 'youtube', label: 'YouTube', Icon: YouTubeIcon },
  { id: 'tiktok', label: 'TikTok', Icon: TikTokIcon },
  { id: 'linkedin', label: 'LinkedIn', Icon: LinkedInIcon },
  { id: 'threads', label: 'Threads', Icon: ThreadsIcon },
  { id: 'x', label: 'X', Icon: XIcon },
  { id: 'telegram', label: 'Telegram', Icon: TelegramIcon },
  { id: 'discord', label: 'Discord', Icon: DiscordIcon },
  { id: 'github', label: 'GitHub', Icon: GithubIcon },
] as const;

export default function AppFooter() {
  const { social, appName, appVersion } = appConfig;
  const { t } = useTranslation();
  const routes = useRoutes();
  const openCookieSettings = useConsentStore((s) => s.openSettings);

  const sections = [
    {
      title: t('home.footerPlatformTitle'),
      links: [
        { href: routes.games, label: t('home.footerAllGames') },
        { href: routes.tournaments, label: t('home.footerTournaments') },
        { href: routes.leaderboards, label: t('home.footerLeaderboards') },
        { href: routes.rewards, label: t('home.footerRewards') },
        { href: routes.token, label: t('home.footerToken') },
      ],
    },
    {
      title: t('home.footerResourcesTitle'),
      links: [
        { href: routes.support, label: t('home.footerSupport') },
        { href: routes.help, label: t('home.footerHelpCenter') },
        { href: routes.features, label: t('home.footerFeatures') },
        { href: routes.roadmap, label: t('home.footerRoadmap') },
        { href: routes.changelog, label: t('home.footerChangelog') },
        { href: routes.blog, label: t('home.footerGamingBlog') },
        { href: routes.community, label: t('home.footerCommunity') },
        { href: routes.developers, label: t('home.footerDevelopers') },
      ],
    },
    {
      title: t('home.footerLegalTitle'),
      links: [
        { href: routes.privacy, label: t('home.footerPrivacyPolicy') },
        { href: routes.terms, label: t('home.footerTermsOfService') },
        { href: routes.cookies, label: t('home.footerCookiePolicy') },
        {
          label: t('pages.cookieConsent.footerLink'),
          onClick: openCookieSettings,
          testId: 'footer-cookie-settings',
        },
        { href: routes.refunds, label: t('home.footerRefundPolicy') },
        { href: routes.legalNotice, label: t('home.footerLegalNotice') },
        { href: routes.accessibility, label: t('home.footerAccessibility') },
        { href: routes.licenses, label: t('home.footerLicenses') },
        { href: routes.dsaContact, label: t('home.footerDsaContact') },
        { href: routes.reportContent, label: t('home.footerReportContent') },
        { href: routes.legal, label: t('home.footerAllLegal') },
        { href: routes.contact, label: t('home.footerContactUs') },
      ],
    },
  ];

  // Build socialLinks ourselves so the shared Footer doesn't auto-append a
  // standalone "support" entry that wraps to its own row on narrow widths.
  const socialLinks: SocialLink[] = SOCIAL_MAPPING.flatMap(
    ({ id, label, Icon }) => {
      const href = social?.[id as keyof typeof social];
      if (!href) return [];
      return [
        {
          id,
          label,
          icon: <Icon size={18} />,
          href,
          external: true,
          rel: 'me noopener noreferrer',
        },
      ];
    },
  );

  if (socialLinks.length === 0) {
    socialLinks.push({
      id: 'support',
      label: 'Support',
      icon: <SupportIcon size={16} />,
      href: '/support',
    });
  }

  return (
    <Footer
      className="sm:px-2 print:hidden"
      data-testid="app-footer"
      appName={appName}
      socialLinks={socialLinks}
      copyrightLabel={t('home.footerRights', {
        year: 2026,
        appName,
      })}
      versionLabel={appVersion}
      description={t('home.footerDescription')}
      followUsLabel={t('home.footerFollowUs')}
      sections={sections}
      stableReleaseLabel={t('home.footerStableRelease')}
      craftedWithLoveLabel={t('home.footerCraftedWithLove')}
    />
  );
}
