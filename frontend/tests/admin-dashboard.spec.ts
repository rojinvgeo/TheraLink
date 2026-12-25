import { test, expect } from '@playwright/test';

test.describe('Admin Dashboard Partners Tab Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Log console messages and errors from the browser
    page.on('console', msg => {
      console.log(`[BROWSER LOG] [${msg.type()}]: ${msg.text()}`);
    });
    page.on('pageerror', err => {
      console.error(`[BROWSER EXCEPTION]: ${err.message}`);
    });
  });

  test('should log in as admin, navigate to Partners tab, and verify content', async ({ page }) => {
    test.slow();

    // 1. Navigate to login
    await page.goto('/admin/login');

    // 2. Log in
    await page.fill('input#username', 'admin');
    await page.fill('input#password', 'admin123');
    await page.click('button:has-text("Access Staff Console")');

    // 3. Verify landing on dashboard
    await expect(page).toHaveURL('/admin/dashboard', { timeout: 15000 });

    // 4. Click the Partners tab in the sidebar
    await page.click('button:has-text("Partners")');

    // 5. Verify the Partners header panel is visible
    const partnersHeader = page.locator('h2:has-text("Registered Partners")');
    await expect(partnersHeader).toBeVisible();

    // 6. Verify table headers are visible
    await expect(page.locator('th:has-text("Company")')).toBeVisible();
    await expect(page.locator('th:has-text("Contact Person")')).toBeVisible();

    // 7. Verify search functionality works
    const searchInput = page.locator('input[placeholder*="Search by company name"]');
    await expect(searchInput).toBeVisible();
    
    // Type something that matches nothing
    await searchInput.fill('NonExistentPartnerQueryStringXYZ');
    await expect(page.locator('p:has-text("No partners found")')).toBeVisible();

    // Clear search
    await searchInput.fill('');
    await expect(page.locator('p:has-text("No partners found")')).not.toBeVisible();

    // 8. Verify Partners tab has Approval / Rejection actions
    await expect(page.locator('th:has-text("Status")')).toBeVisible();
    await expect(page.locator('th:has-text("Actions")')).toBeVisible();

    // 9. Navigate to Therapists & Centres tabs and verify Inspect/Verify/Reject UI
    await page.click('button:has-text("Therapists")');
    await expect(page.locator('h2:has-text("Registered Therapists")')).toBeVisible();

    await page.click('button:has-text("Centres")');
    await expect(page.locator('h2:has-text("Registered Centres")')).toBeVisible();

    // 9.5 Story 12.2: Vacancies Approval Queue, Candidate DB, Partner Requests
    await page.click('button:has-text("Vacancies")');
    await expect(page.locator('button:has-text("Pending Approval")')).toBeVisible();

    await page.click('button:has-text("Candidate DB")');
    await expect(page.locator('h2:has-text("Candidate Database")')).toBeVisible();
    const candEmail = `cand-${Date.now()}@theralink.in`;
    await page.fill('input[placeholder="First name"]', 'Meera');
    await page.fill('input[placeholder="Last name"]', 'Nair');
    await page.fill('input[placeholder="Email"]', candEmail);
    await page.fill('input[placeholder="Phone"]', '+91 9876500001');
    await page.fill('input[placeholder*="Job role"]', 'Speech Therapist');
    await page.fill('input[placeholder="Location"]', 'Kochi');
    await page.fill('input[placeholder*="Skills"]', 'Early Intervention');
    await page.click('button:has-text("Add Candidate")');
    await expect(page.locator(`text=${candEmail}`)).toBeVisible({ timeout: 10000 });

    await page.click('button:has-text("Partner Requests")');
    await expect(page.locator('h2:has-text("Partner Candidate Requests")')).toBeVisible();

    // 9.6 Story 12.3: Recruitment CRM Pipeline
    await page.click('button:has-text("Recruitment CRM")');
    await expect(page.locator('h2:has-text("Recruitment CRM Pipeline")')).toBeVisible();
    await page.click('button:has-text("Vacancy Pipeline")');
    await expect(page.locator('th:has-text("Stage Breakdown")')).toBeVisible();
    await page.click('button:has-text("Application Pipeline")');
    await expect(page.locator('text=New / Applied')).toBeVisible();

    // 9.7 Story 12.4: Follow-Ups Due widget & Comms/Reminders drawer
    await expect(page.locator('h3:has-text("Follow-Ups Due")')).toBeVisible();
    await page.click('button:has-text("Candidate DB")');
    const commsBtn = page.locator('button:has-text("Comms")').first();
    await expect(commsBtn).toBeVisible();
    await commsBtn.click();
    await expect(page.locator('text=Communication History')).toBeVisible();
    await page.fill('textarea[placeholder="Summary of conversation..."]', 'Playwright test call summary');
    await page.click('button:has-text("Save Note")');
    await expect(page.locator('text=Playwright test call summary')).toBeVisible({ timeout: 10000 });
    await page.click('button[aria-label="Close CRM drawer"]');

    // 10. Superuser Internal Recruiters tab
    const recruitersTab = page.locator('button:has-text("Internal Recruiters")');
    if (await recruitersTab.isVisible()) {
      await recruitersTab.click();
      await expect(page.locator('h2:has-text("Internal Recruiters")')).toBeVisible();
      const uniqueEmail = `recruiter-${Date.now()}@theralink.in`;
      await page.fill('input[placeholder="Priya Nair"]', 'Playwright Recruiter');
      await page.fill('input[placeholder="recruiter@theralink.in"]', uniqueEmail);
      await page.click('button:has-text("Invite Recruiter")');
      await expect(page.locator(`text=${uniqueEmail}`)).toBeVisible({ timeout: 10000 });
    }

    // 11. Story 12.5: Website CMS, Support Queue, Permissions, Activity Logs
    await page.click('button:has-text("Website CMS")');
    await expect(page.locator('h2:has-text("Website Content Management")')).toBeVisible();
    const blogTitle = `Playwright Blog ${Date.now()}`;
    await page.fill('input[placeholder="Blog title"]', blogTitle);
    await page.fill('input[placeholder="Short summary"]', 'Summary from Playwright');
    await page.fill('textarea[placeholder="Full article content"]', 'Content from Playwright');
    await page.click('button:has-text("Publish Article")');
    await expect(page.getByText(blogTitle, { exact: true })).toBeVisible({ timeout: 10000 });

    await page.click('button:has-text("Support Queue")');
    await expect(page.locator('h2:has-text("Customer Support Management")')).toBeVisible();

    const permissionsTab = page.locator('button:has-text("Permissions")');
    if (await permissionsTab.isVisible()) {
      await permissionsTab.click();
      await expect(page.locator('h2:has-text("Role & Staff Permissions")')).toBeVisible();
    }

    await page.click('button:has-text("Activity Logs")');
    await expect(page.locator('h2:has-text("Admin Activity Logs")')).toBeVisible();
    await expect(page.getByText('Read-Only Audit Trail', { exact: true })).toBeVisible();

    // 12. Story 12.6: Recruitment Conversion & Time-to-Hire Reports
    await page.click('button:has-text("Reports")');
    await expect(page.locator('h2:has-text("Recruitment Reports & Exports")')).toBeVisible();
    await expect(page.locator('h3:has-text("Hiring Conversion Funnel")')).toBeVisible();

    await page.selectOption('select[aria-label="Report type"]', 'time_to_hire');
    await expect(page.locator('h3:has-text("Average Time-to-Hire by Vacancy")')).toBeVisible();

    await page.selectOption('select[aria-label="Report type"]', 'referral_summary');
    await expect(page.locator('h3:has-text("Referral Pipeline Distribution")')).toBeVisible();

    await page.selectOption('select[aria-label="Report type"]', 'operations_overview');
    await expect(page.locator('th:has-text("Operational Metric")')).toBeVisible();

    const csvDownloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Download Report")');
    const csvDownload = await csvDownloadPromise;
    expect(csvDownload.suggestedFilename()).toContain('.csv');

    await page.selectOption('select[aria-label="Export format"]', 'pdf');
    const pdfDownloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Download Report")');
    const pdfDownload = await pdfDownloadPromise;
    expect(pdfDownload.suggestedFilename()).toContain('.pdf');

    // 13. Story 13.3: Revenue, Refunds & Payouts
    await page.click('button:has-text("Revenue & Payouts")');
    await expect(page.locator('h2:has-text("Revenue, Refunds & Payouts")')).toBeVisible();
    await expect(page.getByText('Partner Payout Requests & Commission Statements')).toBeVisible();
    await expect(page.getByText('Payments & Refunds')).toBeVisible();
    await expect(page.getByText('Expense Tracker')).toBeVisible();
  });
});
