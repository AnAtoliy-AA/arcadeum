import { test, expect, navigateTo, mockSession } from './fixtures/test-utils';
import { seedPetCollection } from './fixtures/arcade-pet-seed';

test.describe('ArcadePet close button rotation', () => {
  for (const motion of ['no-preference', 'reduce'] as const) {
    test(`glyph turns on hover only without reduced motion (${motion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await mockSession(page);
      await seedPetCollection(page, {
        pets: [
          {
            id: 'close-pet',
            name: 'Bit',
            species: 'blob',
            stage: 'teen',
            theme: 'underwater',
            hunger: 80,
            happiness: 80,
            level: 2,
          },
        ],
        activePetId: 'close-pet',
        adoptionCount: 1,
      });
      await navigateTo(page, '/en/games');
      await page.getByTestId('arcade-pet-companion-trigger').click();

      const close = page.getByRole('button', { name: 'Close companion' });
      const glyph = close.getByTestId('close-icon-glyph');
      await close.hover();
      await expect
        .poll(() => glyph.evaluate((el) => getComputedStyle(el).transform))
        .toBe(motion === 'reduce' ? 'none' : 'matrix(0, 1, -1, 0, 0, 0)');
    });
  }
});
