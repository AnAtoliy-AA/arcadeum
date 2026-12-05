import { getActivityGameMeta } from '@/features/activity/lib/activityGameMeta';
import type { ReplaySummary } from './types';
import { replayActor } from './replayPlayers';

function lookup(bundle: unknown, path: string): string | null {
  let node: unknown = bundle;
  for (const part of path.split('.')) {
    if (typeof node !== 'object' || node === null) return null;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : null;
}

function fill(template: string, params: Record<string, string | number>) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k: string) =>
    String(params[k] ?? ''),
  );
}

/** Localized page title and description for a replay (SEO / share cards). */
export function replayMetadata(
  bundle: unknown,
  replay: ReplaySummary,
): { title: string; description: string } | null {
  const nameKey = getActivityGameMeta(replay.gameId)?.nameKey;
  const game =
    (nameKey && lookup(bundle, nameKey)) ??
    lookup(bundle, 'games.replay.viewer.unknownGame');
  const titleTemplate = lookup(bundle, 'games.replay.header.title');
  const movesTemplate = lookup(bundle, 'games.replay.header.moves');
  const vs = lookup(bundle, 'games.replay.viewer.vs');
  if (!game || !titleTemplate || !movesTemplate || !vs) return null;

  const names = replay.players
    .map((p) => {
      const actor = replayActor(p);
      if (actor.kind === 'user' && actor.name) return actor.name;
      if (actor.kind === 'bot') return lookup(bundle, 'home.activityFeed.bot');
      if (actor.kind === 'guest')
        return lookup(bundle, 'home.activityFeed.guest');
      return lookup(bundle, 'home.activityFeed.hiddenPlayer');
    })
    .filter((n): n is string => !!n)
    .join(` ${vs} `);
  const title = fill(titleTemplate, { game });
  const moves = fill(movesTemplate, { count: replay.totalMoves });
  return {
    title: names ? `${title} | ${names}` : title,
    description: names
      ? `${title}: ${names} (${moves})`
      : `${title} (${moves})`,
  };
}
