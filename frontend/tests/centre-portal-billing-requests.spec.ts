import { test, expect } from '@playwright/test';

test.describe('Story 10.6: Centre Subscription, Invoices, Renewals & Recruitment Requests', () => {
  test('displays renewal reminder, activates plan, downloads invoice, and submits recruitment request', async ({
    page,
  }) => {
    const profileState = {
      id: 206,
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

    const billingState = {
      subscription: {
        id: 1,
        plan_name: 'Annual Centre Hiring Plan',
        amount: '4999.00',
        is_active: true,
        start_date: '2026-01-01T00:00:00Z',
        expiry_date: '2026-12-30T00:00:00Z',
        days_remaining: 9,
        is_expired: false,
        renewal_reminder: true,
      },
      available_plans: [
        {
          plan_code: 'annual',
          plan_name: 'Annual Centre Hiring Plan',
          amount: '4999.00',
          gst_amount: '899.82',
          total_amount: '5898.82',
          duration_days: 365,
        },
        {
          plan_code: 'quarterly',
          plan_name: 'Quarterly Centre Hiring Plan',
          amount: '1999.00',
          gst_amount: '359.82',
          total_amount: '2358.82',
          duration_days: 90,
        },
      ],
      payments: [
        {
          id: 91,
          invoice_number: 'TL-CDC-2026-0001',
          plan_name: 'Annual Centre Hiring Plan',
          order_id: 'order_existing_106',
          payment_id: 'pay_existing_106',
          amount: '4999.00',
          gst_rate: '18.00',
          gst_amount: '899.82',
          total_amount: '5898.82',
          status: 'captured',
          status_label: 'Captured',
          paid_at: '2026-01-01T00:00:00Z',
          created_at: '2026-01-01T00:00:00Z',
        },
      ],
    };

    const requestsState: Array<Record<string, unknown>> = [];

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
            id: 206,
            centre_id: 206,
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
      await route.fulfill({ json: profileState });
    });

    await page.route('**/api/v1/centre/vacancies/', async (route) => {
      await route.fulfill({
        json: [
          {
            id: 'vac-131-1',
            title: 'Pediatric OT',
            slug: 'pediatric-ot',
            status: 'active',
            approval_status: 'approved',
            is_featured: false,
            location: 'Bengaluru',
            employment_type: 'full_time',
            summary: 'Full-time Pediatric OT role',
          },
        ],
      });
    });

    await page.route('**/api/v1/centre/therapists/', async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.route('**/api/v1/centre/recruitment/tracking/', async (route) => {
      await route.fulfill({
        json: {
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
        },
      });
    });

    await page.route('**/api/v1/centre/recruitment/history/', async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.route('**/api/v1/centre/billing/', async (route) => {
      await route.fulfill({ json: billingState });
    });

    const invoicesState = [
      {
        id: 'inv-132-1',
        invoice_number: 'TL-INV-2026-0001',
        receipt_number: 'TL-RCPT-2026-0001',
        customer_name: profileState.centre_name,
        customer_email: profileState.email,
        billing_address: 'Indiranagar, Bengaluru',
        customer_gstin: '29AABCU9603R1ZM',
        description: 'Annual Centre Hiring Plan',
        subtotal: '4999.00',
        gst_rate: '18.00',
        gst_amount: '899.82',
        total_amount: '5898.82',
        issued_at: '2026-01-01T00:00:00Z',
      },
    ];

    await page.route('**/api/v1/invoices/', async (route) => {
      await route.fulfill({ json: invoicesState });
    });

    await page.route('**/api/v1/invoices/*/download/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/pdf',
        headers: {
          'Content-Disposition': 'attachment; filename="TL-INV-2026-0001.pdf"',
        },
        body: '%PDF-1.4\n%%EOF\n',
      });
    });

    await page.route('**/api/v1/centre/billing/renew/', async (route) => {
      await route.fulfill({
        status: 201,
        json: {
          order_id: 'order_local_106_new',
          invoice_number: 'TL-CDC-2026-0002',
          plan_code: 'annual',
          plan_name: 'Annual Centre Hiring Plan',
          amount: '4999.00',
          gst_amount: '899.82',
          total_amount: '5898.82',
          amount_paise: 589882,
          currency: 'INR',
          key_id: '',
          test_mode: true,
        },
      });
    });

    await page.route('**/api/v1/centre/billing/verify/', async (route) => {
      billingState.subscription.renewal_reminder = false;
      billingState.subscription.days_remaining = 374;
      billingState.subscription.expiry_date = '2027-12-30T00:00:00Z';
      billingState.payments.unshift({
        id: 92,
        invoice_number: 'TL-CDC-2026-0002',
        plan_name: 'Annual Centre Hiring Plan',
        order_id: 'order_local_106_new',
        payment_id: 'pay_local_106_new',
        amount: '4999.00',
        gst_rate: '18.00',
        gst_amount: '899.82',
        total_amount: '5898.82',
        status: 'captured',
        status_label: 'Captured',
        paid_at: '2026-12-21T12:00:00Z',
        created_at: '2026-12-21T12:00:00Z',
      });
      await route.fulfill({
        json: {
          subscription: billingState.subscription,
          payment: billingState.payments[0],
        },
      });
    });

    await page.route('**/api/v1/centre/billing/invoices/*/download/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        headers: {
          'Content-Disposition': 'attachment; filename="invoice-TL-CDC-2026-0001.html"',
        },
        body: '<html><body><h1>TheraLink Tax Invoice TL-CDC-2026-0001</h1></body></html>',
      });
    });

    await page.route('**/api/v1/centre/recruitment-requests/', async (route) => {
      const method = route.request().method();
      if (method === 'GET') {
        await route.fulfill({ json: requestsState });
        return;
      }
      const payload = route.request().postDataJSON() as {
        role: string;
        urgency: string;
        headcount: number;
        notes: string;
      };
      const created = {
        id: 'req-106-1',
        centre: 206,
        centre_name: profileState.centre_name,
        centre_email: profileState.email,
        role: payload.role,
        urgency: payload.urgency,
        urgency_label: payload.urgency === 'urgent' ? 'Urgent' : 'Standard',
        headcount: payload.headcount,
        notes: payload.notes,
        status: 'submitted',
        status_label: 'Submitted',
        is_paid: false,
        admin_notes: '',
        created_at: '2026-12-21T12:05:00Z',
        updated_at: '2026-12-21T12:05:00Z',
      };
      requestsState.unshift(created);
      await route.fulfill({ status: 201, json: created });
    });

    await page.route('**/api/v1/payments/checkout/', async (route) => {
      const payload = route.request().postDataJSON() as { payment_type: string };
      await route.fulfill({
        status: 201,
        json: {
          id: 'plat-131-1',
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
      await route.fulfill({
        status: 200,
        json: {
          success: true,
          payment: {
            id: 'plat-131-1',
            status: 'captured',
          },
        },
      });
    });

    await page.goto('/centre/dashboard');

    // Renewal reminder & existing invoice visible
    await expect(page.getByText('Renewal Reminder')).toBeVisible();
    await expect(page.getByText('TL-CDC-2026-0001')).toBeVisible();

    // Download GST invoice
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download Invoice' }).first().click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('TL-CDC-2026-0001');

    // Renew plan
    await page.getByRole('button', { name: 'Renew Plan' }).first().click();
    await expect(page.getByText('Subscription activated: Annual Centre Hiring Plan.')).toBeVisible();
    await expect(page.getByText('TL-CDC-2026-0002')).toBeVisible();

    // Raise assisted recruitment request
    await page.getByRole('button', { name: 'Raise Recruitment Request' }).click();
    await page.getByLabel('Role Needed').fill('Senior ABA Therapist');
    await page.getByLabel('Urgency').selectOption('urgent');
    await page.getByLabel('Headcount').fill('2');
    await page.getByLabel('Notes & Requirements').fill('RCI/BCaBA certified preferred.');
    await page.getByRole('button', { name: 'Submit Request' }).click();

    await expect(page.getByText('Recruitment request submitted for "Senior ABA Therapist".')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Senior ABA Therapist' })).toBeVisible();
    await expect(page.getByText('Headcount: 2')).toBeVisible();

    // Story 13.1: Pay recruitment service fee
    await page.getByRole('button', { name: /Pay Service Fee/ }).click();
    await expect(page.getByText('Recruitment service payment completed for "Senior ABA Therapist".')).toBeVisible();
    await expect(page.getByText('Service Paid')).toBeVisible();

    // Story 13.1: Boost vacancy as Featured
    await page.getByRole('button', { name: /Boost Featured/ }).click();
    await expect(page.getByText('Featured boost activated for "Pediatric OT".')).toBeVisible();
    await expect(page.getByText('Featured', { exact: true })).toBeVisible();

    // Story 13.2: GST Invoice & Receipt PDF download
    await expect(page.getByText('TL-INV-2026-0001')).toBeVisible();
    await expect(page.getByText('TL-RCPT-2026-0001')).toBeVisible();
    const pdfDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF' }).first().click();
    const pdfDownload = await pdfDownloadPromise;
    expect(pdfDownload.suggestedFilename()).toContain('TL-INV-2026-0001.pdf');
  });
});
