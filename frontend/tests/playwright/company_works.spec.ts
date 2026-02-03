import { test, expect } from '@playwright/test';
import fs from 'fs';

const tinyPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMBAf4X6ygAAAAASUVORK5CYII=',
  'base64'
);

function uniqueEmail() { return `company+${Date.now()}@example.com`; }

test('company can add a work and public listing shows it', async ({ page, baseURL, context }) => {
  const email = uniqueEmail();

  // Register a company using the API (ensures user_role=company and session kept in the same request context)
  const reg = await page.request.post(`${baseURL}/api/auth/register`, { data: { name: 'Playwright Co', email, title: 'Play Company', password: 'pw', user_role: 'company' } });
  expect(reg.status()).toBe(201);

  // Create a new work via the same request context using multipart
  const postRes = await page.request.post(`${baseURL}/api/companies/me/works`, {
    multipart: {
      title: 'New Bridge',
      description: 'Built a new pedestrian bridge',
      image: { name: 'fixture.png', mimeType: 'image/png', buffer: tinyPng }
    }
  });
  expect(postRes.status()).toBe(201);
  const body = await postRes.json();
  const companyId = body.company_id;

  // Visit public listing
  await page.goto(`/companies/${companyId}/works`);
  await expect(page.locator('text=New Bridge')).toBeVisible();
});