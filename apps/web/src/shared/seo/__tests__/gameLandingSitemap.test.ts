import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sitemap from '@/app/sitemap';
import { buildRoutes } from '@/shared/config/routes';

const GAMES_DIR = join(process.cwd(), 'src/app/[locale]/(app)/games');

/** Every games/<dir>/page.tsx that declares a `*Landing` SEO page key. */
function landingKeys(): Array<{ dir: string; key: string }> {
  const found: Array<{ dir: string; key: string }> = [];
  for (const dir of readdirSync(GAMES_DIR)) {
    const page = join(GAMES_DIR, dir, 'page.tsx');
    if (!existsSync(page)) continue;
    const match = /page:\s*'(\w+Landing)'/.exec(readFileSync(page, 'utf8'));
    if (match) found.push({ dir, key: match[1] });
  }
  return found;
}

describe('game landing pages are discoverable', () => {
  const routes = buildRoutes('en') as unknown as Record<string, unknown>;

  it('finds the landing pages on disk', () => {
    expect(landingKeys().length).toBeGreaterThanOrEqual(19);
  });

  it('lists every landing page in the sitemap', async () => {
    const urls = (await sitemap()).map((e) => e.url);
    for (const { dir, key } of landingKeys()) {
      const path = routes[key];
      expect(typeof path, `${dir}: no route for ${key}`).toBe('string');
      expect(
        urls.some((u) => u.endsWith(path as string)),
        `${dir} (${key}) is missing from the sitemap`,
      ).toBe(true);
    }
  });

  it('ships FAQ and how-to structured data on every landing page', () => {
    for (const { dir } of landingKeys()) {
      if (dir === 'arcade-pet') continue; // companion, not a rules-based game
      const src = readFileSync(join(GAMES_DIR, dir, 'page.tsx'), 'utf8');
      expect(src, `${dir}: FAQ schema`).toMatch(/faqs/);
      expect(src, `${dir}: HowTo schema`).toMatch(/howTo/);
    }
  });
});
