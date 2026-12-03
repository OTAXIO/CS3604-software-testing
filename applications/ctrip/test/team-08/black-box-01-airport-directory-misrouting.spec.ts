import { test, expect } from '@playwright/test';
import {
  button, action, region, tab, heading, openHome, installClock, openAirport,
} from '../baseline/helpers';

// Requirement references: REQ-9.2, REQ-9.3, REQ-9.4.
// Black-box basis: Equivalence partitioning across domestic ('C' -> Chongqing/Changchun)
// and international/HMT (Tokyo Narita / Singapore Changi) airport directory links.
// White-box confirmation: frontend/pages-services.js:313, 319-323 hardcode Chongqing/Changchun
// to 'beijing' and Tokyo Narita/Singapore Changi to 'hongkong'.
test('Team 08 BB-01: Airport directory links route Chongqing and Tokyo Narita to wrong airports', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);

  let chongqingHeading = '';
  let chongqingUrl = '';
  let tokyoHeading = '';
  let tokyoUrl = '';

  await test.step('Open Domestic airports initial C and click Chongqing', async () => {
    await openAirport(page);
    await button(region(page, 'Domestic airports'), 'C').click();
    await region(page, 'Domestic airports').getByRole('link', { name: 'Chongqing', exact: true }).click();
    await expect(region(page, 'Airport overview')).toBeVisible();
    chongqingHeading = (await page.locator('h1').innerText()).trim();
    chongqingUrl = page.url();
    await testInfo.attach('bb01-chongqing-misrouted', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Open International directory and click Tokyo Narita Airport', async () => {
    await page.getByRole('link', { name: 'Airport guide', exact: true }).click();
    await heading(page, 'Airport guide');
    await tab(page, 'International and Hong Kong, Macau, Taiwan airports').click();
    await region(page, 'International and Hong Kong, Macau, Taiwan airports')
      .getByRole('link', { name: 'Tokyo Narita Airport', exact: true })
      .click();
    await expect(region(page, 'Airport overview')).toBeVisible();
    tokyoHeading = (await page.locator('h1').innerText()).trim();
    tokyoUrl = page.url();
    await testInfo.attach('bb01-tokyo-misrouted', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  await test.step('Assert each directory link opens its own airport instead of Beijing/Hong Kong', async () => {
    expect(
      chongqingHeading,
      `Clicking "Chongqing" opened "${chongqingHeading}" at ${chongqingUrl} instead of a Chongqing airport`,
    ).toMatch(/Chongqing/i);
    expect(
      tokyoHeading,
      `Clicking "Tokyo Narita Airport" opened "${tokyoHeading}" at ${tokyoUrl} instead of Tokyo Narita Airport`,
    ).toMatch(/Tokyo|Narita/i);
  });
});
