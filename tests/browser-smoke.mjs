import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const pageErrors = [];

page.on('pageerror', error => pageErrors.push(error.message));

async function assertSidebarLayout(viewport, mode) {
  await page.setViewportSize(viewport);
  const icons = page.locator('.nav button[data-page] .ico');
  const iconImages = page.locator('.nav button[data-page] .ico img');
  const dividers = page.locator('.nav-divider');

  const iconCount = await icons.count();
  if (iconCount !== 11) {
    throw new Error(`Expected 11 sidebar icon containers in ${mode}, found ${iconCount}`);
  }

  for (let index = 0; index < iconCount; index += 1) {
    const box = await icons.nth(index).boundingBox();
    if (!box || Math.abs(box.width - 34) > 1 || Math.abs(box.height - 34) > 1) {
      throw new Error(`Sidebar icon ${index + 1} is not 34×34 in ${mode}: ${JSON.stringify(box)}`);
    }
    const style = await icons.nth(index).evaluate(element => {
      const css = getComputedStyle(element);
      return { display: css.display, overflow: css.overflow, radius: css.borderRadius };
    });
    if (!['flex', 'inline-flex'].includes(style.display) || style.overflow !== 'visible' || style.radius !== '0px') {
      throw new Error(`Incorrect icon container styles in ${mode}: ${JSON.stringify(style)}`);
    }
  }

  const imageCount = await iconImages.count();
  for (let index = 0; index < imageCount; index += 1) {
    const result = await iconImages.nth(index).evaluate(img => ({
      loaded: img.complete && img.naturalWidth > 0,
      width: getComputedStyle(img).width,
      height: getComputedStyle(img).height,
      objectFit: getComputedStyle(img).objectFit
    }));
    if (!result.loaded || result.width !== '34px' || result.height !== '34px' || result.objectFit !== 'contain') {
      throw new Error(`Sidebar image ${index + 1} failed in ${mode}: ${JSON.stringify(result)}`);
    }
  }

  if (await dividers.count() !== 2) {
    throw new Error(`Expected two sidebar dividers in ${mode}`);
  }
  for (let index = 0; index < 2; index += 1) {
    const divider = dividers.nth(index);
    if ((await divider.locator('img').count()) !== 0) {
      throw new Error(`Divider ${index + 1} still contains an image in ${mode}`);
    }
    const box = await divider.boundingBox();
    if (!box || (mode === 'desktop' && (box.height < 0.5 || box.width < 20)) ||
        (mode === 'mobile' && (box.width < 0.5 || box.height < 30))) {
      throw new Error(`Divider geometry is invalid in ${mode}: ${JSON.stringify(box)}`);
    }
  }
}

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

    const activeCount = await page.locator('.nav button.active').count();
    if (activeCount !== 1) {
      throw new Error(`Expected one active navigation button after opening "${target}", found ${activeCount}`);
    }
  }

  await page.locator('#homeLogo').click();
  await page.locator('#smartDailyContext').waitFor({ state: 'visible' });
  await page.locator('#smartFocusBlock').waitFor({ state: 'visible' });

  // Verify a user-created task survives reload and backup export/import.
  const taskTitle = `Проверка сохранения ${Date.now()}`;
  await page.locator('#smartQuickTaskInput').fill(taskTitle);
  await page.locator('#smartQuickTaskForm button[type="submit"]').click();
  await page.locator('#smartFocusList').getByText(taskTitle, { exact: true }).waitFor({ state: 'visible' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#smartFocusList').getByText(taskTitle, { exact: true }).waitFor({ state: 'visible' });

  const exportPromise = page.waitForEvent('download');
  await page.locator('#exportBtn').click();
  const backupDownload = await exportPromise;
  if (backupDownload.suggestedFilename() !== 'milana-life-space-backup.json') {
    throw new Error(`Unexpected backup filename: ${backupDownload.suggestedFilename()}`);
  }
  const backupPath = await backupDownload.path();
  if (!backupPath) throw new Error('Backup export did not produce a downloadable file');
  const backup = JSON.parse(await readFile(backupPath, 'utf8'));
  if (!backup.quickTasks?.some(task => task.title === taskTitle)) {
    throw new Error('Exported backup does not contain the saved quick task');
  }

  const importedTaskTitle = `Проверка импорта ${Date.now()}`;
  backup.quickTasks.push({ id: `import-${Date.now()}`, title: importedTaskTitle, done: false, createdAt: Date.now() });
  await page.locator('#fileInput').setInputFiles({
    name: 'life-space-test-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await page.locator('#smartFocusList').getByText(importedTaskTitle, { exact: true }).waitFor({ state: 'visible' });

  // A failed storage write must not replace the current in-memory state.
  const rejectedTaskTitle = `Импорт без сохранения ${Date.now()}`;
  backup.quickTasks.push({ id: `rejected-${Date.now()}`, title: rejectedTaskTitle, done: false, createdAt: Date.now() });
  await page.evaluate(() => {
    window.__originalStorageSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function () { throw new DOMException('Storage blocked for test', 'QuotaExceededError'); };
  });
  await page.locator('#fileInput').setInputFiles({
    name: 'life-space-unsavable-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await page.locator('#smartFocusList').getByText(importedTaskTitle, { exact: true }).waitFor({ state: 'visible' });
  if (await page.locator('#smartFocusList').getByText(rejectedTaskTitle, { exact: true }).count()) {
    throw new Error('Unsaveable import replaced the current in-memory state');
  }
  await page.evaluate(() => {
    Storage.prototype.setItem = window.__originalStorageSetItem;
    delete window.__originalStorageSetItem;
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#smartFocusList').getByText(importedTaskTitle, { exact: true }).waitFor({ state: 'visible' });



  await page.locator('.nav button[data-page="about"]:not([data-tab])').click();
  await page.locator('[data-about="journal-tab"]').click();
  await page.locator('#about-journal-tab').waitFor({ state: 'visible' });
  const firstSector = page.locator('#lifeWheel [data-sphere]').first();
  if (!(await firstSector.count())) throw new Error('Wheel sectors were not rendered');
  await firstSector.click();
  await page.locator('#sphereDetailPanel').waitFor({ state: 'visible' });
  if (!(await page.locator('#sphereDetailContent input[type="range"]').count())) throw new Error('Wheel score slider was not rendered');
  await page.locator('#sphereDetailClose').click();
  await page.locator('#sphereDetailPanel').waitFor({ state: 'hidden' });
  await page.locator('#journalInput').fill('Автоматическая проверка сохранения записи.');
  await page.locator('#saveJournal').click();
  await page.locator('#journalList .journal-entry').first().waitFor({ state: 'attached' });
  await page.locator('.journal-history-card summary').click();
  await page.locator('#journalList .journal-entry').first().waitFor({ state: 'visible' });
  await page.locator('#journalInsights').waitFor({ state: 'visible' });
  const insightText = await page.locator('#journalInsights').innerText();
  if (!insightText.includes('Аналитика включится') && !insightText.includes('среднего')) throw new Error('Journal insights did not render expected analytics text');

  await assertSidebarLayout({ width: 1440, height: 1000 }, 'desktop');
  await assertSidebarLayout({ width: 390, height: 844 }, 'mobile');

  if (pageErrors.length) {
    throw new Error(`Uncaught browser errors:\n${pageErrors.join('\n')}`);
  }

  console.log('PASS: navigation, Overview, quick-task persistence across reload, JSON backup export/import and failed-import rollback, icon loading and 34×34 geometry, clean dividers, desktop/mobile sidebar layout; no uncaught page errors.');
} finally {
  await context.close();
  await browser.close();
}
