import { test, expect, navigateTo, mockSession } from './fixtures/test-utils';
import { mockPetServer, seedPetCollection } from './fixtures/arcade-pet-seed';

test.describe('ArcadePet Virtual Pet Simulation', () => {
  test('should render arcade-pet landing page with hero and interactive widget', async ({
    page,
  }) => {
    await navigateTo(page, '/en/games/arcade-pet');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('h1')).toContainText('ArcadePet');
    await expect(page.getByTestId('arcade-pet-btn-a').first()).toBeVisible();
    await expect(page.getByTestId('arcade-pet-btn-b').first()).toBeVisible();
    await expect(page.getByTestId('arcade-pet-btn-c').first()).toBeVisible();
  });

  test('should cycle menu items when pressing Button A', async ({ page }) => {
    await navigateTo(page, '/en/games/arcade-pet');
    await page.waitForLoadState('domcontentloaded');

    const btnA = page.getByTestId('arcade-pet-btn-a').first();
    await btnA.click();
    await expect(page.getByText('🍰')).toBeVisible();

    await btnA.click();
    await expect(page.getByText('🎮')).toBeVisible();
  });

  test('should hatch egg when pressing Hatch button B', async ({ page }) => {
    await navigateTo(page, '/en/games/arcade-pet');
    await page.waitForLoadState('domcontentloaded');

    const btnB = page.getByTestId('arcade-pet-btn-b');
    await btnB.click();

    await expect(page.getByText('HATCHED')).toBeVisible();
    await expect(page.getByText('baby')).toBeVisible();
  });

  test('should toggle theme when clicking theme option', async ({ page }) => {
    await navigateTo(page, '/en/games/arcade-pet');
    await page.waitForLoadState('domcontentloaded');

    const cyberpunkButton = page.getByRole('button', { name: /Cyberpunk/i });
    await cyberpunkButton.click();
    await expect(cyberpunkButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('should show disabled pet button with register prompt for guest player', async ({
    page,
  }) => {
    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');

    const trigger = page.getByTestId('arcade-pet-companion-trigger');
    await expect(trigger).toBeVisible();
    await expect(trigger).toBeDisabled();
    await expect(trigger).toContainText('Register for Pet');

    await trigger.dispatchEvent('click');
    await expect(page.getByTestId('arcade-pet-register-prompt')).toBeVisible();
    await expect(page.getByText('Registration Required')).toBeVisible();
  });

  test('should allow registered player to adopt first pet after confirming care commitment', async ({
    page,
  }) => {
    await mockSession(page);
    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');

    const trigger = page.getByTestId('arcade-pet-companion-trigger');
    await expect(trigger).toBeVisible();
    await expect(trigger).not.toBeDisabled();
    await expect(trigger).toContainText('Adopt Free Pet');

    await trigger.click();
    await expect(page.getByTestId('arcade-pet-commitment-modal')).toBeVisible();

    const confirmBtn = page.getByTestId('confirm-adopt-pet-btn');
    await expect(confirmBtn).toBeDisabled();

    await page.getByTestId('care-commitment-checkbox').check();
    await expect(confirmBtn).not.toBeDisabled();

    await confirmBtn.click();
    await expect(page.getByTestId('arcade-pet-commitment-modal')).toBeHidden();
    const companionTrigger = page.getByTestId('arcade-pet-companion-trigger');
    await expect(companionTrigger).toBeVisible();
    await expect(companionTrigger).toContainText('Mystery Egg');

    await companionTrigger.click();
    await expect(page.getByTestId('arcade-pet-companion-modal')).toBeVisible();
    await expect(page.getByTestId('arcade-pet-companion-modal')).toContainText(
      'Mystery Egg',
    );
    await expect(page.getByText('🥚 Mystery')).toBeVisible();
    await expect(
      page.getByText('Incubating Egg • Grows to reveal'),
    ).toBeVisible();
    await expect(page.getByTestId('arcade-pet-egg-sprite')).toBeVisible();
  });

  test('should open companion widget, mounts nursery, and presents modal for owner', async ({
    page,
  }) => {
    await mockSession(page);
    await seedPetCollection(page, {
      pets: [
        {
          id: 'owner-pet-1',
          name: 'PixelBuddy',
          species: 'cyber_cat',
          stage: 'adult',
          theme: 'cyberpunk',
          hunger: 80,
          happiness: 90,
          level: 3,
        },
      ],
      activePetId: 'owner-pet-1',
      gemBalance: 300,
      adoptionCount: 1,
    });

    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');

    const trigger = page.getByTestId('arcade-pet-companion-trigger');
    await expect(trigger).toBeVisible();
    await trigger.click();

    await expect(page.getByTestId('arcade-pet-companion-modal')).toBeVisible();

    const coinBadge = page.getByTestId('companion-coin-balance');
    await expect(coinBadge).toBeVisible();
    const initialCoins = await coinBadge.textContent();

    const feedBtn = page.getByTestId('companion-feed-btn');
    await feedBtn.click();
    await expect(coinBadge).toHaveText(String(Number(initialCoins) - 1));

    const openAdoptionBtn = page.getByTestId('open-adoption-modal-btn');
    await openAdoptionBtn.click();
    await expect(page.getByTestId('arcade-pet-adoption-modal')).toBeVisible();
    await expect(page.getByTestId('adopt-random-btn')).toBeVisible();

    const closeBtn = page
      .getByTestId('arcade-pet-adoption-modal')
      .getByRole('button', { name: 'Close', exact: true });
    await closeBtn.click();
    await expect(page.getByTestId('arcade-pet-adoption-modal')).toBeHidden();

    const openGiftsBtn = page.getByTestId('open-gifts-modal-btn');
    await openGiftsBtn.click();
    await expect(page.getByTestId('arcade-pet-gifts-modal')).toBeVisible();
    await expect(page.getByTestId('tab-received-presents')).toBeVisible();
  });

  test('should send pet to home when pressing home button and allow calling back outside', async ({
    page,
  }) => {
    await mockSession(page);
    await seedPetCollection(page, {
      pets: [
        {
          id: 'owner-pet-1',
          name: 'PixelBuddy',
          species: 'cyber_cat',
          stage: 'adult',
          theme: 'cyberpunk',
          hunger: 80,
          happiness: 90,
          level: 3,
        },
      ],
      activePetId: 'owner-pet-1',
      gemBalance: 300,
      adoptionCount: 1,
    });

    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.getByTestId('arcade-pet-home-booth')).toBeHidden();

    const trigger = page.getByTestId('arcade-pet-companion-trigger');
    await expect(trigger).toBeVisible();
    await trigger.click();

    const homeBtn = page.getByTestId('arcade-pet-home-toggle-btn');
    await expect(homeBtn).toBeVisible();

    await expect(homeBtn).toContainText('Rest at home');
    await expect(homeBtn).toHaveAttribute('aria-pressed', 'false');
    await homeBtn.click();
    await expect(page.getByTestId('arcade-pet-inside-house')).toBeVisible();
    await expect(page.getByTestId('arcade-pet-sleeping-bubble')).toBeVisible();
    await expect(homeBtn).toContainText('Resting at home');
    await expect(homeBtn).toContainText('Wake up');
    await expect(homeBtn).toHaveAttribute('aria-pressed', 'true');

    await homeBtn.click();
    await expect(page.getByTestId('arcade-pet-inside-house')).toBeHidden();
    await expect(page.getByTestId('arcade-pet-home-booth')).toBeHidden();
    await expect(page.getByTestId('arcade-pet-local-screen-pet')).toBeVisible();
  });

  test('should allow admin to grant pet gift for 0 gems with admin authority', async ({
    page,
  }) => {
    await mockSession(page, { role: 'admin' });
    const adminCollection = {
      pets: [
        {
          id: 'admin-pet-1',
          name: 'AdminBot',
          species: 'cyber_cat',
          stage: 'adult',
          theme: 'cyberpunk',
          hunger: 100,
          happiness: 100,
          level: 10,
        },
      ],
      activePetId: 'admin-pet-1',
      gemBalance: 0,
      adoptionCount: 1,
    };
    await seedPetCollection(page, adminCollection);
    const actions = await mockPetServer(page, adminCollection);

    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');

    const trigger = page.getByTestId('arcade-pet-companion-trigger');
    await trigger.click();

    const openGiftsBtn = page.getByTestId('open-gifts-modal-btn');
    await openGiftsBtn.click();

    const sendTab = page.getByTestId('tab-send-gift');
    await expect(sendTab).toContainText('Admin Gift Pet 👑');
    await sendTab.click();

    await expect(page.getByTestId('admin-gift-callout')).toBeVisible();
    const sendBtn = page.getByTestId('send-pet-gift-btn');
    await expect(sendBtn).toContainText(
      'Grant Pet Gift (0 💎 Admin Authority) 👑',
    );

    const recipientInput = page.getByTestId('gift-recipient-input');
    await recipientInput.fill('GrandChampion');
    await sendBtn.click();

    await expect(
      page.getByText(/Pet gift sent to GrandChampion/i),
    ).toBeVisible();
    expect(actions).toContainEqual(
      expect.objectContaining({
        type: 'send_gift',
        recipientUsername: 'GrandChampion',
      }),
    );
  });

  test('should explain a rejected gift instead of showing success', async ({
    page,
  }) => {
    await mockSession(page, { role: 'admin' });
    const collection = {
      pets: [
        {
          id: 'admin-pet-2',
          name: 'AdminBot',
          species: 'cyber_cat',
          stage: 'adult',
          theme: 'cyberpunk',
          hunger: 100,
          happiness: 100,
          level: 10,
        },
      ],
      activePetId: 'admin-pet-2',
      gemBalance: 0,
      adoptionCount: 1,
    };
    await seedPetCollection(page, collection);
    await mockPetServer(page, collection, {
      actionResult: () => ({ ok: false, error: 'RECIPIENT_NOT_FOUND' }),
    });

    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');
    await page.getByTestId('arcade-pet-companion-trigger').click();
    // The widget keeps re-laying out while the mocked pull is applied, so the
    // button never reports as stable; the click itself is reliable.
    await page.getByTestId('open-gifts-modal-btn').click({ force: true });
    await page.getByTestId('tab-send-gift').click();
    await page.getByTestId('gift-recipient-input').fill('NoSuchPlayer');
    await page.getByTestId('send-pet-gift-btn').click();

    await expect(page.getByText(/Player not found/i)).toBeVisible();
    await expect(page.getByText(/Pet gift sent/i)).toHaveCount(0);
  });

  test('should show escalating food costs for multiple pets and resting banner when at home', async ({
    page,
  }) => {
    await mockSession(page);
    await seedPetCollection(page, {
      pets: [
        {
          id: 'multi-pet-1',
          name: 'Cyber Alpha',
          species: 'cyber_cat',
          stage: 'adult',
          theme: 'cyberpunk',
          hunger: 50,
          happiness: 50,
          level: 2,
        },
        {
          id: 'multi-pet-2',
          name: 'Drake Beta',
          species: 'dragon',
          stage: 'adult',
          theme: 'fantasy',
          hunger: 50,
          happiness: 50,
          level: 2,
        },
      ],
      activePetId: 'multi-pet-1',
      coinBalance: 50,
      gemBalance: 300,
      adoptionCount: 2,
      isAtHome: false,
    });

    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');

    const trigger = page.getByTestId('arcade-pet-companion-trigger');
    await trigger.click();

    await expect(page.getByTestId('companion-pet-selector')).toBeVisible();
    await expect(page.getByTestId('pet-growth-rate-badge')).toBeVisible();
    await expect(page.getByTestId('companion-feed-btn')).toContainText(
      'Snack (🪙 1)',
    );

    const pet2Btn = page.getByTestId('select-pet-multi-pet-2');
    await expect(pet2Btn).toBeVisible();
    await expect(pet2Btn).toContainText('5');
    await pet2Btn.click();

    await expect(page.getByTestId('companion-feed-btn')).toContainText(
      'Snack (🪙 5)',
    );

    const homeBtn = page.getByTestId('arcade-pet-home-toggle-btn');
    await homeBtn.click();

    await expect(page.getByTestId('pet-home-resting-banner')).toBeVisible();
    await expect(page.getByTestId('pet-home-resting-banner')).toContainText(
      'Resting at Home',
    );
  });

  test('should show places for all pets in home, block adoption when full, and allow home upgrade for coins or gems', async ({
    page,
  }) => {
    await mockSession(page);
    await seedPetCollection(page, {
      pets: [
        {
          id: 'home-pet-1',
          name: 'Cyber Fox',
          species: 'cyber_cat',
          stage: 'adult',
          theme: 'cyberpunk',
          hunger: 80,
          happiness: 80,
          level: 1,
        },
      ],
      activePetId: 'home-pet-1',
      homeCapacity: 1,
      coinBalance: 100,
      gemBalance: 200,
      adoptionCount: 1,
      isAtHome: true,
    });

    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');

    const trigger = page.getByTestId('arcade-pet-companion-trigger');
    await trigger.click();

    await expect(page.getByTestId('open-adoption-modal-btn')).toContainText(
      'Mounts (1/1)',
    );

    await page.getByTestId('open-adoption-modal-btn').click();
    await expect(page.getByTestId('arcade-pet-adoption-modal')).toBeVisible();
    await expect(page.getByTestId('home-places-badge')).toContainText(
      '1/1 Places',
    );
    await expect(page.getByTestId('home-full-banner')).toBeVisible();
    await expect(page.getByTestId('adopt-random-btn')).toBeDisabled();

    const upgradeCoinsBtn = page.getByTestId('upgrade-home-coins-btn');
    await expect(upgradeCoinsBtn).toBeVisible();
    await upgradeCoinsBtn.click();

    await expect(page.getByTestId('home-places-badge')).toContainText(
      '1/2 Places',
    );
    await expect(page.getByTestId('home-full-banner')).not.toBeVisible();
    await expect(page.getByTestId('adopt-random-btn')).not.toBeDisabled();

    await page
      .getByTestId('arcade-pet-adoption-modal')
      .getByTestId('modal-close-button')
      .click();

    const stage = page.getByTestId('arcade-pet-social-stage');
    await expect(stage).toBeVisible();
    await expect(page.getByTestId('home-places-container')).toBeVisible();
    await expect(page.getByTestId('home-place-slot-0')).toBeVisible();
    await expect(page.getByTestId('home-empty-slot-1')).toBeVisible();
    await expect(page.getByTestId('booth-capacity-tag')).toContainText('1/2');
  });

  test('should allow dragging pet home booth across the screen', async ({
    page,
  }) => {
    await mockSession(page);
    await seedPetCollection(page, {
      pets: [
        {
          id: 'home-pet-drag-1',
          name: 'Draggie',
          species: 'cyber_cat',
          stage: 'adult',
          theme: 'cyberpunk',
          hunger: 80,
          happiness: 80,
          level: 1,
        },
      ],
      activePetId: 'home-pet-drag-1',
      homeCapacity: 1,
      coinBalance: 50,
      gemBalance: 100,
      adoptionCount: 1,
      isAtHome: true,
    });

    await navigateTo(page, '/en/games');
    await page.waitForLoadState('domcontentloaded');

    const booth = page.getByTestId('arcade-pet-home-booth');
    const handle = page.getByTestId('arcade-pet-home-drag-handle');
    await expect(booth).toBeVisible();
    await expect(handle).toBeVisible();

    // page.mouse works in viewport coordinates and does no actionability
    // checks. The stage can sit below the fold (or under another layer), so
    // a raw press at boundingBox() coordinates could land on nothing and the
    // booth never moved. Scroll the drag handle into view and hover it first:
    // hover() waits until the handle itself receives pointer events.
    await handle.scrollIntoViewIfNeeded();
    await handle.hover();

    const initialBox = await booth.boundingBox();
    const handleBox = await handle.boundingBox();
    expect(initialBox).not.toBeNull();
    expect(handleBox).not.toBeNull();
    if (!initialBox || !handleBox) return;

    const startX = handleBox.x + handleBox.width / 2;
    const startY = handleBox.y + handleBox.height / 2;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    // Horizontal drag to the left: the booth starts on the right side of the
    // stage, so a 120px move stays clear of the 10px viewport clamp.
    await page.mouse.move(startX - 120, startY, { steps: 8 });
    await page.mouse.up();

    // The booth must actually follow the pointer to the left (not just shift
    // by a pixel); poll because the position is applied on pointermove.
    await expect
      .poll(async () => (await booth.boundingBox())?.x ?? initialBox.x)
      .toBeLessThan(initialBox.x - 60);
  });
});
