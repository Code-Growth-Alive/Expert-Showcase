import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const BASE = process.env.BASE_URL || 'http://localhost:5000';
const outDir = path.resolve(process.cwd(), 'screenshots');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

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

test('capture home and expert profile screenshots', async ({ page }) => {
  await waitForServer(BASE);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('.container');
  await page.screenshot({ path: path.join(outDir, 'home.png'), fullPage: true });

  // navigate to first expert card
  const expertLink = await page.$('a[href^="/expert/"]');
  if (!expertLink) {
    throw new Error('No expert link found on Home page');
  }

  await expertLink.click();
  await page.waitForLoadState('networkidle');
  await page.waitForSelector('h1');
  await page.screenshot({ path: path.join(outDir, 'expert-profile.png'), fullPage: true });
});