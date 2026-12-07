import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('app.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const serviceWorker = fs.readFileSync('sw.js', 'utf8');
const diagnostic = fs.readFileSync('diagnostic.html', 'utf8');
assert.ok(html.includes('fonts.googleapis.com/css2?family=Cormorant+Garamond') && html.includes('family=Inter') && !/\sstyle\s*=/.test(html), 'Google Fonts must load Cormorant Garamond and Inter, and HTML must contain no inline style attributes');
assert.ok(css.includes('--font-serif: \'Cormorant Garamond\', serif;') && css.includes('--font-sans: \'Inter\', sans-serif;') && css.includes('--color-heading: #4A2C2A;') && css.includes('--color-eyebrow: #A08070;') && css.includes('--color-text: #2C2C2C;') && css.includes('--bg: #FAF3EE;') && css.includes('--paper: #FFFFFF;') && css.includes('--size-h2: 28px;') && css.includes('--size-eyebrow: 11px;') && css.includes('--size-body: 14px;'), 'Typography and palette variables must match the LIFE SPACE reference design');
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
const browserTest = fs.readFileSync('tests/browser-smoke.mjs', 'utf8');
assert.ok(css.includes('--line-body: 1.5;') && css.includes('line-height:var(--line-body);') && css.includes('font-size:var(--size-h2)!important;'), 'Typography must use the shared line-height and heading-size tokens');
assert.ok(!/Playfair Display/i.test(html+css) && !css.includes('@import url(') && css.includes('-webkit-font-smoothing:antialiased;'), 'Only the requested Google Fonts and antialiased rendering must be used');

assert.ok(html.includes('id="focusDayAllTasksDialog"') && html.includes('id="smartFocusList"') && js.includes("const quadrantRows=LIFE_NAV_QUADRANTS.map") && js.includes("host.innerHTML='<div class=\"smart-focus-quadrant-groups\">"), 'One expandable task list must contain the four priority sectors');
assert.ok(html.includes('id="shoppingListCopy"') && js.includes("document.getElementById('shoppingListCopy')?.addEventListener('click',async()=>") && js.includes("toast('Список покупок скопирован')"), 'Shopping List heading must have a copy button that copies the current list');
assert.ok(!js.includes('GLOBAL_GOALS_BACKUP_KEY') && js.includes("task.globalGoal===true"), 'Global goals must use the canonical live quadrant without a legacy recovery mirror');
assert.ok(js.includes("!(['branch','subtask'].includes(row.source)&&lifeNavQuadrantForRow(row)==='important-not-urgent')") && js.includes("lifeNavQuadrantForRow(row)==='important-not-urgent'") && js.includes("function renderWeekAgenda()"), 'Goal tasks must remain in their canonical block while ordinary tasks stay available in every priority quadrant');
assert.ok(js.includes("'🛒 СПИСОК ПОКУПОК'") && js.includes("lines.push('▫️ '+name)") && !js.includes("categoryIcon(item.category)"), 'Shopping List copy must use the requested simple bullet format without category/price decorations');
assert.ok(html.includes('id="activityAssetAdd"') && html.includes('id="activityAssetFile"') && js.includes("indexedDB.open(ACTIVITY_FILES_DB,1)") && js.includes("data.files.push({id:fileId,name:file.name"), 'Activity project cards must allow adding and persisting project files');
assert.equal((html.match(/id="activityAddLinkForm"/g)||[]).length, 1, 'Activity project must have exactly one link-add form');
assert.ok(js.includes("lifeNavQuadrantForRow(row)==='important-not-urgent'") && js.includes("!(['branch','subtask'].includes(row.source)&&lifeNavQuadrantForRow(row)==='important-not-urgent')") && js.includes("navigatorQuadrant:fromFocusDay?'important-urgent':fromGlobalGoals?'important-not-urgent':''") && js.includes("function lifeNavQuadrantForRow(row)"), 'Global Goals must use the canonical Important-but-not-urgent quadrant');
assert.ok(js.includes("'🛒 СПИСОК ПОКУПОК'") && js.includes("lines.push('▫️ '+name)") && !js.includes("categoryIcon(item.category)"), 'Shopping List copy must use the requested simple bullet format without category/price decorations');
assert.ok(js.includes("lifeNavQuadrantForRow(row)==='important-not-urgent'") && js.includes("priority:fromFocusDay?'urgent':fromGlobalGoals?'important':'normal'") && js.includes("function renderWeekAgenda()"), 'Global Goals must render from the canonical Important-but-not-urgent quadrant');
assert.ok(!js.includes('GLOBAL_GOALS_BACKUP_KEY') && !js.includes("task.dashboardSection==='globalGoals')return 'important-not-urgent'") && js.includes("lifeNavQuadrantForRow(row)==='important-not-urgent'"), 'Global Goals must be a live quadrant view and legacy backup must not reclassify tasks')
const ids = [...html.matchAll(/id="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'HTML must not contain duplicate IDs');

const navPages = [...html.matchAll(/data-page="([^"]+)"/g)].map(match => match[1]);
const expectedNav = ['overview','map','calendar','finance','notes','journal','about'];
assert.deepEqual(navPages, expectedNav, 'Primary navigation must match current app destinations');
for (const page of expectedNav) {
  assert.ok(html.includes('id="page-' + page + '"'), 'Navigation page missing: ' + page);
}

for (const id of ['page-overview','page-tasks','page-calendar','page-finance','page-map','lifeMapWheel','lifeMapAreas','mindMapBranches','wheelPanel']) {
  assert.ok(html.includes('id="' + id + '"'), 'Required application section/control missing: ' + id);
}
for (const token of ['function renderMindMap()', 'function renderTasks()', 'function collectTaskHubItems(', 'function renderOverview()', 'function taskRelationForRef(']) {
  assert.ok(js.includes(token), 'Core application behavior missing: ' + token);
}
assert.ok(css.includes('.life-map-layout{') && css.includes('.life-map-wheel-wrap{') && css.includes('.life-area-goal-tasks{'), 'Life map and goal styles missing');
assert.ok(css.includes('LIFE MAP — compact layout') && css.includes('.life-area-goal-tasks{max-height:190px;overflow-y:auto'), 'Compact goal-list overrides must be present');
assert.ok(css.includes('--font-serif: \'Cormorant Garamond\', serif;') && css.includes('--font-sans: \'Inter\', sans-serif;') && css.includes('--size-body: 14px;') && css.includes('--size-h2: 28px;') && css.includes('LIFE SPACE · unified reference typography and palette'), 'The shared typography tokens and global hierarchy must be present');
assert.ok(html.includes('id="globalGoalsAddTask"') && js.includes("const origin=button.id==='globalGoalsAddTask'?'globalGoals':'focusDay'") && js.includes("priority:fromFocusDay?'urgent':fromGlobalGoals?'important':'normal'") && js.includes("navigatorQuadrant:fromFocusDay?'important-urgent':fromGlobalGoals?'important-not-urgent':''") && js.includes("else if(m.origin==='globalGoals'){renderWeekAgenda();renderTasks();renderLifeNavigator();renderLifeNavigatorSummary()}"), 'Global goals plus must create and immediately show an important/not-urgent task');
assert.ok(html.includes('id="currentTasksCard"') && html.includes('id="currentTasksTitle">Текущие задачи</h3>') && html.includes('id="operationalFociList"'), 'Manual focus entries must live in a separate Current tasks card');
assert.ok(!html.includes('personal-focus-caption') && !html.includes('Личные фокусы'), 'Personal focus editor must no longer appear inside Focus day');
assert.ok(css.includes('Separate editable Current tasks card, moved out of Focus day') && css.includes('.current-tasks-card .current-tasks-list>.focus-day-manual-list'), 'Current tasks card must have separate responsive layout');
assert.ok(css.includes('Dashboard: Focus day and Current tasks side by side, with identical card dimensions.') && css.includes('grid-template-columns:repeat(2,minmax(0,1fr))!important') && css.includes('height:360px!important'), 'Focus day and Current tasks must be adjacent equal-size cards');
assert.ok(css.includes('Definitive dashboard row system: identical outer row dimensions everywhere.') && css.includes('height:35px!important') && css.includes('gap:6px!important'), 'Dashboard rows must use the final unified row dimensions');
assert.ok(css.includes('h2,.card-title h2,.card-title h3') && css.includes('font-size:var(--size-h2)!important') && css.includes('font-family:var(--font-serif)!important'), 'Block titles must use the reference h2 typography');
assert.ok(js.includes('workbook2026') && js.includes('LIFE_SPACE_FINANCE_WORKBOOK_2026_V1') && js.includes('financeTotalBalance') && js.includes('freeBalance=totalBalance-savingsTotal') && js.includes('decemberIncome') && js.includes('decemberExpense'), 'Finance section must import the authoritative workbook locally and show total and free balances separately');
assert.ok(html.includes('style.css?v=life-space-ui-stability-v118-20261207'), 'HTML must request the unified typography stylesheet');
assert.ok(html.includes('id="financeHistory"') && html.includes('id="financeHistoryImportBtn"') && html.includes('Операции за выбранный месяц'), 'Annual finance history and collapsed monthly operations must be present');
assert.ok(html.includes('id="financeTopControls"') && html.includes('id="financeCurrencyButtons"') && html.includes('id="financeYearButtons"') && html.includes('id="financeMonthButtons"') && js.includes('function renderFinanceTopControls()') && js.includes("makeDropdown(currencySelect,'financeCurrencyButtons','currency'") && js.includes('data-finance-dropdown-trigger') && js.includes("select.dispatchEvent(new Event('change'") && css.includes('.finance-dropdown-option.active') && css.includes('#page-finance .finance-control-source{display:none!important}'), 'Finance currency, year, and month must be available as active top buttons');
assert.ok(html.includes('id="financeOperationDialog"') && html.includes('id="financeOperationDialogClose"') && html.includes('id="addTransaction"') && js.includes("document.getElementById('financeOperationDialog').onclick")===false && js.includes("document.getElementById('financeOperationDialog')?.close()") && js.includes("dialog.showModal()") && css.includes('.finance-operation-dialog::backdrop'), 'New Operation header button must open a modal containing the existing finance form');
assert.ok(html.includes('finance-annual-overview-card') && html.includes('id="financeHistory"') && html.includes('id="financeHistoryImportBtn"') && js.includes('function bindFinanceAnnualRows(host)') && js.includes('data-finance-annual-toggle') && js.includes('finance-annual-summary') && css.includes('.finance-annual-summary tbody .finance-annual-row'), 'Finance summary must be an annual income/expense/balance table with expandable year details');
assert.ok(!html.includes('Новые операции за выбранный месяц') && js.includes('function renderFinanceSourceHistory()') && js.includes('finance-source-monthly') && js.includes('finance-annual-detail'), 'Finance page must render yearly accordions and reference-style monthly tables');
assert.ok(js.includes('const yearCount=Array.isArray(source.years)?source.years.length:0') && !js.includes('source.years.length===5') && js.includes("fmtMonth=value=>Number(value)===0?'':financeSourceRub(value)") && js.includes("annualMonths=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек']") && js.includes('const renderGroup=(type,items)=>') && js.includes('data-finance-row='), 'Finance history must accept any number of years, leave unknown monthly cells blank, and bind 2026 edits to original rows');
assert.ok(browserTest.includes('finance-history-dynamic.json') && browserTest.includes('financeTest.waitForFunction') && browserTest.includes('financeConfig.workbook2026.expenses[0].months[1]===456') && browserTest.includes('sourceHistory.expense[0].values[5]===777'), 'Browser tests must cover annual and monthly finance edits across historical and future years');
assert.ok(js.includes('data-source-edit-category') && js.includes('data-source-edit-value') && js.includes('data-source-add-category') && js.includes('source.summary[kind][yearIndex]=data[totalKey]'), 'Imported annual and monthly finance categories must be editable for every available year and stay synchronized');
assert.ok(js.includes("['машина','автомобиль','покупка автомобиля'].includes(String(item?.category||'').trim().toLocaleLowerCase('ru-RU'))") && js.includes('Крупные покупки из накоплений') && js.includes('Остаток месяца без крупных покупок'), 'Car purchase must be separated from ordinary expenses and monthly balance');
assert.ok(js.includes('finance-source-update-notice') && js.includes('monthlyByYear[\'2025\']'), 'Existing local finance history must request reimport for missing 2025 monthly data');
assert.ok(html.includes('app.js?v=life-dashboard-mobile-layout-v101-20261207'), 'HTML must request the current app script version');
assert.ok(html.includes("navigator.serviceWorker.register('./sw.js?v=life-space-ui-stability-v118-20261207'") && html.includes('registration.update()'), 'HTML must register and force-update the current service worker');
assert.ok(serviceWorker.includes("const CACHE_NAME = 'life-os-v1198'"), 'Service worker cache must be refreshed for typography assets');
assert.ok(css.includes('.header-day-context{display:grid!important;grid-template-columns:minmax(0,.82fr)') && css.includes('.topbar.is-scrolled-compact .header-profile') && js.includes('function updateMobileHeaderCollapse()'), 'Mobile header must show all daily indicators in one row and collapse on scroll');
assert.ok(css.includes('grid-template-rows:minmax(0,1fr)!important;grid-auto-flow:row!important'), 'Mobile daily context must stay on one row');
assert.ok(css.includes('.header-day-context>:nth-child(n+5){display:none!important}'), 'Extra mobile header children must not wrap indicators');
assert.ok(html.includes('id="focusDayAllTasksDialog"') && html.includes('id="smartFocusList"') && !html.includes('lifeNavigatorDialog') && !html.includes('lifeNavigatorQuadrants'), 'There must be only one task-and-priority system in the General tasks popup');
assert.ok(!html.includes('id="lifeNavigatorOpen"') && !html.includes('id="lifeNavigatorDialog"') && !html.includes('dashboard-life-navigator-summary'), 'Separate duplicate priority-matrix entry points must not exist');
assert.ok(js.includes("const quadrantRows=LIFE_NAV_QUADRANTS.map") && js.includes("renderTaskList(target,'q'+key,rows,false,false)"), 'The common task list must render all four editable priority sectors');
assert.ok(js.includes('const LIFE_NAV_QUESTIONS=') && js.includes('function lifeNavSave(') && js.includes('function lifeNavCreate(') && js.includes('function renderLifeNavigator('), 'Life Navigator answer, task, and render logic must exist');
assert.ok(js.includes('currentPressure<1000') && js.includes('currentPressure<1010') && js.includes('currentPressure<=1025'), 'Daily context must show grounded pressure ranges');
for (const phase of ['Полнолуние · проверь реакцию','Убывающая Луна · завершение','Новолуние · обновление планов','Растущая Луна · небольшой старт']) assert.ok(js.includes(phase), 'Moon phase guidance missing: '+phase);
assert.ok(js.includes('const weekdayAdvice=[') && js.includes("weekdayName+' · фокус-блок'") && js.includes("weekdayName+' · сверка курса'") && js.includes("weekdayName+' · довести до результата'"), 'Daily planning prompts must be grounded in current weekday advice');
for (const sphere of ['Финансы и безопасность','Здоровье и тело','Карьера и развитие','Партнёр, отношения','Семья, в том числе питомцы','Друзья и окружение','Личное время и хобби (только для себя)','Призвание / вклад в мир']) assert.ok(js.includes(sphere), 'Life wheel sphere missing: '+sphere);
assert.ok(!js.includes("id:'pets',name:'Питомцы'"), 'Pets belong within the family life wheel sphere');
assert.ok(js.includes('normalizeFinanceCategoryLabel') && js.includes('lifeFinanceCleanupVersion'), 'Finance category migration missing');
assert.ok(css.includes('.daily-context-signal.risk') && css.includes('.daily-context-signal.ok') && css.includes('.daily-context-signal.neutral'), 'Daily signal color states missing');
assert.ok(html.includes('id="smartWeatherOpen"') && html.includes('id="operationalFociList"'), 'Operational dashboard controls missing');
assert.ok(js.includes('name=Vladivostok') && js.includes("timezone:'Asia/Vladivostok'") && js.includes("'Влдк · '"), 'Weather must be geocoded by city and fixed to Vladivostok');
assert.ok(js.includes('async function renderOperationalKp') && js.includes("value.textContent=kp===null?'н/д'"), 'Geomagnetic index must show n/d when unavailable');
assert.ok(js.includes('function renderOperationalFoci') && js.includes('state.operationalDashboard.foci'), 'Manual focus editor and persistence missing');
assert.ok(js.includes('renderOperationalFoci();') && js.includes('renderWeekAgenda();'), 'Operational foci and upcoming events must render on overview');
assert.ok(html.includes('Ближайшие события') && html.includes('Текущие задачи') && !html.toLowerCase().includes('гороскоп'), 'Dashboard labels must be compact and horoscope-free');
assert.ok(serviceWorker.includes('style.css?v=life-space-ui-stability-v118-20261207') && serviceWorker.includes('app.js?v=life-dashboard-mobile-layout-v101-20261207'), 'Service worker must precache the current versioned assets');
assert.ok(diagnostic.includes('ОБНОВЛЕНИЕ И ФИНАНСОВОЕ ОКНО ПРОВЕРЕНЫ') && diagnostic.includes("styleVersion='life-space-ui-stability-v118-20261207'") && diagnostic.includes("swVersion='life-space-ui-stability-v118-20261207'") && diagnostic.includes("fetch('./style.css?v='+styleVersion"), 'Diagnostic page must verify the current stylesheet and service worker');
assert.equal(manifest.short_name, 'Навигатор', 'PWA manifest must use the Russian app name');
const publicSource=(html+js).replace(/Владивосток/g,'');
assert.ok(!/@milana|159 см/.test(publicSource), 'Public source contains personal profile data');
assert.ok(!js.includes('679611'), 'Public source contains a personal financial balance');

assert.ok(html.includes('id="headerTurningPointsBtn"') && html.includes('id="turningPointsDialog"') && html.includes('Поворотные события</button>') && html.includes('Поворотные события</h2>'), 'Turning points header button and dialog must exist');
assert.ok(js.includes('const TURNING_POINT_QUESTIONS=') && js.includes('Отношения с Димой') && js.includes('Какие знакомства, знания, события или возможности не произошли бы без этого опыта?') && js.includes('state.turningPointEvents'), 'Turning point reflection prompts and persisted events must exist');
assert.ok(css.includes('.turning-points-grid{display:grid') && css.includes('.turning-point-question textarea') && html.includes('id="turningPointsNetwork"') && html.includes('id="turningPointsLinkForm"') && js.includes('function renderTurningPointNetwork()'), 'Turning points must render event tiles, reflection fields, and editable links');
assert.ok(js.includes('state.turningPointSeedVersion!==1') && js.includes('state.turningPointSeedVersion=1'), 'Starter events must migrate once so deleted events do not reappear');
assert.ok(css.includes('.header-day-context>:nth-child(4){grid-column:4!important;grid-row:1!important}'), 'Mobile daily context cells must be forced into one row');
assert.ok(serviceWorker.includes('style.css?v=life-space-ui-stability-v118-20261207') && serviceWorker.includes('app.js?v=life-dashboard-mobile-layout-v101-20261207') && serviceWorker.includes('life-os-v1198'), 'Service worker must precache current assets and cache version');

assert.ok(html.includes('id="operationalFociList" class="operational-foci-list current-tasks-list"') && html.includes('id="currentTasksCard"') && html.includes('id="currentTasksTitle">Текущие задачи</h3>') && html.includes('class="card operational-foci-card"') && html.includes('id="focusDayTaskList"') && html.includes('id="focusDayAllTasksDialog"') && html.includes('id="focusDayAllTasksOpen"') && html.includes('id="focusDayAllTasksCount"'), 'Focus Day and separate Current tasks card must both exist');
assert.ok(html.includes('id="smartFocusList"') && html.includes('Общие задачи') && !html.includes('dashboardPriorityQuadrants'), 'Overview must keep one common task popup without a duplicate matrix preview');
assert.ok(!html.includes('lifeNavigatorDialogQuadrants') && js.includes("host.innerHTML='<div class=\"smart-focus-quadrant-groups\">"), 'Priority sectors must be rendered directly in the common task list');
assert.ok(html.indexOf('id="smartFocusList"')>html.indexOf('id="focusDayAllTasksDialog"') && html.indexOf('id="smartFocusList"')<html.indexOf('id="page-tasks"'), 'The single priority-grouped task list must be inside the General tasks popup');
assert.ok(!html.includes('id="quickCaptureOpenBtn"'), 'Hidden duplicate quick-capture control must not remain in the overview');
assert.ok(js.includes("initLifeDragSort(target,'.smart-focus-item:not(.smart-focus-completed)'") && js.includes('state.operationalDashboard.focusOrder=order') && js.includes("renderTaskList(target,'q'+key,rows,false,false)") && js.includes("renderTaskList(focusHost,'f',focusRows,true)") && js.includes("LIFE_NAV_QUADRANTS.map") && js.includes("row.addEventListener('dblclick'") && js.includes('moveTaskBetweenLists(row.dataset.taskRef,!isFocusDay)'), 'General and Focus day tasks must sync and transfer on double-click');

assert.ok(js.includes("String(new Date().getFullYear())") && js.includes("const extraYears=new Set"), 'Annual finance history must include the current year so it can appear first');
assert.ok(!html.includes('dashboard-life-nav-heading') && !html.includes('dashboard-life-navigator-summary'), 'Duplicate dashboard matrix controls must be removed');
assert.ok(!html.includes('dashboardPriorityQuadrants') && js.includes("lifeNavQuadrantForRow(row)"), 'Priority changes must be driven by the canonical task quadrant data, not a duplicate dashboard matrix');
assert.ok(!html.includes('id="lifeNavigatorTitle"') && !html.includes('Матрица приоритетов'), 'A separate Priority Matrix title/dialog must not duplicate the common task list');
assert.ok(css.includes('#dashboardLifeWheel{width:100%!important;height:auto!important;max-height:none!important;max-width:none!important}'), 'Dashboard life score bars must use the full card width');
assert.ok(js.includes("['important-urgent','not-important-urgent'].includes(lifeNavQuadrantForRow(row))") && js.includes("toast('Задача добавлена в фокус дня')") && js.includes("data-smart-pin-ref") && js.includes("important-urgent") && js.includes("state.operationalDashboard.focusOrder.unshift(ref)"), 'Focus Day must show both urgent quadrants and the star must pin tasks');
assert.ok(js.includes('<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5') && js.includes("row.pinned?' is-pinned':'") && js.includes('aria-pressed=') && css.includes('.smart-focus-item>.smart-focus-pin svg path') && css.includes('fill:none!important') && css.includes('.smart-focus-item>.smart-focus-pin.is-pinned svg path{fill:currentColor!important'), 'Task priority star must be a compact SVG outline and fill only when pinned');
assert.ok(js.includes('data-smart-quadrant-add') && js.includes("window.prompt('Новая задача · '+label)") && js.includes('navigatorQuadrant:quadrant'), 'Every priority category must provide a quick-add button that assigns the new task to that quadrant');
console.log('LIFE SPACE structural smoke checks passed.');

assert.ok(js.includes('function portalFinanceHeaderControls()') && js.includes("if(p==='finance')portalFinanceHeaderControls();"), 'Finance quick controls and actions must be portaled into the section header');
assert.ok(css.includes('.section-modal-header-actions>.finance-header-portal') && css.includes('height:34px!important'), 'Finance header controls must align to a shared button height');

assert.ok(html.includes('class="btn top-film-link" href="https://artifexform.github.io/movie/"') && html.includes('class="top-film-icon" viewBox="0 0 24 24"'), 'Dashboard header must include the accessible filmstrip link to the movie site');
assert.ok(css.includes('.top-actions>.top-film-link') && css.includes('.top-film-icon{'), 'Movie shortcut must render as a compact icon button in the header');

assert.ok(js.includes("const focusRows=items.filter(row=>!excludedUrgentRefs.includes(row.taskRef)&&(['important-urgent','not-important-urgent'].includes(lifeNavQuadrantForRow(row))||manualFocusRefs.includes(row.taskRef)))") && js.includes('manualFocusRefs') && js.includes('excludedUrgentRefs'), 'Focus day must prioritize both urgent quadrants and allow explicit manual additions without changing quadrants');
assert.ok(js.includes('data-task-drag-handle') && js.includes('__focusDayCrossDragBound') && js.includes("toast('Задача добавлена в фокус дня')"), 'Tasks must be movable between current tasks and focus day by drag and drop');
assert.ok(html.includes('focus-day-drag-hint') && css.includes('.smart-focus-drag-handle'), 'Dashboard must show a drag affordance for task transfer');

assert.ok(html.includes('class="card dashboard-shopping-summary"') && html.includes('id="shoppingListForm"') && html.includes('id="shoppingListItems"'), 'Dashboard must include the fourth shopping-list block');
assert.ok(js.includes('function inferShoppingCategory(name)') && js.includes('function openShoppingPurchase(itemId)') && js.includes('pendingShoppingPurchaseId') && js.includes('Записать покупку в расходы'), 'Purchased shopping items must open a prefilled expense operation and be removed only after saving');

assert.ok(html.includes('id="aboutTabs"') && html.includes('class="about-wheel-tab"') && html.includes('id="aboutLifeWheelToggle"') && !html.includes('id="dashboardOpenLifeWheel"'), 'Balance wheel must be a tab-style button inside About, not a separate dashboard card');
assert.ok(html.includes('id="dashboardTodayEvents"') && html.includes('Ближайшие события') && js.includes('function renderTodayEvents()') && js.includes('renderTodayEvents();') && js.includes('offset>2') && js.includes('Послезавтра'), 'Dashboard summary must render events scheduled for the next three days');

const focusBlockIndex=html.indexOf('id="smartFocusBlock"');
const shoppingBlockIndex=html.indexOf('class="card dashboard-shopping-summary"');
assert.ok(focusBlockIndex>=0 && shoppingBlockIndex>focusBlockIndex && !html.includes('id="lifeNavigatorDialog"') && !html.includes('id="lifeNavigatorAccordion"'), 'Focus day opens one task popup with priority sectors; Shopping remains a separate dashboard card');
const summaryGridStart=html.indexOf('class="dashboard-summary-grid"');
const summaryGridEnd=html.indexOf('</section>',summaryGridStart);
assert.ok(!html.slice(summaryGridStart,summaryGridEnd).includes('dashboard-shopping-summary'), 'Shopping list must be removed from the lower summary row');
assert.ok(css.includes('#page-overview>.dashboard-shopping-summary{') && css.includes('grid-column:2!important;grid-row:1!important;') && css.includes('#page-overview>.overview-week-card{grid-column:3!important;grid-row:1!important}'), 'Shopping list must occupy the middle top column beside Focus day');

assert.ok(html.includes('id="focusDayAllTasksOpen"') && html.includes('id="focusDayAllTasksDialog"') && html.includes('id="smartFocusList"') && !html.includes('<details class="focus-day-all-tasks"'), 'General tasks must open in a dedicated popup rather than expand inline');
assert.ok(js.includes("focusDayAllTasksDialog") && js.includes("dialog.showModal()") && js.includes("focusDayAllTasksClose"), 'General tasks popup must have working open and close actions');
assert.ok(css.includes('.focus-day-all-tasks-dialog .smart-focus-quadrant-list{') && css.includes('height:auto!important') && css.includes('max-height:none!important') && css.includes('overflow:visible!important'), 'Expanded priority groups must show their full content without an inner scroll area');
assert.ok(css.includes('#page-overview .focus-day-all-tasks-dialog #smartFocusList{') && css.includes('overflow-y:auto!important'), 'The whole general tasks popup list must scroll with the mouse wheel');
assert.ok(browserTest.includes('full popup scrolls with the mouse wheel') && browserTest.includes('page.mouse.wheel(0,600)'), 'Browser smoke test must verify mouse-wheel scrolling in the full general tasks popup');
assert.ok(browserTest.includes('right-click task menu moves a task into the selected quadrant'), 'Browser smoke test must verify right-click quadrant reassignment');

assert.ok(html.includes('БЛИЖАЙШИЕ 3 ДНЯ') && html.includes('Ближайшие события'), 'Dashboard events card must be titled Upcoming events');
assert.ok(js.includes("offset>2") && js.includes("Послезавтра") && js.includes("Завтра"), 'Dashboard must show today, tomorrow and the day after tomorrow only');
assert.ok(css.includes('.dashboard-today-events-list{') && css.includes('max-height:160px') && css.includes('overflow-y:auto') && css.includes('overscroll-behavior:contain'), 'Upcoming events list must have bounded height and independent vertical scrolling');

assert.ok(css.includes('h2,.card-title h2,.card-title h3') && css.includes('font-size:var(--size-h2)!important') && css.includes('color:var(--color-heading)!important'), 'Overview card titles must use reference h2 typography and heading color');
assert.ok(css.includes('h2,.card-title h2,.card-title h3') && css.includes('font-size:var(--size-h2)!important') && css.includes('font-weight:var(--weight-semibold)!important') && css.includes('color:var(--color-heading)!important'), 'Dashboard card headings must use the reference typography tokens');
assert.ok(css.includes('Four operational cards in one equal-width row; list rhythm is 0.2× row height.') && css.includes('grid-template-columns:repeat(4,minmax(0,1fr))!important') && css.includes('grid-template-rows:360px auto!important'), 'Four main operational cards must share one row and equal dimensions');
assert.ok(css.includes('row-gap:6px!important') && css.includes('flex-basis:29px!important'), 'List row gap must be about 0.2 of the 29px row height');
assert.ok(css.includes('width:22px!important;height:22px!important') && css.includes('body *{\n  font-family:var(--font-sans)!important;'), 'Voice input buttons and all interface text must use the shared sans font');

assert.ok(js.includes('viewBox="0 0 24 24"') && js.includes('className=\'life-space-voice-mic\';button.innerHTML=') && js.includes('M12 2.75a3.25 3.25 0 0 0-3.25 3.25v5'), 'Voice input button must use the Lucide-style outlined microphone glyph');
assert.ok(js.includes('M12 2.75a3.25 3.25 0 0 0-3.25 3.25v5') && css.includes('#page-overview.page.active #operationalFociList .operational-focus-row .life-space-voice-mic') && css.includes('right:28px!important') && css.includes('translateY(-50%)!important') && css.includes('width:18px!important;height:18px!important') && css.includes('fill:none!important'), 'Current-task microphone must be a compact outline SVG centered in its row before delete');

assert.ok(css.includes('Screenshot fix: exact card order, actual rendered 29px rows and 6px list gaps.') && css.includes('#page-overview.page.active>#smartFocusBlock{grid-column:1!important;grid-row:1!important') && css.includes('#page-overview.page.active>#currentTasksCard{grid-column:2!important;grid-row:1!important') && css.includes('#page-overview.page.active>.dashboard-shopping-summary{grid-column:3!important;grid-row:1!important') && css.includes('#page-overview.page.active>.overview-week-card{grid-column:4!important;grid-row:1!important'), 'Overview cards must render in requested order');
assert.ok(css.includes('Definitive dashboard row system: identical outer row dimensions everywhere.') && css.includes('#page-overview.page.active #focusDayTaskList .smart-focus-item') && css.includes('#page-overview.page.active #shoppingListItems .shopping-list-row') && css.includes('#page-overview.page.active #operationalFociList .operational-focus-row') && css.includes('#page-overview.page.active #overviewWeekList .global-goal-row') && css.includes('#page-overview.page.active #dashboardTodayEvents .dashboard-today-event') && css.includes('#page-overview.page.active #dashboardActivityList .dashboard-activity-item') && css.includes('flex:0 0 35px!important') && css.includes('height:35px!important') && css.includes('gap:6px!important'), 'Every rendered dashboard row must use the exact 35px Global Goals outer height and 6px gap');

assert.ok(!html.includes('lifeNavigatorDialog') && !html.includes('lifeNavigatorDialogQuadrants') && html.includes('id="smartFocusList"'), 'There must not be a second matrix dialog separate from General tasks');
assert.ok(js.includes("host.innerHTML='<div class=\"smart-focus-quadrant-groups\">") && js.includes("data-smart-quadrant-list"), 'Four priority sectors must be the grouped content of the common task list');

assert.ok(html.includes('class="card overview-week-card global-goals-card"') && html.includes('id="overviewWeekTitle">Глобальные цели</h3>') && !html.includes('id="overviewWeekTitle">Ближайшие события</h3>'), 'The former upcoming-events card must be replaced with Global goals');
assert.ok(!js.includes("current!=='important-urgent'||row.priority==='urgent'||due&&due<=today") && js.includes("lifeNavQuadrantForRow(row)==='important-not-urgent'"), 'Do not auto-reclassify tasks when legacy priority data is ambiguous');
assert.ok(js.includes('Глобальные цели пока не добавлены.') && js.includes('function renderWeekAgenda()') && js.includes("lifeNavQuadrantForRow(row)==='important-not-urgent'"), 'Global goals card must display tasks assigned to the Global goals quadrant');
assert.ok(js.includes('Важно, но не срочно <small>(глобальные цели)</small>') && css.includes('font-size:var(--size-small);'), 'Quadrant label must show Global goals in small parentheses using the shared small-text size');

assert.ok(html.includes('id="smartFocusList"') && js.includes("const quadrantRows=LIFE_NAV_QUADRANTS.map") && !html.includes('lifeNavigatorQuadrants'), 'One grouped list is the sole priority system inside the task popup');
assert.ok(js.includes('const layer=field.parentElement||document.body;') && js.includes('if(button.parentElement!==layer)layer.appendChild(button)') && js.includes("button.style.position='absolute'") && js.includes("if(field.closest('#operationalFociList .operational-focus-row'))") && js.includes("button.style.right='28px'") && js.includes("button.style.top='50%'") && js.includes("button.style.transform='translateY(-50%)'"), 'Current-task microphone must be centered in its row and placed before the delete control');
assert.ok(css.includes('.focus-day-all-tasks-dialog .smart-focus-quadrant-list{') && css.includes('.focus-day-all-tasks-dialog'), 'The single task popup must retain full-height priority groups and its scroll behavior');
assert.ok(js.includes("state.operationalDashboard.quadrantOrder[key]=order") && js.includes("initLifeDragSort(target,'.smart-focus-item[data-task-ref]'") && js.includes("initLifeDragSort(list,'.life-nav-task[data-task-ref]'") && js.includes(".life-nav-task[data-task-ref]"), 'Priority quadrant task rows must reorder within their current sector and persist their order');
assert.ok(browserTest.includes('tasks reorder inside their quadrant and the order persists') && browserTest.includes("quadrantOrder?.['important-not-urgent']"), 'Browser smoke test must verify persistent drag sorting within a priority quadrant');

assert.ok(css.includes('LIFE SPACE · visual stabilization: sidebar, header and dashboard rows') && css.includes('grid-template-areas:') && css.includes('"profile crumb"') && css.includes('min-width:0!important'), 'Dashboard stabilization must keep header groups and flexible content columns separated');
assert.ok(css.includes('.shopping-list-row{') && css.includes('grid-template-columns:minmax(0,1fr) minmax(0,104px) 24px!important') && css.includes('.shopping-list-meta') && css.includes('.shopping-list-remove'), 'Shopping rows must have independent name, price and remove columns');
assert.ok(css.includes('.sidebar .nav button:hover') && css.includes('filter:grayscale(1) sepia(.28) saturate(.65)!important') && css.includes('.nav-text'), 'Sidebar navigation must use restrained colors while retaining icon assets');
assert.ok(css.includes('.operational-focus-row .life-space-voice-mic') && css.includes('right:28px!important') && css.includes('top:50%!important') && css.includes('translateY(-50%)!important'), 'Current task microphone must be centered and separated from the remove button');
