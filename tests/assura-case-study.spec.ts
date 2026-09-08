import { expect, test, type Page } from '@playwright/test';

const articlePath = '/work/assura-agentic-project-validation/';
const articleTitle = 'Assura: Making Repository Conventions Executable';
const cardSelector = '[data-card-id="assura-agentic-project-validation"]';
const articlePathPattern = /^\/work\/assura-agentic-project-validation\/?$/;

async function expectArticle(page: Page) {
  await expect(page).toHaveURL((url) => articlePathPattern.test(url.pathname));
  const article = page.locator('main article');
  await expect(article.locator('h1')).toHaveCount(1);
  await expect(article.getByRole('heading', { level: 1, name: articleTitle, exact: true }))
    .toBeVisible();
  await expect(article.locator('.prose-content')).toBeVisible();
  await expect(article.getByText('Work in progress - evidence reviewed September 7, 2026.', { exact: true }))
    .toBeVisible();
  const canonical = page.locator('link[rel="canonical"]');
  await expect(canonical).toHaveCount(1);
  const canonicalHref = await canonical.getAttribute('href');
  expect(canonicalHref).not.toBeNull();
  expect(new URL(canonicalHref!).pathname).toMatch(articlePathPattern);
}

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
}

for (const [name, viewport] of [
  ['mobile', { width: 375, height: 812 }],
  ['desktop', { width: 1280, height: 800 }],
] as const) {
  test.describe(`Assura case study at ${name} width`, () => {
    test.use({ viewport });
    test.describe.configure({ retries: 0 });

    test('direct article route renders one heading and its canonical path without overflow', async ({ page }) => {
      const response = await page.goto(articlePath);
      expect(response?.status()).toBe(200);
      await expectArticle(page);
      await expectNoHorizontalOverflow(page);
    });

    test('Work index exposes the Assura card and navigates to its article', async ({ page }) => {
      await page.goto('/work/');
      const card = page.locator(cardSelector);
      await expect(card).toHaveCount(1);
      await card.scrollIntoViewIfNeeded();
      await expect(card).toBeVisible();
      await expect(card.getByRole('heading', { name: articleTitle, exact: true })).toBeVisible();
      const link = card.getByRole('link', { name: `View ${articleTitle} project details`, exact: true });
      await expect(link).toHaveAttribute('href', articlePathPattern);
      await expectNoHorizontalOverflow(page);
      await link.click();
      await expectArticle(page);
    });

    test('homepage Recent Work visibly includes Assura and links to its article', async ({ page }) => {
      await page.goto('/');
      const card = page.locator(`#projects ${cardSelector}`);
      await expect(card).toHaveCount(1);
      await card.scrollIntoViewIfNeeded();
      await expect(card).toBeVisible();
      await expect(card.getByRole('heading', { name: articleTitle, exact: true })).toBeVisible();
      const link = card.getByRole('link', { name: `View ${articleTitle} project details`, exact: true });
      await expect(link).toHaveAttribute('href', articlePathPattern);
      await expectNoHorizontalOverflow(page);
      await link.click();
      await expectArticle(page);
    });
  });
}
