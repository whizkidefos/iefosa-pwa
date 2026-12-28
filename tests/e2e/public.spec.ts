import { expect, test } from '@playwright/test';

test('public pages expose metadata and contact form', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error' && /hydration|didn't match/i.test(message.text())) errors.push(message.text()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contact');
  await expect(page).toHaveTitle(/Hire a Freelance AI/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/contact$/);
  await expect(page.getByLabel('Tell me about your project')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Discuss Your Project' })).toBeVisible();
  await page.getByRole('button', { name: 'Discuss Your Project' }).click();
  await expect(page.getByRole('alert').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('admin is non-indexable and protected by sign-in', async ({ page }) => {
  await page.goto('/admin');
  await expect(page.getByText('Admin Sign In', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add Post' })).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('discovery, PWA and security routes are served', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain('Disallow: /admin');
  const llms = await request.get('/llms.txt');
  expect(await llms.text()).toContain('Efosa Igbinehi');
  const manifest = await request.get('/manifest.webmanifest');
  expect((await manifest.json()).icons).toHaveLength(3);
  const icon = await request.get('/pwa-icon/192');
  expect(icon.headers()['content-type']).toContain('image/png');
  const blocked = await request.get('/api/admin/analytics');
  expect(blocked.status()).toBe(401);
  const invalid = await request.post('/api/contact', { data: { email: 'bad' } });
  expect(invalid.status()).toBe(400);
  expect(invalid.headers()['x-content-type-options']).toBe('nosniff');
});

test('public contact content is visible without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL}/contact`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Projects', exact: true }).first()).toBeVisible();
  await context.close();
});

test('production PWA serves offline fallback without caching private pages', async ({ page, context }) => {
  test.skip(process.env.E2E_PRODUCTION !== 'true', 'Service worker is production-only');
  await page.goto('/contact');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    const urls: string[] = [];
    for (const key of keys) {
      const cache = await caches.open(key);
      urls.push(...(await cache.keys()).map((request) => new URL(request.url).pathname));
    }
    return urls;
  });
  expect(cached).toEqual(['/offline.html']);
  await context.setOffline(true);
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'You’re offline' })).toBeVisible();
  await context.setOffline(false);
});
