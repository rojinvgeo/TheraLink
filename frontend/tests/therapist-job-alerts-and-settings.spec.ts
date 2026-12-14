import { test, expect } from '@playwright/test';

const MATCHING_VACANCY = {
  id: 'vac-96',
  title: 'Pediatric Speech Therapist',
  slug: 'pediatric-speech-therapist-96',
  status: 'active',
  location: 'Bengaluru',
  employment_type: 'full_time',
  specialisation: 'Speech Therapy',
  is_featured: true,
  summary: 'Join our multidisciplinary pediatric clinic.',
  posted_at: '2026-12-10T10:00:00Z',
  created_at: '2026-12-10T10:00:00Z',
};

const PROFILE = {
  first_name: 'Ananya',
  last_name: 'Rao',
  email: 'ananya@example.com',
  phone_number: '+91 9888877777',
  location: 'Bengaluru',
  bio: 'Speech therapist',
  qualifications: 'MASLP',
  specialisations: 'Speech Therapy',
  experience_years: 4,
  experience_details: '4 years clinical experience',
  license_number: 'RCI-9988',
  current_employment: 'CareSteps Clinic',
  expected_salary: '7 LPA',
  preferred_location: 'Bengaluru',
  preferred_job_type: 'full_time',
  notice_period: '30 days',
  photo_url: null,
  photo_name: null,
  resume_url: null,
  resume_name: null,
  certificates: [],
  completion_percentage: 75,
  missing_fields: ['Profile Photo', 'Resume'],
  verification_status: 'verified',
  verification_notes: null,
  is_verified: true,
  verified_at: '2026-12-10T08:00:00Z',
};

test.describe('Story 9.6: Therapist Job Alerts & Account Settings', () => {
  test('saves job alert preferences, notification toggles, and password change', async ({ page }) => {
    let alertState = {
      is_enabled: false,
      preferred_roles: [] as string[],
      preferred_locations: [] as string[],
      preferred_job_types: [] as string[],
      email_alerts: true,
      whatsapp_alerts: false,
      matching_vacancies: [] as (typeof MATCHING_VACANCY)[],
      updated_at: '2026-12-14T10:00:00Z',
    };

    await page.addInitScript(() => {
      localStorage.setItem('theralink_therapist_token', 'therapist-token-96');
      localStorage.setItem('theralink_therapist_email', 'ananya@example.com');
    });

    await page.route('**/api/v1/therapist/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          user: {
            id: 96,
            email: PROFILE.email,
            first_name: PROFILE.first_name,
            last_name: PROFILE.last_name,
            name: 'Ananya Rao',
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
            id: 96,
            email: PROFILE.email,
            first_name: PROFILE.first_name,
            last_name: PROFILE.last_name,
            name: 'Ananya Rao',
            phone_number: PROFILE.phone_number,
            is_verified: true,
            verification_status: 'verified',
          },
          profile: PROFILE,
        },
      });
    });

    await page.route('**/api/v1/therapist/job-alerts/', async (route) => {
      const method = route.request().method();
      if (method === 'GET') {
        await route.fulfill({ json: alertState });
        return;
      }
      if (method === 'PATCH') {
        const body = route.request().postDataJSON();
        alertState = {
          ...alertState,
          ...body,
          matching_vacancies:
            (body.is_enabled ?? alertState.is_enabled) ? [MATCHING_VACANCY] : [],
        };
        await route.fulfill({ json: alertState });
      }
    });

    await page.route('**/api/v1/therapist/change-password/', async (route) => {
      const body = route.request().postDataJSON();
      if (body.current_password !== 'OldPass123') {
        await route.fulfill({
          status: 400,
          json: { current_password: ['Current password is incorrect.'] },
        });
        return;
      }
      await route.fulfill({
        json: { success: true, message: 'Password updated successfully.' },
      });
    });

    await page.goto('/therapist/dashboard');

    // 1. Job Alerts tab
    await page.getByRole('button', { name: 'Job Alerts' }).click();
    await expect(page.getByText('Job Alert Preferences')).toBeVisible();

    await page.getByLabel('Enable job alerts for matching vacancies').check();
    await page.getByRole('button', { name: 'Speech Therapy', exact: true }).click();
    await page.getByRole('button', { name: 'Bengaluru', exact: true }).click();
    await page.getByLabel('Full Time').check();
    await page.getByRole('button', { name: 'Save Alert Preferences' }).click();

    await expect(page.getByText('Job alert preferences saved.')).toBeVisible();
    await expect(page.getByText('Alerts Active')).toBeVisible();
    await expect(page.getByText('Pediatric Speech Therapist')).toBeVisible();

    // 2. Account Settings tab - Notification toggles
    await page.getByRole('button', { name: 'Account Settings' }).click();
    await expect(page.getByText('Notification Channels')).toBeVisible();

    await page.getByLabel(/WhatsApp alerts/i).check();
    await page.getByRole('button', { name: 'Save Notification Settings' }).click();
    await expect(page.getByText('Notification settings saved.')).toBeVisible();

    // 3. Password change validation & success
    await page.getByLabel('Current Password').fill('OldPass123');
    await page.getByLabel('New Password', { exact: true }).fill('NewPass123');
    await page.getByLabel('Confirm New Password').fill('Mismatch123');
    await page.getByRole('button', { name: 'Update Password' }).click();
    await expect(page.getByText('New passwords do not match.')).toBeVisible();

    await page.getByLabel('Confirm New Password').fill('NewPass123');
    await page.getByRole('button', { name: 'Update Password' }).click();
    await expect(page.getByText('Password updated successfully.')).toBeVisible();
    await expect(page.getByLabel('Current Password')).toHaveValue('');
  });
});
