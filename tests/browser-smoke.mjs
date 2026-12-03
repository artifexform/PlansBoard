import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, timezoneId: 'Asia/Vladivostok', serviceWorkers: 'block' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  await page.addInitScript(() => {
    localStorage.setItem('milana_life_space_v2', JSON.stringify({
      genealogyVersion: 2,
      genealogy: { me: { name: 'Тестовый профиль' }, parents: [], paternal: [], maternal: [], unconfirmed: [], lazarevBranch: [], dna: {} },
      about: { careerProfile: 'Сохранённый профиль' },
      health: { medicalArchive: [] },
      financeConfig: { openingBalance: 12345, savingsPots: [] },
      transactions: [{ id: 'test-transaction', type: 'income', amount: 500, category: 'Тест', date: '2026-12-01' }],
      events: [],
      journal: [],
      wishes: [],
      quickTasks: [],
      notes: [],
      wheelScores: {},
      wheelHistory: [],
      branches: [{ id: 'test-goal', title: 'Проверочная цель', sphere: 'career', items: [{ title: 'Этап цели', done: false, subtasks: [{ title: 'Подзадача цели', done: false }] }] }],
      projects: { active: [], inDevelopment: [], onHold: [], completed: [] }
    }));
  });
  await page.route('**/geocoding-api.open-meteo.com/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ results: [] }) }));
  await page.route('**/api.open-meteo.com/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ current: { temperature_2m: 18, weather_code: 0, pressure_msl: 1012 }, hourly: { time: [], pressure_msl: [], wind_speed_10m: [], relative_humidity_2m: [], cloud_cover: [] }, daily: { time: [], sunrise: [], sunset: [] } }) }));
  await page.route('**/cbr-xml-daily.ru/**', route => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ Valute: {}, Date: '2026-12-02' }) }));
  await page.route('**/api.swpc.noaa.gov/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ time_tag: '2026-12-02T00:00:00Z', kp_index: 2 }]) }));

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.locator('#page-overview').waitFor({ state: 'visible' });
  await page.waitForFunction(() => window.lifeSpaceActions?.setGoalArchived && document.getElementById('mindMapBranches'));

  const nav = page.locator('.sidebar-navigation .nav button[data-page]');
  const targets = await nav.evaluateAll(buttons => buttons.map(button => button.dataset.page));
  if (JSON.stringify(targets) !== JSON.stringify(['overview','map','calendar','finance','notes','journal','about'])) throw new Error('Compact navigation must contain the four main sections');
  if (await page.locator('#page-stats,#page-archive').count() !== 2) throw new Error('Statistics and archive sections should remain available in the current app');
  if (await page.locator('#diagnostic-version-banner').count() !== 0) throw new Error('Diagnostic banner must not overlay the normal home page');

  await page.evaluate(() => window.goto('map'));
  await page.locator('#sectionModal[open]').waitFor({ state: 'visible' });
  await page.locator('#page-map').waitFor({ state: 'visible' });
  await page.locator('#mindMapBranches').waitFor({ state: 'visible' });
  const goalCard = page.locator('.mind-goal-card').filter({ hasText: 'Проверочная цель' });
  await goalCard.waitFor({ state: 'visible' });
  await goalCard.locator('[data-mind-toggle]').click();
  await goalCard.locator('input[data-mind-task]').check();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').branches?.[0]?.items?.[0]?.done === true);
  await goalCard.locator('input[data-mind-subtask]').check();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').branches?.[0]?.items?.[0]?.subtasks?.[0]?.done === true);
  await goalCard.getByText('Завершена').waitFor({ state: 'visible' });

  const archived = await page.evaluate(() => window.lifeSpaceActions.setGoalArchived('test-goal', true));
  if (!archived) throw new Error('Goal archive API should archive a goal without losing its tasks');
  await goalCard.waitFor({ state: 'detached' });
  const archivedState = await page.evaluate(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').branches?.find(goal => goal.id === 'test-goal'));
  if (!archivedState?.archived || !archivedState.items?.[0]?.done || !archivedState.items?.[0]?.subtasks?.[0]?.done) throw new Error('Archiving must preserve completed task and subtask data');
  const restored = await page.evaluate(() => window.lifeSpaceActions.setGoalArchived('test-goal', false));
  if (!restored) throw new Error('Goal restore API should restore the saved goal');
  await goalCard.waitFor({ state: 'visible' });

  await page.evaluate(() => window.goto('overview'));
  const quickNoteText = 'Проверка быстрой заметки';
  await page.locator('#quickAdd').click();
  await page.locator('#headerNotesDialog[open]').waitFor({ state: 'visible' });
  await page.locator('#headerQuickNoteText').fill(quickNoteText);
  await page.locator('#headerQuickNoteForm button[type="submit"]').click();
  await page.waitForFunction(text => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').notes?.some(note => note.text === text), quickNoteText);

  await page.locator('#headerNotesBtn').click();
  await page.locator('#headerNotesDialog[open]').waitFor({ state: 'visible' });
  await page.locator('#headerNotesDialog button[aria-label="Закрыть"]').click();
  await page.locator('#headerExpenseBtn').click();
  await page.locator('#headerExpenseDialog[open]').waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.activeElement?.id === 'headerQuickExpenseAmount', null, { timeout: 5000 });

  await page.goto('http://127.0.0.1:4173/diagnostic.html?test=1', { waitUntil: 'domcontentloaded' });
  await page.locator('#diagnosticResult').waitFor({ state: 'visible' });
  await page.waitForFunction(() => ['pass','fail'].includes(document.getElementById('diagnosticResult')?.dataset.status), null, { timeout: 15000 });
  if (await page.locator('#diagnosticResult').getAttribute('data-status') !== 'pass') throw new Error('Diagnostic checks failed: ' + await page.locator('#diagnosticResult').textContent() + ' | ' + await page.locator('#diagnosticChecks').textContent());
  if (!(await page.locator('#diagnosticResult').textContent()).includes('КОМПАКТНАЯ ВЕРСИЯ ПОДТВЕРЖДЕНА!')) throw new Error('Live diagnostic must confirm the new HTML and renderer');

  if (errors.length) throw new Error('Browser errors: ' + errors.join('\n'));
  console.log('PASS: compact navigation, legacy markup removal, goal grid task/subtask completion, archive/restore data preservation, quick task capture, notes/finance shortcuts, and live deployment diagnostic.');
} finally {
  await context.close();
  await browser.close();
}
