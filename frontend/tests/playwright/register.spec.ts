import { test, expect } from '@playwright/test';

// A small helper to create a unique email for each run
function uniqueEmail() {
  return `test+${Date.now()}@example.com`;
}

test.describe('Registration flow', () => {
  test('can register a new expert and land on dashboard', async ({ page, baseURL }) => {
    const email = uniqueEmail();

    // Navigate to the register page
    await page.goto('/register');

    // Fill the form
    await page.fill('input#name', 'Playwright Tester');
    await page.fill('input#email', email);
    await page.fill('input#title', 'Testing Specialist');
    await page.fill('input#password', 's3cur3P@ssw0rd');

    // Submit and wait for navigation to dashboard
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle' }),
      page.click('button:has-text("Get Certified")'),
    ]);

    // Expect we are on the dashboard and we see the user's OXID or profile area
    await expect(page).toHaveURL(/.*dashboard/);

    // Ensure the header contains OXID or profile name
    await expect(page.locator('text=Playwright Tester').first()).toBeVisible();

    // Also assert server session by calling /api/me and verifying email
    const me = await page.request.get(`${baseURL}/api/me`);
    const body = await me.json();
    expect(body).toBeTruthy();
    expect(body.email).toBe(email);
  });
});