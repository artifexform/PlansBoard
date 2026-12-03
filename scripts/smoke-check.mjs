import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('app.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const serviceWorker = fs.readFileSync('sw.js', 'utf8');
const diagnostic = fs.readFileSync('diagnostic.html', 'utf8');
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
assert.ok(diagnostic.includes('СТАРЫЙ HTML УДАЛЕН!') && diagnostic.includes("fetch('./index.html?") && diagnostic.includes("fetch('./app.js?"), 'Dedicated diagnostic page must verify the deployed HTML and app script');

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], 'HTML must not contain duplicate IDs');

const pages = new Set([...html.matchAll(/<section\b[^>]*class="page[^"]*"[^>]*\bid="page-([^"]+)"/g)].map(match => match[1]));
const navPages = [...html.matchAll(/\bdata-page="([^"]+)"/g)].map(match => match[1]);
for (const page of navPages) assert.ok(pages.has(page), 'Navigation points to missing page: ' + page);
assert.deepEqual(navPages, ['overview','map','calendar','finance','notes','journal','about'], 'Primary navigation must match the current seven destinations');
for (const page of ['projects','relationships','health','inner']) assert.ok(html.includes('data-about="' + page + '"'), 'About tab missing: ' + page);
assert.ok(html.includes('id="page-wishes"'), 'Hidden wishes section must be preserved');
assert.ok(html.includes('id="page-stats"') && html.includes('id="page-archive"'), 'Stats and archive sections remain available in the current HTML');
assert.ok(html.includes('id="page-genealogy"') && html.includes('id="about-genealogy"') && js.includes("if(p==='genealogy'){"), 'Genealogy must open in its dedicated section modal');
assert.ok(js.includes("if(interactive&&interactive!==b)return") && js.includes("goto(b.dataset.goto)"), 'Button shortcuts must navigate when their own button is clicked');
assert.ok(js.includes("if(p==='map'){drawMap();activateMapTab('mindmap')}") && js.includes("if(active)x.setAttribute('aria-current','page')"), 'Mind Map navigation and active-page accessibility must remain consistent');
assert.ok(html.includes('Цель, которую реализует проект'), 'Project page must retain the goal-to-result workflow description');
assert.ok(!html.includes('overviewLegacyBlocks') && !html.includes('legacy-page-overview') && !html.includes('Моя жизнь по сферам') && !html.includes('ПРИОРИТЕТЫ ДНЯ'), 'Duplicate legacy overview markup must be removed from HTML');
assert.ok(js.includes('function goalDisplayTitle(') && !js.includes("replace(/^.{1,3}/,''))"), 'Goal titles must not lose their first characters when no emoji prefix exists');
const sidebar = html.slice(html.indexOf('<nav class="nav"'), html.indexOf('</nav>', html.indexOf('<nav class="nav"')) + 6);
assert.ok(!/ДЕЙСТВИЯ|РЕФЛЕКСИЯ|БАЗА ЗНАНИЙ|ДОПОЛНИТЕЛЬНО/.test(sidebar), 'Sidebar must not show group headings');
assert.deepEqual([...sidebar.matchAll(/<button[^>]*data-page="([^"]+)"/g)].map(match => match[1]), ['overview','map','calendar','finance','notes','journal','about'], 'Sidebar must contain the seven current destinations');
assert.ok(html.includes('id="quickAdd"') && html.includes('id="headerNotesBtn"') && html.includes('id="headerExpenseBtn"') && js.includes("document.getElementById('quickAdd')?.addEventListener('click'") && js.includes("window.prompt('Что нужно добавить в планы?')") && !html.includes('id="headerQuickAddForm"'), 'Compact header shortcuts must use prompt and section navigation, not obsolete quick-entry dialogs');


for (const id of ['page-overview','page-tasks','page-calendar','page-finance','page-map']) {
  assert.ok(html.includes('id="' + id + '"'), 'Required page missing: ' + id);
}
for (const id of ['smartTodayDate','smartWeatherTemp','smartMoonPhase','smartFocusList','overviewWeekList']) assert.ok(html.includes('id="' + id + '"'), 'Compact overview control missing: ' + id);
assert.ok(js.includes('data-mind-add-goal') && !js.includes('Активных целей пока нет') && !js.includes('Архив и завершённые цели') && !js.includes('Статистика и история сферы'), 'Goal grid must render without the legacy empty feed, archive, or history blocks');
assert.ok(css.includes('.mind-map-branches{') && css.includes('.mind-goal-card{'), 'Goal map must use the compact mind-map grid and goal cards');
assert.ok(js.includes('function renderLifeNavigatorSummary()'), 'Life navigator summary renderer missing');
assert.ok(!html.includes('legacy-onboardingStart') && !html.includes('legacy-smartFocusBlock'), 'Legacy onboarding and focus markup must not remain in the DOM');
assert.ok(html.includes('id="healthPracticeForm"') && js.includes('function renderHealthPractices(host)'), 'User-managed health practices are missing');
assert.ok(html.includes('id="healthVitaminForm"') && html.includes('id="healthFoodForm"') && html.includes('id="healthProbioticForm"'), 'User-managed health notes are missing');
for (const id of ['taskHubForm','taskHubInput','taskHubDueDate','taskHubPriority','taskHubList','taskHubSearch','taskHubSummary']) {
  assert.ok(html.includes('id="' + id + '"'), 'Task hub control missing: ' + id);
}
for (const id of ['eventRelatedTask','eventDetailRelation','eventDetailOpenTask','projectGoalContext']) {
  assert.ok(html.includes('id="' + id + '"'), 'Goal/project/calendar relationship control missing: ' + id);
}
for (const token of ['function ensureTaskIds()', 'function taskRelationForRef(', 'function taskRelationLabel(', 'function renderEventTaskOptions(', 'function openTaskByRef(', 'function openCalendarForTask(', 'function cleanGoalTitle(', "taskRef:'project:'+project.id+':'+task.id"]) {
  assert.ok(js.includes(token), 'Unified goal, project, task and event relationship missing: ' + token);
}
assert.ok(js.includes('Сначала важное и срочное') && js.includes('function renderSmartFocus()'), 'Life navigator priority explanation is missing');
assert.ok(js.includes('manualScores=Object.fromEntries(LIFE_AREAS.map'), 'Manual balance-wheel history must be stored separately from calculated scores');
assert.ok(js.includes('state.journal.length?state.journal.map(j=>`<article class="journal-entry">') && !js.includes('[...state.journal].reverse().map(j=>`<article class="journal-entry">'), 'Journal history must display the newest saved entry first');
assert.ok(js.includes("const range=row.querySelector('[data-sphere-score]');if(range)range.value=String(score)"), 'Wheel rating buttons must synchronize the range slider');
assert.ok(js.includes('renderLifeWheelHistory();if(document.getElementById(\'financeIncome\'))renderFinance()'), 'Wheel history must refresh after saves');

assert.ok(js.includes("yearOps=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'))"), 'Internal savings transfers must not inflate total funds');
assert.ok(js.includes('const keepArchivedRelation='), 'Calendar editing must retain a selected relation to an archived task');
assert.ok(js.includes('const keepPreviousRelation='), 'Saving an event must preserve metadata for a task relation no longer in the active list');
assert.ok(!js.includes("['В архиве',archived]"), 'Legacy archive totals must not return to the compact overview');
assert.ok(js.includes('const completedSteps=[];') && js.includes("Здесь появятся отмеченные выполненными задачи и подзадачи."), 'Archive must include completed subtasks as well as parent tasks');
assert.ok(!js.includes('<span>Цель: ${esc(goalText(p))}</span>'), 'Project goal label must not be duplicated');
assert.ok(css.includes('.task-hub-plan-event') && css.includes('.event-detail-relation'), 'Task/event relationship styles are missing');
for (const token of ['function collectTaskHubItems(', 'function formatTaskDueDate(', 'function renderTasks()', "taskHubFilter='active'", "renderTasks();renderOverview()", "items.slice(0,3)"]) {
  assert.ok(js.includes(token), 'Task hub implementation missing: ' + token);
}
assert.ok(js.includes("document.getElementById('taskHubList')?.addEventListener('change'") && js.includes("data-task-field"), 'Task completion and editing handlers missing');
assert.ok(js.includes('data-task-delete') && js.includes("const remove=event.target.closest('[data-task-delete]')"), 'Personal tasks must be deletable from the task hub');
assert.ok(js.includes("data-task-ref=\"'+esc(row.taskRef)+'\"><label class=\"task-hub-check\">"), 'Task row must expose its stable reference for event/task linking');
assert.ok(html.includes('data-goto="tasks"'), 'Overview needs a direct link to the complete task list');
assert.ok(js.includes("source:'project'") && js.includes('nextStepDoneFor'), 'Project next steps are not integrated into the task hub');
assert.ok(js.includes("LIFE_SPACE_FINANCE_MIGRATION_V1") && js.includes("legacy2026"), 'Safe finance-history migration is missing');
assert.ok(js.includes("Полный импорт заменит текущие записи LIFE SPACE"), 'Full backup import must confirm before replacing data');
assert.ok(js.includes('function financeHistoryFromState()') && js.includes('financeHistoryFromState().sort'), 'Finance history is not derived from saved transactions');
assert.ok(html.includes('История финансов по годам') && html.includes('Операции + исторические итоги') && !html.includes('История по годам из Excel'), 'Finance history label must describe both imported summaries and saved operations');
assert.ok(js.includes('function financeYearBaseline(year)') && js.includes('Number(value)<=Number(target)') && js.includes('carry=opening+income-expense'), 'Finance year opening balance must carry forward prior-year net totals');
assert.ok(js.includes("balanceYear=String(new Date().getFullYear())") && js.includes('balanceBaseline.openingBalance') && js.includes('balanceOps.reduce'), 'Current available balance must use the actual current year, not the selected history filter');
assert.ok(js.includes("const linkedEvents=(state.events||[]).filter(event=>event.relatedProjectId===f.project.id)") && js.includes('Связанных событий в календаре:'), 'Project deletion must explain linked calendar events and preserve them');
assert.ok(js.includes('Следующий шаг «\'+f.project.nextStep+\'» исчезнет из общего списка задач'), 'Project deletion must warn when its active next step will disappear from the task hub');
assert.ok(js.includes("event.relatedGoalId===branch.id") && js.includes('Событий в календаре с этой целью:') && js.includes('Проектов, связанных с целью:'), 'Goal deletion must warn about linked calendar events and projects');
assert.ok(js.includes('function deleteGoalWithConfirmation(goalId)') && js.includes('if(!save()){state.branches=previous;renderOverview();renderMap();return false}'), 'Goal deletion must restore state if local saving fails');
assert.ok(js.includes('function setGoalArchived(goalId,archived)') && js.includes('if(!save()){branch.archived=previous;renderOverview();renderMap();return false}'), 'Goal archive and restore must roll back when saving fails');
assert.ok(js.includes('window.lifeSpaceActions.deleteGoal=deleteGoalWithConfirmation') && js.includes('window.lifeSpaceActions.setGoalArchived=setGoalArchived'), 'Goal lifecycle actions must be exposed for integration verification');
assert.ok(js.includes('function populateFinanceYearOptions(selectedYear)') && js.includes('state.transactions||[]).forEach(t=>{const year=String(t.date||\'\').slice(0,4)'), 'Finance year selector must include the current year and saved transaction years');
assert.ok(css.includes('.task-hub-row') && css.includes('@media(max-width:620px)'), 'Responsive task hub styles missing');
assert.ok(css.includes('.sidebar{display:none!important}') && css.includes('.page{display:block!important;visibility:visible!important;'), 'Single-page dashboard must hide the sidebar and display all sections in one scroll flow');
assert.ok(html.includes('<script src="app.js?v=life-20261203-compact2" defer></script>'), 'Versioned app script must load after document parsing');
assert.ok(html.includes('href="style.css?v=life-20261203-compact2"'), 'Stylesheet URL must be versioned to avoid stale browser caches');
assert.ok(serviceWorker.includes("const CACHE_NAME = 'life-os-v1008'"), 'Service worker cache version must change when app assets change');
assert.equal(manifest.short_name, 'Навигатор', 'PWA manifest must use the Russian app name');
assert.equal(manifest.theme_color, '#f8f3ed', 'PWA theme color must match the app');
assert.ok(!js.includes("navigator.serviceWorker.register('./sw.js?v=life-20261202-1007'"), 'App source must not retain the obsolete service-worker registration');
assert.ok(serviceWorker.includes("const ASSETS = ['./', './index.html', './style.css?v=life-20261203-compact2', './app.js?v=life-20261203-compact2', './manifest.json']"), 'Service worker must precache the current versioned assets');
assert.ok(serviceWorker.includes("fetch(request, { cache: 'no-cache' })") && serviceWorker.includes("const isCoreAsset"), 'Core app assets must refresh from the network and fall back to cache offline');
assert.ok(html.includes('id="overviewWeekList"') && js.includes('function renderWeekAgenda()'), 'Seven-day agenda is missing');
assert.ok(html.includes('class="focus-dashboard-grid"') && html.includes('id="smartQuickTaskForm"') && html.includes('id="smartDayPlanList"') && js.includes('function renderSmartDayPlans('), 'Focus dashboard must pair priority tasks with a quick capture and untimed day plan');
assert.ok(js.includes('function isDiaryOnlyEventTitle(') && js.includes('function moveDiaryOnlyEventsToJournal(') && js.includes('milana_life_space_diary_event_migration_backup_v1'), 'Diary-only calendar entries must be safely moved to the journal with a backup');
assert.ok(html.includes('id="headerNotesBtn"') && js.includes("document.getElementById('headerNotesBtn')?.addEventListener('click',()=>goto('journal'))") && js.includes("document.getElementById('headerExpenseBtn')?.addEventListener('click'"), 'Notes and expense shortcuts must navigate to their full sections');
assert.ok(js.includes("isDiaryOnlyEventTitle(title)") && js.includes('Текст перенесён в дневник'), 'Diary-like event titles must be redirected to journal entry instead of saved as events');
assert.ok(css.includes('#page-overview .dashboard-wheel-link{width:min(100%,118px)}') && css.includes('#page-overview .dashboard-ideas-list{max-height:88px;overflow:hidden}'), 'Dashboard wheel and idea preview must remain compact');
assert.ok(js.includes("state.journal.unshift(entry)") || js.includes("state.journal.unshift(...migrated)"), 'Diary notes must be stored in the journal, not the ideas list');
assert.ok(css.includes('#page-overview .dashboard-summary-grid>.card{min-width:0;min-height:0;height:auto;'), 'Overview summary cards must use natural compact height');
assert.ok(html.includes('id="eventAllDay"') && js.includes('function syncCalendarAllDay()'), 'All-day calendar events are missing');
assert.ok(js.includes("String(raw).slice(11,16)"), 'Timed event labels are not extracted correctly');
assert.ok(js.includes("date:smartItemDate(e.start||e.date||'')"), 'Life navigator must use local calendar dates');
assert.ok(js.includes("allDay?' · весь день'"), 'Calendar must clearly distinguish all-day events');
assert.ok(js.includes('raw.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/)'), 'Date-only events must be parsed in local time');
assert.ok(js.includes("csv='\\ufeff'") && js.includes(".join('\\n')"), 'CSV export must include a BOM and actual line breaks');
assert.ok(html.includes('id="mindMapBranches"'), 'Goal grid container missing');
assert.ok(!html.includes('id="wheelPanel"') && !html.includes('id="mindMapPanel"'), 'Legacy wheel/tab markup must not remain on the goals page');
for (const token of ['function renderMindMap()', 'function activateMapTab(', "data-mind-toggle", "renderTasks();renderLifeWheelHistory();if(document.getElementById('financeIncome'))"]) {
  assert.ok(js.includes(token), 'Life planning integration missing: ' + token);
}
for (const token of ['const branches=[];', 'const ABOUT_PROFILE_DEFAULTS={};']) {
  assert.ok(js.includes(token), 'Public source must not contain personal starter data: ' + token);
}
assert.ok(!js.includes('FINANCE_HISTORY') && !js.includes('FINANCE_2026_EXPENSES') && !js.includes('FINANCE_2026_INCOME'), 'Static personal finance tables must not return to public source');
assert.ok(!/Владивосток|@milana|159 см/.test(html + js), 'Public source contains personal profile or location data');
assert.ok(!js.includes('679611'), 'Public source contains a personal financial balance');
for (const marker of ['Сабельников', 'Терещенко', 'Диета №5', 'Сурья Намаскар', 'Lactobacillus', 'Ишемическая болезнь', '159 см']) assert.ok(!(html + js).includes(marker), 'Public source contains a private family or health record: ' + marker);

console.log('LIFE SPACE structural smoke checks passed.');
