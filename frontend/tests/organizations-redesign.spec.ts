import { test, expect } from '@playwright/test';

test.describe('Organizations Page Brand-Arc Redesign', () => {
  test('renders Brand-Arc hero, challenges, coordination cards, CTA banner, and navigates cleanly (desktop)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/for-organizations');

    await expect(page.getByText('For Healthcare & Educational Providers')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /Therapist Staffing & Recruitment Support/i })
    ).toBeVisible();

    await expect(page.getByRole('heading', { name: /Overcoming Staffing Friction/i })).toBeVisible();
    for (const title of [
      'Sourcing Qualified Specialists',
      'Screening Friction',
      'Onboarding Lag',
    ]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }

    await expect(
      page.getByRole('heading', { name: /How TheraLink Coordinates Placements/i })
    ).toBeVisible();
    for (const title of [
      'Verified Talent Pool',
      'Reduced Placement Timelines',
      'Flexible Staffing Terms',
    ]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }

    await expect(
      page.getByRole('heading', { name: /Need specialized therapy talent\?/i })
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    // Verify primary hero CTAs
    await page.getByRole('button', { name: /Request Hiring Support/i }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=organization/);

    await page.goto('/for-organizations');
    await page.getByRole('button', { name: /Register Your Centre/i }).first().click();
    await expect(page).toHaveURL(/\/centre\/register/);

    await page.goto('/for-organizations');
    await page.getByRole('button', { name: /Centre Sign In/i }).click();
    await expect(page).toHaveURL(/\/centre\/login/);
  });

  test('has no horizontal overflow on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/for-organizations');

    await expect(
      page.getByRole('heading', { name: /Therapist Staffing & Recruitment Support/i })
    ).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });
});
