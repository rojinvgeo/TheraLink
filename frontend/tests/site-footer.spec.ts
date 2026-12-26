import { test, expect } from '@playwright/test';

test.describe('Extended Brand-Arc SiteFooter across pages', () => {
  for (const route of ['/services', '/for-organizations', '/about']) {
    test(`renders exact homepage Brand-Arc footer without second footer on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);

      const footer = page.locator('footer');
      await footer.scrollIntoViewIfNeeded();

      await expect(footer.getByText('Our Mission')).toBeVisible();
      await expect(footer.getByText('Our Vision')).toBeVisible();
      await expect(footer.getByText('Our Promise')).toBeVisible();
      await expect(footer.getByText('Our Legacy')).toBeVisible();
      await expect(footer.getByRole('link', { name: /Connect With TheraLink/i })).toBeVisible();
      await expect(footer.getByText(/B2B & B2C Hiring Solutions \| Therapist Talent Pool/i)).toBeVisible();

      await expect(footer.getByRole('heading', { name: /Quick Links/i })).toHaveCount(0);
      await expect(footer.getByRole('heading', { name: /Audience Paths/i })).toHaveCount(0);
      await expect(footer.getByRole('heading', { name: /^Legal$/i })).toHaveCount(0);

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);
    });
  }
});
