// @ts-check
/** Articles, the Arabic home page and the files that machines read (feeds, llms.txt, hreflang). */
import { test, expect } from './support/helpers.js';

const ARTICLE = '/ar/articles/excel-to-system/';

test('an article links to its author, a real project, WhatsApp and the brief', async ({ page }) => {
  await page.goto(ARTICLE);
  await expect(page.locator('.art-byline a[rel="author"]')).toHaveAttribute('href', '/ar/about/');
  await expect(page.locator('.art-projects a')).toHaveAttribute('href', '/work/alreef/');
  await expect(page.locator('.art-head .art-ask a')).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+\?text=/);
  const wa = page.locator('.art-cta a[href^="https://wa.me/"]');
  // The prefilled message names the article, so a lead shows where it came from.
  expect(decodeURIComponent(/** @type {string} */ (await wa.getAttribute('href')))).toContain('من شيت إكسل إلى سيستم');
  await expect(page.locator('.art-cta a[href^="/contact/"]')).toHaveAttribute('href', '/contact/?type=web#brief');
});

test('every table-of-contents link points at a heading', async ({ page }) => {
  for (const path of [ARTICLE, '/articles/postgres-row-level-security-fail-closed/']) {
    await page.goto(path);
    const missing = await page.locator('.art-toc a').evaluateAll((links) =>
      links.map((a) => decodeURIComponent(/** @type {HTMLAnchorElement} */ (a).hash.slice(1))).filter((id) => !document.getElementById(id)));
    expect(missing).toEqual([]);
    expect(await page.locator('.art-toc a').count()).toBeGreaterThan(2);
  }
});

test('pages do not scroll sideways', async ({ page }) => {
  for (const path of ['/ar/', '/articles/', ARTICLE, '/articles/postgres-row-level-security-fail-closed/']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
});

test('the English and Arabic home pages name each other in hreflang', async ({ page }) => {
  for (const path of ['/', '/ar/']) {
    await page.goto(path);
    const alt = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((l) =>
      Object.fromEntries(l.map((e) => [/** @type {HTMLLinkElement} */ (e).hreflang, new URL(/** @type {HTMLLinkElement} */ (e).href).pathname])));
    expect(alt, path).toEqual({ en: '/', ar: '/ar/', 'x-default': '/' });
  }
});

test('the home page pitch offers WhatsApp and Arabic', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#pitch a[href^="https://wa.me/"]')).toBeVisible({ timeout: 8_000 });
  await page.locator('#pitch a[href="/ar/"]').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('feeds and llms.txt are served', async ({ request, page }) => {
  await page.goto(ARTICLE);
  const feed = await page.locator('link[type="application/rss+xml"]').getAttribute('href');
  const rss = await request.get(/** @type {string} */ (feed));
  expect(rss.status()).toBe(200);
  expect(await rss.text()).toContain(ARTICLE);
  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain('Islam Badran');
});

for (const slug of ['customer-follow-up-sheet', 'stock-sheet']) {
  test(`${slug} downloads as an Excel file`, async ({ page, request }) => {
    await page.goto(`/ar/articles/${slug}/`);
    const href = await page.locator('.art-body a[href$=".xlsx"]').first().getAttribute('href');
    const res = await request.get(href);
    expect(res.status()).toBe(200);
    expect((await res.body()).subarray(0, 2).toString()).toBe('PK');
  });
}

for (const slug of ['online-store', 'company-website']) {
  test(`/ar/services/${slug}/ leads to WhatsApp and the brief`, async ({ page }) => {
    await page.goto(`/ar/services/${slug}/`);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.pg-hero-cta a').first()).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+\?text=/);
    await expect(page.locator('.pg-hero-cta a').nth(1)).toHaveAttribute('href', /^\/contact\/\?type=\w+#brief$/);
  });
}
