import { test, expect } from '@playwright/test';

test.describe('Story 10.4: Shortlist Candidates, Schedule Interviews & Record Feedback', () => {
  test('shortlists applicant, schedules interview, and records structured feedback', async ({ page }) => {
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

    const vacancyId = 'vac-104-uuid';
    const applicationId = 'app-104-uuid';

    const vacanciesState = [
      {
        id: vacancyId,
        title: 'Pediatric Speech Therapist',
        slug: 'pediatric-speech-therapist-104',
        status: 'active',
        location: 'Bengaluru',
        employment_type: 'full_time',
        specialisation: 'Speech Therapy',
        salary_range: '₹50,000 - ₹65,000 / month',
        experience_required: '3+ years',
        summary: 'Lead paediatric speech and language therapy sessions.',
        requirements: 'MASLP, RCI registered',
        description: 'Full-time clinic role.',
      },
    ];

    const applicationsState = [
      {
        id: applicationId,
        vacancy: vacancyId,
        vacancy_title: 'Pediatric Speech Therapist',
        therapist: 301,
        therapist_name: 'Asha Nair',
        therapist_specialisations: 'Speech Therapy, Early Intervention',
        therapist_location: 'Bengaluru',
        therapist_experience_years: 4,
        therapist_qualifications: 'MASLP, RCI Registered',
        cover_note: 'Experienced in early intervention speech clinics.',
        status: 'submitted',
        status_label: 'Applied',
        interview_scheduled_at: null,
        interview_mode: '',
        interview_mode_label: null,
        interview_location: '',
        interview_instructions: '',
        interviews: [] as Array<Record<string, unknown>>,
        created_at: '2026-12-20T09:00:00Z',
        updated_at: '2026-12-20T09:00:00Z',
      },
    ];

    await page.addInitScript(() => {
      window.localStorage.setItem('theralink_centre_token', 'centre-test-token');
      window.localStorage.setItem('theralink_centre_email', 'director@hopechildcentre.in');
    });

    await page.route('**/api/v1/centre/check-auth/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          is_verified: true,
          centre: {
            id: 201,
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
        }),
      });
    });

    await page.route('**/api/v1/centre/profile/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(profileState),
      });
    });

    await page.route('**/api/v1/centre/vacancies/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(vacanciesState),
      });
    });

    await page.route('**/api/v1/centre/therapists/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/api/v1/centre/recruitment/tracking/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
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
        }),
      });
    });

    await page.route('**/api/v1/centre/recruitment/history/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/api/v1/centre/billing/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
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
        }),
      });
    });

    await page.route('**/api/v1/centre/recruitment-requests/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route(`**/api/v1/centre/vacancies/${vacancyId}/applications/**`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(applicationsState),
      });
    });

    await page.route(`**/api/v1/centre/applications/${applicationId}/shortlist/`, async (route) => {
      applicationsState[0].status = 'shortlisted';
      applicationsState[0].status_label = 'Shortlisted';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(applicationsState[0]),
      });
    });

    await page.route(`**/api/v1/centre/applications/${applicationId}/interviews/`, async (route) => {
      const payload = route.request().postDataJSON() as {
        scheduled_at: string;
        mode: 'video' | 'in_person' | 'phone';
        location_or_link: string;
        instructions: string;
      };
      const interview = {
        id: 501,
        application: applicationId,
        vacancy: vacancyId,
        vacancy_title: 'Pediatric Speech Therapist',
        therapist: 301,
        therapist_name: 'Asha Nair',
        scheduled_at: payload.scheduled_at,
        mode: payload.mode,
        mode_label: payload.mode === 'video' ? 'Video Call' : payload.mode === 'in_person' ? 'In Person' : 'Phone Call',
        location_or_link: payload.location_or_link,
        instructions: payload.instructions,
        feedback: '',
        rating: null,
        outcome: 'pending',
        outcome_label: 'Pending Feedback',
        feedback_submitted_at: null,
        created_at: '2026-12-21T12:00:00Z',
        updated_at: '2026-12-21T12:00:00Z',
      };
      applicationsState[0].status = 'interview_scheduled';
      applicationsState[0].status_label = 'Interview Scheduled';
      applicationsState[0].interview_scheduled_at = payload.scheduled_at;
      applicationsState[0].interview_mode = payload.mode;
      applicationsState[0].interview_mode_label = interview.mode_label;
      applicationsState[0].interview_location = payload.location_or_link;
      applicationsState[0].interview_instructions = payload.instructions;
      applicationsState[0].interviews = [interview];

      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ interview, application: applicationsState[0] }),
      });
    });

    await page.route('**/api/v1/centre/interviews/501/feedback/', async (route) => {
      const payload = route.request().postDataJSON() as {
        feedback: string;
        rating: number;
        outcome: string;
      };
      const iv = applicationsState[0].interviews[0];
      iv.feedback = payload.feedback;
      iv.rating = payload.rating;
      iv.outcome = payload.outcome;
      iv.outcome_label = 'Recommended';
      iv.feedback_submitted_at = '2026-12-21T12:15:00Z';

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(iv),
      });
    });

    await page.goto('/centre/dashboard');
    await expect(page.getByRole('heading', { name: 'Hope Child Development Centre' })).toBeVisible();

    // Open Candidates pipeline for the vacancy
    await page.getByRole('button', { name: 'Candidates' }).click();
    await expect(page.getByRole('heading', { name: 'Pediatric Speech Therapist', level: 2 })).toBeVisible();
    await expect(page.getByText('Asha Nair')).toBeVisible();

    // Shortlist applicant -> moves to Shortlisted & Interviews tab
    await page.getByRole('button', { name: 'Shortlist', exact: true }).click();
    await expect(page.getByText('Asha Nair moved to Shortlisted.')).toBeVisible();

    // Schedule interview
    await page.getByRole('button', { name: 'Schedule Interview' }).click();
    await expect(page.getByRole('heading', { name: 'Schedule Interview' })).toBeVisible();
    await page.getByLabel('Date & Time').fill('2026-12-28T10:30');
    await page.getByLabel('Interview Mode').selectOption('video');
    await page.getByLabel('Meeting Link or Address').fill('https://meet.google.com/thera-104');
    await page.getByLabel('Instructions (optional)').fill('Bring RCI registration copy.');
    await page.getByRole('button', { name: 'Confirm Interview' }).click();

    await expect(page.getByText('Interview scheduled for Asha Nair.')).toBeVisible();
    await expect(page.getByText('Location / Link: https://meet.google.com/thera-104')).toBeVisible();

    // Record structured feedback
    await page.getByRole('button', { name: 'Record Feedback' }).click();
    await expect(page.getByRole('heading', { name: 'Interview Feedback' })).toBeVisible();
    await page.getByRole('button', { name: '5', exact: true }).click();
    await page.getByLabel('Recommendation').selectOption('recommended');
    await page.getByLabel('Feedback Notes').fill('Excellent clinical depth and family communication.');
    await page.getByRole('button', { name: 'Save Feedback' }).click();

    await expect(page.getByText('Interview feedback saved to candidate timeline.')).toBeVisible();
    await expect(page.getByText('Rating: 5/5')).toBeVisible();
    await expect(page.getByText('Excellent clinical depth and family communication.')).toBeVisible();
  });
});
