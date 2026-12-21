import { test, expect } from '@playwright/test';

test.describe('Recruitment Partner Dashboard MVP Actions', () => {
  test.beforeEach(async ({ page }) => {
    // Log console messages and errors from the browser
    page.on('console', msg => {
      console.log(`[BROWSER LOG] [${msg.type()}]: ${msg.text()}`);
    });
    page.on('pageerror', err => {
      console.error(`[BROWSER EXCEPTION]: ${err.message}`);
    });

    // Clear localStorage to ensure clean isolated context
    await page.addInitScript(() => {
      window.localStorage.clear();
      (window as any).Razorpay = function (options: any) {
        this.open = () => {
          console.log('[MOCK RAZORPAY] Modal opened. Triggering success callback...');
          if (options.handler) {
            options.handler({
              razorpay_order_id: options.order_id,
              razorpay_payment_id: 'pay_mock123',
              razorpay_signature: 'sig_mock123'
            });
          }
        };
        this.on = () => {};
      };
    });
  });

  test('should register a new partner, log in, browse candidates, request match, edit profile, and logout', async ({ page }) => {
    test.slow();
    const uniqueEmail = `dashboard-partner-${Date.now()}@test.com`;

    // 1. Register a new partner (active subscription)
    await page.goto('/partner/register');
    await page.fill('input[placeholder="Full Name"]', 'Daniel Partner Test');
    await page.fill('input[placeholder="Email Address"]', uniqueEmail);
    await page.fill('input[placeholder="Phone Number"]', '9898989898');
    await page.fill('input[placeholder="Password"]', 'password123');
    await page.fill('input[placeholder="Confirm Password"]', 'password123');
    await page.click('button:has-text("Next")');

    await page.fill('input[placeholder="Company / Agency Name"]', 'Daniel Match Corp');
    await page.fill('input[placeholder="Website (Optional)"]', 'https://danielmatch.com');
    await page.selectOption('select', { label: 'India' });
    await page.click('button:has-text("Next")');

    // Verify redirected straight to Dashboard
    await expect(page).toHaveURL('/partner/dashboard', { timeout: 15000 });

    // 2. Validate Dashboard Overview Tab details & Story 11.1 Referral Link / Guidelines
    const welcomeHeading = page.locator('h1:has-text("Welcome back")');
    await expect(welcomeHeading).toBeVisible();

    const referralBadge = page.getByTestId('partner-referral-code');
    await expect(referralBadge).toBeVisible();
    const referralCode = (await referralBadge.textContent())?.trim() || '';
    expect(referralCode).toMatch(/^TLP-[A-Z0-9]+$/);

    const referralInput = page.getByLabel('Personal Referral Link');
    await expect(referralInput).toHaveValue(new RegExp(`/therapist/register\\?ref=${referralCode}$`));

    await page.click('button:has-text("Copy Link")');
    await expect(page.locator('button:has-text("Copied!")')).toBeVisible();

    await page.click('aside button:has-text("Programme Guidelines")');
    await expect(page.locator('h2:has-text("Referral Programme Guidelines")')).toBeVisible();
    await expect(page.locator('text=1. Eligible Referrals')).toBeVisible();
    await expect(page.locator('text=2. Candidate Consent Rules')).toBeVisible();

    // Story 11.2: Share Vacancies & Refer a Therapist with consent enforcement
    await page.click('aside button:has-text("Share Vacancies")');
    await expect(page.locator('h2:has-text("Share Active Vacancies")')).toBeVisible();
    const shareVacBtn = page.locator('button:has-text("Share Vacancy")').first();
    if (await shareVacBtn.isVisible()) {
      await shareVacBtn.click();
      await expect(page.getByLabel('Shared Vacancy Link')).toHaveValue(new RegExp(`ref=${referralCode}`));
    }

    await page.click('aside button:has-text("Refer a Therapist")');
    await expect(page.locator('h2:has-text("Refer a Therapist")')).toBeVisible();
    await page.fill('input[placeholder="e.g. Dr. Priya Nair"]', 'Dr. Kavya Menon');
    await page.fill('input[placeholder="priya@example.com"]', `kavya-${Date.now()}@test.com`);
    await page.fill('input[placeholder="+91 9876543210"]', '9876501234');
    // Submit without consent -> blocked
    await page.click('button:has-text("Submit Referral")');
    await expect(page.locator('text=Explicit candidate consent is required')).toBeVisible();
    // Confirm consent -> succeeds
    await page.locator('label:has-text("Candidate Consent Confirmation") input[type="checkbox"]').check();
    await page.click('button:has-text("Submit Referral")');
    await expect(page.locator('text=Referral submitted for Dr. Kavya Menon')).toBeVisible({ timeout: 10000 });

    // Story 11.3: Referred Candidates Pipeline Tracker
    await page.click('aside button:has-text("Referred Candidates")');
    await expect(page.locator('h2:has-text("Referred Candidates")')).toBeVisible();
    await expect(page.locator('td:has-text("Dr. Kavya Menon")')).toBeVisible();
    await page.fill('input[aria-label="Search referred candidates"]', 'Kavya');
    await expect(page.locator('td:has-text("Dr. Kavya Menon")')).toBeVisible();
    await page.selectOption('select[aria-label="Filter by referral stage"]', 'placed');
    await expect(page.locator('text=No referred candidates match your current filter.')).toBeVisible();
    await page.selectOption('select[aria-label="Filter by referral stage"]', '');

    // Story 11.4: Earnings & Payouts Dashboard
    await page.click('aside button:has-text("Earnings & Payouts")');
    await expect(page.locator('h2:has-text("Earnings & Payouts")')).toBeVisible();
    await expect(page.locator('text=Total Earned')).toBeVisible();
    await expect(page.locator('text=Eligible for Payout')).toBeVisible();
    await expect(page.locator('h3:has-text("Commission Ledger")')).toBeVisible();
    await expect(page.locator('h3:has-text("Payout Transaction History")')).toBeVisible();

    // Story 11.5: Recognition & Certificate + Partner Support
    await page.click('aside button:has-text("Recognition & Certificate")');
    await expect(page.locator('h2:has-text("Recognition & Digital Certificate")')).toBeVisible();
    await expect(page.locator('button:has-text("Download Digital Certificate")')).toBeVisible();
    await expect(page.locator('h3:has-text("Referral Leaderboard")')).toBeVisible();

    await page.click('aside button:has-text("Partner Support")');
    await expect(page.locator('h2:has-text("Partner Support")')).toBeVisible();
    await page.fill('input[placeholder="e.g. Question about placement commission"]', 'Need help with referral');
    await page.fill('textarea[placeholder="Describe how our partner team can help..."]', 'Testing support ticket flow.');
    await page.click('button:has-text("Submit Support Ticket")');
    await expect(page.locator('text=Support ticket submitted')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Need help with referral')).toBeVisible();

    await page.click('aside button:has-text("Overview")');

    // 3. Tab to Browse Candidates
    await page.click('button:has-text("Browse Candidates")');
    const candTitle = page.locator('h2:has-text("Browse Available Candidates")');
    await expect(candTitle).toBeVisible();

    // Verify candidates are listed (seeded list has Arjun Mehta)
    const firstCandCard = page.locator('h4:has-text("Arjun")').first();
    await expect(firstCandCard).toBeVisible();

    // 4. Click Candidate Details for Arjun
    const card = page.locator('div.bg-white:has-text("Arjun")').first();
    const viewDetailBtn = card.locator('button:has-text("View Profile Details")');
    await viewDetailBtn.click();

    // Validate details side drawer
    const drawerTitle = page.locator('h3:has-text("Arjun")').first();
    await expect(drawerTitle).toBeVisible();

    // Fill match request notes and submit
    await page.fill('textarea[placeholder*="Add request notes"]', 'We are looking for a pediatric specialist for 6 months contract.');
    await page.click('button:has-text("Submit Match Request")');

    // Confirm request success alert
    const successMsg = page.locator('div:has-text("Match request has been recorded")').first();
    await expect(successMsg).toBeVisible({ timeout: 10000 });

    // 5. Tab to My Requests
    await page.click('button:has-text("My Requests")');
    const requestRow = page.locator('td:has-text("Arjun")').first();
    await expect(requestRow).toBeVisible();

    // 6. Tab to Company Profile and update details
    await page.click('button:has-text("Company Profile")');
    
    // Clear and fill company name
    const companyInput = page.locator('label:has-text("Company Name") + div input');
    await companyInput.fill('Daniel Renamed Corp');
    await page.click('button:has-text("Save Profile Details")');

    // Confirm profile saved alert
    const profileSuccessMsg = page.locator('div:has-text("updated successfully")').first();
    await expect(profileSuccessMsg).toBeVisible();

    // 7. Log out
    await page.click('button:has-text("Log Out")');
    await expect(page).toHaveURL('/partner/login', { timeout: 10000 });

    // 8. Try direct dashboard navigation while logged out
    await page.goto('/partner/dashboard');
    // Verify redirected back to Login page
    await expect(page).toHaveURL('/partner/login', { timeout: 10000 });
  });
});
