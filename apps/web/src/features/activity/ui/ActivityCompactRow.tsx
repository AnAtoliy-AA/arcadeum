'use client';

import type { CSSProperties } from 'react';
import type { ActivityFeedItem } from '@/shared/api/activity';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useLanguage } from '@/shared/i18n/useLanguage';
import {
  FALLBACK_GAME_ACCENT,
  getActivityGameMeta,
} from '../lib/activityGameMeta';
import { ActivityActorName } from './ActivityActor';
import { useNameList } from './ActivityCard';
import {
  ActivityAvatarWithGame,
  ActivityCardAction,
  ActivityTime,
} from './ActivityCardParts';

/** What happened, as the rest of a sentence that starts with the actor. */
export function useActivitySentence() {
  const { t } = useTranslation();
  const nameList = useNameList();
  return (item: ActivityFeedItem): string => {
    const meta = getActivityGameMeta(item.gameId);
    const game = meta?.nameKey
      ? t(meta.nameKey)
      : t('home.activityFeed.someGame');
    switch (item.type) {
      case 'achievement_unlocked':
        return t('home.activityRow.achievement', {
          name: item.achievement?.name || t('home.activityFeed.anAchievement'),
        });
      case 'level_up':
        return t('home.activityRow.level', { level: item.level ?? 0 });
      case 'win_streak':
        return t('home.activityRow.streak', { count: item.streak ?? 0 });
      case 'tournament_won':
        return item.tournament?.name
          ? t('home.activityRow.tournament', { name: item.tournament.name })
          : t('home.activityRow.tournamentUnnamed');
      default: {
        const names = nameList(item.opponents);
        if (!item.result || !names) {
          return t('home.activityRow.played', { game });
        }
        const key =
          item.result === 'win'
            ? 'home.activityRow.beat'
            : item.result === 'loss'
              ? 'home.activityRow.lostTo'
              : 'home.activityRow.drewWith';
        return t(key, { names, game });
      }
    }
  };
}

/**
 * One line per event: "Alice beat Bot at Chess", when it happened and a
 * Replay link when there is one. Used by the home "Just finished" panel.
 */
export function ActivityCompactRow({ item }: { item: ActivityFeedItem }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const sentence = useActivitySentence()(item);
  const game = getActivityGameMeta(item.gameId);
  const gameName = game?.nameKey ? t(game.nameKey) : '';
  const style = {
    '--feed-accent': game?.accent ?? FALLBACK_GAME_ACCENT,
  } as CSSProperties;
  return (
    <li
      data-testid="activity-compact-row"
      data-type={item.type}
      style={style}
      className="flex items-center gap-3 rounded-2xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-2.5 pr-3"
    >
      <ActivityAvatarWithGame actor={item.actor} game={game} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="m-0 line-clamp-2 text-[14px] leading-5 text-[var(--color)]">
          <ActivityActorName actor={item.actor} /> {sentence}
        </p>
        <ActivityTime timestamp={item.timestamp} />
      </div>
      {item.replayId && (
        <div className="shrink-0">
          <ActivityCardAction
            kind="replay"
            href={`/${locale}/replay/${encodeURIComponent(item.replayId)}`}
            label={t('home.activityFeed.replay')}
            ariaLabel={t('home.activityFeed.replayAria', { game: gameName })}
          />
        </div>
      )}
    </li>
  );
}
