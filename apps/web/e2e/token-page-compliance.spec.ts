/**
 * Token page compliance: a crypto risk warning is always visible, and the
 * page makes no earning or price promotion (market data is off by default).
 */
import { expect } from '@playwright/test';
import { test, navigateTo } from './fixtures/test-utils';

test.describe('Token page compliance', () => {
  test('shows the risk warning and no earning or market promotion', async ({
    page,
  }) => {
    await navigateTo(page, '/en/token');

    const warning = page.getByTestId('token-risk-warning');
    await expect(warning).toBeVisible();
    await expect(warning).toContainText('crypto-asset risk');
    await expect(warning).toContainText(
      'investment, financial, legal or tax advice',
    );

    await expect(page.getByText('How to Earn')).toHaveCount(0);
    await expect(page.getByText(/pump\.fun/)).toHaveCount(0);
    await expect(page.getByText('Market Cap')).toHaveCount(0);
  });

  test('risk warning stays readable on a phone-width screen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await navigateTo(page, '/en/token');
    const warning = page.getByTestId('token-risk-warning');
    await expect(warning).toBeVisible();
    const box = await warning.boundingBox();
    expect(box?.width ?? 0).toBeLessThanOrEqual(360);
  });
});
