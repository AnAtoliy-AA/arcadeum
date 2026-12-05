import { expect } from '@playwright/test';
import {
  test,
  handleRoute,
  navigateTo,
  mockSession,
  mockChatSocket,
  checkNoBackendErrors,
} from './fixtures/test-utils';

/**
 * Report and block flows (DSA notice-and-action / app store UGC rules) and
 * the "Reports and decisions" page. The backend is mocked at the network
 * layer; the BE behaviour itself is covered by the moderation Jest suites.
 */

const OTHER = '507f191e810c19729de860e2';

test.describe('Moderation: report and block', () => {
  test.afterEach(() => {
    checkNoBackendErrors();
  });

  test.beforeEach(async ({ page }) => {
    await mockSession(page);
    await mockChatSocket(page);
    await page.route('**/auth/blocked', (route) => handleRoute(route, []));
    await page.route('**/chat/*/messages*', (route) =>
      handleRoute(route, [
        {
          id: '507f191e810c19729de86111',
          chatId: 'chat-1',
          senderId: OTHER,
          senderUsername: 'otheruser',
          receiverIds: ['507f191e810c19729de860ea'],
          content: 'You are terrible at this game',
          timestamp: new Date(Date.now() - 60_000).toISOString(),
        },
      ]),
    );
  });

  test('reports a direct message with a reason', async ({ page }) => {
    let body: Record<string, unknown> | null = null;
    await page.route('**/moderation/reports', async (route) => {
      body = route.request().postDataJSON() as Record<string, unknown>;
      await handleRoute(
        route,
        { id: 'r1', reference: 'R-TEST2345', duplicate: false },
        201,
      );
    });

    await navigateTo(
      page,
      `/chat?chatId=chat-1&receiverIds=${OTHER}&title=Other%20User`,
    );
    await expect(page.getByText('You are terrible at this game')).toBeVisible();

    await page.getByTestId('report-message-button').first().click();
    const dialog = page.getByTestId('report-dialog');
    await expect(dialog).toBeVisible();

    // Submitting without a reason shows a validation message.
    await dialog.getByTestId('report-submit').click();
    await expect(dialog.getByText('Choose a reason.')).toBeVisible();

    await dialog.getByTestId('report-reason').click();
    await page.getByText('Harassment or bullying').click();
    await dialog.getByTestId('report-submit').click();

    await expect(dialog.getByTestId('report-success')).toContainText(
      'R-TEST2345',
    );
    expect(body).toMatchObject({
      targetType: 'chat_message',
      targetId: '507f191e810c19729de86111',
      reason: 'harassment',
    });
  });

  test('blocks the other user and hides their messages', async ({ page }) => {
    await page.route(`**/auth/block/${OTHER}`, (route) =>
      handleRoute(route, {}, 201),
    );

    await navigateTo(
      page,
      `/chat?chatId=chat-1&receiverIds=${OTHER}&title=Other%20User`,
    );
    await expect(page.getByText('You are terrible at this game')).toBeVisible();

    await page.getByTestId('block-user-button').click();
    await expect(page.getByTestId('block-dialog')).toContainText(
      'Block Other User?',
    );
    await page.getByTestId('block-confirm').click();

    await expect(
      page.getByText('You are terrible at this game'),
    ).not.toBeVisible();
    await expect(page.getByTestId('block-user-button')).toHaveCount(0);
  });
});

test.describe('Moderation: reports and decisions page', () => {
  test.afterEach(() => {
    checkNoBackendErrors();
  });

  test('shows a statement of reasons and sends an appeal', async ({ page }) => {
    await mockSession(page);
    await page.route('**/moderation/reports/mine', (route) =>
      handleRoute(route, [
        {
          id: 'r1',
          reference: 'R-AAAA2222',
          targetType: 'chat_message',
          reason: 'spam',
          status: 'open',
          outcome: 'pending',
          createdAt: '2026-11-01T00:00:00.000Z',
          resolvedAt: null,
        },
      ]),
    );
    const decision = {
      id: 'd1',
      action: 'mute',
      ground: 'terms_violation',
      groundReference: 'Terms 5.2',
      statement: 'Repeated insults in game chat.',
      automated: false,
      contentSnapshot: 'insult',
      until: '2099-12-01T00:00:00.000Z',
      active: true,
      createdAt: '2026-11-01T00:00:00.000Z',
      appealStatus: 'none',
      appealText: null,
      appealResolutionNote: null,
      appealDeadline: '2099-01-01T00:00:00.000Z',
    };
    await page.route('**/moderation/decisions', (route) =>
      handleRoute(route, [decision]),
    );
    await page.route('**/moderation/decisions/d1/appeal', (route) =>
      handleRoute(
        route,
        { ...decision, appealStatus: 'pending', appealText: 'x' },
        201,
      ),
    );

    await navigateTo(page, '/moderation');
    await expect(
      page.getByText('Repeated insults in game chat.'),
    ).toBeVisible();
    await expect(page.getByText('R-AAAA2222')).toBeVisible();
    await expect(page.getByText('Under review')).toBeVisible();

    await page.getByTestId('appeal-text').fill('It was a friendly joke.');
    await page.getByTestId('appeal-submit').click();
    await expect(page.getByTestId('appeal-sent')).toBeVisible();
    await expect(page.getByText('Appeal under review')).toBeVisible();
  });
});
