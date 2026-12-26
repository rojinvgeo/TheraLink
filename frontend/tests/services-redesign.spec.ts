import { test, expect } from '@playwright/test';

test.describe('Services Page Executive Split Redesign', () => {
  test('renders executive split hero, metrics, 4 pathways, triage strip, and navigates cleanly (desktop)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/services');

    await expect(page.getByRole('heading', { name: /Recruitment & Placement Solutions/i })).toBeVisible();

    const heroImg = page.getByAltText(/Clinic director and recruitment advisor/i);
    await expect(heroImg).toBeVisible();
    const imgNaturalWidth = await heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(imgNaturalWidth).toBeGreaterThan(0);

    for (const metric of ['1,400+', '42 States', '48 Hours', '100% Vetted']) {
      await expect(page.getByText(metric, { exact: true })).toBeVisible();
    }

    for (const title of [
      'B2B Hiring Solutions',
      'B2C Family Therapist Search',
      'Verified Therapist Talent Pool',
      'Trusted Recruitment Coordination',
    ]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }

    const pillarGrid = page.locator('#services-grid article');
    await pillarGrid.first().scrollIntoViewIfNeeded();
    await expect
      .poll(async () => {
        const positions = await pillarGrid.evaluateAll((cards) =>
          cards.map((card) => ({
            h3Top: Math.round(card.querySelector('h3')!.getBoundingClientRect().top),
            pTop: Math.round(card.querySelector('p')!.getBoundingClientRect().top),
            ulTop: Math.round(card.querySelector('ul')!.getBoundingClientRect().top),
            btnTop: Math.round(card.querySelector('button')!.getBoundingClientRect().top),
          }))
        );
        return Math.max(
          ...(['h3Top', 'pTop', 'ulTop', 'btnTop'] as const).map((key) => {
            const vals = positions.map((pos) => pos[key]);
            return Math.max(...vals) - Math.min(...vals);
          })
        );
      })
      .toBeLessThanOrEqual(1);

    await expect(page.getByRole('heading', { name: /Not sure where to begin\?/i })).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: /View Clinic Pathway/i }).click();
    await expect(page).toHaveURL(/\/for-organizations/);

    await page.goto('/services');
    await page.locator('#triage').getByRole('button', { name: /Start Inquiry/i }).click();
    await expect(page).toHaveURL(/\/contact/);
  });

  test('has no horizontal overflow on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/services');

    await expect(page.getByRole('heading', { name: /Recruitment & Placement Solutions/i })).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });
});
