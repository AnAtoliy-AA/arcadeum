import type { Metadata, Viewport } from 'next';

import './globals.scss';
import './fonts.css';

import { cookies, headers } from 'next/headers';
import { STREAM_HEADER } from '@/features/stream/lib/streamConfig';
import { appConfig } from '@/shared/config/app-config';
import { JsonLd } from '@/shared/ui/JsonLd';
import { WebVitalsReporter } from '@/shared/seo/WebVitalsReporter';
import { AnalyticsProvider } from '@/shared/analytics/AnalyticsProvider';
import { ErrorReporterClient } from '@/shared/error-reporting/ErrorReporterClient';
import { VercelAnalytics } from './VercelAnalytics';
import { PRECONSENT_SCRIPT } from '@/features/consent/lib/preconsent-script';

import {
  DEFAULT_THEME_NAME,
  ThemeName,
  ThemePreference,
} from '@/shared/config/theme';
import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n';
import { AppThemeProvider } from '@/app/theme/ThemeContext';
import { LazySessionRoleSync } from '@/shared/ui/LazySessionRoleSync';

// Self-hosted Geist variable font — the .font-geist-variable class (fonts.css)
// sets the font stack and exposes --font-geist-sans for SCSS consumers.
const FONT_CLASS = 'font-geist-variable';

// NOTE: openGraph.locale is set per-locale in [locale]/layout.tsx
// generateMetadata — no need to duplicate it here.
export const metadata: Metadata = {
  metadataBase: new URL(appConfig.siteUrl),
  title: appConfig.seoTitle,
  description: appConfig.seoDescription,
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@_arcadeum_',
    creator: '@_arcadeum_',
    title: appConfig.seoTitle,
    description: appConfig.seoDescription,
    images: [
      { url: '/logo.png', width: 1200, height: 630, alt: appConfig.appName },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  keywords: [
    'board games',
    'online board games',
    'card games',
    'online card games',
    'mini games',
    'online mini games',
    'free online board games',
    'multiplayer browser games',
    'browser games no download',
    'play games with friends',
    'chess online',
    'sea battle',
    'puzzle games',
    'arcadeum',
  ],
  verification: {
    google: appConfig.verification.google,
    yandex: appConfig.verification.yandex,
    yahoo: appConfig.verification.yahoo,
    other: appConfig.verification.bing
      ? { 'msvalidate.01': appConfig.verification.bing }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: '#151718',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  // Broadcast scenes render with no site chrome, analytics or skip link.
  const isStream = (await headers()).get(STREAM_HEADER) === '1';
  const theme =
    (cookieStore.get('app-theme')?.value as ThemeName) || DEFAULT_THEME_NAME;
  const themePreference =
    (cookieStore.get('app-theme-preference')?.value as ThemePreference) ||
    'dark';
  const cookieLocale = cookieStore.get('app-language')?.value;
  const htmlLang = isLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  // Organization is locale-agnostic — same legal entity across languages.
  // WebSite and SoftwareApplication schemas live in [locale]/layout where
  // they can carry `inLanguage` + localized description.
  const contactEmail = appConfig.supportEmail;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${appConfig.siteUrl}/#organization`,
      name: appConfig.appName,
      url: appConfig.siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${appConfig.siteUrl}/logo.png`,
        width: 1200,
        height: 630,
      },
      image: `${appConfig.siteUrl}/logo.png`,
      description: appConfig.seoDescription,
      foundingDate: '2024',
      founder: {
        '@type': 'Person',
        name: 'Anatoliy Aliaksandrau',
        ...(appConfig.social.linkedin
          ? { url: appConfig.social.linkedin }
          : {}),
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: contactEmail,
        availableLanguage: ['en', 'es', 'fr', 'ru', 'be'],
      },
      sameAs: Object.values(appConfig.social).filter(Boolean),
    },
  ];

  return (
    <html
      lang={htmlLang}
      data-theme={theme}
      data-theme-preference={themePreference}
    >
      <head>
        {process.env.NEXT_PUBLIC_E2E === 'true' ? (
          // E2E builds only. Linux WebKit rasterises in software, and
          // backdrop-filter (the glass/blur effects) makes its web process
          // allocate ~1 GB/s until the machine runs out of memory, which
          // killed CI runners. Scoped to WebKit (not Chrome/Firefox) so specs
          // that assert on the effect keep seeing it. Both parts are in the
          // HTML head so they apply before first paint; adding them from a
          // script after load races the first paint and does not stop the
          // runaway.
          <>
            <script
              dangerouslySetInnerHTML={{
                __html:
                  "(function(){var u=navigator.userAgent;if(/AppleWebKit/.test(u)&&!/Chrom(e|ium)|Edg|OPR/.test(u)){document.documentElement.setAttribute('data-e2e-no-backdrop-filter','')}})()",
              }}
            />
            <style
              dangerouslySetInnerHTML={{
                __html:
                  '[data-e2e-no-backdrop-filter] *,[data-e2e-no-backdrop-filter] *::before,[data-e2e-no-backdrop-filter] *::after{backdrop-filter:none !important;-webkit-backdrop-filter:none !important}',
              }}
            />
          </>
        ) : null}
        {/*
         * Resource hints — only for origins actually used on first paint.
         * R2 CDN hosts game cover images and assets loaded eagerly.
         * YouTube preconnects moved to presentation section (loaded on click).
         */}
        <link
          rel="preload"
          href="/fonts/geist-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {process.env.NEXT_PUBLIC_CDN_URL ? (
          <>
            <link rel="preconnect" href={process.env.NEXT_PUBLIC_CDN_URL} />
            <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_CDN_URL} />
          </>
        ) : null}
        <link
          rel="preconnect"
          href={
            process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.arcadeum.games'
          }
        />
        <link
          rel="dns-prefetch"
          href={
            process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.arcadeum.games'
          }
        />
        {isStream ? null : <JsonLd data={jsonLd} />}
        {isStream ? null : (
          // Hides the server-rendered cookie banner before first paint when
          // a choice is already stored (see features/consent).
          <script dangerouslySetInnerHTML={{ __html: PRECONSENT_SCRIPT }} />
        )}
      </head>
      <body className={FONT_CLASS}>
        {isStream ? null : (
          <>
            <a href="#main-content" className="skip-link">
              Skip to content
            </a>
            <WebVitalsReporter />
            <AnalyticsProvider />
            <ErrorReporterClient />
            {process.env.NODE_ENV === 'production' && process.env.VERCEL && (
              <VercelAnalytics />
            )}
          </>
        )}
        <AppThemeProvider initialTheme={theme}>
          {isStream ? null : <LazySessionRoleSync />}
          {children}
        </AppThemeProvider>
      </body>
    </html>
  );
}
