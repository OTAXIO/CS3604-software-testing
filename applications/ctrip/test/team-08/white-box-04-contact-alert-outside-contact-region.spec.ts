import { test, expect } from '@playwright/test';
import { field, button, checkbox, region, heading, openHome, installClock, loginOwner, openBooking, IDS } from '../baseline/helpers';

// Requirement reference: REQ-3.5 (Confirm booking contact mobile) and the REQ-3 group note
// "Contact information is the booking contact-validation region".
// White-box basis: branch coverage of submitBooking in frontend/pages-flights.js. The invalid-contact
// branch (pages-flights.js:527-529) writes its alert to #submit-alert-host (line 391, outside any
// named region), while #contact-error-host inside Contact information (line 368) is never written.
// The ID branch (lines 520-524) writes to #id-error-host inside Passenger details, for comparison.
test('Team 08 WB-04: Invalid contact mobile alert is shown outside the Contact information region', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);
  await loginOwner(page, 'user');
  await openBooking(page);

  await field(region(page, 'Passenger details'), 'Full name').fill('Wang Wu');
  await field(region(page, 'Passenger details'), 'ID number').fill(IDS[0]);
  await field(page, 'Contact mobile').fill('123');
  await checkbox(page, 'Agree to booking terms').check();
  await button(page, 'Submit order').click();

  // The contact branch did run: the order is blocked and the contact message is on the page.
  const message = page.getByRole('alert').filter({ hasText: 'Enter a valid contact mobile number' });
  await expect(message).toBeVisible();
  await heading(page, 'Book flight');

  await testInfo.attach('wb04-invalid-contact-alert-location', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });

  // REQ-3: Contact information is the booking contact-validation region.
  await expect(region(page, 'Contact information'), 'contact validation alert should be inside Contact information')
    .toContainText('Enter a valid contact mobile number', { timeout: 5000 });
  await expect(region(page, 'Passenger details')).not.toContainText('Enter a valid contact mobile number');
});
