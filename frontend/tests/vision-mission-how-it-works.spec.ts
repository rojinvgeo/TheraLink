import { test, expect } from '@playwright/test';

test.describe('Story 8.1: Vision, Mission & Platform How It Works', () => {
  test('displays Vision and Mission statements on About page', async ({ page }) => {
    await page.goto('/about');

    await expect(page.getByRole('heading', { name: 'Vision and Mission' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Our Vision' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Our Mission' })).toBeVisible();
    await expect(
      page.getByText(/trusted healthcare talent ecosystem/i)
    ).toBeVisible();
    await expect(
      page.getByText(/simplify therapy recruitment through credential verification/i)
    ).toBeVisible();

    // Ensure existing About page boundary disclaimer remains intact
    await expect(page.getByText('Clinical Service Boundary Disclaimer')).toBeVisible();
  });

  test('displays tailored How It Works steps for Therapists, Centres, and Referral Partners', async ({ page }) => {
    await page.goto('/about');

    await expect(page.getByRole('heading', { name: 'How It Works' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'For Therapists' })).toBeVisible();
    await expect(page.getByText(/Share your clinical qualifications/i)).toBeVisible();

    await expect(page.getByRole('heading', { name: 'For Child Development Centres' })).toBeVisible();
    await expect(page.getByText(/Submit your hiring goals/i)).toBeVisible();

    await expect(page.getByRole('heading', { name: 'For Referral Partners' })).toBeVisible();
    await expect(page.getByText(/Register your agency in the Recruitment Partner Program/i)).toBeVisible();
  });

  test('navigates to each audience pathway from How It Works next-step CTAs', async ({ page }) => {
    await page.goto('/about');
    await page.getByRole('button', { name: 'Explore Therapist Pathway' }).click();
    await expect(page).toHaveURL(/\/for-therapists$/);

    await page.goto('/about');
    await page.getByRole('button', { name: 'Explore Centre Pathway' }).click();
    await expect(page).toHaveURL(/\/for-organizations$/);

    await page.goto('/about');
    await page.getByRole('button', { name: 'Explore Partner Program' }).click();
    await expect(page).toHaveURL(/\/recruitment-partner-plan$/);
  });

  test('renders Vision, Mission, and How It Works cleanly on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/about');

    await expect(page.getByRole('heading', { name: 'Our Vision' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Our Mission' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'For Therapists' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'For Child Development Centres' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'For Referral Partners' })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
