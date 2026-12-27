import type { TranslationBundle } from './types';

/**
 * Per-route translation scoping.
 *
 * The root layout serialises a "shell" bundle into every page. The two big
 * namespaces, `games` (about 240 KB raw) and `pages` (about 110 KB raw), are
 * split so a route only ships what its client components read:
 *
 * - `games`: every non-game key (lobby, create, landing, ...) plus the
 *   `name`, `description` and `summary` of each game stays in the shell. The
 *   remaining per-game keys and the shared card `table` namespace come with a
 *   route scope (`RouteMessages`).
 * - `pages`: only the keys listed in `SHELL_PAGES_KEYS` stay in the shell.
 *   Pages read by one route (`roadmap`, `changelog`, ...) come with a scope.
 * - `seo` is read on the server only.
 *
 * Anything missed is loaded on demand by the provider (see
 * `LanguageContextValue.ensureFull`), so a missed key costs a short flash and
 * never a broken page.
 */

export type RouteScope = {
  /** `'all'` for every game, or the game ids (e.g. `chess_v1`). */
  games?: 'all' | readonly string[];
  /** Keys of the `pages` namespace (e.g. `shop`); `admin*` matches every key with that prefix. */
  pages?: readonly string[];
};

/** Per-game keys that stay in the shell: used by cards, lists and badges. */
export const SHELL_GAME_KEYS = ['name', 'description', 'summary'] as const;
/**
 * `pages` keys read by client components that are mounted on many routes
 * (cookie banner, header chips, popups, avatars, notification bell). Keys
 * read by one route only are shipped with `RouteMessages` instead.
 */
export const SHELL_PAGES_KEYS = [
  'cookieConsent',
  'shop',
  'dailyRewards',
  'dailyChallenges',
  'achievements',
  'seasons',
  'friends',
  'clans',
  'moderation',
  'tournaments',
] as const;
/** Top-level namespaces that are only read in server components. */
export const SERVER_ONLY_NAMESPACES = ['seo'] as const;
/** Namespaces that are filled on demand when a key is missing. */
export const LAZY_NAMESPACES: ReadonlySet<string> = new Set(['games', 'pages']);

type Dict = Record<string, unknown>;

const isDict = (v: unknown): v is Dict =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** A game entry is an object keyed by game id (`chess_v1`, `coup`, ...). */
export function isGameId(key: string, value: unknown): boolean {
  return isDict(value) && (/_v1$/.test(key) || LEGACY_GAME_IDS.has(key));
}

const LEGACY_GAME_IDS: ReadonlySet<string> = new Set(['coup', 'pandemic-lite']);

function pick(source: Dict, keys: readonly string[]): Dict {
  const out: Dict = {};
  for (const k of keys) {
    if (k.endsWith('*')) {
      const prefix = k.slice(0, -1);
      for (const key of Object.keys(source)) {
        if (key.startsWith(prefix)) out[key] = source[key];
      }
    } else if (k in source) {
      out[k] = source[k];
    }
  }
  return out;
}

/** The part of the bundle that is serialised into every page. */
export function buildShellMessages(full: TranslationBundle): TranslationBundle {
  const shell: Dict = { ...(full as Dict) };
  for (const ns of SERVER_ONLY_NAMESPACES) delete shell[ns];

  const games = full.games as Dict | undefined;
  if (games) {
    const slim: Dict = {};
    for (const [key, value] of Object.entries(games)) {
      if (key === 'table') continue;
      slim[key] = isGameId(key, value)
        ? pick(value as Dict, SHELL_GAME_KEYS)
        : value;
    }
    shell.games = slim;
  }

  const pages = full.pages as Dict | undefined;
  if (pages) shell.pages = pick(pages, SHELL_PAGES_KEYS);

  return shell as TranslationBundle;
}

/** The extra namespaces a route needs on top of the shell. */
export function buildScopeMessages(
  full: TranslationBundle,
  scope: RouteScope,
): TranslationBundle {
  const out: Dict = {};
  const games = full.games as Dict | undefined;
  if (games && scope.games) {
    const picked: Dict = {};
    if (scope.games === 'all') {
      for (const [key, value] of Object.entries(games)) {
        if (key === 'table' || isGameId(key, value)) picked[key] = value;
      }
    } else {
      for (const id of [...scope.games, 'table']) {
        if (id in games) picked[id] = games[id];
      }
    }
    out.games = picked;
  }
  const pages = full.pages as Dict | undefined;
  if (pages && scope.pages) out.pages = pick(pages, scope.pages);
  return out as TranslationBundle;
}

/** Merge a scope bundle over the current messages (games and pages merge one level deep). */
export function mergeScopeMessages(
  base: TranslationBundle,
  extra: TranslationBundle,
): TranslationBundle {
  const merged: Dict = { ...(base as Dict) };
  for (const [ns, value] of Object.entries(extra as Dict)) {
    const current = merged[ns];
    merged[ns] =
      isDict(current) && isDict(value) ? { ...current, ...value } : value;
  }
  return merged as TranslationBundle;
}
