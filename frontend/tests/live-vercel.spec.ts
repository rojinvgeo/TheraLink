import { test, expect } from '@playwright/test';

const LIVE_URL = process.env.LIVE_URL || 'https://thera-link-seven.vercel.app';

test.describe('Live Website Smoke & E2E Suite (Vercel)', () => {
  test('loads Homepage with core positioning, audience cards, and no page errors', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBeLessThan(400);

    await expect(
      page.getByRole('heading', {
        name: /TheraLink connects qualified therapists with healthcare organizations and families/i,
      })
    ).toBeVisible();

    await expect(page.getByRole('button', { name: 'Contact TheraLink' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Explore Services' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Healthcare Organizations', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Families & Caregivers', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Therapists & Specialists', exact: true })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test('navigates across all core public routes without 404 or broken renders', async ({ page }) => {
    const routes = [
      { path: '/services', heading: /Recruitment & Placement Solutions/i },
      { path: '/for-organizations', heading: /Therapist Staffing & Recruitment Support/i },
      { path: '/for-families', heading: /Therapist/i },
      { path: '/for-therapists', heading: /Verified Therapist Talent Pool/i },
      { path: '/vacancies', heading: /Active Placements & Openings/i },
      { path: '/about', heading: /Connecting Clinical Talent with Need/i },
      { path: '/recruitment-partner-plan', heading: /Become a\s*Recruitment Partner/i },
      { path: '/contact', heading: /Start an Inquiry/i },
    ];

    for (const item of routes) {
      const res = await page.goto(`${LIVE_URL}${item.path}`, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `Route ${item.path} returned bad status`).toBeLessThan(400);
      await expect(page.getByRole('heading', { name: item.heading }).first()).toBeVisible();
    }
  });

  test('audience CTAs preselect inquiry category on Contact page and validate empty submit safely', async ({ page }) => {
    await page.goto(`${LIVE_URL}/for-organizations`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Request Hiring Support' }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=organization$/);

    await page.goto(`${LIVE_URL}/for-families`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Request Therapist Support' }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=family$/);

    // Client-side validation check (non-destructive: empty form does not submit to backend)
    await page.getByRole('button', { name: /Submit Inquiry/i }).click();
    await expect(page.getByText('Please enter your name.')).toBeVisible();
    await expect(page.getByText(/At least one contact method/i).first()).toBeVisible();
    await expect(page.getByText('Please enter your message or inquiry details.')).toBeVisible();
  });

  test('supports mobile navigation drawer and avoids horizontal overflow on live site', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(LIVE_URL, { waitUntil: 'load', timeout: 45000 });

    const menuButton = page.getByRole('button', { name: 'Toggle navigation menu' });
    await expect(menuButton).toBeVisible({ timeout: 15000 });
    await menuButton.click();

    const mobileAboutLink = page.locator('header nav').getByRole('link', { name: 'About', exact: true }).last();
    await expect(mobileAboutLink).toBeVisible();
    await mobileAboutLink.click();
    await expect(page).toHaveURL(/\/about$/);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test('checks Story 8.1 and Story 8.2 features on live deployment', async ({ page }) => {
    await page.goto(`${LIVE_URL}/about`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Vision and Mission' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How It Works' })).toBeVisible();

    await page.goto(`${LIVE_URL}/partner-centres`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Verified Partner Centres' })).toBeVisible();
  });

  test('checks Story 10.1 centre portal routes and admin login gate on live deployment', async ({ page }) => {
    await page.goto(`${LIVE_URL}/for-organizations`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Register Your Centre' }).first().click();
    await expect(page).toHaveURL(/\/centre\/register$/);
    await expect(page.getByRole('heading', { name: 'Register Your Centre' })).toBeVisible();

    await page.goto(`${LIVE_URL}/centre/login`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Centre Sign In' })).toBeVisible();

    await page.goto(`${LIVE_URL}/admin/login`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'TheraLink Admin' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Access Staff Console/i })).toBeVisible();
  });

  test('checks Story 12.3 Recruitment CRM Pipeline UI on live deployment', async ({ page }) => {
    const liveAdminUser = process.env.LIVE_ADMIN_USERNAME;
    const liveAdminPass = process.env.LIVE_ADMIN_PASSWORD;

    if (liveAdminUser && liveAdminPass) {
      await page.goto(`${LIVE_URL}/admin/login`, { waitUntil: 'domcontentloaded' });
      await page.fill('input#username', liveAdminUser);
      await page.fill('input#password', liveAdminPass);
      await page.click('button:has-text("Access Staff Console")');
      await expect(page).toHaveURL(/\/admin\/dashboard/, { timeout: 15000 });
    } else {
      await page.route('**/api/v1/admin/**', async (route) => {
        const url = route.request().url();
        if (url.includes('/admin/me/')) {
          return route.fulfill({ json: { id: 1, username: 'admin', email: 'admin@theralink.in', name: 'Admin', is_staff: true, is_superuser: true } });
        }
        if (url.includes('/admin/crm/reminders/')) {
          return route.fulfill({
            json: [
              {
                id: 'rem-1',
                owner: 1,
                owner_name: 'Admin',
                target_type: 'therapist',
                target_id: '1',
                target_label: 'Neha Verma',
                due_at: '2026-12-20T10:00:00Z',
                note: 'Follow up on RCI certificate',
                is_completed: false,
                completed_at: null,
                is_overdue: true,
                created_at: '2026-12-19T10:00:00Z',
                updated_at: '2026-12-19T10:00:00Z',
              },
            ],
          });
        }
        if (url.includes('/admin/crm/communications/')) {
          return route.fulfill({ json: [] });
        }
        if (url.includes('/admin/crm/pipeline/')) {
          return route.fulfill({
            json: {
              vacancies: [
                {
                  id: 'vac-1',
                  title: 'Pediatric SLP',
                  centre_name: 'Bloom CDC',
                  location: 'Kochi',
                  status: 'active',
                  approval_status: 'approved',
                  application_count: 1,
                  stage_counts: { submitted: 1 },
                },
              ],
              applications: [
                {
                  id: 'app-1',
                  vacancy: 'vac-1',
                  vacancy_title: 'Pediatric SLP',
                  centre_name: 'Bloom CDC',
                  therapist: 1,
                  therapist_name: 'Neha Verma',
                  therapist_email: 'neha@example.com',
                  therapist_phone: '+91 9800000000',
                  therapist_qualifications: 'MASLP',
                  status: 'submitted',
                  cover_note: '',
                  interview_scheduled_at: null,
                  interview_mode: '',
                  interview_location: '',
                  interview_instructions: '',
                  latest_interview: null,
                  offer_status: 'not_issued',
                  offer_role: '',
                  offer_compensation: '',
                  offer_notes: '',
                  joining_status: 'not_confirmed',
                  joining_date: null,
                  created_at: '2026-12-21T00:00:00Z',
                  updated_at: '2026-12-21T00:00:00Z',
                },
              ],
            },
          });
        }
        return route.fulfill({ json: [] });
      });

      await page.goto(`${LIVE_URL}/admin/login`, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
        localStorage.setItem('theralink_admin_token', 'live-smoke-token');
      });
      await page.goto(`${LIVE_URL}/admin/dashboard`, { waitUntil: 'domcontentloaded' });
    }

    await page.click('button:has-text("Recruitment CRM")');
    await expect(page.locator('h2:has-text("Recruitment CRM Pipeline")')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('h3:has-text("Follow-Ups Due")')).toBeVisible();
    await expect(page.locator('text=New / Applied')).toBeVisible();

    await page.click('button:has-text("Vacancy Pipeline")');
    await expect(page.locator('th:has-text("Stage Breakdown")')).toBeVisible();

    await page.click('button:has-text("Application Pipeline")');
    const manageBtn = page.locator('button:has-text("Manage Stage")').first();
    if (await manageBtn.isVisible()) {
      await manageBtn.click();
      await expect(page.locator('h3:has-text("CRM Update:")')).toBeVisible();
      await page.click('button:has-text("Cancel")');
    }
  });

  test('Story 12.5: Admin CMS, Support Queue, Permissions, and Activity Logs render on live site', async ({ page }) => {
    await page.route('**/api/v1/**', async (route) => {
      const url = route.request().url();
      if (url.includes('/admin/me/')) {
        return route.fulfill({
          json: {
            id: 1,
            username: 'admin@theralink.com',
            email: 'admin@theralink.com',
            name: 'Live Admin',
            is_staff: true,
            is_superuser: true,
            permissions: {
              can_manage_cms: true,
              can_manage_support: true,
              can_manage_crm: true,
              can_manage_vacancies: true,
              can_verify_users: true,
              can_view_logs: true,
            },
          },
        });
      }
      if (url.includes('/admin/cms/blogs/')) {
        return route.fulfill({
          json: [
            {
              id: 'blog-1',
              title: 'Live CMS Article',
              slug: 'live-cms-article',
              category: 'Clinical',
              summary: 'Summary',
              content: 'Body',
              is_published: true,
              published_at: '2026-12-25T00:00:00Z',
              created_at: '2026-12-25T00:00:00Z',
              updated_at: '2026-12-25T00:00:00Z',
            },
          ],
        });
      }
      if (url.includes('/admin/support-tickets/')) {
        return route.fulfill({
          json: [
            {
              id: 'tic-1',
              user: null,
              requester_name: 'Asha Kurian',
              requester_email: 'asha@example.com',
              requester_role: 'therapist',
              subject: 'Certificate upload help',
              category: 'technical',
              category_label: 'Technical',
              message: 'Need help uploading PDF',
              status: 'open',
              status_label: 'Open',
              assigned_to: null,
              assigned_to_email: '',
              assigned_to_name: '',
              admin_reply: '',
              created_at: '2026-12-25T00:00:00Z',
              updated_at: '2026-12-25T00:00:00Z',
            },
          ],
        });
      }
      if (url.includes('/admin/recruiters/')) {
        return route.fulfill({
          json: [
            {
              id: 'rec-1',
              user_id: 2,
              full_name: 'Riya Menon',
              email: 'riya@theralink.in',
              phone_number: '',
              department: 'Recruitment Operations',
              is_active: true,
              can_manage_cms: true,
              can_manage_support: true,
              can_manage_crm: true,
              can_manage_vacancies: true,
              can_verify_users: false,
              can_view_logs: true,
              invited_by_email: 'admin@theralink.com',
              created_at: '2026-12-25T00:00:00Z',
              updated_at: '2026-12-25T00:00:00Z',
            },
          ],
        });
      }
      if (url.includes('/admin/activity-logs/')) {
        return route.fulfill({
          json: [
            {
              id: 'log-1',
              actor_email: 'admin@theralink.com',
              action: 'blog_created',
              target_type: 'blog',
              target_id: 'blog-1',
              target_label: 'Live CMS Article',
              details: '',
              created_at: '2026-12-25T00:00:00Z',
            },
          ],
        });
      }
      return route.fulfill({ json: [] });
    });

    await page.goto(`${LIVE_URL}/admin/login`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      localStorage.setItem('theralink_admin_token', 'live-smoke-token');
    });
    await page.goto(`${LIVE_URL}/admin/dashboard`, { waitUntil: 'domcontentloaded' });

    await page.click('button:has-text("Website CMS")');
    await expect(page.locator('h2:has-text("Website Content Management")')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('text=Live CMS Article')).toBeVisible();

    await page.click('button:has-text("Support Queue")');
    await expect(page.locator('h2:has-text("Customer Support Management")')).toBeVisible();
    await expect(page.locator('text=Certificate upload help')).toBeVisible();

    await page.click('button:has-text("Permissions")');
    await expect(page.locator('h2:has-text("Role & Staff Permissions")')).toBeVisible();
    await expect(page.locator('text=Riya Menon')).toBeVisible();

    await page.click('button:has-text("Activity Logs")');
    await expect(page.locator('h2:has-text("Admin Activity Logs")')).toBeVisible();
    await expect(page.getByText('Read-Only Audit Trail', { exact: true })).toBeVisible();
    await expect(page.locator('code:has-text("blog_created")')).toBeVisible();
  });
});
