import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();
const pageErrors = [];

page.on('pageerror', error => pageErrors.push(error.message));

try {
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.locator('.nav button[data-page]').first().waitFor();

  const navButtons = page.locator('.nav button[data-page]');
  const count = await navButtons.count();
  if (count !== 11) throw new Error(`Expected 11 navigation buttons, found ${count}`);

  for (let index = 0; index < count; index += 1) {
    const button = navButtons.nth(index);
    const target = await button.getAttribute('data-page');
    const targetPage = page.locator(`#page-${target}`);

    if (!(await targetPage.count())) {
      throw new Error(`Navigation target #page-${target} does not exist`);
    }

    await button.click();
    await targetPage.waitFor({ state: 'visible' });

    const activeButtons = page.locator('.nav button.active');
    const activeCount = await activeButtons.count();
    if (activeCount !== 1) {
      throw new Error(`Expected one active navigation button after opening "${target}", found ${activeCount}`);
    }
  }

  await page.locator('.nav button[data-page="overview"]').click();
  await page.locator('#smartDailyContext').waitFor({ state: 'visible' });
  await page.locator('#smartFocusBlock').waitFor({ state: 'visible' });

  if (pageErrors.length) {
    throw new Error(`Uncaught browser errors:\\n${pageErrors.join('\\n')}`);
  }

  console.log('PASS: 11 navigation destinations open; Overview context and focus blocks render; no uncaught page errors.');
} finally {
  await context.close();
  await browser.close();
}
