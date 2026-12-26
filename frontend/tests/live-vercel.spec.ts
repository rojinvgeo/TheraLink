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

  test('Story 13.1: Centre Featured Job Boost and Recruitment Service checkout render and activate on live site', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('theralink_centre_token', 'live-smoke-centre-token');
      window.localStorage.setItem('theralink_centre_email', 'director@hopechildcentre.in');
    });

    await page.route('**/api/v1/centre/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          centre: {
            id: 206,
            centre_id: 206,
            email: 'director@hopechildcentre.in',
            centre_name: 'Hope Child Development Centre',
            contact_person: 'Dr. Rohan Mehta',
            phone_number: '+91 9820011223',
            location: 'Bengaluru',
            logo_url: null,
            verification_status: 'verified',
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/centre/profile/', async (route) => {
      await route.fulfill({
        json: {
          id: 206,
          email: 'director@hopechildcentre.in',
          centre_name: 'Hope Child Development Centre',
          contact_person: 'Dr. Rohan Mehta',
          phone_number: '+91 9820011223',
          location: 'Bengaluru',
          address: 'Indiranagar, Bengaluru',
          website: '',
          description: '',
          specialties: 'Speech Therapy',
          logo_url: null,
          logo_name: null,
          verification_status: 'verified',
          verification_notes: '',
          is_verified: true,
          verified_at: '2026-12-14T10:00:00Z',
          created_at: '2026-12-14T09:00:00Z',
          updated_at: '2026-12-14T10:00:00Z',
        },
      });
    });

    await page.route('**/api/v1/centre/vacancies/', async (route) => {
      await route.fulfill({
        json: [
          {
            id: 'vac-live-131',
            title: 'Pediatric Speech Therapist',
            slug: 'pediatric-speech-therapist-live',
            status: 'active',
            approval_status: 'approved',
            is_featured: false,
            location: 'Bengaluru',
            employment_type: 'full_time',
            summary: 'Live smoke vacancy for Story 13.1',
          },
        ],
      });
    });

    await page.route('**/api/v1/centre/therapists/', async (route) => route.fulfill({ json: [] }));
    await page.route('**/api/v1/centre/recruitment/tracking/', async (route) =>
      route.fulfill({ json: { totals: { submitted: 0, shortlisted: 0, interview_scheduled: 0, selected: 0, offer_issued: 0, offer_accepted: 0, offer_declined: 0, joined: 0, not_selected: 0, total_applicants: 0 }, vacancies: [] } })
    );
    await page.route('**/api/v1/centre/recruitment/history/', async (route) => route.fulfill({ json: [] }));
    await page.route('**/api/v1/centre/billing/', async (route) =>
      route.fulfill({
        json: {
          subscription: { id: 1, plan_name: 'Annual Centre Hiring Plan', amount: '4999.00', is_active: true, start_date: '2026-01-01T00:00:00Z', expiry_date: '2027-01-01T00:00:00Z', days_remaining: 365, is_expired: false, renewal_reminder: false },
          available_plans: [],
          payments: [],
        },
      })
    );
    await page.route('**/api/v1/centre/recruitment-requests/', async (route) => {
      await route.fulfill({
        json: [
          {
            id: 'req-live-131',
            centre: 206,
            centre_name: 'Hope Child Development Centre',
            centre_email: 'director@hopechildcentre.in',
            role: 'Senior ABA Therapist',
            urgency: 'urgent',
            urgency_label: 'Urgent',
            headcount: 1,
            notes: 'Live smoke request',
            status: 'submitted',
            status_label: 'Submitted',
            is_paid: false,
            admin_notes: '',
            created_at: '2026-12-25T10:00:00Z',
            updated_at: '2026-12-25T10:00:00Z',
          },
        ],
      });
    });

    await page.route('**/api/v1/payments/checkout/', async (route) => {
      const payload = route.request().postDataJSON() as { payment_type: string };
      await route.fulfill({
        status: 201,
        json: {
          id: 'plat-live-131',
          order_id: `order_local_${payload.payment_type}`,
          payment_type: payload.payment_type,
          description: payload.payment_type,
          amount: payload.payment_type === 'featured_job' ? '999' : '2999',
          gst_amount: payload.payment_type === 'featured_job' ? '179.82' : '539.82',
          total_amount: payload.payment_type === 'featured_job' ? '1178.82' : '3538.82',
          amount_paise: payload.payment_type === 'featured_job' ? 117882 : 353882,
          currency: 'INR',
          key_id: '',
          test_mode: true,
        },
      });
    });

    await page.route('**/api/v1/payments/verify/', async (route) => {
      await route.fulfill({ json: { success: true, payment: { id: 'plat-live-131', status: 'captured' } } });
    });

    await page.goto(`${LIVE_URL}/centre/dashboard`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('button', { name: /Boost Featured/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole('button', { name: /Boost Featured/ }).click();
    await expect(page.getByText('Featured boost activated for "Pediatric Speech Therapist".')).toBeVisible();
    await expect(page.getByText('Featured', { exact: true })).toBeVisible();

    await expect(page.getByRole('button', { name: /Pay Service Fee/ })).toBeVisible();
    await page.getByRole('button', { name: /Pay Service Fee/ }).click();
    await expect(page.getByText('Recruitment service payment completed for "Senior ABA Therapist".')).toBeVisible();
    await expect(page.getByText('Service Paid')).toBeVisible();
  });

  test('Story 13.2: Centre GST Invoices & Receipts PDF download renders on live site', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('theralink_centre_token', 'live-smoke-centre-token');
      window.localStorage.setItem('theralink_centre_email', 'director@hopechildcentre.in');
    });

    await page.route('**/api/v1/centre/check-auth/', async (route) => {
      await route.fulfill({
        json: {
          success: true,
          is_verified: true,
          centre: {
            id: 206,
            centre_id: 206,
            email: 'director@hopechildcentre.in',
            centre_name: 'Hope Child Development Centre',
            contact_person: 'Dr. Rohan Mehta',
            phone_number: '+91 9820011223',
            location: 'Bengaluru',
            logo_url: null,
            verification_status: 'verified',
            is_verified: true,
          },
        },
      });
    });

    await page.route('**/api/v1/centre/profile/', async (route) => {
      await route.fulfill({
        json: {
          id: 206,
          email: 'director@hopechildcentre.in',
          centre_name: 'Hope Child Development Centre',
          contact_person: 'Dr. Rohan Mehta',
          phone_number: '+91 9820011223',
          location: 'Bengaluru',
          address: 'Indiranagar, Bengaluru',
          website: '',
          description: '',
          specialties: 'Speech Therapy',
          logo_url: null,
          logo_name: null,
          verification_status: 'verified',
          verification_notes: '',
          is_verified: true,
          verified_at: '2026-12-14T10:00:00Z',
          created_at: '2026-12-14T09:00:00Z',
          updated_at: '2026-12-14T10:00:00Z',
        },
      });
    });

    await page.route('**/api/v1/centre/vacancies/', async (route) => route.fulfill({ json: [] }));
    await page.route('**/api/v1/centre/therapists/', async (route) => route.fulfill({ json: [] }));
    await page.route('**/api/v1/centre/recruitment/tracking/', async (route) =>
      route.fulfill({ json: { totals: { submitted: 0, shortlisted: 0, interview_scheduled: 0, selected: 0, offer_issued: 0, offer_accepted: 0, offer_declined: 0, joined: 0, not_selected: 0, total_applicants: 0 }, vacancies: [] } })
    );
    await page.route('**/api/v1/centre/recruitment/history/', async (route) => route.fulfill({ json: [] }));
    await page.route('**/api/v1/centre/recruitment-requests/', async (route) => route.fulfill({ json: [] }));
    await page.route('**/api/v1/centre/billing/', async (route) =>
      route.fulfill({
        json: {
          subscription: { id: 1, plan_name: 'Annual Centre Hiring Plan', amount: '4999.00', is_active: true, start_date: '2026-01-01T00:00:00Z', expiry_date: '2027-01-01T00:00:00Z', days_remaining: 365, is_expired: false, renewal_reminder: false },
          available_plans: [],
          payments: [],
        },
      })
    );

    await page.route('**/api/v1/invoices/', async (route) => {
      await route.fulfill({
        json: [
          {
            id: 'inv-live-132',
            invoice_number: 'TL-INV-2026-0009',
            receipt_number: 'TL-RCPT-2026-0009',
            customer_name: 'Hope Child Development Centre',
            customer_email: 'director@hopechildcentre.in',
            billing_address: 'Indiranagar, Bengaluru',
            customer_gstin: '29AABCU9603R1ZM',
            description: 'Annual Centre Hiring Plan',
            subtotal: '4999.00',
            gst_rate: '18.00',
            gst_amount: '899.82',
            total_amount: '5898.82',
            issued_at: '2026-12-25T10:00:00Z',
          },
        ],
      });
    });

    await page.route('**/api/v1/invoices/*/download/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/pdf',
        headers: { 'Content-Disposition': 'attachment; filename="TL-INV-2026-0009.pdf"' },
        body: '%PDF-1.4\n%%EOF\n',
      });
    });

    await page.goto(`${LIVE_URL}/centre/dashboard`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('TL-INV-2026-0009')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('TL-RCPT-2026-0009')).toBeVisible();
    await expect(page.getByText('GSTIN: 29AABCU9603R1ZM')).toBeVisible();

    const pdfPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF' }).first().click();
    const pdfDownload = await pdfPromise;
    expect(pdfDownload.suggestedFilename()).toContain('TL-INV-2026-0009.pdf');
  });

  test('Story 13.3: Admin Revenue, Refunds, Payouts, and Expense Tracker render on live site', async ({ page }) => {
    await page.route('**/api/v1/**', async (route) => {
      const url = route.request().url();
      if (url.includes('/admin/me/')) {
        return route.fulfill({
          json: {
            id: 1,
            username: 'admin@theralink.com',
            email: 'admin@theralink.com',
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
      if (url.includes('/admin/finance/overview/')) {
        return route.fulfill({
          json: {
            summary: {
              total_revenue: 1178.82,
              subscriptions_revenue: 0,
              featured_jobs_revenue: 1178.82,
              recruitment_services_revenue: 0,
              total_refunded: 0,
              total_expenses: 500,
              pending_payouts: 2500,
              paid_payouts: 0,
              net_balance: 678.82,
            },
            payments: [
              {
                source: 'platform',
                id: 'pay-live-133',
                order_id: 'order_live_133',
                payment_id: 'pay_local_133',
                customer_name: 'Hope Child Development Centre',
                stream: 'Featured Job Boost',
                total_amount: 1178.82,
                status: 'captured',
                created_at: '2026-12-25T10:00:00Z',
              },
            ],
            payouts: [
              {
                id: 'payout-live-133',
                partner: 1,
                partner_company: 'Bridge Partners',
                partner_email: 'bridge@example.com',
                amount: '2500.00',
                payout_method: 'upi',
                method_label: 'UPI',
                payout_details: 'bridge@upi',
                status: 'requested',
                status_label: 'Requested',
                reference_number: '',
                admin_notes: '',
                created_at: '2026-12-25T10:00:00Z',
                updated_at: '2026-12-25T10:00:00Z',
              },
            ],
            expenses: [
              {
                id: 'exp-live-133',
                title: 'Cloud Hosting',
                category: 'software',
                category_label: 'Software & Infra',
                amount: '500.00',
                expense_date: '2026-12-25',
                reference: '',
                notes: '',
                recorded_by_email: 'admin@theralink.com',
                created_at: '2026-12-25T10:00:00Z',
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

    await page.click('button:has-text("Revenue & Payouts")');
    await expect(page.locator('h2:has-text("Revenue, Refunds & Payouts")')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Bridge Partners')).toBeVisible();
    await expect(page.getByText('order_live_133')).toBeVisible();
    await expect(page.getByText('Cloud Hosting')).toBeVisible();
  });

  test('renders Brand-Arc homepage, recruitment partner section, and unified navbar dropdowns across pages', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    const res = await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBeLessThan(400);

    await expect(page.getByRole('heading', { name: /One Connection\.\s*Infinite Impact\./i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('heading', { name: 'Five pillars built for care and connection.' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'For Healthcare Organizations' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'For Families & Individuals' })).toBeVisible();
    const vettedHeading = page.getByRole('heading', { name: /Vetted Clinicians/i });
    await vettedHeading.scrollIntoViewIfNeeded();
    await expect(page.getByRole('heading', { name: '1,400+ Vetted Clinicians' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: 'Clinicians ready to connect' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Become a TheraLink Recruitment Partner' })).toBeVisible();

    // Navigate via Connect Today and verify unified Brand-Arc navbar + dropdowns on /contact
    await page.locator('header').getByRole('link', { name: 'Connect Today' }).click();
    await expect(page).toHaveURL(/\/contact$/);

    await page.locator('header').getByRole('button', { name: 'Solutions' }).click();
    await expect(page.locator('header').getByRole('link', { name: 'For Organizations' })).toBeVisible();
    await expect(page.locator('header').getByRole('link', { name: 'For Referral Partners' })).toBeVisible();

    await page.locator('header').getByRole('button', { name: 'Company' }).click();
    await expect(page.locator('header').getByRole('link', { name: 'About' })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test('renders Asymmetric Cream Split Placement Openings section on Homepage', async ({ page }) => {
    await page.route('**/api/v1/vacancies/**', async (route) => {
      await route.fulfill({
        json: [
          {
            id: 901,
            title: 'Pediatric Speech-Language Pathologist',
            slug: 'live-slp-901',
            location: 'Austin, TX',
            employment_type: 'full_time',
            specialisation: 'Speech-Language Pathology',
            summary: 'Outpatient Clinic · $82,000-$94,000 / yr',
            is_featured: true,
            posted_at: '2026-12-26T00:00:00Z',
          },
        ],
      });
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(LIVE_URL, { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'Active Placement Openings' })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('link', { name: /View All Opportunities/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pediatric Speech-Language Pathologist' })).toBeVisible();
    await expect(page.getByText('Featured', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /Express Interest/i })).toBeVisible();
  });

  test('Services Page Executive Split redesign and extended Brand-Arc SiteFooter render on live site', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${LIVE_URL}/services`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: /Recruitment & Placement Solutions/i })).toBeVisible({ timeout: 15000 });

    const heroImg = page.getByAltText(/Clinic director and recruitment advisor/i);
    await expect(heroImg).toBeVisible();
    await expect
      .poll(() => heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth), { timeout: 15000 })
      .toBeGreaterThan(0);

    for (const metric of ['1,400+', '42 States', '48 Hours', '100% Vetted']) {
      await expect(page.getByText(metric, { exact: true })).toBeVisible({ timeout: 10000 });
    }

    const pillarGrid = page.locator('#services-grid article');
    await pillarGrid.first().scrollIntoViewIfNeeded();
    await expect
      .poll(async () => {
        const positions = await pillarGrid.evaluateAll((cards) =>
          cards.map((card) => ({
            h3Top: Math.round(card.querySelector('h3')!.getBoundingClientRect().top),
            pTop: Math.round(card.querySelector('p')!.getBoundingClientRect().top),
            ulTop: Math.round(card.querySelector('ul')!.getBoundingClientRect().top),
            btnTop: Math.round(card.querySelector('button')!.getBoundingClientRect().top),
          }))
        );
        return Math.max(
          ...(['h3Top', 'pTop', 'ulTop', 'btnTop'] as const).map((key) => {
            const vals = positions.map((pos) => pos[key]);
            return Math.max(...vals) - Math.min(...vals);
          })
        );
      })
      .toBeLessThanOrEqual(1);

    await expect(page.getByRole('heading', { name: /Not sure where to begin\?/i })).toBeVisible();
    await expect(page.locator('#triage').getByRole('button', { name: /Start Inquiry/i })).toBeVisible();

    const footer = page.locator('footer');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.getByText('Our Mission')).toBeVisible();
    await expect(footer.getByRole('link', { name: /Connect With TheraLink/i })).toBeVisible();
    await expect(footer.getByText(/B2B & B2C Hiring Solutions \| Therapist Talent Pool/i)).toBeVisible();
    await expect(footer.getByRole('heading', { name: /Quick Links/i })).toHaveCount(0);
  });

  test('Organizations Page Brand-Arc redesign renders cleanly on live site', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${LIVE_URL}/for-organizations`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByText('For Healthcare & Educational Providers')).toBeVisible({ timeout: 15000 });
    await expect(
      page.getByRole('heading', { name: /Therapist Staffing & Recruitment Support/i })
    ).toBeVisible();

    for (const title of [
      'Sourcing Qualified Specialists',
      'Screening Friction',
      'Onboarding Lag',
      'Verified Talent Pool',
      'Reduced Placement Timelines',
      'Flexible Staffing Terms',
    ]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }

    await expect(
      page.getByRole('heading', { name: /Need specialized therapy talent\?/i })
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: /Request Hiring Support/i }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=organization/);
  });

  test('Families Page Brand-Arc redesign renders cleanly on live site', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${LIVE_URL}/for-families`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByText('For Families & Caregivers')).toBeVisible({ timeout: 15000 });
    await expect(
      page.getByRole('heading', { name: /Therapist Search Support for Your Family/i })
    ).toBeVisible();

    await expect(page.getByText("Supporting Your Family's Placement Alignment")).toBeVisible();
    await expect(page.getByText("Protecting Your Family's Sensitive Information First")).toBeVisible();

    for (const title of ['Verified Credentials', 'Specialty Filtering', 'Coordinated Walkthrough']) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }

    await expect(
      page.getByRole('heading', { name: /Looking for trusted therapist support\?/i })
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: /Request Therapist Support/i }).first().click();
    await expect(page).toHaveURL(/\/contact\?type=family/);
  });

  test('Therapists Page Brand-Arc redesign renders cleanly on live site', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${LIVE_URL}/for-therapists`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByText('For Therapy Practitioners')).toBeVisible({ timeout: 15000 });
    await expect(
      page.getByRole('heading', { name: /Join TheraLink’s Verified Therapist Talent Pool/i })
    ).toBeVisible();

    for (const title of [
      'Diverse Placements',
      'Credential Verification Badge',
      'Coordinated Matching',
    ]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }

    for (const item of [
      'Active State Therapy License',
      'Clinical Background Check',
      'Professional Liability Insurance',
      'Clinical References',
    ]) {
      await expect(page.getByText(item)).toBeVisible();
    }

    await expect(
      page.getByRole('heading', { name: /Ready to discover placement matches\?/i })
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: /Create Therapist Account/i }).click();
    await expect(page).toHaveURL(/\/therapist\/register/);
  });

  test('Recruitment Partner Plan Page Brand-Arc redesign renders cleanly on live site', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${LIVE_URL}/recruitment-partner-plan`, { waitUntil: 'domcontentloaded' });

    await expect(
      page.getByRole('heading', { name: /Become a\s*Recruitment Partner/i })
    ).toBeVisible({ timeout: 15000 });

    for (const benefit of [
      '3 Years Validity',
      'One-time Payment',
      'Access to Opportunities',
      'Partner Dashboard',
      'Dedicated Support',
    ]) {
      await expect(page.getByText(benefit).first()).toBeVisible();
    }

    await expect(page.getByText('Recruitment Partner Plan')).toBeVisible();
    await expect(page.getByRole('heading', { name: '₹2,500' })).toBeVisible();
    await expect(page.getByText('Partnership Program')).toBeVisible();
    await expect(page.getByText('Zero Hidden Renewals')).toBeVisible();

    await expect(page.getByRole('heading', { name: 'How It Works' })).toBeVisible();
    for (const step of ['Create Account', 'Complete Details', 'Make Payment', 'Start Working']) {
      await expect(page.getByRole('heading', { name: step })).toBeVisible();
    }

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: /Get Started Now/i }).click();
    await expect(page).toHaveURL(/\/partner\/register/);
  });

  test('Vacancies Page Brand-Arc redesign renders cleanly on live site', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${LIVE_URL}/vacancies`, { waitUntil: 'domcontentloaded' });

    await expect(
      page.getByRole('heading', { name: /Active\s*Placements & Openings/i })
    ).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Opportunities')).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test('About Page Brand-Arc redesign renders cleanly with interactive Trust Philosophy tabs on live site', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${LIVE_URL}/about`, { waitUntil: 'domcontentloaded' });

    await expect(
      page.getByRole('heading', { name: /Connecting Clinical Talent with\s*Need/i })
    ).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('heading', { name: 'Our Vision' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Our Mission' })).toBeVisible();

    await page.getByRole('tab', { name: /Clear Placements Matching/i }).click();
    await expect(
      page.getByRole('tabpanel').getByRole('heading', { name: 'Clear Placements Matching' })
    ).toBeVisible();

    await expect(page.getByRole('heading', { name: 'How It Works' })).toBeVisible();
    await expect(page.getByText('Clinical Service Boundary Disclaimer')).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test('Contact Page Brand-Arc redesign renders cream sidebar and presets cleanly on live site', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${LIVE_URL}/contact`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: /Start an\s*Inquiry/i })).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByText('Placement Timelines')).toBeVisible();
    await expect(page.getByText('TheraLink Office')).toBeVisible();

    await page.getByRole('button', { name: 'Speech Therapy' }).click();
    await expect(page.locator('#inquiryType')).toHaveValue('family');
    await expect(page.locator('#therapistTypeNeeded')).toHaveValue('SLP');

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });
});
