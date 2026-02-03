import { test, expect } from '@playwright/test';
import path from 'path';

const BASE = process.env.BASE_URL || 'http://localhost:5000';

async function waitForServer(url: string, tries = 20, delay = 500) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch (err) {
      // ignore
    }
    await new Promise((r) => setTimeout(r, delay));
  }
  throw new Error(`Server not responding at ${url}`);
}

const SEARCH_INPUT = 'input[aria-label="Search experts by name, title, skills or OXID"]';

test.describe('Home search', () => {
  test.beforeEach(async () => {
    await waitForServer(BASE);
  });

  test('finds expert by full name', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.fill(SEARCH_INPUT, 'Elena');
    // ensure the name appears in results
    await expect(page.locator('text=Dr. Elena Rostova')).toBeVisible();
  });

  test('finds expert by OXID numeric partial', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.fill(SEARCH_INPUT, '839210');
    await expect(page.locator('text=OX-839210')).toBeVisible();
  });

  test('finds expert by OXID full string', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.fill(SEARCH_INPUT, 'OX-294812');
    await expect(page.locator('text=Marcus Chen')).toBeVisible();
  });
});