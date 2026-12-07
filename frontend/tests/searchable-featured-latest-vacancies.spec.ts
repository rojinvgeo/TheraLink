import { test, expect } from '@playwright/test';

const SAMPLE_VACANCIES = [
  {
    id: 'aaaa1111-1111-1111-1111-111111111111',
    title: 'Senior Speech-Language Pathologist',
    slug: 'senior-slp-featured',
    status: 'active',
    location: 'Bengaluru, India',
    employment_type: 'full_time',
    specialisation: 'Speech Therapy',
    is_featured: true,
    summary: 'Featured pediatric speech therapy lead role.',
    posted_at: '2026-12-03T10:00:00Z',
    created_at: '2026-12-03T10:00:00Z',
  },
  {
    id: 'bbbb2222-2222-2222-2222-222222222222',
    title: 'Behavioral Therapy Specialist',
    slug: 'behavioral-specialist-latest',
    status: 'active',
    location: 'Chennai, India',
    employment_type: 'contract',
    specialisation: 'Behavioral Therapy',
    is_featured: false,
    summary: 'Newest in-home ABA placement opportunity.',
    posted_at: '2026-12-07T09:00:00Z',
    created_at: '2026-12-07T09:00:00Z',
  },
  {
    id: 'cccc3333-3333-3333-3333-333333333333',
    title: 'Pediatric Occupational Therapist',
    slug: 'pediatric-ot',
    status: 'active',
    location: 'Bengaluru, India',
    employment_type: 'part_time',
    specialisation: 'Occupational Therapy',
    is_featured: false,
    summary: 'Clinic-based sensory integration therapist role.',
    posted_at: '2026-12-01T10:00:00Z',
    created_at: '2026-12-01T10:00:00Z',
  },
];

function filterVacanciesFromUrl(rawUrl: string) {
  const url = new URL(rawUrl);
  const search = (url.searchParams.get('search') || '').trim().toLowerCase();
  const location = (url.searchParams.get('location') || '').trim().toLowerCase();
  const employmentType = (url.searchParams.get('employment_type') || '').trim().toLowerCase();
  const specialisation = (url.searchParams.get('specialisation') || '').trim().toLowerCase();
  const sort = (url.searchParams.get('sort') || '').trim().toLowerCase();

  let list = SAMPLE_VACANCIES.filter((v) => {
    if (search) {
      const hay = `${v.title} ${v.summary} ${v.location} ${v.specialisation}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (location && !v.location.toLowerCase().includes(location)) return false;
    if (employmentType && v.employment_type.toLowerCase() !== employmentType) return false;
    if (specialisation && !v.specialisation.toLowerCase().includes(specialisation)) return false;
    return true;
  });

  if (sort === 'latest') {
    list = [...list].sort((a, b) => Date.parse(b.posted_at) - Date.parse(a.posted_at));
  }
  return list;
}

test.describe('Story 8.3: Searchable Vacancies, Featured Jobs & Latest Openings', () => {
  test('highlights Featured Jobs with Featured badge on Homepage', async ({ page }) => {
    await page.route('**/api/v1/vacancies/**', async (route) => {
      await route.fulfill({ json: SAMPLE_VACANCIES });
    });

    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Active Placement Openings' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Senior Speech-Language Pathologist' })).toBeVisible();
    await expect(page.getByText('Featured', { exact: true })).toBeVisible();
  });

  test('supports search, filter dropdowns, Featured Jobs, and Latest Openings ordering on /vacancies', async ({ page }) => {
    const requestedUrls: string[] = [];
    await page.route('**/api/v1/vacancies/**', async (route) => {
      const reqUrl = route.request().url();
      requestedUrls.push(reqUrl);
      await route.fulfill({ json: filterVacanciesFromUrl(reqUrl) });
    });

    await page.goto('/vacancies');

    // Featured Jobs section and badge visible
    const featuredSection = page.getByRole('region', { name: 'Featured Jobs' });
    await expect(featuredSection).toBeVisible();
    await expect(featuredSection.getByRole('heading', { name: 'Senior Speech-Language Pathologist' })).toBeVisible();
    await expect(featuredSection.getByText('Featured', { exact: true })).toBeVisible();

    // Latest Job Openings ordered most recently posted first
    const latestSection = page.getByRole('region', { name: 'Latest Job Openings' });
    await expect(latestSection).toBeVisible();
    const latestTitles = await latestSection.locator('h3').allInnerTexts();
    expect(latestTitles).toEqual([
      'Behavioral Therapy Specialist',
      'Senior Speech-Language Pathologist',
      'Pediatric Occupational Therapist',
    ]);

    // Filter by location, employment type, and specialisation
    await page.getByLabel('Location').selectOption('Bengaluru, India');
    await page.getByLabel('Job Type').selectOption('part_time');
    await page.getByLabel('Specialisation').selectOption('Occupational Therapy');

    await expect(latestSection.getByRole('heading', { name: 'Pediatric Occupational Therapist' })).toBeVisible();
    await expect(latestSection.getByRole('heading', { name: 'Behavioral Therapy Specialist' })).toHaveCount(0);

    // Clear filters restores all roles
    await page.getByRole('button', { name: 'Clear Filters' }).click();
    await expect(latestSection.getByRole('heading', { name: 'Behavioral Therapy Specialist' })).toBeVisible();

    // Keyword search
    await page.getByRole('textbox', { name: 'Search' }).fill('ABA');
    await expect(latestSection.getByRole('heading', { name: 'Behavioral Therapy Specialist' })).toBeVisible();
    await expect(latestSection.getByRole('heading', { name: 'Pediatric Occupational Therapist' })).toHaveCount(0);

    expect(requestedUrls.some((u) => u.includes('search=ABA'))).toBe(true);
    expect(requestedUrls.some((u) => u.includes('employment_type=part_time'))).toBe(true);
  });

  test('preserves existing empty state when no active vacancies exist', async ({ page }) => {
    await page.route('**/api/v1/vacancies/**', async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.goto('/vacancies');

    await expect(page.getByRole('heading', { name: 'No vacancies are open right now.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Join the Talent Pool' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Search' })).toHaveCount(0);
  });

  test('renders vacancies search and cards cleanly on mobile without horizontal overflow', async ({ page }) => {
    await page.route('**/api/v1/vacancies/**', async (route) => {
      await route.fulfill({ json: filterVacanciesFromUrl(route.request().url()) });
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/vacancies');

    await expect(page.getByRole('region', { name: 'Featured Jobs' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Latest Job Openings' })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
