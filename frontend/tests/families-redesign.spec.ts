import { test, expect } from '@playwright/test';

test.describe('Families Page Brand-Arc Redesign', () => {
  test('renders Brand-Arc hero, alerts, pathway cards, CTA banner, and navigates cleanly (desktop)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/for-families');

    await expect(page.getByText('For Families & Caregivers')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /Therapist Search Support for Your Family/i })
    ).toBeVisible();

    await expect(page.getByText("Supporting Your Family's Placement Alignment")).toBeVisible();
    await expect(page.getByText("Protecting Your Family's Sensitive Information First")).toBeVisible();

    await expect(
      page.getByRole('heading', { name: /Our Approach to Family Placements/i })
    ).toBeVisible();
    for (const title of ['Verified Credentials', 'Specialty Filtering', 'Coordinated Walkthrough']) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }

    await expect(
      page.getByRole('heading', { name: /Looking for trusted therapist support\?/i })
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: /Request Therapist Support/i }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=family/);
  });

  test('has no horizontal overflow on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/for-families');

    await expect(
      page.getByRole('heading', { name: /Therapist Search Support for Your Family/i })
    ).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });
});
