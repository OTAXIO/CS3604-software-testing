import { test, expect } from '@playwright/test';
import {
  field, button, region, checkbox, heading, alertText, openHome, installClock,
  loginOwner, openBooking,
} from '../baseline/helpers';

// Requirement references: REQ-3.2, REQ-3.3, REQ-3.11.
// White-box basis: Branch / condition coverage on `frontend/pages-flights.js`:
// - Line 518: `if (!booking.frequent.size)` short-circuits ad hoc passenger validation whenever
//   at least one frequent passenger checkbox is checked.
// - Line 297 (`count()`) and line 535 (`passengers`) ignore the ad hoc passenger completely.
// As a result, even while "Enter a valid ID number" is actively displayed for the filled ad hoc
// passenger, clicking "Submit order" bypasses validation, drops the second passenger, and creates an order.
test('Team 08 WB-03: Selecting a frequent passenger short-circuits invalid ad hoc ID validation and drops passenger', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);

  await test.step('Sign in as user, select frequent passenger Zhang San, and fill invalid ad hoc passenger', async () => {
    await loginOwner(page, 'user');
    await openBooking(page);
    await checkbox(region(page, 'Frequent passengers'), 'Zhang San').check();
    await field(region(page, 'Passenger details'), 'Full name').fill('Wang Wu');
    await field(region(page, 'Passenger details'), 'ID number').fill('123');
    await field(page, 'Contact mobile').focus();
    await alertText(region(page, 'Passenger details'), 'Enter a valid ID number');
    await page.evaluate(() => window.scrollTo(0, 0));
    await testInfo.attach('wb03-booking-with-visible-id-alert', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Check booking terms and click Submit order while ID validation error is visible', async () => {
    await checkbox(page, 'Agree to booking terms').check();
    await button(page, 'Submit order').click();
    await expect(
      page.getByRole('heading', { name: 'Payment', exact: true }).or(page.locator('#submit-alert-host [role="alert"]')),
    ).toBeVisible();
    await testInfo.attach('wb03-bypassed-to-payment-page', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Assert submission is blocked and Book flight stays open instead of opening Payment', async () => {
    await expect(
      page.getByRole('heading', { name: 'Payment', exact: true }),
      'Order submission bypassed the visible invalid-ID error and opened Payment',
    ).toHaveCount(0);
    await heading(page, 'Book flight');
  });
});
