import { test, expect } from '@playwright/test';

test.describe('Story 8.5: Privacy Policy, Terms & Public Partner Navigation Links', () => {
  test('shows For Referral Partners in header and footer with active highlight', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const headerLink = page.locator('header').getByRole('link', { name: 'For Referral Partners' });
    const footerLink = page.locator('footer').getByRole('link', { name: 'For Referral Partners' });

    await expect(headerLink).toBeVisible();
    await expect(footerLink).toBeVisible();

    await headerLink.click();
    await expect(page).toHaveURL(/\/recruitment-partner-plan$/);
    await expect(headerLink).toHaveCSS('font-weight', '600');
  });

  test('navigates from footer to Privacy Policy and Terms and Conditions pages', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await page.locator('footer').getByRole('link', { name: 'Privacy Policy' }).click();
    await expect(page).toHaveURL(/\/privacy-policy$/);
    await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();
    await expect(page.getByText(/Last Updated:/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Consent & Communication/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Recruitment Scope & Clinical Boundary/i })).toBeVisible();

    await page.locator('footer').getByRole('link', { name: 'Terms and Conditions' }).click();
    await expect(page).toHaveURL(/\/terms-and-conditions$/);
    await expect(page.getByRole('heading', { name: 'Terms and Conditions' })).toBeVisible();
    await expect(page.getByText(/Last Updated:/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Recruitment Boundary & Non-Clinical Role/i })).toBeVisible();
  });

  test('opens mobile drawer with For Referral Partners link and zero horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
    const drawerLink = page.locator('header').getByRole('link', { name: 'For Referral Partners' });
    await expect(drawerLink).toBeVisible();

    await drawerLink.click();
    await expect(page).toHaveURL(/\/recruitment-partner-plan$/);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
