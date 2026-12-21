import { test, expect } from '@playwright/test';

const LIVE_URL = process.env.LIVE_URL || 'https://thera-link-seven.vercel.app';

test.describe('Live Website Smoke & E2E Suite (Vercel)', () => {
  test('loads Homepage with core positioning, audience cards, and no page errors', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBeLessThan(400);

    await expect(
      page.getByRole('heading', {
        name: /TheraLink connects qualified therapists with healthcare organizations and families/i,
      })
    ).toBeVisible();

    await expect(page.getByRole('button', { name: 'Contact TheraLink' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Explore Services' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Healthcare Organizations', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Families & Caregivers', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Therapists & Specialists', exact: true })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test('navigates across all core public routes without 404 or broken renders', async ({ page }) => {
    const routes = [
      { path: '/services', heading: /Recruitment & Placement Solutions/i },
      { path: '/for-organizations', heading: /Therapist Staffing & Recruitment Support/i },
      { path: '/for-families', heading: /Therapist/i },
      { path: '/for-therapists', heading: /Verified Therapist Talent Pool/i },
      { path: '/vacancies', heading: /Active Placements & Openings/i },
      { path: '/about', heading: /Connecting Clinical Talent with Need/i },
      { path: '/recruitment-partner-plan', heading: /Become a\s*Recruitment Partner/i },
      { path: '/contact', heading: /Start an Inquiry/i },
    ];

    for (const item of routes) {
      const res = await page.goto(`${LIVE_URL}${item.path}`, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `Route ${item.path} returned bad status`).toBeLessThan(400);
      await expect(page.getByRole('heading', { name: item.heading }).first()).toBeVisible();
    }
  });

  test('audience CTAs preselect inquiry category on Contact page and validate empty submit safely', async ({ page }) => {
    await page.goto(`${LIVE_URL}/for-organizations`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Request Hiring Support' }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=organization$/);

    await page.goto(`${LIVE_URL}/for-families`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Request Therapist Support' }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=family$/);

    // Client-side validation check (non-destructive: empty form does not submit to backend)
    await page.getByRole('button', { name: /Submit Inquiry/i }).click();
    await expect(page.getByText('Please enter your name.')).toBeVisible();
    await expect(page.getByText(/At least one contact method/i).first()).toBeVisible();
    await expect(page.getByText('Please enter your message or inquiry details.')).toBeVisible();
  });

  test('supports mobile navigation drawer and avoids horizontal overflow on live site', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(LIVE_URL, { waitUntil: 'load', timeout: 45000 });

    const menuButton = page.getByRole('button', { name: 'Toggle navigation menu' });
    await expect(menuButton).toBeVisible({ timeout: 15000 });
    await menuButton.click();

    const mobileAboutLink = page.locator('header nav').getByRole('link', { name: 'About', exact: true }).last();
    await expect(mobileAboutLink).toBeVisible();
    await mobileAboutLink.click();
    await expect(page).toHaveURL(/\/about$/);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test('checks Story 8.1 and Story 8.2 features on live deployment', async ({ page }) => {
    await page.goto(`${LIVE_URL}/about`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Vision and Mission' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How It Works' })).toBeVisible();

    await page.goto(`${LIVE_URL}/partner-centres`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Verified Partner Centres' })).toBeVisible();
  });

  test('checks Story 10.1 centre portal routes and admin login gate on live deployment', async ({ page }) => {
    await page.goto(`${LIVE_URL}/for-organizations`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Register Your Centre' }).first().click();
    await expect(page).toHaveURL(/\/centre\/register$/);
    await expect(page.getByRole('heading', { name: 'Register Your Centre' })).toBeVisible();

    await page.goto(`${LIVE_URL}/centre/login`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Centre Sign In' })).toBeVisible();

    await page.goto(`${LIVE_URL}/admin/login`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'TheraLink Admin' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Access Staff Console/i })).toBeVisible();
  });
});
