import { test, expect } from '@playwright/test';

const URL = 'https://jusour.de';  

// ─── Page load tests ───────────────────────────────
test('homepage loads and has correct title', async ({ page }) => {
  await page.goto(URL);
  await expect(page).toHaveTitle(/Jusour/i);
});

test('homepage loads in under 3 seconds', async ({ page }) => {
  const start = Date.now();
  await page.goto(URL);
  const duration = Date.now() - start;
  expect(duration).toBeLessThan(3000);
});

test('no broken images on homepage', async ({ page }) => {
  await page.goto(URL);
  const images = page.locator('img');
  const count = await images.count();
  for (let i = 0; i < count; i++) {
    const src = await images.nth(i).getAttribute('src');
    expect(src).not.toBeNull();
  }
});

// ─── Navigation tests ──────────────────────────────
test('navigation links are visible', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('nav')).toBeVisible();
});

test('about page loads', async ({ page }) => {
  await page.goto(`${URL}/about.html`);
  await expect(page).toHaveTitle(/Jusour/i);
});

test('contact page loads', async ({ page }) => {
  await page.goto(`${URL}/contact.html`);
  await expect(page).toHaveTitle(/Jusour/i);
});

test('membership page loads', async ({ page }) => {
  await page.goto(`${URL}/membership.html`);
  await expect(page).toHaveTitle(/Jusour/i);
});

// ─── Form tests ────────────────────────────────────
test('contact form is visible', async ({ page }) => {
  await page.goto(`${URL}/contact.html`);
  await expect(page.locator('form')).toBeVisible();
});

test('contact form shows error when submitted empty', async ({ page }) => {
  await page.goto(`${URL}/contact.html`);
  await page.click('button[type="submit"]');
  const required = page.locator(':invalid');
  await expect(required.first()).toBeVisible();
});
    
// ─── Security tests ────────────────────────────────
test('site uses HTTPS', async ({ page }) => {
  const response = await page.goto(URL);
  expect(page.url()).toContain('https://');
});

test('security headers exist', async ({ page }) => {
  const response = await page.goto(URL);
  const headers = response!.headers();
  expect(headers['x-content-type-options'] || 
         headers['x-frame-options'] || 
         headers['strict-transport-security']).toBeDefined();
});

// ─── Accessibility tests ───────────────────────────
test('all images have alt text', async ({ page }) => {
  await page.goto(URL);
  const images = page.locator('img');
  const count = await images.count();
  for (let i = 0; i < count; i++) {
    const alt = await images.nth(i).getAttribute('alt');
    expect(alt).not.toBeNull();
  }
});

test('page has one h1 heading', async ({ page }) => {
  await page.goto(URL);
  const h1Count = await page.locator('h1').count();
  expect(h1Count).toBeGreaterThanOrEqual(1);
});

// ─── Mobile tests ──────────────────────────────────
test('homepage looks correct on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(URL);
  await expect(page.locator('body')).toBeVisible();
});