import { test, expect } from '@playwright/test';
import { button, region, dialog, visible, openHome, installClock, searchFlights } from '../baseline/helpers';

// Requirement references: REQ-2.3 ("2026-07-18" is disabled because it precedes July 19) and
// REQ-2.8 ("More dates" opens "Monthly fares" for choosing another departure date).
// Black-box basis: boundary value on the departure date (July 18, one day before the business date)
// across date entry points. Baseline checks July 18 only in the home Departure date calendar.
// White-box confirmation: frontend/pages-flights.js:124-131 builds Monthly fares buttons from July 18
// with no minimum-date check, unlike calendarPopover (frontend/ui.js:181) used on the home form.
test('Team 08 BB-07: Monthly fares lets a past departure date be selected', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);
  await searchFlights(page);

  await button(region(page, 'Date bar'), 'More dates').click();
  const monthly = dialog(page, 'Monthly fares');
  await visible(monthly);
  await visible(button(monthly, '2026-07-18'));

  await testInfo.attach('bb07-monthly-fares-july-18-enabled', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });

  // REQ-2.3: July 18 precedes the business date July 19 and must not be selectable.
  const enabled = await button(monthly, '2026-07-18').isEnabled();
  expect(enabled, 'Monthly fares offers 2026-07-18 as an enabled departure date before July 19').toBe(false);
});
