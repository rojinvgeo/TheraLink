import { test, expect } from '@playwright/test';

const MOCK_VACANCY = {
  id: 'vac-95',
  title: 'Senior Pediatric Speech Therapist',
  slug: 'senior-pediatric-speech-therapist',
  status: 'active',
  location: 'Bengaluru',
  employment_type: 'full_time',
  specialisation: 'Speech Therapy',
  is_featured: true,
  summary: 'Lead the pediatric communication team.',
  posted_at: '2026-12-05T10:00:00Z',
  created_at: '2026-12-05T10:00:00Z',
};

const PROFILE = {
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

const TRACKED_APPLICATION = {
  id: 'app-95',
  vacancy: MOCK_VACANCY.id,
  vacancy_detail: MOCK_VACANCY,
  cover_note: 'Available for immediate joining.',
  resume_snapshot: 'therapists/resumes/meera-cv.pdf',
  resume_url: PROFILE.resume_url,
  resume_name: PROFILE.resume_name,
  applicant_name: 'Meera Nair',
  applicant_email: PROFILE.email,
  applicant_phone: PROFILE.phone_number,
  status: 'offer_issued',
  status_label: 'Offer Issued',
  interview_scheduled_at: '2027-01-08T10:30:00Z',
  interview_mode: 'video',
  interview_mode_label: 'Video Call',
  interview_location: 'https://meet.example.com/thera-interview',
  interview_instructions: 'Join five minutes early with your RCI certificate.',
  offer_status: 'issued',
  offer_status_label: 'Issued',
  joining_status: 'confirmed',
  joining_status_label: 'Confirmed',
  joining_date: '2027-01-15',
  created_at: '2026-12-07T10:05:00Z',
  updated_at: '2027-01-02T09:00:00Z',
};

test.describe('Story 9.5: Application, Interview, Offer & Joining Tracking', () => {
  test('shows stage timeline, interview details, offer and joining status', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('theralink_therapist_token', 'therapist-token-95');
      localStorage.setItem('theralink_therapist_email', 'meera@example.com');
    });

    await page.route('**/api/v1/therapist/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          user: {
            id: 401,
            email: PROFILE.email,
            first_name: PROFILE.first_name,
            last_name: PROFILE.last_name,
            name: 'Meera Nair',
            phone_number: PROFILE.phone_number,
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
            email: PROFILE.email,
            first_name: PROFILE.first_name,
            last_name: PROFILE.last_name,
            name: 'Meera Nair',
            phone_number: PROFILE.phone_number,
            is_verified: true,
            verification_status: 'verified',
          },
          profile: PROFILE,
        },
      });
    });

    await page.route('**/api/v1/vacancies/**', async (route) => {
      await route.fulfill({ json: [MOCK_VACANCY] });
    });
    await page.route('**/api/v1/therapist/saved-jobs/', async (route) => {
      await route.fulfill({ json: [] });
    });
    await page.route('**/api/v1/therapist/applications/', async (route) => {
      await route.fulfill({ json: [TRACKED_APPLICATION] });
    });

    await page.goto('/therapist/dashboard');
    await page.getByRole('button', { name: 'Find Jobs' }).first().click();
    await page.getByRole('button', { name: 'My Applications (1)' }).click();

    // Current stage badge and full timeline
    await expect(page.getByText('Offer Issued').first()).toBeVisible();
    for (const stage of ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Joined']) {
      await expect(page.getByText(stage, { exact: true }).first()).toBeVisible();
    }

    // Interview details
    await expect(page.getByText('Video Call')).toBeVisible();
    await expect(page.getByText('https://meet.example.com/thera-interview')).toBeVisible();
    await expect(page.getByText('Join five minutes early with your RCI certificate.')).toBeVisible();
    await expect(page.getByText(/Jan 8, 2027/i)).toBeVisible();

    // Offer and joining highlighted
    await expect(page.getByText('Offer Status')).toBeVisible();
    await expect(page.getByText('Joining Status')).toBeVisible();
    await expect(page.getByText('Confirmed')).toBeVisible();
    await expect(page.getByText(/Joining date:/i)).toBeVisible();
  });
});
