import { test, expect } from '@playwright/test';

test.describe('Therapists Page Brand-Arc Redesign', () => {
  test('renders Brand-Arc hero, benefits, checklist, CTA banner, and navigates cleanly (desktop)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/for-therapists');

    await expect(page.getByText('For Therapy Practitioners')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /Join TheraLink’s Verified Therapist Talent Pool/i })
    ).toBeVisible();

    await expect(
      page.getByRole('heading', { name: /Benefits of Joining Our Curated Network/i })
    ).toBeVisible();
    for (const title of [
      'Diverse Placements',
      'Credential Verification Badge',
      'Coordinated Matching',
    ]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }

    await expect(
      page.getByRole('heading', { name: /Credentials Verification Checklist/i })
    ).toBeVisible();
    for (const item of [
      'Active State Therapy License',
      'Clinical Background Check',
      'Professional Liability Insurance',
      'Clinical References',
    ]) {
      await expect(page.getByText(item)).toBeVisible();
    }

    await expect(
      page.getByRole('heading', { name: /Ready to discover placement matches\?/i })
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: /Create Therapist Account/i }).click();
    await expect(page).toHaveURL(/\/therapist\/register/);

    await page.goto('/for-therapists');
    await page.getByRole('button', { name: /Therapist Sign In/i }).click();
    await expect(page).toHaveURL(/\/therapist\/login/);

    await page.goto('/for-therapists');
    await page.getByRole('button', { name: /View Open Vacancies/i }).click();
    await expect(page).toHaveURL(/\/vacancies/);

    await page.goto('/for-therapists');
    await page.getByRole('button', { name: /Join the Talent Pool/i }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=therapist/);
  });

  test('has no horizontal overflow on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/for-therapists');

    await expect(
      page.getByRole('heading', { name: /Join TheraLink’s Verified Therapist Talent Pool/i })
    ).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });
});
