import { test, expect } from '@playwright/test';
import {
  field, button, region, checkbox, record, visible, openHome, installClock,
  isolatedName, openCommon,
} from '../baseline/helpers';

// Requirement references: REQ-5.7.
// Black-box basis: State transition / business invariant — adding a second default contact
// on an account that already has a default contact should replace the previous default rather
// than leaving multiple simultaneous Default contacts.
// White-box confirmation: backend/app.py:431-439 inserts is_default=1 without resetting existing rows.
test('Team 08 BB-03: Adding a second default contact leaves multiple contacts marked Default', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);

  const newContact = isolatedName('Wang Wu', testInfo);

  await test.step('Open Contacts for contact_search who already has default contact Zhang San', async () => {
    await openCommon(page, 'contact_search', 'Contacts');
    await visible(record(region(page, 'Contact list'), 'Zhang San'));
    await expect(record(region(page, 'Contact list'), 'Zhang San')).toContainText('Default');
  });

  await test.step('Create a second contact with Default contact checked and reload', async () => {
    await button(page, 'Add contact').click();
    const form = region(page, 'Add contact');
    await field(form, 'Contact name').fill(newContact);
    await field(form, 'Mobile number').fill('13800000088');
    await field(form, 'Email').fill('wang.wu.default@example.com');
    await checkbox(form, 'Default contact').check();
    await button(form, 'Save contact').click();
    await visible(record(region(page, 'Contact list'), newContact));
    await page.reload();
    await visible(record(region(page, 'Contact list'), newContact));
    await testInfo.attach('bb03-multiple-default-contacts', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Assert only one contact in the account is marked Default', async () => {
    const defaultBadges = region(page, 'Contact list').locator('.pill', { hasText: /^Default$/ });
    const count = await defaultBadges.count();
    expect(
      count,
      `Expected exactly 1 default contact after designating "${newContact}" as default, but found ${count} simultaneous Default contacts`,
    ).toBe(1);
    await expect(record(region(page, 'Contact list'), 'Zhang San')).not.toContainText('Default');
  });
});
