import { test, expect } from '@playwright/test';
import {
  field, button, action, checkbox, visible, heading, openHome, installClock,
  smsLoginForm, signedOut,
} from '../baseline/helpers';

// Requirement references: REQ-1.4, REQ-1.8, REQ-1.13.
// White-box basis: Authentication state-machine and session lifecycle analysis:
// - `backend/app.py:363-381` (`auth.login_sms`) never deletes the consumed row in `verify_codes`.
// - `backend/app.py:401-403` (`auth.logout`) deletes only from `sessions`, leaving `verify_codes` intact.
// - `backend/server.py:44,66` reuses the same `sid` cookie across logout and subsequent login attempts.
// Consequently, after logging out, a fresh SMS login attempt can authenticate with `123456`
// without ever clicking "Send code" in the current attempt.
test('Team 08 WB-02: Consumed SMS verification code stays valid after logout and bypasses Send code on new attempt', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);

  await test.step('Complete a normal SMS login with Send code and then log out', async () => {
    await smsLoginForm(page);
    await field(page, 'Mobile number').fill('13800000011');
    await button(page, 'Send code').click();
    await visible(action(page, 'Resend code'));
    await field(page, 'Verification code').fill('123456');
    await checkbox(page, 'Agree to terms').check();
    await button(page, 'Log in').click();
    await heading(page, 'Ctrip Travel');
    await visible(action(page, 'My account'));

    await button(page, 'My account').click();
    await page.getByRole('menuitem', { name: 'Log out', exact: true }).click();
    await signedOut(page);
  });

  await test.step('Start a brand-new SMS login attempt WITHOUT clicking Send code', async () => {
    await smsLoginForm(page);
    await visible(button(page, 'Send code'));
    await field(page, 'Mobile number').fill('13800000011');
    await field(page, 'Verification code').fill('123456');
    await checkbox(page, 'Agree to terms').check();
    await testInfo.attach('wb02-before-replay-without-send-code', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
    const loginRespPromise = page.waitForResponse(
      (res) => new URL(res.url()).pathname === '/api' && res.request().method() === 'POST',
    );
    await button(page, 'Log in').click();
    const loginResp = await loginRespPromise;
    await expect(action(page, 'My account').or(page.getByRole('alert'))).toBeVisible();
    await testInfo.attach('wb02-after-replay-logged-in', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
    expect(
      loginResp.status(),
      `Expected auth.login_sms without Send code after logout to be rejected (HTTP 400), got HTTP ${loginResp.status()}`,
    ).toBeGreaterThanOrEqual(400);
  });

  await test.step('Assert authentication is rejected when no code was sent in the current attempt', async () => {
    await expect(
      action(page, 'My account'),
      'SMS login succeeded in a new attempt after logout without clicking Send code',
    ).toHaveCount(0);
    await visible(page.getByRole('alert'));
  });
});
