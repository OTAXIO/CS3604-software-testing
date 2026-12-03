import { test, expect } from '@playwright/test';
import {
  button, dialog, region, heading, visible, openHome, installClock,
  loginOwner, openBooking, submitBooking,
} from '../baseline/helpers';

// Requirement references: REQ-4.1, REQ-4.7, REQ-3.8.
// White-box basis: Access-control path analysis in `backend/app.py`:
// - `orders.create` (line 524) stores `owner_id = NULL` for guest orders without binding session_id.
// - `can_access_order` (lines 266-271) executes `if row["owner_id"] is None: return True`,
//   granting ANY authenticated user full read, pay, and cancel access to another visitor's guest order.
test('Team 08 WB-05: Unrelated signed-in account can view and cancel a guest order via direct URL', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);

  let guestOrderNumber = '';

  await test.step('Create a guest (signed-out) booking and capture the generated order number', async () => {
    await openBooking(page);
    await submitBooking(page);
    await heading(page, 'Payment');
    const url = page.url();
    const match = url.match(/\/payment\/(CTRIP\d+)/);
    expect(match, `Expected guest order number in URL ${url}`).toBeTruthy();
    guestOrderNumber = match![1];
  });

  await test.step('Sign in as unrelated account profile_read (owns 0 orders) and open the guest order detail URL', async () => {
    await openHome(page);
    await loginOwner(page, 'profile_read');
    await page.goto(`/#/orders/${encodeURIComponent(guestOrderNumber)}`);
    await heading(page, 'Order details');
    await testInfo.attach('wb05-other-account-reads-guest-order', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Assert unrelated account is denied access instead of viewing and cancelling the guest order', async () => {
    const cancelBtn = button(page, 'Cancel order');
    const exposedDetails = await cancelBtn.isVisible();
    if (exposedDetails) {
      await cancelBtn.click();
      await button(dialog(page, 'Cancel order'), 'Confirm cancellation').click();
      await expect(region(page, 'Payment status')).toContainText('Closed');
      await testInfo.attach('wb05-other-account-cancelled-guest-order', {
        body: await page.screenshot({ fullPage: true }),
        contentType: 'image/png',
      });
    }
    expect(
      exposedDetails,
      `Unrelated signed-in account profile_read accessed and cancelled guest order ${guestOrderNumber}`,
    ).toBe(false);
    await visible(page.getByRole('alert'));
  });
});
