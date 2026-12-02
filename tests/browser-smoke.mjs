import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, timezoneId: 'America/Los_Angeles' });
const localDate = async (offset = 0) => page.evaluate(days => { const date = new Date(); date.setDate(date.getDate() + days); return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-'); }, offset);
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

try {
  await page.addInitScript(() => {
    if (!localStorage.getItem('milana_life_space_v2')) localStorage.setItem('milana_life_space_v2', JSON.stringify({
      genealogyVersion: 2,
      genealogy: { me: { name: 'Тестовый профиль' }, parents: [], paternal: [], maternal: [], unconfirmed: [], lazarevBranch: [], dna: {} },
      about: { careerProfile: 'Сохранённый профиль' },
      health: { medicalArchive: [{ type: 'Тест', items: ['Запись сохранена'], date: '2026-12-01' }] },
      financeConfig: { openingBalance: 12345, savingsPots: [{ id: 'summary-test-pot', name: 'Проверочная копилка', balance: 3000 }] },
      transactions: [{ id: 'test-transaction', type: 'income', amount: 500, category: 'Тест', date: '2026-12-01' }],
      events: [{ id: 'test-rest-note', title: 'отдохнула', detail: 'Запись о восстановлении', date: '2026-12-02', allDay: true }],
      journal: [],
      wishes: ['Тестовое желание'],
      branches: [{ id: 'test-goal', title: 'Проверочная цель', sphere: 'career', items: [{ title: 'Этап цели', done: false, subtasks: [{ title: 'Подзадача цели', done: false }] }] }],
      projects: { active: [{ id: 'test-project', name: 'Проверочный проект', sphere: 'career', goalId: 'test-goal', nextStep: 'Проверить следующий шаг' }] }
    }));
  });
  await page.route('**/geocoding-api.open-meteo.com/**', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ results: [{ name: 'Тестовый город', country: 'Тест', latitude: 55.75, longitude: 37.61, timezone: 'Europe/Moscow' }] })
  }));
  await page.route('**/api.open-meteo.com/**', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({
      current: { temperature_2m: 18, weather_code: 0, pressure_msl: 1012 },
      hourly: { time: [], pressure_msl: [], wind_speed_10m: [], relative_humidity_2m: [], cloud_cover: [] },
      daily: { time: [], sunrise: [], sunset: [] }
    })
  }));
  await page.route('**/cbr-xml-daily.ru/**', route => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ Valute: {}, Date: '2026-12-02' }) }));
  await page.route('**/api.swpc.noaa.gov/**', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify([{ time_tag: '2026-12-02T00:00:00Z', kp_index: 2 }])
  }));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.locator('#page-overview').waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return !state.events?.some(item => item.id === 'test-rest-note') && state.journal?.some(item => item.migratedFromEventId === 'test-rest-note' && item.text.includes('Запись о восстановлении')) && Object.keys(localStorage).some(key => key.startsWith('milana_life_space_diary_event_migration_backup_v1_'));
  });

  const nav = page.locator('.sidebar-navigation .nav button[data-page]');
  const count = await nav.count();
  if (count !== 4) throw new Error(`Expected 4 compact navigation links, found ${count}`);

  const targets = await nav.evaluateAll(buttons => buttons.map(button => button.dataset.page));
  const expectedPrimary = ['overview','calendar','finance','about'];
  if (JSON.stringify(targets) !== JSON.stringify(expectedPrimary)) throw new Error(`Primary navigation order is incorrect: ${JSON.stringify(targets)}`);
  for (const target of targets) {
    await page.evaluate(target => window.goto(target), target);
    if (target === 'overview') {
      await page.locator('#page-overview').waitFor({ state: 'visible' });
      if (await page.locator('#sectionModal').evaluate(dialog => dialog.open)) throw new Error('Overview must remain the only always-visible page');
    } else {
      await page.locator('#sectionModal').waitFor({ state: 'visible' });
      await page.locator(`#page-${target}`).waitFor({ state: 'visible' });
      const inModal = await page.locator(`#page-${target}`).evaluate(element => element.parentElement?.id === 'sectionModalContent');
      if (!inModal) throw new Error(`Full section ${target} must open inside the shared modal`);
    }
  }

  await page.evaluate(() => window.goto('overview'));
  await page.locator('.header-profile').click();
  await page.evaluate(() => window.goto('about'));
  await page.locator('#page-about').waitFor({ state: 'visible' });
  for (const target of ['projects','relationships','health','inner']) {
    const aboutTab = page.locator(`#aboutTabs button[data-about="${target}"]`);
    await aboutTab.evaluate(element => element.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    const tabVisibility = await aboutTab.evaluate(element => {
      const rect = element.getBoundingClientRect(), tabs = document.getElementById('aboutTabs'), page = document.getElementById('page-about');
      return {display:getComputedStyle(element).display,visibility:getComputedStyle(element).visibility,hidden:element.hidden,rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},tabs:{display:getComputedStyle(tabs).display,visibility:getComputedStyle(tabs).visibility,hidden:tabs.hidden,rect:(()=>{const r=tabs.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})()},page:{display:getComputedStyle(page).display,visibility:getComputedStyle(page).visibility,active:page.classList.contains('active'),hidden:page.hidden}};
    });
    if(tabVisibility.display==='none'||tabVisibility.visibility!=='visible'||tabVisibility.hidden||!tabVisibility.rect.width||!tabVisibility.rect.height)throw new Error('Profile tab became hidden: '+target+' '+JSON.stringify(tabVisibility));
    await aboutTab.click();
    await page.locator(`#about-${target}`).waitFor({ state: 'visible' });
    if (await page.locator('.page.active').count() !== 1 || !(await page.locator('#page-about').isVisible())) throw new Error(`About tab did not open inside the profile: ${target}`);
  }

  await page.evaluate(() => window.goto('genealogy'));
  await page.locator('#sectionModal[open]').waitFor({ state: 'visible' });
  await page.locator('#page-genealogy').waitFor({ state: 'visible' });
  const genealogyInDedicatedModal = await page.locator('#page-genealogy').evaluate(element => element.parentElement?.id === 'sectionModalContent');
  if (!genealogyInDedicatedModal) throw new Error('Genealogy must open in its dedicated modal section');
  await page.evaluate(() => window.goto('overview'));

  await page.evaluate(() => window.goto('finance'));
  await page.locator('#financeHistory [data-year-toggle="2026"]').waitFor({ state: 'visible' });

  await page.evaluate(() => window.goto('overview'));
  await page.locator('.header-profile').click();
  await page.evaluate(() => window.goto('about'));
  const savedProfile = await page.locator('[data-about-field="careerProfile"]').inputValue();
  if (savedProfile !== 'Сохранённый профиль') throw new Error('Existing profile text was not restored into the editable profile');

  await page.evaluate(() => window.goto('overview'));
  await page.locator('.header-profile').click();
  await page.evaluate(() => window.goto('about'));
  await page.locator('#aboutTabs button[data-about="health"]').click();
  await page.locator('#page-health').waitFor({ state: 'visible' });
  await page.locator('[data-health-tab="vitamins"]').click();
  await page.locator('#healthVitaminName').fill('Тестовая добавка');
  await page.locator('#healthVitaminNote').fill('Тестовая личная запись');
  await page.locator('#healthVitaminForm button[type="submit"]').click();
  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return state.health?.vitamins?.some(item => item.name === 'Тестовая добавка');
  });
  await page.locator('[data-health-tab="archive"]').click();
  await page.locator('#healthMedicalArchive').getByText('Запись сохранена').waitFor({ state: 'visible' });
  await page.locator('[data-health-tab="practices"]').click();
  await page.locator('#healthPracticeName').fill('Тестовая практика');
  await page.locator('#healthPracticeForm button[type="submit"]').click();
  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return state.health?.practices?.some(item => item.name === 'Тестовая практика');
  });

  await page.locator('[data-health-tab="microbiota"]').click();
  await page.locator('#healthFoodForm [name="item"]').fill('Тестовый продукт');
  await page.locator('#healthFoodForm button[type="submit"]').click();
  await page.locator('#healthProbioticForm [name="strain"]').fill('Тестовый штамм');
  await page.locator('#healthProbioticForm [name="effect"]').fill('Личная заметка');
  await page.locator('#healthProbioticForm button[type="submit"]').click();
  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return state.health?.microbiota?.foods?.includes('Тестовый продукт') && state.health?.microbiota?.probiotics?.some(item => item.strain === 'Тестовый штамм');
  });

  await page.evaluate(() => window.goto('overview'));
  await page.locator('#smartTodayDate').waitFor({ state: 'visible' });
  await page.locator('#smartMoonPhase').waitFor({ state: 'visible' });
  await page.locator('#dashboardExpense').waitFor({ state: 'visible' });
  await page.locator('#dashboardLifeWheel').waitFor({ state: 'visible' });
  if (await page.locator('#dashboardLifeWheel').locator('path').count() < 8) throw new Error('Dashboard life wheel did not render');
  await page.locator('.overview-week-card').evaluate(details => { details.open = true; });
  await page.locator('#overviewWeekList').waitFor({ state: 'visible' });
  const overviewBalanceDigits = await page.locator('#dashboardBalance').textContent().then(value => value.replace(/\D/g, ''));
  if (overviewBalanceDigits !== '984500') throw new Error('Overview balance must match finance balance after excluding savings pots: ' + overviewBalanceDigits);
  if (await page.locator('#smartFocusList .smart-focus-item').count() > 3) throw new Error('Overview focus must show at most three tasks');
  const dayPlanTitle = `Проверка плана дня ${Date.now()}`;
  await page.locator('#smartQuickTaskInput').fill(dayPlanTitle);
  await page.locator('#smartQuickTaskForm button[type="submit"]').click();
  await page.waitForFunction(title => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.some(item => item.title === title && !item.dueDate), dayPlanTitle);
  await page.locator('#smartDayPlanList').getByText(dayPlanTitle).waitFor({ state: 'visible' });
  await page.locator('#quickAdd').click();
  if (!await page.locator('#headerQuickAddDialog').evaluate(dialog => dialog.open)) throw new Error('Global add button did not open quick-capture dialog');
  const quickInputFocused = await page.locator('#headerQuickAddText').evaluate(el => document.activeElement === el);
  if (!quickInputFocused) throw new Error('Quick-capture dialog did not focus its input');
  const task = `Проверка быстрого захвата ${Date.now()}`;
  await page.locator('#headerQuickAddText').fill(task);
  await page.locator('#headerQuickAddType').selectOption('task');
  await page.locator('#headerQuickAddForm button[type="submit"]').click();
  await page.waitForFunction(title => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return (state.quickTasks || []).some(item => item.title === title);
  }, task);
  const focusTaskRow = page.locator('#smartFocusList .smart-focus-item').filter({ hasText: task });
  await focusTaskRow.waitFor({ state: 'visible' });
  await focusTaskRow.locator('[data-smart-details]').click();
  await focusTaskRow.locator('.smart-focus-detail').waitFor({ state: 'visible' });
  await focusTaskRow.locator('[data-smart-open]').waitFor({ state: 'visible' });

  const quickHeaderNote = `Быстрая заметка из шапки ${Date.now()}`;
  await page.evaluate(() => window.goto('overview'));
  await page.locator('#headerProfileBtn').click();
  await page.locator('#sectionModal[open]').waitFor({ state: 'visible' });
  await page.locator('#page-about').waitFor({ state: 'visible' });
  await page.locator('[data-about-field="careerProfile"]').waitFor({ state: 'visible' });

  await page.evaluate(() => window.goto('overview'));
  await page.locator('#headerNotesBtn').click();
  await page.locator('#headerNotesDialog[open]').waitFor({ state: 'visible' });
  await page.locator('#headerQuickNoteText').fill(quickHeaderNote);
  await page.locator('#headerQuickNoteForm button[type="submit"]').click();
  await page.waitForFunction(text => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').journal?.some(item => item.text === text && item.mood === 'Заметка'), quickHeaderNote);

  const quickHeaderExpense = `Расход из шапки ${Date.now()}`;
  await page.evaluate(() => window.goto('overview'));
  await page.locator('#headerExpenseBtn').click();
  await page.locator('#headerExpenseDialog[open]').waitFor({ state: 'visible' });
  await page.locator('#headerQuickExpenseAmount').fill('42');
  await page.locator('#headerQuickExpenseComment').fill(quickHeaderExpense);
  await page.locator('#headerQuickExpenseForm button[type="submit"]').click();
  try {
    await page.waitForFunction(comment => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').transactions?.some(item => item.type === 'expense' && item.amount === 42 && item.comment === comment), quickHeaderExpense, { timeout: 8000 });
  } catch (error) {
    const debug = await page.evaluate(() => ({
      stored: JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').transactions,
      inMemory: state.transactions,
      dialogOpen: document.getElementById('headerExpenseDialog')?.open,
      amount: document.getElementById('headerQuickExpenseAmount')?.value,
      date: document.getElementById('headerQuickExpenseDate')?.value,
      category: document.getElementById('headerQuickExpenseCategory')?.value,
      formValid: document.getElementById('headerQuickExpenseForm')?.checkValidity(),
      saveStatus: document.getElementById('saveStatus')?.textContent
    }));
    throw new Error('Header expense persistence diagnostic: ' + JSON.stringify(debug) + ' pageErrors=' + errors.join(' | ') + ' cause=' + error.message);
  }

  const quickCaptureIdea = `Проверка идеи ${Date.now()}`;
  await page.locator('#quickAdd').click();
  await page.locator('#headerQuickAddText').fill(quickCaptureIdea);
  await page.locator('#headerQuickAddType').selectOption('idea');
  await page.locator('#headerQuickAddForm button[type="submit"]').click();
  await page.waitForFunction(text => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return (state.notes || []).some(item => item.text === text && item.type === 'idea');
  }, quickCaptureIdea);
  await page.locator('#dashboardIdeasPreview').getByText(quickCaptureIdea).waitFor({ state: 'visible' });

  const quickJournalText = `Проверка записи дневника ${Date.now()}`;
  await page.locator('#quickAdd').click();
  await page.locator('#headerQuickAddText').fill(quickJournalText);
  await page.locator('#headerQuickAddType').selectOption('journal');
  await page.locator('#headerQuickAddForm button[type="submit"]').click();
  await page.locator('#journalInput').waitFor({ state: 'visible' });
  await page.waitForFunction(text => document.getElementById('journalInput')?.value === text, quickJournalText);
  const journalQuickCaptureStayedOutOfEvents = await page.evaluate(text => !(JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').events || []).some(item => item.title === text), quickJournalText);
  if (!journalQuickCaptureStayedOutOfEvents) throw new Error('Quick journal capture must not create a calendar event');
  await page.evaluate(() => window.goto('overview'));

  const quickCaptureEventTitle = `Проверка события ${Date.now()}`;
  await page.locator('#quickAdd').click();
  await page.locator('#headerQuickAddText').fill(quickCaptureEventTitle);
  await page.locator('#headerQuickAddType').selectOption('event');
  await page.locator('#headerQuickAddForm button[type="submit"]').click();
  await page.locator('#eventTitle').waitFor({ state: 'visible' });
  if (await page.locator('#eventTitle').inputValue() !== quickCaptureEventTitle) throw new Error('Quick event capture must hand off the title to the calendar form');
  const eventDate = await localDate(0);
  await page.locator('#eventStart').fill(eventDate + 'T12:00');
  await page.locator('#eventEnd').fill(eventDate + 'T13:00');
  await page.locator('#calendarEventForm button[type="submit"]').click();
  await page.waitForFunction(title => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return (state.events || []).some(item => item.title === title && item.start);
  }, quickCaptureEventTitle);
  await page.evaluate(() => window.goto('overview'));
  await page.locator('.overview-week-card').evaluate(details => { details.open = true; });
  const eventPreviewRow = page.locator('#overviewWeekList .overview-week-item').filter({ hasText: quickCaptureEventTitle });
  await eventPreviewRow.waitFor({ state: 'visible' });
  await eventPreviewRow.locator('[data-week-event-toggle]').click();
  await eventPreviewRow.locator('.overview-week-event-details').waitFor({ state: 'visible' });
  await eventPreviewRow.locator('[data-week-event-edit]').waitFor({ state: 'visible' });

  const quickCaptureExpenseComment = `Проверка расхода ${Date.now()}`;
  await page.locator('#quickAdd').click();
  await page.locator('#headerQuickAddText').fill(quickCaptureExpenseComment);
  await page.locator('#headerQuickAddType').selectOption('expense');
  await page.locator('#headerQuickAddForm button[type="submit"]').click();
  await page.locator('#page-finance').waitFor({ state: 'visible' });
  await page.waitForFunction(comment => document.getElementById('financeComment')?.value === comment, quickCaptureExpenseComment);
  await page.evaluate(() => window.goto('overview'));

  const projectFocusRow = page.locator('#smartFocusList .smart-focus-item').filter({ hasText: 'Проверить следующий шаг' });
  await projectFocusRow.waitFor({ state: 'visible' });
  await projectFocusRow.locator('[data-smart-open]').click();
  await page.locator('#page-tasks').waitFor({ state: 'visible' });
  await page.locator('.task-hub-row').filter({ hasText: 'Проверить следующий шаг' }).waitFor({ state: 'visible' });
  await page.evaluate(() => window.goto('overview'));
  await page.locator('#smartFocusList').waitFor({ state: 'visible' });
  await projectFocusRow.locator('input[type="checkbox"]').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').projects?.active?.some(project => project.id === 'test-project' && project.nextStepDone === true));
  const focusCount = await page.locator('#smartFocusList .smart-focus-item').count();
  if (focusCount > 3) throw new Error('Daily focus must show no more than three priority tasks');

  await page.locator('.focus-column-heading button[data-goto="tasks"]').click();
  await page.locator('#page-tasks').waitFor({ state: 'visible' });
  const datedTask = 'Проверка срока и приоритета';
  const tomorrow = await localDate(1);
  await page.locator('#taskHubInput').fill(datedTask);
  await page.locator('#taskHubDueDate').fill(tomorrow);
  await page.locator('#taskHubPriority').selectOption('urgent');
  await page.locator('#taskHubForm button[type="submit"]').click();
  await page.waitForFunction(title => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.some(item => item.title === title && item.priority === 'urgent' && item.dueDate), datedTask);
  const datedRow = page.locator('.task-hub-row').filter({ hasText: datedTask });
  if ((await datedRow.locator('.task-hub-priority').textContent()).trim() !== 'Срочно') throw new Error('Task priority is not shown in the task list');
  await datedRow.locator('.task-hub-edit summary').click();
  const revisedDate = await localDate(2);
  await datedRow.locator('[data-task-field="dueDate"]').fill(revisedDate);
  await page.waitForFunction(({title,date}) => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.some(item => item.title === title && item.dueDate === date), {title: datedTask, date: revisedDate});
  await datedRow.locator('.task-hub-edit summary').click();
  await datedRow.locator('[data-task-field="priority"]').selectOption('important');
  await page.waitForFunction(title => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.some(item => item.title === title && item.priority === 'important'), datedTask);
  const deletableTitle = `Проверка удаления задачи ${Date.now()}`;
  await page.locator('#taskHubInput').fill(deletableTitle);
  await page.locator('#taskHubForm button[type="submit"]').click();
  await page.waitForFunction(title => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.some(item => item.title === title), deletableTitle);
  const deletableRow = page.locator('.task-hub-row').filter({ hasText: deletableTitle });
  await deletableRow.locator('[data-task-delete]').waitFor({ state: 'visible' });
  page.once('dialog', dialog => dialog.accept());
  await deletableRow.locator('[data-task-delete]').click();
  await page.waitForFunction(title => !JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.some(item => item.title === title), deletableTitle);
  const taskRow = page.locator('.task-hub-row').filter({ hasText: task });
  await taskRow.waitFor({ state: 'visible' });
  await page.locator('[data-task-filter="all"]').click();
  await taskRow.locator('input[type="checkbox"]').check();
  await page.waitForFunction(title => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return (state.quickTasks || []).some(item => item.title === title && item.done);
  }, task);

  const projectTask = page.locator('.task-hub-row').filter({ hasText: 'Проверить следующий шаг' });
  await projectTask.waitFor({ state: 'visible' });
  await projectTask.locator('input[type="checkbox"]').check();
  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return state.projects?.active?.some(project => project.id === 'test-project' && project.nextStepDone === true);
  });

  await page.evaluate(() => window.goto('overview'));
  await page.locator('.header-profile').click();
  await page.evaluate(() => window.goto('about'));
  await page.locator('#aboutTabs button[data-about="projects"]').click();
  const linkedProject = page.locator('#activeProjectsList .project-card').filter({ hasText: 'Проверочный проект' });
  const linkedProjectText = await linkedProject.locator('.project-linked-goal').textContent();
  if (!linkedProjectText.includes('Жизненная сфера:') || !linkedProjectText.includes('Проверочная цель')) throw new Error('Project card should show its life-sphere and goal relationship without duplicate labels');

  await page.evaluate(() => { state.projects.completed.push({ id: 'delete-test-project', name: 'Проект для проверки удаления', status: 'Завершён', sphere: 'career', nextStep: 'Проверить удаление проекта', nextStepDone: false }); state.events.push({ id: 'project-linked-event', title: 'Событие проекта', date: '2026-12-10', relatedProjectId: 'delete-test-project' }); save(); activeProjectsTab = 'archive'; renderProjects(); });
  const archivedProject = page.locator('#archivedProjectsList .project-archive-row').filter({ hasText: 'Проект для проверки удаления' });
  let projectDeleteDialog = '';
  page.once('dialog', async dialog => { projectDeleteDialog = dialog.message(); await dialog.accept(); });
  await archivedProject.locator('[data-project-delete="delete-test-project"]').click();
  if (!projectDeleteDialog.includes('Следующий шаг') || !projectDeleteDialog.includes('Проверить удаление проекта') || !projectDeleteDialog.includes('Связанных событий в календаре: 1')) throw new Error('Project delete confirmation must describe removed task and retained calendar events');
  const projectDeleteResult = await page.evaluate(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}'));
  if (projectDeleteResult.projects?.completed?.some(project => project.id === 'delete-test-project') || !projectDeleteResult.events?.some(event => event.id === 'project-linked-event')) throw new Error('Deleting project should remove project data but preserve linked calendar event');

  await page.evaluate(() => { state.branches.push({ id: 'delete-test-goal', title: 'Цель для проверки удаления', sphere: 'career', items: [{ id: 'delete-test-goal-task', title: 'Задача удаляемой цели', done: false }] }); state.projects.active.push({ id: 'goal-linked-project', name: 'Проект связанной цели', goalId: 'delete-test-goal', goalLink: 'Цель для проверки удаления', sphere: 'career' }); state.events.push({ id: 'goal-linked-event', title: 'Событие удаляемой цели', date: '2026-12-11', relatedGoalId: 'delete-test-goal' }); save(); renderOverview(); renderMap(); });
  let goalDeleteDialog = '';
  page.once('dialog', async dialog => { goalDeleteDialog = dialog.message(); await dialog.accept(); });
  await page.evaluate(() => window.lifeSpaceActions.deleteGoal('delete-test-goal'));
  if (!goalDeleteDialog.includes('Событий в календаре с этой целью: 1') || !goalDeleteDialog.includes('Проектов, связанных с целью: 1')) throw new Error('Goal deletion confirmation must warn about linked calendar events and projects');
  const goalDeleteResult = await page.evaluate(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}'));
  if (goalDeleteResult.branches?.some(goal => goal.id === 'delete-test-goal') || !goalDeleteResult.events?.some(event => event.id === 'goal-linked-event') || !goalDeleteResult.projects?.active?.some(project => project.id === 'goal-linked-project')) throw new Error('Deleting a goal should preserve linked calendar events and projects while warning about stale links');

  await page.evaluate(() => window.goto('calendar'));
  const calendarDate = await localDate(1);
  const allDayEvent = 'Проверка события на весь день';
  const goalTaskOption = await page.locator('#eventRelatedTask option').evaluateAll(options => options.find(option => option.textContent.trim().endsWith('→ Этап цели'))?.value || '');
  if (!goalTaskOption) throw new Error('Calendar should offer existing goal tasks for event linking');
  await page.locator('#eventRelatedTask').selectOption(goalTaskOption);
  await page.locator('#eventAllDay').check();
  await page.locator('#eventTitle').fill(allDayEvent);
  await page.locator('#eventStart').fill(calendarDate);
  await page.locator('#calendarEventForm button[type="submit"]').click();
  await page.waitForFunction(({title,date}) => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').events?.some(item => item.title === title && item.allDay === true && item.date === date && item.relatedTaskRef), {title: allDayEvent, date: calendarDate});
  const linkedEventRecord = await page.evaluate(title => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').events?.find(item => item.title === title), allDayEvent);
  if (!linkedEventRecord.relatedGoalId || !linkedEventRecord.relatedSphereId) throw new Error('Calendar event should preserve the linked goal and life sphere');
  const allDayCalendarRow = page.locator('.calendar-event-row').filter({ hasText: allDayEvent });
  if (!(await allDayCalendarRow.locator('.calendar-event-date').textContent()).includes('весь день')) throw new Error('All-day events should be labeled clearly in the calendar');
  await allDayCalendarRow.locator('.calendar-event-open').click();
  const relationText = await page.locator('#eventDetailRelation').textContent();
  if (!relationText.includes('Проверочная цель') || !relationText.includes('Этап цели')) throw new Error('Event details should show the full task-to-goal relationship');
  await page.locator('#eventDetailOpenTask').click();
  await page.locator('#page-tasks').waitFor({ state: 'visible' });
  const linkedTaskRow = page.locator('.task-hub-row[data-task-ref="' + linkedEventRecord.relatedTaskRef + '"]');
  await linkedTaskRow.waitFor({ state: 'visible' });
  await page.waitForFunction(() => !!document.querySelector('.task-hub-row.is-linked-target'));
  const linkedTaskText = await linkedTaskRow.textContent();
  if (!linkedTaskText.includes(allDayEvent)) {
    const linkDebug = await page.evaluate(() => {
      const data = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
      return {
        events: (data.events || []).map(event => ({ title: event.title, relatedTaskRef: event.relatedTaskRef })),
        rows: [...document.querySelectorAll('#taskHubList .task-hub-row')].map(row => ({ ref: row.dataset.taskRef, text: row.innerText }))
      };
    });
    throw new Error('The task list should show its linked calendar event. Debug: ' + JSON.stringify(linkDebug));
  }
  await page.evaluate(() => window.goto('calendar'));
  const timedEvent = 'Проверка времени встречи';
  await page.locator('#eventTitle').fill(timedEvent);
  await page.locator('#eventStart').fill(calendarDate + 'T14:30');
  await page.locator('#eventEnd').fill(calendarDate + 'T15:00');
  await page.locator('#calendarEventForm button[type="submit"]').click();
  await page.waitForFunction(({title,date}) => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').events?.some(item => item.title === title && item.start === date + 'T14:30'), {title: timedEvent, date: calendarDate});
  const timedCalendarRow = page.locator('.calendar-event-row').filter({ hasText: timedEvent });
  if (!(await timedCalendarRow.locator('.calendar-event-date').textContent()).includes('14:30')) throw new Error('Calendar should show the start time of timed events');
  await timedCalendarRow.locator('.calendar-event-open').click();
  await page.locator('#eventDetailEdit').click();
  await page.locator('#eventFormHeading').waitFor({ state: 'visible' });
  if (await page.locator('#eventTitle').inputValue() !== timedEvent) throw new Error('Editing should load the selected event into the calendar form');
  const editedTimedEvent = 'Проверка изменения встречи';
  await page.locator('#eventTitle').fill(editedTimedEvent);
  await page.locator('#eventStart').fill(calendarDate + 'T15:00');
  await page.locator('#eventEnd').fill(calendarDate + 'T15:30');
  await page.locator('#eventFormSubmit').click();
  await page.waitForFunction(({title,date}) => {
    const events = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').events || [];
    return events.some(item => item.title === title && item.start === date + 'T15:00' && item.end === date + 'T15:30') && !events.some(item => item.title === 'Проверка времени встречи');
  }, {title: editedTimedEvent, date: calendarDate});
  const editedCalendarRow = page.locator('.calendar-event-row').filter({ hasText: editedTimedEvent });
  if (!(await editedCalendarRow.locator('.calendar-event-date').textContent()).includes('15:00')) throw new Error('Edited event time should be reflected in the calendar list');
  await page.evaluate(() => window.goto('overview'));
  const timedAgendaRow = page.locator('#overviewWeekList .overview-week-item').filter({ hasText: editedTimedEvent });
  await timedAgendaRow.waitFor({ state: 'visible' });
  if (!(await timedAgendaRow.textContent()).includes('15:00')) throw new Error('Edited timed events should show the updated start time in the weekly agenda');
  const allDayAgendaRow = page.locator('#overviewWeekList .overview-week-item').filter({ hasText: allDayEvent });
  await allDayAgendaRow.waitFor({ state: 'visible' });

  // Regression: a calendar event must keep its task relationship when the goal is archived.
  await page.evaluate(() => {
    const goal = state.branches.find(item => item.id === 'test-goal');
    goal.archived = true;
    save();
  });
  await page.evaluate(() => window.goto('calendar'));
  const linkedArchivedRow = page.locator('.calendar-event-row').filter({ hasText: allDayEvent });
  await linkedArchivedRow.locator('.calendar-event-open').click();
  await page.locator('#eventDetailEdit').click();
  const archivedRelationOption = page.locator('#eventRelatedTask option').filter({ hasText: 'вне активного списка' });
  await page.waitForFunction(() => {
    const select = document.querySelector('#eventRelatedTask');
    return [...(select?.options || [])].some(option => option.textContent.includes('вне активного списка'));
  });
  const archivedOptionText = await archivedRelationOption.evaluate(option => option.textContent);
  if (!archivedOptionText.includes('Этап цели')) throw new Error('Archived relation option should preserve the original task title');
  if (await page.locator('#eventRelatedTask').inputValue() !== linkedEventRecord.relatedTaskRef) throw new Error('Editing should keep the selected archived task relation');
  await page.locator('#eventDetail').fill('Изменено при архивированной связанной цели');
  await page.locator('#eventFormSubmit').click();
  await page.waitForFunction(ref => {
    const item = (JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').events || []).find(event => event.relatedTaskRef === ref);
    return item?.detail === 'Изменено при архивированной связанной цели' && item.relatedGoalId === 'test-goal' && item.relatedTaskTitle === 'Этап цели';
  }, linkedEventRecord.relatedTaskRef);
  await page.evaluate(() => {
    const goal = state.branches.find(item => item.id === 'test-goal');
    goal.archived = false;
    save();
  });
  if (!(await allDayAgendaRow.textContent()).includes('Завтра')) throw new Error('Date-only events must remain on the selected local calendar date');

  await page.evaluate(() => window.goto('map'));
  await page.locator('#page-map').waitFor({ state: 'visible' });
  await page.locator('#mindMapBranches').waitFor({ state: 'visible' });
  if (await page.locator('#page-archive').count() !== 0) throw new Error('Legacy archive page must not be present in the DOM');
  const goalCard = page.locator('.mind-goal-card').filter({ hasText: 'Проверочная цель' });
  await goalCard.locator('[data-mind-toggle]').click();
  await goalCard.locator('input[data-mind-task]').check();
  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return state.branches?.[0]?.items?.[0]?.done === true;
  });
  await goalCard.locator('input[data-mind-subtask]').check();
  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return state.branches?.[0]?.items?.[0]?.subtasks?.[0]?.done === true;
  });
  await goalCard.getByText('Завершена').waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const goal = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').branches?.find(item => item.id === 'test-goal');
    return goal?.items?.[0]?.done === true && goal?.items?.[0]?.subtasks?.[0]?.done === true;
  });
  await page.evaluate(() => {
    const goal = state.branches.find(item => item.id === 'test-goal');
    goal.archived = true;
    save();
    renderMap();
  });
  await goalCard.waitFor({ state: 'detached' });
  const archivedGoalState = await page.evaluate(() => {
    const goal = state.branches.find(item => item.id === 'test-goal');
    return { archived: goal?.archived, taskDone: goal?.items?.[0]?.done, subtaskDone: goal?.items?.[0]?.subtasks?.[0]?.done };
  });
  if (!archivedGoalState.archived || !archivedGoalState.taskDone || !archivedGoalState.subtaskDone) throw new Error('Archiving a goal must preserve its completed steps in local storage');
  await page.evaluate(() => {
    const goal = state.branches.find(item => item.id === 'test-goal');
    goal.archived = false;
    save();
    renderMap();
  });
  await goalCard.waitFor({ state: 'visible' });
  const archiveRollback = await page.evaluate(() => {
    window.__originalStorageSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'milana_life_space_v2') throw new DOMException('Simulated storage quota failure', 'QuotaExceededError');
      return window.__originalStorageSetItem.call(this, key, value);
    };
    const result = window.lifeSpaceActions.setGoalArchived('test-goal', true);
    Storage.prototype.setItem = window.__originalStorageSetItem;
    delete window.__originalStorageSetItem;
    return { result, archived: state.branches.find(goal => goal.id === 'test-goal')?.archived };
  });
  if (archiveRollback.result !== false || archiveRollback.archived !== false) throw new Error('Goal archive state must roll back when local storage saving fails');
  await page.evaluate(() => window.goto('map'));
  await page.locator('#page-map').waitFor({ state: 'visible' });
  await page.evaluate(() => window.goto('journal'));
  await page.locator('#page-journal').waitFor({ state: 'visible' });
  const newestJournalText = `Проверка порядка дневника ${Date.now()}`;
  await page.locator('#journalInput').fill(newestJournalText);
  await page.locator('#saveJournal').click();
  await page.waitForFunction(text => document.querySelector('#journalList .journal-entry p')?.textContent === text, newestJournalText);
  await page.locator('#sphereList [data-sphere-pick="health"][data-score="8"]').click();
  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return state.wheelScores?.health === 8 && state.wheelHistory?.at(-1)?.manualScores?.health === 8;
  });
  if (await page.locator('#sphereList [data-sphere-score="health"]').inputValue() !== '8') throw new Error('Wheel score buttons and slider should stay synchronized');
  const wheelHistoryRow = page.locator('#lifeWheelHistory .life-history-row').first();
  await wheelHistoryRow.waitFor({ state: 'visible' });
  if ((await wheelHistoryRow.locator('b').first().textContent()).trim() !== '8') throw new Error('Wheel history should record the manually selected sphere score');

  await page.evaluate(() => window.goto('overview'));
  const idea = `Проверка идеи ${Date.now()}`;
  await page.locator('#quickAdd').click();
  await page.locator('#headerQuickAddText').fill(idea);
  await page.locator('#headerQuickAddType').selectOption('idea');
  await page.locator('#headerQuickAddForm button[type="submit"]').click();
  await page.waitForFunction(title => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return (state.notes || []).some(item => item.text === title);
  }, idea);

  const event = `Проверка события ${Date.now()}`;
  await page.locator('#quickAdd').click();
  await page.locator('#headerQuickAddText').fill(event);
  await page.locator('#headerQuickAddType').selectOption('event');
  await page.locator('#headerQuickAddForm button[type="submit"]').click();
  await page.locator('#eventTitle').waitFor({ state: 'visible' });
  if (await page.locator('#eventTitle').inputValue() !== event) throw new Error('Quick event capture must prefill the calendar event form');
  const quickEventDate = await localDate(1);
  await page.locator('#eventStart').fill(quickEventDate + 'T15:00');
  await page.locator('#eventEnd').fill(quickEventDate + 'T16:00');
  await page.locator('#calendarEventForm button[type="submit"]').click();
  await page.waitForFunction(title => {
    const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}');
    return (state.events || []).some(item => item.title === title);
  }, event);
  await page.locator('.overview-week-card').evaluate(details => { details.open = true; });
  await page.locator('#overviewWeekList').getByText(event).waitFor({ state: 'visible' });
  const migration = { type: 'LIFE_SPACE_FINANCE_MIGRATION_V1', financeConfig: { yearlyBalances: { '2026': { openingBalance: 1000, income: 2000, expense: 500 } }, legacy2026: { expenses: [{ category: 'Тестовая категория', months: Array(12).fill(1), total: 12 }], income: [] } } };
  await page.locator('#fileInput').setInputFiles({ name: 'finance-migration.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(migration)) });
  await page.waitForFunction(() => { const state = JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}'); return state.financeConfig?.yearlyBalances?.['2026']?.income === 2000 && state.financeConfig?.legacy2026?.expenses?.[0]?.category === 'Тестовая категория' && state.about?.careerProfile === 'Сохранённый профиль'; });
  const replacementDialogPromise = page.waitForEvent('dialog');
  await page.locator('#fileInput').setInputFiles({ name: 'replacement-backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ branches: [] })) });
  const replacementDialog = await replacementDialogPromise;
  if (replacementDialog.type() !== 'confirm' || !replacementDialog.message().includes('Полный импорт заменит')) throw new Error('Full backup import must explain that current records will be replaced');
  await replacementDialog.dismiss();
  await page.waitForFunction(title => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.some(item => item.title === title), datedTask);
  await page.evaluate(() => window.goto('finance'));
  const financeBaselineBackup = await page.evaluate(() => ({ config: structuredClone(state.financeConfig), transactions: structuredClone(state.transactions), year: document.getElementById('financeYear').value }));
  await page.evaluate(() => {
    const currentYear = String(new Date().getFullYear());
    state.financeConfig = { openingBalance: 1000, yearlyBalances: { '2024': { income: 100, expense: 20 }, '2025': { income: 50, expense: 10 }, [currentYear]: { income: 500, expense: 100 } }, savingsPots: [{ id: 'carry-pot', name: 'Проверочная копилка', balance: 100 }] };
    state.transactions = [
      { id: 'carry-2024-income', type: 'income', amount: 200, rateToRub: 1, date: '2024-06-01' },
      { id: 'carry-2024-expense', type: 'expense', amount: 30, rateToRub: 1, date: '2024-07-01' },
      { id: 'carry-2025-expense', type: 'expense', amount: 40, rateToRub: 1, date: '2025-03-01' },
      { id: 'carry-current-income', type: 'income', amount: 50, rateToRub: 1, date: currentYear + '-04-01' },
      { id: 'carry-current-expense', type: 'expense', amount: 20, rateToRub: 1, date: currentYear + '-05-01' }
    ];
  });
  const carriedBaseline = await page.evaluate(() => ({ previous: financeYearBaseline('2025'), current: financeYearBaseline(String(new Date().getFullYear())) }));
  await page.evaluate(() => renderFinance());
  const currentBalanceBeforeYearFilter = await page.locator('#financeBalance').innerText();
  await page.evaluate(() => { document.getElementById('financeYear').value = '2024'; renderFinance(); });
  const currentBalanceAfterYearFilter = await page.locator('#financeBalance').innerText();
  if (currentBalanceAfterYearFilter !== currentBalanceBeforeYearFilter) throw new Error('Current available balance must not change when viewing a historical year');
  await page.evaluate(() => { state.transactions.push({ id: 'carry-future-year', type: 'income', amount: 10, rateToRub: 1, date: '2030-01-01' }); populateFinanceYearOptions('2026'); });
  const financeYears = await page.locator('#financeYear option').evaluateAll(options => options.map(option => option.value));
  if (!financeYears.includes('2030') || !financeYears.includes(String(new Date().getFullYear() + 1))) throw new Error('Finance year selector should include saved future records and next year');
  await page.evaluate(() => populateFinanceYearOptions('2030'));
  if (await page.locator('#financeYear').inputValue() !== '2030') throw new Error('Finance year selector should support a newly added year');
  if (carriedBaseline.previous.openingBalance !== 1250 || carriedBaseline.previous.income !== 50 || carriedBaseline.previous.expense !== 10 || carriedBaseline.current.openingBalance !== 1250) throw new Error('Finance opening balance must carry forward prior-year baseline and transaction net totals exactly once');
  await page.evaluate(backup => { state.financeConfig = backup.config; state.transactions = backup.transactions; populateFinanceYearOptions(backup.year); document.getElementById('financeYear').value = backup.year; renderFinance(); renderSavings(); }, financeBaselineBackup);
  const fundsBeforeTransfer = await page.locator('#savingsTotalSummary').innerText();
  await page.evaluate(() => {
    state.transactions.push({ id: 'test-internal-savings-transfer', type: 'expense', amount: 90000, rateToRub: 1, date: localISODate(), isSavingsTransfer: true });
    renderSavings();
  });
  const fundsAfterTransfer = await page.locator('#savingsTotalSummary').innerText();
  if (fundsAfterTransfer !== fundsBeforeTransfer) throw new Error('Internal savings transfers must not change the total amount of funds');
  await page.evaluate(() => {
    state.transactions = state.transactions.filter(item => item.id !== 'test-internal-savings-transfer');
    renderSavings();
  });
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#financeExport').click();
  const download = await downloadPromise;
  const stream = await download.createReadStream(), chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const csvText = Buffer.concat(chunks).toString('utf8');
  if (!csvText.startsWith('\uFEFF') || !csvText.includes('\n')) throw new Error('CSV export must include a BOM and real line breaks');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.evaluate(() => window.goto('journal'));
  await page.locator('#page-journal').waitFor({ state: 'visible' });
  if (await page.locator('#sphereList [data-sphere-score="health"]').inputValue() !== '8') throw new Error('Manual wheel scores should persist after reload');
  await page.locator('#lifeWheelHistory .life-history-row').waitFor({ state: 'visible' });
  const persistedWheelHistory = await page.evaluate(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').wheelHistory?.at(-1)?.manualScores?.health);
  if (persistedWheelHistory !== 8) throw new Error('Wheel history should persist after reload');
  await page.evaluate(() => window.goto('overview'));
  await page.locator('#page-overview').waitFor({ state: 'visible' });
  await page.locator('#overviewWeekList').getByText(event).waitFor({ state: 'visible' });
  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}'));
  if (!persisted.projects?.active?.[0]?.nextStepDone || !(persisted.quickTasks || []).some(item => item.title === task && item.done) || persisted.about?.careerProfile !== 'Сохранённый профиль' || persisted.genealogy?.me?.name !== 'Тестовый профиль' || persisted.financeConfig?.openingBalance !== 12345 || persisted.financeConfig?.yearlyBalances?.['2026']?.income !== 2000 || !persisted.health?.medicalArchive?.length || !persisted.health?.vitamins?.some(item => item.name === 'Тестовая добавка') || !persisted.health?.practices?.some(item => item.name === 'Тестовая практика') || !persisted.health?.microbiota?.foods?.includes('Тестовый продукт') || !persisted.health?.microbiota?.probiotics?.some(item => item.strain === 'Тестовый штамм') || !persisted.wishes?.includes('Тестовое желание')) throw new Error('Existing personal records or completed tasks were not retained after reload');

  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await page.locator('.sidebar').evaluate(el => ({
    display: getComputedStyle(el).display,
    pageDisplay: getComputedStyle(document.getElementById('page-finance')).display,
    pageWidth: document.getElementById('page-finance').getBoundingClientRect().width
  }));
  if (mobile.display !== 'none' || mobile.pageDisplay !== 'none' || mobile.pageWidth !== 0) {
    throw new Error(`Non-active full sections should stay out of the mobile overview: ${JSON.stringify(mobile)}`);
  }
  await page.evaluate(() => window.goto('finance'));
  const modalWidth = await page.locator('#sectionModal').evaluate(dialog => dialog.getBoundingClientRect().width);
  if (!(await page.locator('#sectionModal').evaluate(dialog => dialog.open)) || modalWidth < 300) {
    throw new Error(`Full section modal is not responsive on mobile: width ${modalWidth}`);
  }
  await page.evaluate(() => window.goto('overview'));

  const freshContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const freshPage = await freshContext.newPage();
  freshPage.on('pageerror', error => errors.push('fresh workspace: ' + error.message));
  await freshPage.route('**/api.swpc.noaa.gov/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await freshPage.route('**/cbr-xml-daily.ru/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ Valute: {}, Date: '2026-12-02' }) }));
  await freshPage.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  const legacyOverviewRemoved = await freshPage.evaluate(() => !document.getElementById('overviewLegacyBlocks') && !document.getElementById('quickCaptureForm') && !document.getElementById('legacy-page-overview'));
  if (!legacyOverviewRemoved) throw new Error('Duplicate legacy overview markup and hidden quick-capture form must be removed');
  await freshContext.close();

  if (errors.length) throw new Error(`Browser errors: ${errors.join('\n')}`);
  console.log('PASS: all one-page sections, quick capture, unified task and project-step completion, goal and subtask completion in mind map, compact goal grid and archive-state persistence, seven-day agenda, reload persistence, mobile scrollable navigation, legacy overview removal; no uncaught browser errors.');
} finally {
  await context.close();
  await browser.close();
}
