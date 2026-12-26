import { test, expect } from '@playwright/test';

test.describe('Recruitment Partner Plan Brand-Arc Redesign', () => {
  test('renders hero, 5 benefits, ₹2,500 navy plan card, How It Works, and navigates cleanly (desktop)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/recruitment-partner-plan');

    await expect(
      page.getByRole('heading', { name: /Become a\s*Recruitment Partner/i })
    ).toBeVisible();

    for (const benefit of [
      '3 Years Validity',
      'One-time Payment',
      'Access to Opportunities',
      'Partner Dashboard',
      'Dedicated Support',
    ]) {
      await expect(page.getByText(benefit).first()).toBeVisible();
    }

    await expect(page.getByText('Recruitment Partner Plan')).toBeVisible();
    await expect(page.getByRole('heading', { name: '₹2,500' })).toBeVisible();
    await expect(page.getByText('Partnership Program')).toBeVisible();
    await expect(page.getByText('Simple 4-Step Activation')).toBeVisible();

    await expect(page.getByRole('heading', { name: 'How It Works' })).toBeVisible();
    for (const step of ['Create Account', 'Complete Details', 'Make Payment', 'Start Working']) {
      await expect(page.getByRole('heading', { name: step })).toBeVisible();
    }
    await expect(page.getByText('Zero Hidden Renewals')).toBeVisible();
    await expect(page.getByText('1,400+ Vetted Clinicians')).toBeVisible();
    await expect(page.getByText('Dedicated Partner Desk')).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: /Get Started Now/i }).click();
    await expect(page).toHaveURL(/\/partner\/register/);
  });

  test('has no horizontal overflow on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/recruitment-partner-plan');

    await expect(
      page.getByRole('heading', { name: /Become a\s*Recruitment Partner/i })
    ).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });
});
