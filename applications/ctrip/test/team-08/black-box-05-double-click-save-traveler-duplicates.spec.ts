import { test, expect } from '@playwright/test';
import { button, field, region, record, records, visible, openHome, installClock, isolatedName, openCommon, IDS } from '../baseline/helpers';

// Requirement references: REQ-5.3 (Save a reusable traveler), REQ-5.16 (Find a traveler created
// in the current session): "Exactly one record per business identity appears in the named list region."
// Black-box basis: equivalence partitioning on how Save traveler is activated. Baseline saves with a
// single click; this test covers a double-click on the same form submission.
// White-box confirmation: frontend/pages-account.js:188-199 neither disables Save traveler nor guards
// re-entry while personal.add_traveler is pending; backend/app.py:414-420 inserts without any
// same-owner name/ID check, so each click becomes a new row.
test('Team 08 BB-05: Double-clicking Save traveler creates two records for one traveler', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);
  await openCommon(page, 'traveler_create', 'Travelers');
  const name = isolatedName('Wang Wu', testInfo);
  const list = region(page, 'Traveler list');

  await button(page, 'Add traveler').click();
  await field(region(page, 'Add traveler'), 'Full name').fill(name);
  await field(region(page, 'Add traveler'), 'ID number').fill(IDS[0]);
  await button(region(page, 'Add traveler'), 'Save traveler').dblclick();
  await visible(record(list, name).first());

  // REQ-5.3: the saved traveler persists after reload; REQ-5.16: exact-name search finds it.
  await page.reload();
  await field(page, 'Traveler name').fill(name);
  await button(page, 'Search travelers').click();
  await visible(record(list, name).first());

  await testInfo.attach('bb05-duplicate-travelers-after-double-click', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });

  const count = await records(list).count();
  expect(count, `Expected exactly 1 record for "${name}" after one save, found ${count}`).toBe(1);
});
