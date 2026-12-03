import { test, expect } from '@playwright/test';
import {
  button, action, radio, region, tab, heading, visible, openHome, installClock,
  loginOwner, openBooking, submitBooking,
} from '../baseline/helpers';

// Requirement references: REQ-8.2, REQ-8.3, REQ-3.8, REQ-3.9.
// White-box basis: Cross-module data-flow analysis across backend/app.py:
// - `orders.create` (lines 519-532) leaves `voucher_status` NULL.
// - `orders.pay` (lines 543-545) updates payment_status/display_status/paid_at/payment_date
//   but never sets `voucher_status = 'None'` (unlike seed() line 225).
// - `vouchers.list` (lines 639-641) skips every row where `r["voucher_status"] is None`.
// As a result, every real newly booked and paid order disappears from Reimbursement vouchers -> Pending.
test('Team 08 WB-01: Newly paid flight order is missing from Pending reimbursement vouchers due to NULL voucher_status', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);

  let orderNumber = '';

  await test.step('Sign in as profile_read, book JD5162, and complete Alipay payment', async () => {
    await loginOwner(page, 'profile_read');
    await openBooking(page);
    await submitBooking(page);
    await heading(page, 'Payment');
    await radio(page, 'Alipay').check();
    await button(page, 'Pay now').click();
    await visible(page.getByRole('status').filter({ hasText: 'Payment successful' }));
    const sub = (await page.locator('.page-subtitle').innerText()).trim();
    const match = sub.match(/CTRIP\d+/);
    expect(match, `Expected order number in payment subtitle "${sub}"`).toBeTruthy();
    orderNumber = match![0];
    await testInfo.attach('wb01-paid-order-confirmation', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Navigate to Reimbursement vouchers -> Pending and inspect eligible orders', async () => {
    await action(page, 'More services').click();
    await action(page, 'Reimbursement vouchers').click();
    await heading(page, 'Reimbursement vouchers');
    await tab(page, 'Pending').click();
    await testInfo.attach('wb01-vouchers-pending-empty', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Assert the newly paid order appears in Pending vouchers', async () => {
    const pendingRegion = region(page, 'Pending vouchers');
    await expect(
      pendingRegion,
      `Newly paid order ${orderNumber} (paid on 2026-07-19, within 365 days) is missing from Pending vouchers`,
    ).toContainText(orderNumber);
  });
});
