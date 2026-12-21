import { test, expect } from '@playwright/test';

test.describe('Story 10.3: Search Therapists, View Profiles & Download Authorised Resumes', () => {
  test('filters verified therapists, toggles shortlist, and enforces resume consent in profile drawer', async ({ page }) => {
    const therapistsState = [
      {
        id: 301,
        full_name: 'Asha Nair',
        location: 'Bengaluru',
        preferred_location: 'Bengaluru',
        qualifications: 'MASLP, RCI Registered',
        specialisations: 'Speech Therapy, Early Intervention',
        experience_years: 4,
        experience_details: '4 years in paediatric speech & language clinics.',
        bio: 'Passionate about early communication support.',
        preferred_job_type: 'full_time',
        notice_period: '15 days',
        expected_salary: '₹50,000 / month',
        is_verified: true,
        is_shortlisted: false,
        has_resume: true,
        resume_authorised: true,
      },
      {
        id: 302,
        full_name: 'Meera Iyer',
        location: 'Chennai',
        preferred_location: 'Chennai',
        qualifications: 'BOT',
        specialisations: 'Occupational Therapy',
        experience_years: 2,
        experience_details: 'Sensory integration specialist.',
        bio: 'Focused on paediatric OT.',
        preferred_job_type: 'part_time',
        notice_period: '30 days',
        expected_salary: '₹40,000 / month',
        is_verified: true,
        is_shortlisted: false,
        has_resume: true,
        resume_authorised: false,
      },
    ];

    const profileState = {
      id: 201,
      email: 'director@hopechildcentre.in',
      centre_name: 'Hope Child Development Centre',
      contact_person: 'Dr. Rohan Mehta',
      phone_number: '+91 9820011223',
      location: 'Bengaluru',
      address: 'Indiranagar, Bengaluru',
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

    await page.route('**/api/v1/centre/vacancies/', async (route) => {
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

    await page.route('**/api/v1/centre/therapists/**', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/shortlist/')) {
        const parts = url.pathname.split('/').filter(Boolean);
        const id = Number(parts[parts.length - 2]);
        const target = therapistsState.find((t) => t.id === id);
        if (target) {
          target.is_shortlisted = !target.is_shortlisted;
          await route.fulfill({ json: { shortlisted: target.is_shortlisted, therapist_id: id } });
          return;
        }
      }
      if (url.pathname.endsWith('/resume/')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/pdf',
          body: '%PDF-1.4 dummy resume',
        });
        return;
      }
      if (url.pathname.endsWith('/therapists/')) {
        const spec = (url.searchParams.get('specialisation') || '').toLowerCase();
        const filtered = therapistsState.filter((t) =>
          spec ? t.specialisations.toLowerCase().includes(spec) : true
        );
        await route.fulfill({ json: filtered });
        return;
      }
      await route.continue();
    });

    await page.goto('/centre/dashboard');
    await expect(page.getByRole('heading', { name: 'Asha Nair' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Meera Iyer' })).toBeVisible();

    // Check locked resume state for Meera Iyer (2nd therapist card)
    await page.getByRole('button', { name: 'View Profile' }).nth(1).click();
    await expect(page.getByText(/Resume download is locked/i)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download Resume' })).toBeDisabled();
    await page.getByRole('button', { name: 'Close therapist profile' }).click();

    // Filter by Speech Therapy
    await page.getByLabel('Filter specialisation').fill('Speech');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.getByRole('heading', { name: 'Asha Nair' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Meera Iyer' })).not.toBeVisible();

    // Shortlist Asha Nair and download authorised resume
    await page.getByRole('button', { name: 'Shortlist' }).click();
    await expect(page.getByRole('button', { name: 'Shortlisted' })).toBeVisible();

    await page.getByRole('button', { name: 'View Profile' }).click();
    const downloadBtn = page.getByRole('button', { name: 'Download Resume' });
    await expect(downloadBtn).toBeEnabled();
    await downloadBtn.click();
    await expect(page.getByText('Resume downloaded.')).toBeVisible();
  });
});
