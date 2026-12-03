import { test, expect } from '@playwright/test';
import {
  field, button, flight, heading, openHome, installClock, searchFlights,
} from '../baseline/helpers';

// Requirement references: REQ-2.5, REQ-2.7, REQ-2.12.
// Black-box basis: Equivalence partitioning on Cabin class (Business instead of default Economy),
// verifying end-to-end preference retention from search -> flight results -> Book flight.
// White-box confirmation: frontend/pages-flights.js:237, 258, 308 hardcode 'Economy' fare/cabin.
test('Team 08 BB-02: Selected Business cabin class is overwritten with Economy on booking page', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);

  await test.step('Search Chengdu-Guangzhou on 2026-07-21 with Business cabin class', async () => {
    await field(page, 'Cabin class').selectOption({ label: 'Business' });
    await searchFlights(page, 'Chengdu', 'Guangzhou', '2026-07-21');
    await heading(page, 'Flight results');
    await expect(page.locator('.page-subtitle')).toContainText('Business');
    await expect(field(page, 'Cabin class')).toHaveValue('Business');
  });

  await test.step('Expand fares for JD5162 and click Book', async () => {
    const jd = flight(page, 'JD5162');
    await button(jd, 'Show fares').click();
    await testInfo.attach('bb02-results-business-shows-only-economy', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
    await button(jd, 'Book').click();
    await heading(page, 'Book flight');
    await testInfo.attach('bb02-booking-cabin-overwritten-economy', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Assert booking URL and summary retain the selected Business cabin', async () => {
    const subtitle = (await page.locator('.page-subtitle').innerText()).trim();
    const url = page.url();
    expect(
      url,
      `Expected booking route to keep cabin=Business, got ${url}`,
    ).toContain('cabin=Business');
    expect(
      subtitle,
      `Expected Book flight summary to preserve "Business", got "${subtitle}"`,
    ).toContain('Business');
  });
});
