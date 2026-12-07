import { test, expect } from '@playwright/test';

const SAMPLE_TESTIMONIALS = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Dr. Meera Nair',
    role: 'Speech-Language Pathologist',
    quote: 'TheraLink verified my credentials quickly and matched me with a supportive clinic.',
    display_order: 1,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    name: 'Ramesh Iyer',
    role: 'Centre Director',
    quote: 'Pre-screened occupational therapists saved our hiring team weeks of effort.',
    display_order: 2,
    created_at: '2026-12-02T10:00:00Z',
  },
];

const SAMPLE_CENTRES = [
  {
    id: '33333333-3333-3333-3333-333333333333',
    name: 'BrightSteps Child Development Centre',
    location: 'Bengaluru, India',
    logo_url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="%230d9488"/></svg>',
    description: 'Multidisciplinary pediatric occupational and speech therapy centre.',
    display_order: 1,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    name: 'CareBridge Therapy Clinic',
    location: 'Chennai, India',
    logo_url: null,
    description: 'Early intervention and developmental care clinic.',
    display_order: 2,
    created_at: '2026-12-02T10:00:00Z',
  },
];

test.describe('Story 8.2: Testimonials & Partner Centres Showcase', () => {
  test('displays approved testimonials and verified partner centres on Homepage', async ({ page }) => {
    await page.route('**/api/v1/testimonials/', async (route) => {
      await route.fulfill({ json: SAMPLE_TESTIMONIALS });
    });
    await page.route('**/api/v1/partner-centres/', async (route) => {
      await route.fulfill({ json: SAMPLE_CENTRES });
    });

    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Partner Child Development Centres' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'BrightSteps Child Development Centre' })).toBeVisible();
    await expect(page.getByText('Bengaluru, India')).toBeVisible();
    await expect(page.getByAltText('BrightSteps Child Development Centre logo')).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Trusted by Therapists & Centres' })).toBeVisible();
    await expect(page.getByText(/TheraLink verified my credentials quickly/i)).toBeVisible();
    await expect(page.getByText('Dr. Meera Nair')).toBeVisible();
    await expect(page.getByText('Speech-Language Pathologist')).toBeVisible();

    await page.getByRole('button', { name: 'View All Partner Centres' }).click();
    await expect(page).toHaveURL(/\/partner-centres$/);
    await expect(page.getByRole('heading', { name: 'Verified Partner Centres' })).toBeVisible();
  });

  test('hides showcase sections on Homepage and shows calm empty state on Partner Centres when none exist', async ({ page }) => {
    await page.route('**/api/v1/testimonials/', async (route) => {
      await route.fulfill({ json: [] });
    });
    await page.route('**/api/v1/partner-centres/', async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Trusted by Therapists & Centres' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Partner Child Development Centres' })).toHaveCount(0);

    await page.goto('/partner-centres');
    await expect(page.getByRole('heading', { name: 'Partner centre profiles are being verified.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Partner With TheraLink' })).toBeVisible();
  });

  test('renders showcase sections cleanly on mobile viewport without horizontal overflow', async ({ page }) => {
    await page.route('**/api/v1/testimonials/', async (route) => {
      await route.fulfill({ json: SAMPLE_TESTIMONIALS });
    });
    await page.route('**/api/v1/partner-centres/', async (route) => {
      await route.fulfill({ json: SAMPLE_CENTRES });
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Partner Child Development Centres' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Trusted by Therapists & Centres' })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
