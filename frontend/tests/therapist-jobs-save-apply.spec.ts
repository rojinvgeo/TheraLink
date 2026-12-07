import { test, expect } from '@playwright/test';

const MOCK_VACANCIES = [
  {
    id: 'vac-1',
    title: 'Pediatric Speech Therapist',
    slug: 'pediatric-speech-therapist',
    status: 'active',
    location: 'Bengaluru',
    employment_type: 'full_time',
    specialisation: 'Speech Therapy',
    is_featured: true,
    summary: 'Lead early-intervention speech therapy sessions.',
    posted_at: '2026-12-05T10:00:00Z',
    created_at: '2026-12-05T10:00:00Z',
  },
  {
    id: 'vac-2',
    title: 'School Occupational Therapist',
    slug: 'school-occupational-therapist',
    status: 'active',
    location: 'Mumbai',
    employment_type: 'part_time',
    specialisation: 'Occupational Therapy',
    is_featured: false,
    summary: 'Support sensory integration in inclusive classrooms.',
    posted_at: '2026-12-04T10:00:00Z',
    created_at: '2026-12-04T10:00:00Z',
  },
];

test.describe('Story 9.4: Therapist Job Search, Save Jobs & Apply', () => {
  test('searches and filters active jobs, toggles saved jobs, and submits one-click application', async ({ page }) => {
    let savedJobs: any[] = [];
    let applications: any[] = [];

    const profile = {
      first_name: 'Meera',
      last_name: 'Nair',
      email: 'meera@example.com',
      phone_number: '+91 9000011111',
      location: 'Bengaluru',
      bio: 'Pediatric SLP',
      qualifications: 'MASLP, RCI Registered',
      specialisations: 'Speech Therapy',
      experience_years: 5,
      experience_details: '5 years in CDC',
      license_number: 'RCI-1234',
      current_employment: 'BrightSteps CDC',
      expected_salary: '8 LPA',
      preferred_location: 'Bengaluru',
      preferred_job_type: 'full_time',
      notice_period: '30 days',
      photo_url: null,
      photo_name: null,
      resume_url: 'http://localhost:8000/media/therapists/resumes/meera-cv.pdf',
      resume_name: 'meera-cv.pdf',
      certificates: [],
      completion_percentage: 83,
      missing_fields: ['Profile Photo', 'Qualification Certificate'],
      verification_status: 'verified',
      verification_notes: null,
      is_verified: true,
      verified_at: '2026-12-07T08:00:00Z',
    };

    await page.addInitScript(() => {
      localStorage.setItem('theralink_therapist_token', 'therapist-token-94');
      localStorage.setItem('theralink_therapist_email', 'meera@example.com');
    });

    await page.route('**/api/v1/therapist/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          user: {
            id: 401,
            email: profile.email,
            first_name: profile.first_name,
            last_name: profile.last_name,
            name: 'Meera Nair',
            phone_number: profile.phone_number,
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/therapist/dashboard/', async (route) => {
      await route.fulfill({
        json: {
          therapist: {
            id: 401,
            email: profile.email,
            first_name: profile.first_name,
            last_name: profile.last_name,
            name: 'Meera Nair',
            phone_number: profile.phone_number,
            is_verified: true,
            verification_status: 'verified',
          },
          profile,
        },
      });
    });

    await page.route('**/api/v1/vacancies/**', async (route) => {
      const url = new URL(route.request().url());
      const search = (url.searchParams.get('search') || '').toLowerCase();
      const location = (url.searchParams.get('location') || '').toLowerCase();
      const employmentType = (url.searchParams.get('employment_type') || '').toLowerCase();
      const specialisation = (url.searchParams.get('specialisation') || '').toLowerCase();

      const filtered = MOCK_VACANCIES.filter((v) => {
        if (search && !`${v.title} ${v.summary} ${v.location} ${v.specialisation}`.toLowerCase().includes(search)) {
          return false;
        }
        if (location && !v.location.toLowerCase().includes(location)) return false;
        if (employmentType && v.employment_type !== employmentType) return false;
        if (specialisation && !v.specialisation.toLowerCase().includes(specialisation)) return false;
        return true;
      });
      await route.fulfill({ json: filtered });
    });

    await page.route('**/api/v1/therapist/saved-jobs/', async (route) => {
      await route.fulfill({ json: savedJobs });
    });

    await page.route('**/api/v1/therapist/saved-jobs/toggle/', async (route) => {
      const { vacancy_id } = route.request().postDataJSON();
      const exists = savedJobs.find((s) => s.vacancy === vacancy_id);
      if (exists) {
        savedJobs = savedJobs.filter((s) => s.vacancy !== vacancy_id);
        await route.fulfill({ json: { saved: false, vacancy_id } });
        return;
      }
      const vac = MOCK_VACANCIES.find((v) => v.id === vacancy_id);
      const created = {
        id: `saved-${vacancy_id}`,
        vacancy: vacancy_id,
        vacancy_detail: vac,
        created_at: '2026-12-07T10:00:00Z',
      };
      savedJobs = [created, ...savedJobs];
      await route.fulfill({
        status: 201,
        json: { saved: true, vacancy_id, saved_job: created },
      });
    });

    await page.route('**/api/v1/therapist/applications/', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({ json: applications });
        return;
      }
      const { vacancy_id, cover_note } = route.request().postDataJSON();
      if (applications.some((a) => a.vacancy === vacancy_id)) {
        await route.fulfill({
          status: 400,
          json: { detail: 'You have already applied to this vacancy.' },
        });
        return;
      }
      const vac = MOCK_VACANCIES.find((v) => v.id === vacancy_id);
      const created = {
        id: `app-${vacancy_id}`,
        vacancy: vacancy_id,
        vacancy_detail: vac,
        cover_note: cover_note || null,
        resume_snapshot: 'therapists/resumes/meera-cv.pdf',
        resume_url: profile.resume_url,
        resume_name: profile.resume_name,
        applicant_name: 'Meera Nair',
        applicant_email: profile.email,
        applicant_phone: profile.phone_number,
        status: 'submitted',
        status_label: 'Applied',
        interview_scheduled_at: null,
        interview_mode: '',
        interview_mode_label: null,
        interview_location: '',
        interview_instructions: '',
        offer_status: 'not_issued',
        offer_status_label: 'Not Issued',
        joining_status: 'not_confirmed',
        joining_status_label: 'Not Confirmed',
        joining_date: null,
        created_at: '2026-12-07T10:05:00Z',
        updated_at: '2026-12-07T10:05:00Z',
      };
      applications = [created, ...applications];
      await route.fulfill({ status: 201, json: created });
    });

    await page.goto('/therapist/dashboard');

    // Open Find Jobs in dashboard to load job lists
    await page.getByRole('button', { name: 'Find Jobs' }).first().click();
    await expect(page.getByRole('heading', { name: 'Pediatric Speech Therapist' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'School Occupational Therapist' })).toBeVisible();

    // Filter by Location + Job Type
    await page.getByLabel('Location').selectOption('Bengaluru');
    await expect(page.getByRole('heading', { name: 'Pediatric Speech Therapist' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'School Occupational Therapist' })).toHaveCount(0);

    await page.getByRole('button', { name: 'Clear Filters' }).click();
    await expect(page.getByRole('heading', { name: 'School Occupational Therapist' })).toBeVisible();

    // Save Job -> appears in Saved Jobs -> unsave removes it
    await page.getByRole('button', { name: 'Save Job' }).first().click();
    await expect(page.getByRole('button', { name: 'Saved Jobs (1)' })).toBeVisible();

    await page.getByRole('button', { name: 'Saved Jobs (1)' }).click();
    await expect(page.getByRole('heading', { name: 'Pediatric Speech Therapist' })).toBeVisible();

    // Click Saved again to remove
    await page.getByRole('button', { name: 'Saved', exact: true }).click();
    await expect(page.getByText('You have not saved any jobs yet.')).toBeVisible();

    // Return to Find Jobs and Apply with optional cover note
    await page.getByRole('button', { name: 'Find Jobs' }).first().click();
    await page.getByRole('button', { name: 'Apply' }).first().click();

    await expect(page.getByRole('heading', { name: 'Confirm Application' })).toBeVisible();
    await expect(page.getByText(/Resume attached: meera-cv\.pdf/i)).toBeVisible();
    await page.getByLabel('Optional Cover Note').fill('Available for immediate joining in Bengaluru.');
    await page.getByRole('button', { name: 'Confirm Application' }).click();

    // Card reflects Applied (disabled) and Applications tab lists it
    await expect(page.getByRole('button', { name: 'Applied', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'My Applications (1)' }).click();
    await expect(page.getByRole('heading', { name: 'Pediatric Speech Therapist' })).toBeVisible();
    await expect(page.getByText(/Available for immediate joining in Bengaluru\./i)).toBeVisible();
    await expect(page.getByText(/Resume attached: meera-cv\.pdf/i)).toBeVisible();
  });
});
