import { describe, expect, it } from 'vitest';
import type { TranslationBundle } from './types';
import {
  buildScopeMessages,
  buildShellMessages,
  mergeScopeMessages,
} from './scope';

const full = {
  common: { ok: 'OK' },
  seo: { home: { title: 'x' } },
  privacy: { title: 'p' },
  settings: { title: 'Settings' },
  pages: {
    cookieConsent: { title: 'Cookies' },
    shop: { title: 'Shop' },
    roadmap: { title: 'Roadmap' },
    admin: { title: 'Admin' },
    adminShop: { title: 'Admin shop' },
  },
  games: {
    lobby: { title: 'Lobby' },
    table: { cards: { a: 'A' } },
    chess_v1: { name: 'Chess', description: 'd', summary: 's', landing: 'big' },
    go_v1: { name: 'Go', description: 'd', summary: 's', landing: 'big' },
    coup: { name: 'Coup', rules: 'r' },
  },
} as unknown as TranslationBundle;

describe('i18n route scoping', () => {
  it('keeps small namespaces and drops the server-only seo namespace from the shell', () => {
    const shell = buildShellMessages(full) as Record<string, unknown>;
    expect(shell.common).toEqual({ ok: 'OK' });
    expect(shell.settings).toEqual({ title: 'Settings' });
    expect(shell.seo).toBeUndefined();
    expect(shell.privacy).toEqual({ title: 'p' });
  });

  it('reduces games to shared keys plus name, description and summary', () => {
    const games = buildShellMessages(full).games as Record<string, unknown>;
    expect(games.lobby).toEqual({ title: 'Lobby' });
    expect(games.table).toBeUndefined();
    expect(games.chess_v1).toEqual({
      name: 'Chess',
      description: 'd',
      summary: 's',
    });
    expect(games.coup).toEqual({ name: 'Coup' });
  });

  it('keeps only the shell pages keys', () => {
    const pages = buildShellMessages(full).pages as Record<string, unknown>;
    expect(Object.keys(pages).sort()).toEqual(['cookieConsent', 'shop']);
  });

  it('builds a scope for one game plus the shared card table', () => {
    const scope = buildScopeMessages(full, { games: ['chess_v1'] });
    expect(Object.keys(scope.games as object).sort()).toEqual([
      'chess_v1',
      'table',
    ]);
    expect((scope.games as Record<string, unknown>).chess_v1).toEqual(
      (full.games as Record<string, unknown>).chess_v1,
    );
  });

  it('builds a scope for all games and for named pages', () => {
    const all = buildScopeMessages(full, { games: 'all' });
    expect(Object.keys(all.games as object).sort()).toEqual([
      'chess_v1',
      'coup',
      'go_v1',
      'table',
    ]);
    const pages = buildScopeMessages(full, { pages: ['roadmap'] });
    expect(pages.pages).toEqual({ roadmap: { title: 'Roadmap' } });
    expect(pages.games).toBeUndefined();
    const admin = buildScopeMessages(full, { pages: ['admin*'] });
    expect(Object.keys(admin.pages as object).sort()).toEqual([
      'admin',
      'adminShop',
    ]);
  });

  it('merges a scope over the shell so SSR text matches the full bundle', () => {
    const shell = buildShellMessages(full);
    const merged = mergeScopeMessages(
      shell,
      buildScopeMessages(full, { games: ['chess_v1'], pages: ['roadmap'] }),
    );
    const games = merged.games as Record<string, Record<string, unknown>>;
    expect(games.chess_v1.landing).toBe('big');
    expect(games.go_v1.landing).toBeUndefined();
    expect(games.lobby).toEqual({ title: 'Lobby' });
    expect(Object.keys(merged.pages as object).sort()).toEqual([
      'cookieConsent',
      'roadmap',
      'shop',
    ]);
  });
});
