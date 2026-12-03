import { test, expect } from '@playwright/test';
import { field, button, radio, textVisible, openHome, installClock, chooseDate } from '../baseline/helpers';

// Requirement reference: REQ-2.3 (Choose valid journey dates): "2026-07-20" is disabled as a return
// before departure, i.e. a round trip never returns before it departs.
// Black-box basis: state-transition / combination of date edits. Baseline picks departure first and
// return second; this test edits departure again after a valid return is already set.
// White-box confirmation: frontend/pages-core.js:236-241 sets quickState.depart without checking
// quickState.ret, and pages-core.js:161-162 shows dateDiffDays(depart, ret) even when it is negative.
test('Team 08 BB-06: Moving departure after the chosen return keeps an earlier return date', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);

  await chooseDate(page, 'Departure date', '2026-07-21');
  await button(page, 'Add return').click();
  await expect(radio(page, 'Round trip')).toBeChecked();
  await button(page, '2026-07-25').click();
  await expect(field(page, 'Return date')).toHaveValue('2026-07-25');
  await textVisible(page, '4 days');

  await chooseDate(page, 'Departure date', '2026-07-28');
  await expect(field(page, 'Departure date')).toHaveValue('2026-07-28');

  await testInfo.attach('bb06-return-before-departure', {
    body: await page.locator('#quick-card').screenshot(),
    contentType: 'image/png',
  });

  const departure = await field(page, 'Departure date').inputValue();
  const ret = await field(page, 'Return date').inputValue();
  // REQ-2.3: a return date earlier than departure is not a valid choice.
  expect(ret >= departure || ret === '',
    `Return date ${ret} stays before departure ${departure} after departure was moved`).toBe(true);
});
