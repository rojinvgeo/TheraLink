import { test, expect } from '@playwright/test';

const SAMPLE_FAQS = [
  {
    id: 'faq-1',
    category: 'therapists',
    question: 'How does TheraLink verify credentials?',
    answer: 'We verify active licenses and clinical references before matching.',
    display_order: 1,
  },
  {
    id: 'faq-2',
    category: 'centres',
    question: 'Which roles can centres hire?',
    answer: 'Speech, occupational, physical, and behavioral therapists.',
    display_order: 1,
  },
  {
    id: 'faq-3',
    category: 'partners',
    question: 'How do referral partners request matches?',
    answer: 'Browse available profiles and submit a match request from your dashboard.',
    display_order: 1,
  },
];

const SAMPLE_ARTICLES = [
  {
    id: 'art-1',
    title: 'Preparing Your Pediatric Therapy Portfolio',
    slug: 'preparing-pediatric-therapy-portfolio',
    category: 'Career Advice',
    summary: 'Practical tips for presenting clinical credentials and outcomes.',
    content: 'First paragraph of career guidance.\n\nSecond paragraph on credential readiness.',
    published_at: '2026-12-05T10:00:00Z',
    created_at: '2026-12-05T10:00:00Z',
  },
];

test.describe('Story 8.4: FAQs, Career Network & Blog Articles', () => {
  test('renders grouped expandable FAQs on /faqs', async ({ page }) => {
    await page.route('**/api/v1/faqs/**', async (route) => {
      await route.fulfill({ json: SAMPLE_FAQS });
    });

    await page.goto('/faqs');

    await expect(page.getByRole('heading', { name: 'Frequently Asked Questions' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Therapists', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Child Development Centres', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Referral Partners', exact: true })).toBeVisible();

    const firstQuestion = page.getByRole('button', { name: 'How does TheraLink verify credentials?' });
    await expect(firstQuestion).toHaveAttribute('aria-expanded', 'false');
    await firstQuestion.click();
    await expect(firstQuestion).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText('We verify active licenses and clinical references before matching.')).toBeVisible();
  });

  test('renders Career Network overview and join CTA on /career-network', async ({ page }) => {
    await page.goto('/career-network');

    await expect(page.getByRole('heading', { name: 'TheraLink Career Network', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Peer Connections & Mentorship' })).toBeVisible();
    await page.getByRole('button', { name: 'Join the Career Network' }).click();
    await expect(page).toHaveURL(/\/contact\?type=therapist/);
  });

  test('lists blog articles and navigates to article detail on /blog', async ({ page }) => {
    await page.route('**/api/v1/blog/', async (route) => {
      await route.fulfill({ json: SAMPLE_ARTICLES });
    });
    await page.route('**/api/v1/blog/preparing-pediatric-therapy-portfolio/', async (route) => {
      await route.fulfill({ json: SAMPLE_ARTICLES[0] });
    });

    await page.goto('/blog');

    await expect(page.getByRole('heading', { name: 'Blog & Therapy Career Articles' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Preparing Your Pediatric Therapy Portfolio' })).toBeVisible();
    await expect(page.getByText('Career Advice')).toBeVisible();

    await page.getByRole('heading', { name: 'Preparing Your Pediatric Therapy Portfolio' }).click();
    await expect(page).toHaveURL(/\/blog\/preparing-pediatric-therapy-portfolio$/);
    await expect(page.getByText('Second paragraph on credential readiness.')).toBeVisible();
  });

  test('shows helpful empty state on /blog when no articles are published and fits mobile cleanly', async ({ page }) => {
    await page.route('**/api/v1/blog/', async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/blog');

    await expect(page.getByRole('heading', { name: 'No articles published yet.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Browse Vacancies' })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
