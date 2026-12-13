'use client';

import type { CSSProperties } from 'react';
import { GameSymbol } from '@/app/[locale]/home/components/featured-games/gameMeta';
import {
  FALLBACK_GAME_ACCENT,
  getActivityGameMeta,
} from '@/features/activity/lib/activityGameMeta';
import { useRoutes } from '@/shared/config/useRoutes';
import { useLanguage } from '@/shared/i18n/useLanguage';
import { useTranslation } from '@/shared/i18n/useTranslation';

/** Localized name, landing link and accent of a game id. */
export function useLiveGameInfo() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const routes = useRoutes();
  return (gameId: string) => {
    const meta = getActivityGameMeta(gameId);
    const slug = gameId.replace(/_v\d+$/, '').replace(/_/g, '-');
    return {
      name: meta?.nameKey ? t(meta.nameKey) : t('home.liveUnknownGame'),
      href: meta?.landingHref
        ? `/${locale}${meta.landingHref}`
        : routes.gameDetail(slug),
      accent: meta?.accent ?? FALLBACK_GAME_ACCENT,
    };
  };
}

/** Game symbol in a tinted square using the game's accent color. */
export function LivePulseGameBadge({
  gameId,
  accent,
}: {
  gameId: string;
  accent: string;
}) {
  return (
    <span
      aria-hidden
      style={{ '--game-accent': accent } as CSSProperties}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--glassBorder)] bg-[color-mix(in_srgb,var(--game-accent)_16%,transparent)] text-[color-mix(in_srgb,var(--game-accent)_70%,var(--color))]"
    >
      <GameSymbol gameId={gameId} className="h-5 w-5" />
    </span>
  );
}
