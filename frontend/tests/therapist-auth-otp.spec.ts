import { test, expect } from '@playwright/test';

test.describe('Story 9.1: Therapist Registration, Login & OTP Verification', () => {
  test('registers therapist from /for-therapists, verifies OTP, and accesses Therapist Dashboard', async ({ page }) => {
    await page.route('**/api/v1/therapist/register/', async (route) => {
      await route.fulfill({
        status: 201,
        json: {
          success: true,
          message: 'Account created. Verification OTP sent via email.',
          otp_channel: 'email',
          user: {
            id: 101,
            email: 'kavya@example.com',
            first_name: 'Kavya',
            last_name: 'Menon',
            name: 'Kavya Menon',
            phone_number: '+91 9876543210',
            is_verified: false,
          },
        },
      });
    });

    await page.route('**/api/v1/therapist/verify-otp/', async (route) => {
      const body = route.request().postDataJSON();
      if (body.otp !== '654321') {
        await route.fulfill({
          status: 400,
          json: { success: false, message: 'Verification OTP has expired. Please request a new code.' },
        });
        return;
      }
      await route.fulfill({
        status: 200,
        json: {
          success: true,
          message: 'Account verified successfully.',
          token: 'therapist-token-123',
          user: {
            id: 101,
            email: 'kavya@example.com',
            first_name: 'Kavya',
            last_name: 'Menon',
            name: 'Kavya Menon',
            phone_number: '+91 9876543210',
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/therapist/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          user: {
            id: 101,
            email: 'kavya@example.com',
            first_name: 'Kavya',
            last_name: 'Menon',
            name: 'Kavya Menon',
            phone_number: '+91 9876543210',
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/therapist/dashboard/', async (route) => {
      await route.fulfill({
        json: {
          therapist: {
            id: 101,
            email: 'kavya@example.com',
            first_name: 'Kavya',
            last_name: 'Menon',
            name: 'Kavya Menon',
            phone_number: '+91 9876543210',
            is_verified: true,
          },
        },
      });
    });

    await page.goto('/for-therapists');
    await page.getByRole('button', { name: 'Create Therapist Account' }).click();
    await expect(page).toHaveURL(/\/therapist\/register$/);

    await page.getByLabel('Full Name').fill('Kavya Menon');
    await page.getByLabel('Email Address').fill('kavya@example.com');
    await page.getByLabel('Phone Number').fill('+91 9876543210');
    await page.getByLabel('Password', { exact: true }).fill('secret123');
    await page.getByLabel('Confirm Password').fill('secret123');
    await page.getByRole('button', { name: 'Create Account & Send OTP' }).click();

    await expect(page.getByRole('heading', { name: 'Verify Your Account' })).toBeVisible();

    // Expired/invalid OTP keeps form intact and shows error alert
    await page.getByLabel('Verification OTP').fill('111111');
    await page.getByRole('button', { name: 'Verify OTP & Enter Dashboard' }).click();
    await expect(page.getByText(/Verification OTP has expired/i)).toBeVisible();
    await expect(page.getByLabel('Email Address')).toHaveValue('kavya@example.com');

    // Valid OTP routes to dashboard
    await page.getByLabel('Verification OTP').fill('654321');
    await page.getByRole('button', { name: 'Verify OTP & Enter Dashboard' }).click();
    await expect(page).toHaveURL(/\/therapist\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome, Kavya Menon' })).toBeVisible();
    await expect(page.getByText('Verified Account')).toBeVisible();
  });

  test('shows error on invalid login, signs in when valid, and clears session on Log Out', async ({ page }) => {
    await page.route('**/api/v1/therapist/login/', async (route) => {
      const body = route.request().postDataJSON();
      if (body.password !== 'secret123') {
        await route.fulfill({
          status: 400,
          json: { non_field_errors: ['Invalid email or password.'] },
        });
        return;
      }
      await route.fulfill({
        status: 200,
        json: {
          success: true,
          token: 'therapist-token-456',
          user: {
            id: 102,
            email: 'kavya@example.com',
            first_name: 'Kavya',
            last_name: 'Menon',
            name: 'Kavya Menon',
            phone_number: '+91 9876543210',
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/therapist/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          user: {
            id: 102,
            email: 'kavya@example.com',
            first_name: 'Kavya',
            last_name: 'Menon',
            name: 'Kavya Menon',
            phone_number: '+91 9876543210',
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/therapist/dashboard/', async (route) => {
      await route.fulfill({
        json: {
          therapist: {
            id: 102,
            email: 'kavya@example.com',
            first_name: 'Kavya',
            last_name: 'Menon',
            name: 'Kavya Menon',
            phone_number: '+91 9876543210',
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/therapist/logout/', async (route) => {
      await route.fulfill({ json: { success: true } });
    });

    // Unauthenticated dashboard access redirects to login
    await page.goto('/therapist/dashboard');
    await expect(page).toHaveURL(/\/therapist\/login$/);

    // Invalid credentials show error alert and preserve email input
    await page.getByLabel('Email Address').fill('kavya@example.com');
    await page.getByLabel('Password').fill('wrongpass');
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page.getByLabel('Email Address')).toHaveValue('kavya@example.com');

    // Valid credentials sign in and route to dashboard
    await page.getByLabel('Password').fill('secret123');
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await expect(page).toHaveURL(/\/therapist\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome, Kavya Menon' })).toBeVisible();

    // Log Out clears session and returns to login
    await page.getByRole('button', { name: 'Log Out' }).click();
    await expect(page).toHaveURL(/\/therapist\/login$/);
    const storedToken = await page.evaluate(() => localStorage.getItem('theralink_therapist_token'));
    expect(storedToken).toBeNull();
  });
});
