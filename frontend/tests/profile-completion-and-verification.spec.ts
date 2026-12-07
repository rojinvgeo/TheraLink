import { test, expect } from '@playwright/test';

test.describe('Story 9.3: Profile Completion Percentage & Verification Status', () => {
  test('updates completion percentage live as fields are saved and reflects Verified badge when verified by admin', async ({ page }) => {
    let profile = {
      first_name: 'Meera',
      last_name: 'Nair',
      email: 'meera@example.com',
      phone_number: '+91 9000011111',
      location: '',
      bio: '',
      qualifications: '',
      specialisations: '',
      experience_years: 0,
      experience_details: '',
      license_number: '',
      current_employment: '',
      expected_salary: '',
      preferred_location: '',
      preferred_job_type: '',
      notice_period: '',
      photo_url: null,
      photo_name: null,
      resume_url: null,
      resume_name: null,
      certificates: [],
      completion_percentage: 8,
      missing_fields: [
        'Current Location',
        'Qualifications',
        'Specialisations',
        'Clinical Experience',
        'License / Registration Number',
        'Expected Salary',
        'Preferred Location & Job Type',
        'Notice Period',
        'Profile Photo',
        'Resume',
        'Qualification Certificate',
      ],
      verification_status: 'pending' as 'pending' | 'verified',
      verification_notes: null as string | null,
      is_verified: true,
      verified_at: '2026-12-07T08:00:00Z',
    };

    await page.addInitScript(() => {
      localStorage.setItem('theralink_therapist_token', 'therapist-token-93');
      localStorage.setItem('theralink_therapist_email', 'meera@example.com');
    });

    await page.route('**/api/v1/therapist/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          user: {
            id: 301,
            email: profile.email,
            first_name: profile.first_name,
            last_name: profile.last_name,
            name: `${profile.first_name} ${profile.last_name}`,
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
            id: 301,
            email: profile.email,
            first_name: profile.first_name,
            last_name: profile.last_name,
            name: `${profile.first_name} ${profile.last_name}`,
            phone_number: profile.phone_number,
            is_verified: true,
            verification_status: profile.verification_status,
          },
          profile,
        },
      });
    });

    await page.route('**/api/v1/therapist/profile/', async (route) => {
      if (route.request().method() === 'PATCH') {
        const updates = route.request().postDataJSON();
        profile = {
          ...profile,
          ...updates,
          completion_percentage: 33,
          missing_fields: profile.missing_fields.filter(
            (m) => !['Current Location', 'Qualifications', 'Specialisations'].includes(m)
          ),
        };
      }
      await route.fulfill({ json: profile });
    });

    await page.goto('/therapist/dashboard');

    // Initial state: 8% Complete, Missing Items listed, Pending Verification badge
    await expect(page.getByText('8% Complete')).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Profile completion' })).toHaveAttribute('aria-valuenow', '8');
    await expect(page.getByText('Pending Verification')).toBeVisible();
    await expect(page.getByText('Missing Items (11)')).toBeVisible();

    // Fill missing fields and save -> completion updates automatically to 33%
    await page.getByLabel('Current City / Location').fill('Bengaluru');
    await page.getByLabel('Qualifications').fill('MASLP');
    await page.getByLabel('Specialisations').fill('Speech Therapy');
    await page.getByRole('button', { name: 'Save Profile Changes' }).click();

    await expect(page.getByText('33% Complete')).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Profile completion' })).toHaveAttribute('aria-valuenow', '33');
    await expect(page.getByText('Missing Items (8)')).toBeVisible();

    // Simulate admin verification and reload -> Verified badge displayed
    profile = {
      ...profile,
      verification_status: 'verified',
      verification_notes: 'Credentials confirmed.',
    };
    await page.reload();

    await expect(page.getByText('Verified', { exact: true })).toBeVisible();
    await expect(page.getByText('Pending Verification')).toHaveCount(0);
    await expect(page.getByText(/Credentials confirmed/i)).toBeVisible();
  });
});
