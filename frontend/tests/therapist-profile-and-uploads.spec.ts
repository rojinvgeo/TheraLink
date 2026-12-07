import { test, expect } from '@playwright/test';

const INITIAL_PROFILE = {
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
  photo_url: null as string | null,
  photo_name: null as string | null,
  resume_url: null as string | null,
  resume_name: null as string | null,
  certificates: [] as { id: string; title: string; file_url: string | null; file_name: string | null; uploaded_at: string }[],
  is_verified: true,
  verified_at: '2026-12-07T08:00:00Z',
};

test.describe('Story 9.2: Therapist Profile, Credentials & Resume Upload', () => {
  test('saves credentials, work preferences, and manages photo, resume, and certificates', async ({ page }) => {
    let currentProfile = structuredClone(INITIAL_PROFILE);

    await page.addInitScript(() => {
      localStorage.setItem('theralink_therapist_token', 'therapist-token-92');
      localStorage.setItem('theralink_therapist_email', 'meera@example.com');
    });

    await page.route('**/api/v1/therapist/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          user: {
            id: 201,
            email: currentProfile.email,
            first_name: currentProfile.first_name,
            last_name: currentProfile.last_name,
            name: `${currentProfile.first_name} ${currentProfile.last_name}`,
            phone_number: currentProfile.phone_number,
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/therapist/dashboard/', async (route) => {
      await route.fulfill({
        json: {
          therapist: {
            id: 201,
            email: currentProfile.email,
            first_name: currentProfile.first_name,
            last_name: currentProfile.last_name,
            name: `${currentProfile.first_name} ${currentProfile.last_name}`,
            phone_number: currentProfile.phone_number,
            is_verified: true,
          },
          profile: currentProfile,
        },
      });
    });

    await page.route('**/api/v1/therapist/profile/', async (route) => {
      if (route.request().method() === 'PATCH') {
        const updates = route.request().postDataJSON();
        currentProfile = { ...currentProfile, ...updates };
      }
      await route.fulfill({ json: currentProfile });
    });

    await page.route('**/api/v1/therapist/documents/**', async (route) => {
      const reqUrl = new URL(route.request().url());
      if (route.request().method() === 'DELETE') {
        const docType = reqUrl.searchParams.get('doc_type');
        const id = reqUrl.searchParams.get('id');
        if (docType === 'photo') {
          currentProfile.photo_url = null;
          currentProfile.photo_name = null;
        } else if (docType === 'resume') {
          currentProfile.resume_url = null;
          currentProfile.resume_name = null;
        } else if (docType === 'certificate') {
          currentProfile.certificates = currentProfile.certificates.filter((c) => c.id !== id);
        }
        await route.fulfill({ json: currentProfile });
        return;
      }

      const bodyText = route.request().postData() || '';
      if (bodyText.includes('name="doc_type"\r\n\r\nphoto')) {
        currentProfile.photo_url = 'data:image/png;base64,iVBORw0KGgo=';
        currentProfile.photo_name = 'avatar.png';
      } else if (bodyText.includes('name="doc_type"\r\n\r\nresume')) {
        currentProfile.resume_url = 'http://localhost:8000/media/therapists/resumes/cv.pdf';
        currentProfile.resume_name = 'cv.pdf';
      } else if (bodyText.includes('name="doc_type"\r\n\r\ncertificate')) {
        currentProfile.certificates = [
          {
            id: 'cert-1',
            title: 'RCI Registration',
            file_url: 'http://localhost:8000/media/therapists/certificates/rci.pdf',
            file_name: 'rci.pdf',
            uploaded_at: '2026-12-07T08:15:00Z',
          },
        ];
      }
      await route.fulfill({ json: currentProfile });
    });

    await page.goto('/therapist/dashboard');

    await expect(page.getByRole('heading', { name: 'Therapist Profile & Credentials' })).toBeVisible();

    // Tab 1: Personal & Credentials
    await page.getByLabel('Qualifications').fill('MASLP');
    await page.getByLabel('Specialisations').fill('Speech Therapy, AAC');
    await page.getByLabel('Years of Experience').fill('5');
    await page.getByLabel('Professional Registration / License Number').fill('RCI-A12345');
    await page.getByRole('button', { name: 'Save Profile Changes' }).click();
    await expect(page.getByText('Profile details saved successfully.')).toBeVisible();

    // Tab 2: Work Preferences
    await page.getByRole('tab', { name: 'Work Preferences' }).click();
    await page.getByLabel('Current Employment Details').fill('BrightSteps CDC');
    await page.getByLabel('Expected Salary').fill('8 LPA');
    await page.getByLabel('Preferred Location').fill('Bengaluru');
    await page.getByLabel('Preferred Job Type').selectOption('full_time');
    await page.getByLabel('Notice Period').fill('30 days');
    await page.getByRole('button', { name: 'Save Profile Changes' }).click();
    await expect(page.getByText('Profile details saved successfully.')).toBeVisible();

    // Tab 3: Photo, Resume & Certificates
    await page.getByRole('tab', { name: 'Photo, Resume & Certificates' }).click();

    // Invalid file type rejected client-side
    await page.getByLabel('Upload resume').setInputFiles({
      name: 'bad.exe',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('bad'),
    });
    await expect(page.getByText(/Invalid resume file format/i)).toBeVisible();

    // Valid resume PDF uploaded & displayed with replace/remove
    await page.getByLabel('Upload resume').setInputFiles({
      name: 'cv.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 sample'),
    });
    await expect(page.getByText('Current: cv.pdf')).toBeVisible();
    await expect(page.getByText('Replace Resume')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Resume' })).toBeVisible();

    // Upload qualification certificate & then remove it
    await page.getByLabel('Certificate Title').fill('RCI Registration');
    await page.locator('#cert-file-input').setInputFiles({
      name: 'rci.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 cert'),
    });
    await page.getByRole('button', { name: 'Upload Certificate' }).click();
    await expect(page.getByText('RCI Registration')).toBeVisible();
    await expect(page.getByText('1 Uploaded')).toBeVisible();

    await page.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(page.getByText('0 Uploaded')).toBeVisible();
  });
});
