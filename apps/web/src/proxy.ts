import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_LOCALE,
  EN_SLUGS,
  LOCALE_SLUGS,
  SUPPORTED_LOCALES,
  type Locale,
  type SlugKey,
} from '@/shared/config/locale-slugs';
import {
  NOINDEX_SLUGS,
  PRIVATE_GAME_SUBPATHS,
} from '@/shared/config/noindex-pages';

import {
  STREAM_HEADER,
  STREAM_SEGMENT,
} from '@/features/stream/lib/streamConfig';
import { ACCESS_COOKIE_NAMES, findCookie } from '@/shared/lib/auth-cookies';
import { applyPrivacySignals } from '@/features/consent/lib/proxy-signals';
import {
  applyRefreshedCookies,
  refreshSessionForRequest,
  withRefreshedCookies,
} from '@/shared/lib/proxy-session';

const PUBLIC_FILE =
  /\.(?:png|jpg|jpeg|webp|avif|svg|ico|txt|xml|js|map|json|woff2?|css|mp4|mp3|pdf)$/i;
const SKIP_PREFIXES = [
  '/_next',
  '/_vercel',
  '/api',
  '/.well-known',
  '/sw.js',
  '/offline',
  '/manifest',
  '/icon',
  '/favicon',
  '/apple-touch-icon',
];

function pickSupported(value: string | undefined | null): Locale | null {
  if (!value) return null;
  return (SUPPORTED_LOCALES as readonly string[]).includes(value)
    ? (value as Locale)
    : null;
}

/**
 * If `segment` is the canonical English slug for some page, return the
 * matching key — used to rewrite a wrong-locale-for-slug URL (e.g.
 * `/fr/games`) to the localized canonical (`/fr/jeux`).
 */
const EN_SLUG_TO_KEY: Record<string, SlugKey> = Object.fromEntries(
  Object.entries(EN_SLUGS).map(([key, slug]) => [slug, key as SlugKey]),
);

function isPrivatePath(locale: Locale, segmentsAfterLocale: string[]): boolean {
  const [first, second] = segmentsAfterLocale;
  if (!first) return false;

  const slugMap = LOCALE_SLUGS[locale];
  for (const key of NOINDEX_SLUGS) {
    if (slugMap[key] === first) return true;
  }
  if (slugMap.games === first && second && PRIVATE_GAME_SUBPATHS.has(second)) {
    return true;
  }
  return false;
}

function isAdminPath(locale: Locale, segmentsAfterLocale: string[]): boolean {
  const [first] = segmentsAfterLocale;
  if (!first) return false;
  return LOCALE_SLUGS[locale].admin === first;
}

/** Never routed, so rendering it yields the app's styled 404 page. */
export const ADMIN_NOT_FOUND_SEGMENT = '__not-found';

/**
 * Anonymous admin requests get a real HTTP 404 (a `notFound()` thrown from
 * the streamed admin layout would answer 200) that looks exactly like any
 * other missing page, so admin URLs stay non-discoverable. Rewriting to an
 * unrouted path renders the styled not-found page instead of an empty body.
 */
function adminNotFound(req: NextRequest, locale: Locale): NextResponse {
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}/${ADMIN_NOT_FOUND_SEGMENT}`;
  url.search = '';
  const response = NextResponse.rewrite(url);
  response.headers.set('x-robots-tag', 'noindex, nofollow');
  return response;
}

function isVercelFeedbackOrigin(origin: string | null): boolean {
  if (!origin) return false;

  try {
    const url = new URL(origin);
    return (
      url.protocol === 'https:' &&
      (url.hostname === 'vercel.live' ||
        url.hostname === 'arcadeum.vercel.app' ||
        url.hostname === 'arcadeum-dev.vercel.app')
    );
  } catch {
    return false;
  }
}

function handleVercelFeedbackPreflight(req: NextRequest): NextResponse | null {
  if (req.method !== 'OPTIONS') return null;

  const origin = req.headers.get('origin');
  if (
    !req.headers.get('access-control-request-method') ||
    !isVercelFeedbackOrigin(origin)
  ) {
    return null;
  }

  const response = new NextResponse(null, { status: 204 });
  response.headers.set('Access-Control-Allow-Origin', origin!);
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.headers.set(
    'Access-Control-Allow-Headers',
    req.headers.get('access-control-request-headers') ?? 'content-type',
  );
  response.headers.set('Access-Control-Max-Age', '600');
  response.headers.set(
    'Vary',
    'Origin, Access-Control-Request-Method, Access-Control-Request-Headers',
  );
  return response;
}

function getLocaleFromCountry(countryCode?: string | null): Locale | null {
  if (!countryCode) return null;
  const code = countryCode.toUpperCase();
  if (
    [
      'ES',
      'MX',
      'AR',
      'CO',
      'PE',
      'VE',
      'CL',
      'EC',
      'GT',
      'CU',
      'BO',
      'DO',
      'HN',
      'PY',
      'SV',
      'NI',
      'CR',
      'PA',
      'UY',
      'GQ',
    ].includes(code)
  ) {
    return 'es';
  }
  if (
    [
      'FR',
      'CA',
      'MC',
      'CD',
      'CG',
      'CI',
      'SN',
      'MG',
      'CM',
      'ML',
      'NE',
      'TG',
      'BJ',
      'BI',
      'DJ',
      'RW',
      'GQ',
      'KM',
      'LU',
      'CH',
      'BE',
    ].includes(code)
  ) {
    return 'fr';
  }
  if (code === 'BY') {
    return 'by';
  }
  if (
    ['RU', 'UA', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'MD', 'AM', 'AZ', 'GE'].includes(
      code,
    )
  ) {
    return 'ru';
  }
  return null;
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  const feedbackPreflight = handleVercelFeedbackPreflight(req);
  if (feedbackPreflight) return feedbackPreflight;

  if (SKIP_PREFIXES.some((p) => pathname.startsWith(p))) {
    // PWA offline game pages: rewrite /offline/{game} → /en/offline/{game}
    // so the [locale] segment gets a valid locale instead of "offline".
    if (pathname.startsWith('/offline/') && pathname !== '/offline') {
      const game = pathname.slice('/offline/'.length);
      const url = req.nextUrl.clone();
      url.pathname = `/en/offline/${game}`;
      url.search = search;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }
  if (PUBLIC_FILE.test(pathname)) return NextResponse.next();

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0] ?? '';
  const localeFromUrl = pickSupported(firstSegment);

  // Case 1: URL has a valid locale prefix. Check whether the next segment
  // is an English slug under a non-English locale — if so, redirect to
  // the canonical localized slug in one hop.
  if (localeFromUrl) {
    const secondSegment = segments[1];
    // Broadcast scenes (/{locale}/stream/**) are chrome-less and anonymous:
    // flag the request so the layouts skip header, footer, modals, analytics
    // and the session refresh, and keep the page out of search indexes.
    if (secondSegment === STREAM_SEGMENT) {
      const requestHeaders = new Headers(req.headers);
      requestHeaders.set(STREAM_HEADER, '1');
      const streamResponse = NextResponse.next({
        request: { headers: requestHeaders },
      });
      streamResponse.headers.set('x-robots-tag', 'noindex, nofollow');
      return streamResponse;
    }
    if (localeFromUrl !== 'en' && secondSegment) {
      const key = EN_SLUG_TO_KEY[secondSegment];
      if (key) {
        const localizedSlug = LOCALE_SLUGS[localeFromUrl][key];
        if (localizedSlug !== secondSegment) {
          const url = req.nextUrl.clone();
          const rest = segments.slice(2).join('/');
          url.pathname = `/${localeFromUrl}/${localizedSlug}${
            rest ? '/' + rest : ''
          }`;
          url.search = search;
          return NextResponse.redirect(url, 308);
        }
      }
    }
    const session = await refreshSessionForRequest(req);
    const response = session
      ? NextResponse.next({
          request: { headers: withRefreshedCookies(req, session) },
        })
      : NextResponse.next();
    if (session) applyRefreshedCookies(response, session);
    if (isPrivatePath(localeFromUrl, segments.slice(1))) {
      response.headers.set('x-robots-tag', 'noindex, nofollow');
    }
    if (
      isAdminPath(localeFromUrl, segments.slice(1)) &&
      !session &&
      !findCookie(req.cookies, ACCESS_COOKIE_NAMES)
    ) {
      return adminNotFound(req, localeFromUrl);
    }
    return applyPrivacySignals(req, response);
  }

  // Case 2: URL has no locale prefix. Pick locale via cookie -> Accept-
  // Language -> GeoIP -> default, then map the (possibly English) first segment
  // to the localized slug for that locale in one redirect.
  const cookieLocale = req.cookies.get('app-language')?.value;
  const headerLocale = req.headers
    .get('accept-language')
    ?.split(',')[0]
    ?.split('-')[0]
    ?.toLowerCase();

  const ipCountry =
    req.headers.get('x-vercel-ip-country') ?? req.headers.get('cf-ipcountry');
  const ipLocale = getLocaleFromCountry(ipCountry);

  const locale =
    pickSupported(cookieLocale) ??
    pickSupported(headerLocale) ??
    ipLocale ??
    DEFAULT_LOCALE;

  const url = req.nextUrl.clone();
  if (pathname === '/') {
    // Serve the default locale at `/` directly (no redirect) to avoid a
    // 308 round-trip that hurts LCP / TTI for first-time visitors.
    if (locale === DEFAULT_LOCALE) {
      url.pathname = `/${locale}`;
      url.search = search;
      return applyPrivacySignals(req, NextResponse.rewrite(url));
    }
    url.pathname = `/${locale}`;
  } else {
    const first = segments[0];
    const rest = segments.slice(1).join('/');
    const key = first ? EN_SLUG_TO_KEY[first] : undefined;
    const mapped = key ? LOCALE_SLUGS[locale][key] : first;
    url.pathname = `/${locale}/${mapped}${rest ? '/' + rest : ''}`;
  }
  url.search = search;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ['/((?!_next|_vercel|api|.*\\..*).*)'],
};
