import { test, expect } from '@playwright/test';

test.describe('Story 10.1: Centre Registration, Login, Profile & Verification', () => {
  test('registers from /for-organizations, updates profile & logo, and shows Verified Centre badge', async ({ page }) => {
    let profileState = {
      id: 101,
      email: 'admin@brightsteps.in',
      centre_name: 'BrightSteps Child Development Centre',
      contact_person: 'Dr. Kavya Menon',
      phone_number: '+91 9845011223',
      location: 'Bengaluru',
      address: '',
      website: '',
      description: '',
      specialties: '',
      logo_url: null as string | null,
      logo_name: null as string | null,
      verification_status: 'pending' as 'pending' | 'verified' | 'rejected',
      verification_notes: '',
      is_verified: false,
      verified_at: null as string | null,
      created_at: '2026-12-14T10:00:00Z',
      updated_at: '2026-12-14T10:00:00Z',
    };

    await page.route('**/api/v1/centre/register/', async (route) => {
      const body = route.request().postDataJSON();
      profileState = {
        ...profileState,
        centre_name: body.centre_name,
        contact_person: body.contact_person || '',
        email: body.email,
        phone_number: body.phone_number,
        location: body.location,
      };
      await route.fulfill({
        status: 201,
        json: {
          success: true,
          token: 'centre-token-101',
          centre: {
            id: 501,
            centre_id: 101,
            email: profileState.email,
            centre_name: profileState.centre_name,
            contact_person: profileState.contact_person,
            phone_number: profileState.phone_number,
            location: profileState.location,
            logo_url: null,
            verification_status: 'pending',
            is_verified: false,
          },
          profile: profileState,
        },
      });
    });

    await page.route('**/api/v1/centre/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: profileState.is_verified,
          centre: {
            id: 501,
            centre_id: 101,
            email: profileState.email,
            centre_name: profileState.centre_name,
            contact_person: profileState.contact_person,
            phone_number: profileState.phone_number,
            location: profileState.location,
            logo_url: profileState.logo_url,
            verification_status: profileState.verification_status,
            is_verified: profileState.is_verified,
          },
        },
      });
    });

    await page.route('**/api/v1/centre/profile/', async (route) => {
      const method = route.request().method();
      if (method === 'GET') {
        await route.fulfill({ json: profileState });
        return;
      }
      if (method === 'PATCH') {
        profileState = {
          ...profileState,
          address: '42 Indiranagar 100ft Rd, Bengaluru',
          specialties: 'Speech Therapy, Occupational Therapy',
          logo_name: 'centre-logo.png',
          logo_url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        };
        await route.fulfill({ json: profileState });
      }
    });

    // 1. Navigate from /for-organizations
    await page.goto('/for-organizations');
    await page.getByRole('button', { name: 'Register Your Centre' }).first().click();
    await expect(page).toHaveURL(/\/centre\/register/);

    // 2. Register Centre
    await page.getByLabel('Centre / Organisation Name').fill('BrightSteps Child Development Centre');
    await page.getByLabel('Contact Person').fill('Dr. Kavya Menon');
    await page.getByLabel('Phone Number').fill('+91 9845011223');
    await page.getByLabel('City / Location').fill('Bengaluru');
    await page.getByLabel('Work Email').fill('admin@brightsteps.in');
    await page.getByLabel('Password', { exact: true }).fill('CentrePass123');
    await page.getByLabel('Confirm Password').fill('CentrePass123');
    await page.getByRole('button', { name: 'Create Centre Account' }).click();

    // 3. Dashboard loads with Pending Verification badge
    await expect(page).toHaveURL(/\/centre\/dashboard/);
    await expect(page.getByText('Pending Verification')).toBeVisible();
    await expect(page.getByText('Vacancy posting unlocks after verification')).toBeVisible();

    // 4. Update profile and upload logo
    await page.getByLabel('Full Address').fill('42 Indiranagar 100ft Rd, Bengaluru');
    await page.getByLabel('Clinical Specialties').fill('Speech Therapy, Occupational Therapy');
    await page.locator('#profile-logo').setInputFiles({
      name: 'centre-logo.png',
      mimeType: 'image/png',
      buffer: Buffer.from('fake-png-content'),
    });
    await page.getByRole('button', { name: 'Save Centre Profile' }).click();

    await expect(page.getByText('Centre profile saved.')).toBeVisible();
    await expect(page.getByAltText('BrightSteps Child Development Centre logo')).toBeVisible();

    // 5. Simulate admin verification and reload dashboard
    profileState = {
      ...profileState,
      verification_status: 'verified',
      is_verified: true,
      verified_at: '2026-12-14T10:30:00Z',
    };
    await page.reload();
    await expect(page.getByText('Verified Centre')).toBeVisible();
    await expect(page.getByText('Vacancy posting unlocked')).toBeVisible();
  });
});
