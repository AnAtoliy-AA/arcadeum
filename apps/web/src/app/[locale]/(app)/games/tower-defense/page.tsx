import type { Metadata } from 'next';
import { appConfig } from '@/shared/config/app-config';
import { buildRoutes } from '@/shared/config/routes';
import { getTranslations } from '@/shared/i18n/server';
import { isLocale, DEFAULT_LOCALE, type Locale } from '@/shared/i18n';
import { JsonLd } from '@/shared/ui/JsonLd';
import { buildPageMetadata } from '@/shared/seo/buildPageMetadata';
import { buildGameLandingJsonLd } from '@/shared/seo/buildGameLandingJsonLd';
import { getPostsByTag } from '@/features/blog/registry';
import { RelatedArticles } from '@/features/blog/RelatedArticles';
import TowerDefenseLanding from './TowerDefenseLanding';
import { isGameComingSoon } from '@/features/games/api.server';

export const dynamic = 'force-static';

export const revalidate = 300;

const TOWER_DEFENSE_SLUG = 'tower_defense_v1';
const TOWER_DEFENSE_MIN_PLAYERS = 1;
const TOWER_DEFENSE_MAX_PLAYERS = 4;
const TOWER_DEFENSE_GENRE = 'Strategy';

type PageProps = {
  params: Promise<{ locale: string }>;
};

function resolveLocale(raw: string): Locale {
  return isLocale(raw) ? raw : DEFAULT_LOCALE;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const base = await buildPageMetadata({ locale, page: 'towerDefenseLanding' });
  const image = `${appConfig.siteUrl}/${locale}/games/tower-defense/opengraph-image`;
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: 'Tower Defense - free co-op strategy on Arcadeum',
        },
      ],
    },
    twitter: {
      ...base.twitter,
      card: 'summary_large_image',
      images: [image],
    },
  };
}

export default async function TowerDefenseLandingRoute({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const [comingSoon, messages] = await Promise.all([
    isGameComingSoon(TOWER_DEFENSE_SLUG),
    getTranslations(locale),
  ]);
  const routes = buildRoutes(locale);

  const landing = messages.games?.tower_defense_v1?.landing;
  const rules = messages.games?.tower_defense_v1?.rules;
  const gameName = messages.games?.tower_defense_v1?.name ?? 'Tower Defense';
  const description =
    messages.games?.tower_defense_v1?.description ?? landing?.meta?.description;

  const jsonLd: Record<string, unknown>[] = buildGameLandingJsonLd({
    gameId: TOWER_DEFENSE_SLUG,
    slug: 'tower-defense',
    gameName,
    description: description ?? '',
    locale,
    minPlayers: TOWER_DEFENSE_MIN_PLAYERS,
    maxPlayers: TOWER_DEFENSE_MAX_PLAYERS,
    genre: TOWER_DEFENSE_GENRE,
    alternateName: ['Tower Defence', 'Wave Defense', 'TD Game'],
    breadcrumb: {
      home: messages.navigation?.homeTab ?? 'Home',
      games: messages.navigation?.gamesTab ?? 'Games',
    },
    howTo: landing
      ? {
          name: `How to Play Tower Defense on ${appConfig.appName}`,
          description:
            'Play co-op Tower Defense online with 1 to 4 players - free, no download.',
          steps: [
            {
              name: landing.steps?.create?.title ?? 'Create a room',
              text:
                landing.steps?.create?.body ??
                'Create a room and choose how many waves to survive.',
            },
            {
              name: landing.steps?.join?.title ?? 'Invite',
              text:
                landing.steps?.join?.body ??
                'Invite friends with the room link or add bots.',
            },
            {
              name: landing.steps?.play?.title ?? 'Play',
              text:
                landing.steps?.play?.body ??
                'Build towers, then watch the wave play out.',
            },
          ],
          totalTime: 'PT2M',
        }
      : undefined,
    faqs: landing?.faq
      ? Object.values(landing.faq).map((f) => ({
          question: (f as { question: string; answer: string }).question,
          answer: (f as { question: string; answer: string }).answer,
        }))
      : undefined,
  });

  return (
    <>
      <JsonLd id="json-ld-tower-defense" data={jsonLd} />
      <TowerDefenseLanding
        comingSoon={comingSoon}
        createRoomHref={`${routes.gameCreate}?gameId=${TOWER_DEFENSE_SLUG}`}
        gameId={TOWER_DEFENSE_SLUG}
        gamesHref={routes.games}
        homeHref={routes.home}
        landing={landing}
        locale={locale}
        navTranslations={{
          homeTab: messages.navigation?.homeTab ?? 'Home',
          gamesTab: messages.navigation?.gamesTab ?? 'Games',
        }}
        roomsHref={`${routes.rooms}?gameId=${TOWER_DEFENSE_SLUG}`}
        rules={rules}
        translatedGames={
          messages.games as Record<
            string,
            { name?: string; description?: string } | undefined
          >
        }
      />
      <RelatedArticles
        locale={locale}
        posts={await getPostsByTag(locale, [
          'Tower Defense',
          'Strategy',
          'Co-op',
        ])}
        gameName={landing?.hero?.title}
      />
    </>
  );
}
