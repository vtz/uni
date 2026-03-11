import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('renders hero section and navigation links', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/UniConsult AI/);

    const hero = page.locator('h1');
    await expect(hero).toBeVisible();

    await expect(page.getByRole('link', { name: /universit/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /gloss/i })).toBeVisible();
  });

  test('navigates to universities page', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('link', { name: /universit/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/universities/);
  });

  test('navigates to glossary page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /gloss/i }).first().click();
    await expect(page).toHaveURL(/\/glossary/);
  });
});

test.describe('Universities Page', () => {
  test('renders university list with cards', async ({ page }) => {
    await page.goto('/universities');

    await expect(page.locator('h1')).toContainText(/universit/i);

    const cards = page.locator('[data-testid="university-card"]');
    const cardCount = await cards.count();

    if (cardCount === 0) {
      const rows = page.locator('table tbody tr, [role="row"]');
      await expect(rows.first()).toBeVisible({ timeout: 5000 });
    } else {
      expect(cardCount).toBeGreaterThan(0);
    }
  });

  test('search filters universities', async ({ page }) => {
    await page.goto('/universities');

    const searchInput = page.getByPlaceholder(/search/i);
    await searchInput.fill('Florida');

    await page.waitForTimeout(500);

    const visibleContent = await page.textContent('main');
    expect(visibleContent?.toLowerCase()).toContain('florida');
  });
});

test.describe('Glossary Page', () => {
  test('renders glossary terms', async ({ page }) => {
    await page.goto('/glossary');

    await expect(page.locator('h1')).toContainText(/gloss/i);

    const terms = page.locator('[data-testid="glossary-term"], dt, h3, h4');
    await expect(terms.first()).toBeVisible({ timeout: 5000 });
  });

  test('search filters glossary terms', async ({ page }) => {
    await page.goto('/glossary');

    const searchInput = page.getByPlaceholder(/search/i);
    await searchInput.fill('GPA');

    await page.waitForTimeout(500);

    const visibleContent = await page.textContent('main');
    expect(visibleContent).toContain('GPA');
  });
});

test.describe('Health Check API', () => {
  test('returns healthy status', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.status).toBe('healthy');
  });
});

test.describe('Auth Pages', () => {
  test('sign-in page loads', async ({ page }) => {
    await page.goto('/sign-in');
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test('sign-up page loads', async ({ page }) => {
    await page.goto('/sign-up');
    await expect(page).toHaveURL(/\/sign-up/);
  });

  test('protected route redirects unauthenticated users', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL(/\/sign-in/);
    expect(page.url()).toContain('/sign-in');
  });
});
