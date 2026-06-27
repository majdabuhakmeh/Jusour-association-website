import { test, expect } from '@playwright/test';

test('homepage loads correctly', async ({ page }) => {
  await page.goto('https://jusour.de');
  await expect(page).toHaveTitle(/Jusour/);
});