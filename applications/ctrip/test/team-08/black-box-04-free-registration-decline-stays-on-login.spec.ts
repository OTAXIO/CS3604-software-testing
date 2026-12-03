import { test, expect } from '@playwright/test';
import { button, action, dialog, nav, heading, visible, openHome, installClock, openLogin } from '../baseline/helpers';

// Requirement reference: REQ-1.5 (Accept or decline registration agreements).
// Black-box basis: equivalence partitioning on the agreement entry point. Baseline declines only
// from Register navigation; this test declines from "Free registration" on password login.
// White-box confirmation: frontend/pages-core.js:355-357 passes onDecline: () => {} for this entry,
// while the Register page (pages-core.js:441-451) passes onDecline: () => go('/').
test('Team 08 BB-04: Declining the agreement from Free registration does not return to the homepage', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);
  await openLogin(page);
  await action(page, 'Free registration').click();

  const agreement = dialog(page, 'Registration agreement and privacy policy');
  await visible(agreement);
  await button(agreement, 'Decline').click();
  await expect(agreement).toHaveCount(0);

  await testInfo.attach('bb04-after-decline-from-free-registration', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });

  // REQ-1.5: Decline returns to the signed-out homepage without creating an account.
  await expect(page, 'Decline should return to the homepage route').toHaveURL(/\/(#\/?)?$/, { timeout: 5000 });
  await heading(page, 'Ctrip Travel');
  await visible(nav(page).getByRole('link', { name: 'Log in', exact: true }));
  await expect(action(page, 'My account')).toHaveCount(0);
});
