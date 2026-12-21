import { test, expect } from '@playwright/test';

test.describe('Story 10.2: Centre Vacancy Posting, Editing & Closing', () => {
  test('verified centre posts, edits, closes, and deletes a vacancy', async ({ page }) => {
    const vacanciesState: Array<{
      id: string;
      centre_name: string;
      title: string;
      slug: string;
      status: 'draft' | 'active' | 'closed' | 'archived';
      location: string;
      employment_type: string;
      specialisation: string;
      salary_range: string;
      experience_required: string;
      summary: string;
      requirements: string;
      description: string;
      created_at: string;
      updated_at: string;
    }> = [];

    const profileState = {
      id: 201,
      email: 'director@hopechildcentre.in',
      centre_name: 'Hope Child Development Centre',
      contact_person: 'Dr. Rohan Mehta',
      phone_number: '+91 9820011223',
      location: 'Mumbai',
      address: 'Bandra West, Mumbai',
      website: 'https://hopechildcentre.in',
      description: 'Multidisciplinary paediatric therapy clinic.',
      specialties: 'Speech Therapy, Occupational Therapy',
      logo_url: null,
      logo_name: null,
      verification_status: 'verified',
      verification_notes: 'Verified by TheraLink staff.',
      is_verified: true,
      verified_at: '2026-12-14T10:00:00Z',
      created_at: '2026-12-14T09:00:00Z',
      updated_at: '2026-12-14T10:00:00Z',
    };

    await page.addInitScript(() => {
      localStorage.setItem('theralink_centre_token', 'centre-token-201');
      localStorage.setItem('theralink_centre_email', 'director@hopechildcentre.in');
    });

    await page.route('**/api/v1/centre/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          centre: {
            id: 601,
            centre_id: 201,
            email: profileState.email,
            centre_name: profileState.centre_name,
            contact_person: profileState.contact_person,
            phone_number: profileState.phone_number,
            location: profileState.location,
            logo_url: null,
            verification_status: 'verified',
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/centre/profile/', async (route) => {
      await route.fulfill({ json: profileState });
    });

    await page.route('**/api/v1/centre/therapists/', async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.route('**/api/v1/centre/recruitment/tracking/', async (route) => {
      await route.fulfill({
        json: {
          totals: {
            submitted: 0,
            shortlisted: 0,
            interview_scheduled: 0,
            selected: 0,
            offer_issued: 0,
            offer_accepted: 0,
            offer_declined: 0,
            joined: 0,
            not_selected: 0,
            total_applicants: 0,
          },
          vacancies: [],
        },
      });
    });

    await page.route('**/api/v1/centre/recruitment/history/', async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.route('**/api/v1/centre/billing/', async (route) => {
      await route.fulfill({
        json: {
          subscription: {
            id: 1,
            plan_name: 'Annual Centre Hiring Plan',
            amount: '4999.00',
            is_active: false,
            start_date: null,
            expiry_date: null,
            days_remaining: null,
            is_expired: false,
            renewal_reminder: false,
          },
          available_plans: [],
          payments: [],
        },
      });
    });

    await page.route('**/api/v1/centre/recruitment-requests/', async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.route('**/api/v1/centre/vacancies/', async (route) => {
      const method = route.request().method();
      if (method === 'GET') {
        await route.fulfill({ json: vacanciesState });
        return;
      }
      if (method === 'POST') {
        const body = route.request().postDataJSON();
        const created = {
          id: 'vac-102-1',
          centre_name: profileState.centre_name,
          title: body.title,
          slug: body.slug || 'paediatric-speech-therapist',
          status: body.status || 'active',
          location: body.location || '',
          employment_type: body.employment_type || 'full_time',
          specialisation: body.specialisation || '',
          salary_range: body.salary_range || '',
          experience_required: body.experience_required || '',
          summary: body.summary,
          requirements: body.requirements || '',
          description: body.description || '',
          created_at: '2026-12-21T11:45:00Z',
          updated_at: '2026-12-21T11:45:00Z',
        };
        vacanciesState.unshift(created);
        await route.fulfill({ status: 201, json: created });
        return;
      }
      await route.continue();
    });

    await page.route('**/api/v1/centre/vacancies/*/', async (route) => {
      const method = route.request().method();
      const url = route.request().url();
      const id = url.split('/').filter(Boolean).pop()!;
      const idx = vacanciesState.findIndex((v) => v.id === id);

      if (method === 'PATCH' && idx !== -1) {
        const body = route.request().postDataJSON();
        vacanciesState[idx] = { ...vacanciesState[idx], ...body };
        await route.fulfill({ json: vacanciesState[idx] });
        return;
      }
      if (method === 'DELETE' && idx !== -1) {
        vacanciesState.splice(idx, 1);
        await route.fulfill({ status: 204, body: '' });
        return;
      }
      await route.continue();
    });

    await page.goto('/centre/dashboard');
    await expect(page.getByText('Manage Vacancies')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Post Vacancy' })).toBeVisible();

    // Create a vacancy
    await page.getByRole('button', { name: 'Post Vacancy' }).click();
    await page.getByLabel('Job Title').fill('Paediatric Speech Therapist');
    await page.getByLabel('Salary Range').fill('₹45,000 - ₹65,000 / month');
    await page.getByLabel('Experience Required').fill('2+ years');
    await page.getByLabel('Summary').fill('Lead early intervention speech therapy sessions.');
    await page.getByLabel('Job Requirements').fill('BASLP/MASLP with RCI registration.');
    await page.getByRole('button', { name: 'Publish Vacancy' }).click();

    await expect(page.getByRole('heading', { name: 'Paediatric Speech Therapist' })).toBeVisible();
    await expect(page.getByText('Salary: ₹45,000 - ₹65,000 / month')).toBeVisible();
    await expect(page.getByText('Experience: 2+ years')).toBeVisible();

    // Edit vacancy
    await page.getByRole('button', { name: 'Edit' }).click();
    await page.getByLabel('Job Title').fill('Senior Speech Therapist');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByRole('heading', { name: 'Senior Speech Therapist' })).toBeVisible();

    // Close vacancy
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByText('Closed', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reopen' })).toBeVisible();

    // Delete vacancy
    await page.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByRole('heading', { name: 'Senior Speech Therapist' })).not.toBeVisible();
    await expect(page.getByText(/No vacancies posted yet/i)).toBeVisible();
  });
});
