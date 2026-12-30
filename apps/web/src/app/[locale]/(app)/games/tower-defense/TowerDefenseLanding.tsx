import type { TowerDefenseMessages } from '@/shared/i18n/messages/games/tower-defense';
import {
  UnifiedGameLanding,
  getRelatedGames,
} from '@/features/games/ui/landing';
import { getTranslatedSharedThemes } from '@/features/games/lib/shared-themes';
import type { Locale } from '@/shared/i18n';
import { TowerDefenseLandingPreview } from './TowerDefenseLandingPreview';

type TowerDefenseMsg = TowerDefenseMessages['tower_defense_v1'];
type Landing = TowerDefenseMsg['landing'];
type Rules = TowerDefenseMsg['rules'];

interface Props {
  landing?: Landing;
  rules?: Rules;
  gameId: string;
  createRoomHref: string;
  roomsHref: string;
  gamesHref: string;
  homeHref: string;
  locale: Locale;
  navTranslations?: {
    homeTab: string;
    gamesTab: string;
  };
  translatedGames?: Record<
    string,
    { name?: string; description?: string } | undefined
  >;
  comingSoon?: boolean;
}

export default function TowerDefenseLanding({
  landing,
  rules,
  gameId,
  createRoomHref,
  roomsHref,
  gamesHref,
  homeHref,
  locale,
  comingSoon = false,
  navTranslations,
  translatedGames,
}: Props) {
  if (!landing) return null;

  const s = landing.sections;

  const highlights = [
    { key: 'players', icon: '👥', ...landing.highlights.players },
    { key: 'towers', icon: '🏹', ...landing.highlights.towers },
    { key: 'waves', icon: '🌊', ...landing.highlights.waves },
    { key: 'coop', icon: '🤝', ...landing.highlights.coop },
  ];

  const steps = [
    { key: 'create', stepNumber: 1, ...landing.steps.create, tip: s.tipCreate },
    { key: 'join', stepNumber: 2, ...landing.steps.join, tip: s.tipJoin },
    { key: 'play', stepNumber: 3, ...landing.steps.play, tip: s.tipPlay },
  ];

  const rulesList = rules
    ? [
        { key: 'objective', head: rules.objectiveTitle, body: rules.objective },
        { key: 'build', head: rules.buildTitle, body: rules.build },
        { key: 'waves', head: rules.wavesTitle, body: rules.waves },
        { key: 'gold', head: rules.goldTitle, body: rules.gold },
      ]
    : [];

  const faqItems = Object.entries(landing.faq).map(([key, entry]) => {
    const e = entry as { question: string; answer: string };
    return { key, question: e.question, answer: e.answer };
  });

  const themeMessages = translatedGames?.themes as
    | Record<string, { name?: string; description?: string } | undefined>
    | undefined;
  const themesList = getTranslatedSharedThemes(themeMessages);

  const relatedGames = getRelatedGames(locale, gameId, translatedGames);

  return (
    <UnifiedGameLanding
      accentGlow="emerald"
      breadcrumbs={[
        { label: navTranslations?.homeTab ?? 'Home', href: homeHref },
        { label: navTranslations?.gamesTab ?? 'Games', href: gamesHref },
        { label: landing.hero.title ?? 'Tower Defense' },
      ]}
      comingSoon={comingSoon}
      faq={{
        title: s.faqTitle,
        kicker: s.faqKicker,
        items: faqItems,
      }}
      finalCta={{
        gameId,
        title: s.finalCtaTitle,
        subtitle: s.finalCtaSubtitle,
        roomsHref,
        gamesHref,
        ctaQuickplayErrorLabel: landing.hero.ctaQuickplayError,
        browseRoomsLabel: landing.hero.browseRooms,
        backToGamesLabel: s.backToGames,
      }}
      hero={{
        gameId,
        title: landing.hero.title,
        eyebrow: s.heroEyebrow,
        subtitle: landing.hero.subtitle,
        intro: s.heroIntro,
        category: s.heroCategory,
        playersBadge: s.playersBadge,
        durationBadge: s.durationBadge,
        difficultyBadge: s.difficultyBadge,
        chips: [s.chipTowers, s.chipWaves, s.chipCoop, s.chipAiBots],
        ctaQuickplayErrorLabel: landing.hero.ctaQuickplayError,
        browseRoomsLabel: landing.hero.browseRooms,
        createRoomLabel: landing.hero.createRoom,
        roomsHref,
        createRoomHref,
        heroVisual: <TowerDefenseLandingPreview />,
      }}
      highlights={{
        title: s.highlightsTitle,
        kicker: s.highlightsKicker,
        items: highlights,
      }}
      howToPlay={{
        title: s.howToPlayTitle,
        kicker: s.howToPlayKicker,
        intro: s.howToPlayIntro,
        steps,
      }}
      relatedGames={{
        currentGameSlug: gameId,
        games: relatedGames,
      }}
      rules={
        rules && rulesList.length > 0
          ? { title: rules.title, kicker: s.rulesKicker, rules: rulesList }
          : undefined
      }
      themes={
        themesList.length > 0
          ? {
              title: landing.themes.title,
              kicker: s.themesKicker,
              subtitle: landing.themes.subtitle,
              themes: themesList,
              baseHref: createRoomHref,
              createRoomLabel: s.themesCta,
            }
          : undefined
      }
    />
  );
}
