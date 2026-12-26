import { test, expect } from '@playwright/test';

test.describe('Contact Page Brand-Arc Redesign', () => {
  test('renders cream sidebar, presets, adaptive form, and submits inquiry cleanly (desktop)', async ({
    page,
  }) => {
    await page.route('**/api/v1/inquiries/**', async (route) => {
      await route.fulfill({
        status: 201,
        json: { id: 'inq-1', status: 'new' },
      });
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/contact');

    await expect(page.getByRole('heading', { name: /Start an\s*Inquiry/i })).toBeVisible();
    await expect(page.getByText('Placement Timelines')).toBeVisible();
    await expect(page.getByText('TheraLink Office')).toBeVisible();

    // Test Quick Focus Preset
    await page.getByRole('button', { name: 'Speech Therapy' }).click();
    await expect(page.locator('#inquiryType')).toHaveValue('family');
    await expect(page.locator('#therapistTypeNeeded')).toHaveValue('SLP');
    await expect(page.getByText('Family Privacy Guidance')).toBeVisible();

    // Fill required fields and submit
    await page.locator('#name').fill('Alex Morgan');
    await page.locator('#email').fill('alex@example.com');
    await page.getByRole('button', { name: /Submit Inquiry/i }).click();

    await expect(page.getByText('Inquiry Received')).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test('prefills organization and vacancy params and has no mobile overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/contact?type=organization');

    await expect(page.locator('#inquiryType')).toHaveValue('organization');
    await expect(page.getByText('Clinic Placement Info')).toBeVisible();
    await expect(page.locator('#orgName')).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });
});
