import { test, expect } from '@playwright/test';

test.describe('Story 10.5: Candidate Selection, Offer Management & Recruitment History', () => {
  test('selects candidate, issues and tracks offer to joined, and views tracking and history', async ({
    page,
  }) => {
    const profileState = {
      id: 205,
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

    const vacancyId = 'vac-105-uuid';
    const applicationId = 'app-105-uuid';

    const vacanciesState = [
      {
        id: vacancyId,
        title: 'Pediatric Occupational Therapist',
        slug: 'pediatric-ot-105',
        status: 'active',
        location: 'Bengaluru',
        employment_type: 'full_time',
        specialisation: 'Occupational Therapy',
        salary_range: '₹55,000 - ₹70,000 / month',
        experience_required: '3+ years',
        summary: 'Lead paediatric OT assessments and therapy plans.',
        requirements: 'MOT, AIOTA registered',
        description: 'Full-time clinic role.',
      },
    ];

    const appState = {
      id: applicationId,
      vacancy: vacancyId,
      vacancy_title: 'Pediatric Occupational Therapist',
      therapist: 305,
      therapist_name: 'Meera Krishnan',
      therapist_specialisations: 'Occupational Therapy, Sensory Integration',
      therapist_location: 'Bengaluru',
      therapist_experience_years: 5,
      therapist_qualifications: 'MOT',
      cover_note: '5 years in sensory integration clinics.',
      status: 'interview_scheduled',
      status_label: 'Interview Scheduled',
      interview_scheduled_at: '2026-12-24T11:00:00Z',
      interview_mode: 'video',
      interview_mode_label: 'Video Call',
      interview_location: 'https://meet.google.com/xyz-1234-abc',
      interview_instructions: '',
      interviews: [],
      offer_status: 'not_issued',
      offer_status_label: 'Not Issued',
      offer_role: '',
      offer_compensation: '',
      offer_notes: '',
      offer_issued_at: null as string | null,
      offer_responded_at: null as string | null,
      joining_status: 'not_confirmed',
      joining_status_label: 'Not Confirmed',
      joining_date: null as string | null,
      created_at: '2026-12-20T09:00:00Z',
      updated_at: '2026-12-20T09:00:00Z',
    };

    const trackingState = {
      totals: {
        submitted: 0,
        shortlisted: 0,
        interview_scheduled: 1,
        selected: 0,
        offer_issued: 0,
        offer_accepted: 0,
        offer_declined: 0,
        joined: 0,
        not_selected: 0,
        total_applicants: 1,
      },
      vacancies: [
        {
          id: vacancyId,
          title: 'Pediatric Occupational Therapist',
          location: 'Bengaluru',
          employment_type: 'full_time',
          status: 'active',
          status_label: 'Active',
          counts: {
            submitted: 0,
            shortlisted: 0,
            interview_scheduled: 1,
            selected: 0,
            offer_issued: 0,
            offer_accepted: 0,
            offer_declined: 0,
            joined: 0,
            not_selected: 0,
            total_applicants: 1,
          },
        },
      ],
    };

    const historyState = [
      {
        id: 'vac-105-closed',
        title: 'Senior Speech Language Pathologist',
        location: 'Bengaluru',
        employment_type: 'full_time',
        status: 'closed',
        status_label: 'Closed',
        posted_at: '2026-10-01T09:00:00Z',
        closes_at: '2026-11-15T09:00:00Z',
        updated_at: '2026-11-20T09:00:00Z',
        total_applicants: 6,
        shortlisted_count: 3,
        interviewed_count: 2,
        offered_count: 1,
        hired_count: 1,
        hired_candidates: [
          {
            application_id: 'app-hist-1',
            therapist_name: 'Dr. Kavya Iyer',
            offer_role: 'Senior Speech Language Pathologist',
            offer_compensation: 'INR 7.2 LPA',
            joining_date: '2026-12-01',
            joining_status: 'joined',
            joining_status_label: 'Joined',
          },
        ],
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
            id: 205,
            centre_id: 205,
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
        body: JSON.stringify(trackingState),
      });
    });

    await page.route('**/api/v1/centre/recruitment/history/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(historyState),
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
        body: JSON.stringify([appState]),
      });
    });

    await page.route(`**/api/v1/centre/applications/${applicationId}/select/`, async (route) => {
      appState.status = 'selected';
      appState.status_label = 'Selected';
      trackingState.totals.interview_scheduled = 0;
      trackingState.totals.selected = 1;
      trackingState.vacancies[0].counts.interview_scheduled = 0;
      trackingState.vacancies[0].counts.selected = 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(appState),
      });
    });

    await page.route(`**/api/v1/centre/applications/${applicationId}/offer/`, async (route) => {
      const method = route.request().method();
      const payload = route.request().postDataJSON() as Record<string, string | null>;
      if (method === 'POST') {
        appState.status = 'offer_issued';
        appState.status_label = 'Offer Issued';
        appState.offer_status = 'issued';
        appState.offer_status_label = 'Issued';
        appState.offer_role = (payload.offer_role as string) || appState.vacancy_title;
        appState.offer_compensation = (payload.offer_compensation as string) || '';
        appState.joining_date = (payload.joining_date as string) || null;
        appState.offer_notes = (payload.offer_notes as string) || '';
        appState.offer_issued_at = '2026-12-21T12:00:00Z';
        trackingState.totals.selected = 0;
        trackingState.totals.offer_issued = 1;
        trackingState.vacancies[0].counts.selected = 0;
        trackingState.vacancies[0].counts.offer_issued = 1;
      } else if (method === 'PATCH') {
        if (payload.offer_status === 'accepted') {
          appState.offer_status = 'accepted';
          appState.offer_status_label = 'Accepted';
          appState.joining_status = 'confirmed';
          appState.joining_status_label = 'Confirmed';
          trackingState.totals.offer_accepted = 1;
        } else if (payload.joining_status === 'joined') {
          appState.status = 'joined';
          appState.status_label = 'Joined';
          appState.joining_status = 'joined';
          appState.joining_status_label = 'Joined';
          trackingState.totals.offer_issued = 0;
          trackingState.totals.joined = 1;
          trackingState.vacancies[0].counts.offer_issued = 0;
          trackingState.vacancies[0].counts.joined = 1;
        }
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(appState),
      });
    });

    await page.goto('/centre/dashboard');

    // Recruitment Tracking section visible
    await expect(page.getByRole('heading', { name: 'Recruitment Tracking & History' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open Pipeline' })).toBeVisible();

    // Open candidate pipeline
    await page.getByRole('button', { name: 'Open Pipeline' }).click();
    await expect(page.getByText('Meera Krishnan')).toBeVisible();

    // Mark Selected -> Issue Offer
    await page.getByRole('button', { name: 'Mark Selected' }).click();
    await expect(page.getByText('Meera Krishnan marked as Selected.')).toBeVisible();

    await page.getByRole('button', { name: 'Issue Offer' }).click();
    await page.getByLabel('Compensation').fill('INR 6.8 LPA');
    await page.getByLabel('Proposed Joining Date').fill('2027-01-15');
    await page.getByLabel('Offer Notes (Optional)').fill('Relocation support included.');
    await page.getByRole('button', { name: 'Send Offer' }).click();

    await expect(page.getByText('Offer: Issued')).toBeVisible();
    await expect(page.getByText('Compensation: INR 6.8 LPA')).toBeVisible();

    // Mark Accepted -> Confirm Joined
    await page.getByRole('button', { name: 'Mark Accepted' }).click();
    await expect(page.getByText('Offer: Accepted')).toBeVisible();

    await page.getByRole('button', { name: 'Confirm Joined' }).click();
    await expect(page.getByText('Meera Krishnan marked as Joined.')).toBeVisible();

    // Close pipeline modal and switch to Recruitment History
    await page.getByLabel('Close candidates pipeline').click();
    await page.getByRole('button', { name: 'Recruitment History' }).click();

    await expect(
      page.getByRole('heading', { name: 'Senior Speech Language Pathologist' })
    ).toBeVisible();
    await expect(page.getByText('Dr. Kavya Iyer')).toBeVisible();
    await expect(page.getByText('INR 7.2 LPA')).toBeVisible();
  });
});
