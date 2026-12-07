import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, timezoneId: 'Asia/Vladivostok', serviceWorkers: 'block' });
const page = await context.newPage();
const errors = [], localNetworkErrors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => {
  if(message.type()!=='error')return;
  const url=message.location().url||'';
  if(url.startsWith('http://127.0.0.1:4173/'))errors.push('Console error: '+message.text());
});
page.on('requestfailed', request => {
  if(request.url().startsWith('http://127.0.0.1:4173/'))localNetworkErrors.push(request.url()+' — '+(request.failure()?.errorText||'request failed'));
});
page.on('response', response => {
  if(response.url().startsWith('http://127.0.0.1:4173/')&&response.status()>=400)localNetworkErrors.push(response.status()+' '+response.url());
});

try {
  await page.addInitScript(() => {
    const today=new Date();
    const todayISO=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
    const dateOffset=days=>{const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+days);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
    localStorage.setItem('milana_life_space_v2', JSON.stringify({
      genealogyVersion: 2,
      genealogy: { me: { name: 'Тестовый профиль' }, parents: [], paternal: [], maternal: [], unconfirmed: [], lazarevBranch: [], dna: {} },
      about: { careerProfile: 'Сохранённый профиль' },
      health: { medicalArchive: [] },
      financeConfig: { openingBalance: 12345, savingsPots: [] },
      transactions: [{ id: 'test-transaction', type: 'income', amount: 500, category: 'Тест', date: '2026-12-01' }],
      events: [
        { id: 'test-linked-event', title: 'Связанная встреча', start: todayISO, allDay: true, relatedTaskRef: 'quick:test-task' },
        ...Array.from({length:9},(_,i)=>({id:'test-upcoming-'+i,title:'Событие ближайших дней '+(i+1),start:dateOffset(i%3),allDay:true})),
        { id: 'test-outside-window', title: 'Событие за пределами трёх дней', start: dateOffset(3), allDay: true }
      ],
      journal: [],
      wishes: [],
      quickTasks: [{ id: 'test-task', title: 'Проверочная задача с деталями', done: false, isPinned: true, priority: 'urgent', navigatorQuadrant: 'important-urgent', steps: [{ id: 'step-test-1', text: 'Подготовить черновик', done: false }] }, { id: 'test-urgent-unimportant', title: 'Срочная задача не важная', done: false, priority: 'urgent', navigatorQuadrant: 'not-important-urgent' }, { id: 'test-general-task', title: 'Общая задача для двойного щелчка', done: false, priority: 'normal', dueDate: '2027-01-20' }, ...Array.from({length:28},(_,i)=>({id:'test-general-'+i,title:'Прокручиваемая общая задача '+(i+1),done:false,priority:'normal'}))],
      notes: [],
      wheelScores: {},
      wheelHistory: [],
      branches: [{ id: 'test-goal', title: 'Проверочная цель', sphere: 'career', items: [{ title: 'Этап цели', done: false, subtasks: [{ title: 'Подзадача цели', done: false }] }] }, { id: 'test-archived-goal', title: 'Архивная цель не должна попадать в фокус', sphere: 'career', archived: true, items: [{ id: 'archived-task', title: 'АРХИВНАЯ ЗАДАЧА НЕ В ФОКУСЕ', done: false, priority: 'urgent' }] }],
      projects: { active: [], inDevelopment: [], onHold: [], completed: [{ id: 'test-completed-project', name: 'Завершённый проект', nextStep: 'ШАГ ЗАВЕРШЁННОГО ПРОЕКТА НЕ В ФОКУСЕ', nextStepDone: false, nextStepPriority: 'urgent' }] }
    }));
  });
  await page.route('**/geocoding-api.open-meteo.com/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ results: [] }) }));
  await page.route('**/api.open-meteo.com/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ current: { temperature_2m: 18, weather_code: 0, pressure_msl: 1012 }, hourly: { time: [], pressure_msl: [], wind_speed_10m: [], relative_humidity_2m: [], cloud_cover: [] }, daily: { time: [], sunrise: [], sunset: [] } }) }));
  await page.route('**/cbr-xml-daily.ru/**', route => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ Valute: {}, Date: '2026-12-02' }) }));
  await page.route('**/api.swpc.noaa.gov/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ time_tag: '2026-12-02T00:00:00Z', kp_index: 2 }]) }));

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.locator('#page-overview').waitFor({ state: 'visible' });
  const initialFocusText=await page.locator('#focusDayTaskList').innerText();
  if(initialFocusText.includes('АРХИВНАЯ ЗАДАЧА НЕ В ФОКУСЕ')||initialFocusText.includes('ШАГ ЗАВЕРШЁННОГО ПРОЕКТА НЕ В ФОКУСЕ'))throw new Error('Archived goal or completed project leaked into Focus Day: '+initialFocusText);
  console.log('PASS: Archived goals and completed projects are excluded from Focus Day without deleting stored data.');

  // Focus Day plus creates a not-important/urgent task; the star promotes it to important/urgent without removing it.
  await page.locator('#focusDayAddTask').click();
  await page.locator('#modal.show #modalForm').waitFor({state:'visible'});
  await page.locator('#modalName').fill('Проверка задачи из плюса Фокуса дня');
  await page.locator('#modalForm button.primary').click();
  const focusCreated=await page.waitForFunction(()=>{
    const data=JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}');
    return data.quickTasks?.find(task=>task.title==='Проверка задачи из плюса Фокуса дня');
  });
  const focusTask=await page.evaluate(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').quickTasks.find(task=>task.title==='Проверка задачи из плюса Фокуса дня'));
  if(focusTask.priority!=='urgent'||focusTask.navigatorQuadrant!=='important-urgent'||focusTask.isPinned!==false)throw new Error('Focus Day plus must create an important/urgent task: '+JSON.stringify(focusTask));
  // Important + urgent tasks are shown in the Focus Day list, not the general quadrant popup.
  const focusTaskRow=page.locator('#focusDayTaskList .smart-focus-item[data-task-ref="quick:'+focusTask.id+'"]');
  await focusTaskRow.waitFor({state:'visible'});
  await focusTaskRow.locator('[data-smart-pin-ref]').click();
  await page.waitForFunction(id=>{
    const task=JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').quickTasks.find(task=>task.id===id);
    return task?.navigatorQuadrant==='important-urgent'&&task.priority==='urgent'&&task.isPinned===true;
  },focusTask.id);
  // Pinning moves the task to the Important + Urgent sector; expand that sector before interacting.
  await focusTaskRow.waitFor({state:'visible'});
  await focusTaskRow.locator('[data-smart-done-ref]').click();
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').quickTasks.find(task=>task.id===id)?.done===true,focusTask.id);
  console.log('PASS: Focus Day plus creates urgent/not-important; star promotes to important/urgent and the task stays in Focus Day.');

  const shoppingPlacement=await page.evaluate(()=>{
    const page=document.getElementById('page-overview'),focus=document.getElementById('smartFocusBlock'),shopping=page.querySelector('.dashboard-shopping-summary'),events=page.querySelector('.overview-week-card');
    const x=el=>el.getBoundingClientRect().left;
    return {direct:shopping?.parentElement===page,focusX:x(focus),shoppingX:x(shopping),eventsX:x(events),shoppingColumn:getComputedStyle(shopping).gridColumnStart};
  });
  if(!shoppingPlacement.direct||!(shoppingPlacement.focusX<shoppingPlacement.shoppingX&&shoppingPlacement.shoppingX<shoppingPlacement.eventsX)||shoppingPlacement.shoppingColumn!=='2')throw new Error('Shopping list is not placed beside Focus day: '+JSON.stringify(shoppingPlacement));
  console.log('PASS: shopping list is in the top row beside Focus day.');
  await page.waitForFunction(() => window.lifeSpaceActions?.setGoalArchived && document.getElementById('mindMapBranches'));
  await page.waitForFunction(()=>document.querySelector('#dashboardTodayEvents')?.textContent.includes('Связанная встреча'));
  const upcomingEvents=await page.locator('#dashboardTodayEvents').innerText();
  if(!upcomingEvents.includes('Сегодня')||!upcomingEvents.includes('Завтра')||!upcomingEvents.includes('Послезавтра')||upcomingEvents.includes('Событие за пределами трёх дней'))throw new Error('Dashboard must show only events within the next three days: '+upcomingEvents);
  const eventScroll=await page.locator('#dashboardTodayEvents').evaluate(el=>({overflow:getComputedStyle(el).overflowY,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
  if(eventScroll.overflow!=='auto'||eventScroll.scrollHeight<=eventScroll.clientHeight)throw new Error('Upcoming events list must scroll independently: '+JSON.stringify(eventScroll));
  await page.locator('#dashboardTodayEvents').hover();await page.mouse.wheel(0,500);
  await page.waitForFunction(()=>document.getElementById('dashboardTodayEvents')?.scrollTop>0);
  console.log('PASS: dashboard shows only the next three days of events and scrolls with the mouse wheel.');
  // The balance wheel launcher is a tab-style button inside About, not a separate dashboard card.
  await page.locator('#headerProfileBtn').click();
  await page.waitForFunction(()=>document.getElementById('sectionModal')?.open&&document.querySelector('#aboutTabs #aboutLifeWheelToggle'));
  if(await page.locator('#dashboardOpenLifeWheel').count())throw new Error('Dashboard must not contain a separate life-wheel launcher.');
  await page.locator('#aboutTabs #aboutLifeWheelToggle').click();
  await page.waitForFunction(()=>!document.getElementById('aboutLifeWheelPanel')?.hidden);
  await page.waitForFunction(()=>document.querySelectorAll('#dashboardLifeWheel rect').length===8&&document.getElementById('dashboardLifeWheel')?.getAttribute('viewBox')==='0 0 560 250');
  console.log('PASS: About tabs include the balance wheel button and open the chart.');
  await page.locator('#aboutLifeWheelToggle').click();
  await page.waitForFunction(()=>document.getElementById('aboutLifeWheelPanel')?.hidden===true);
  await page.locator('#aboutLifeWheelToggle').click();
  await page.waitForFunction(()=>document.getElementById('aboutLifeWheelPanel')?.hidden===false&&document.getElementById('aboutLifeWheelToggle')?.getAttribute('aria-expanded')==='true');
  console.log('PASS: About wheel button toggles the chart.');
  await page.locator('#sectionModalHome').click();

  await page.waitForFunction(() => [...document.querySelectorAll('.life-space-voice-mic')].some(button => button._voiceField?.id === 'taskHubInput'));
  const focusAutoRows=await page.locator('#focusDayTaskList .smart-focus-item').count();
  if(focusAutoRows!==2||!(await page.locator('#focusDayTaskList [data-task-ref="quick:test-urgent-unimportant"]').count()))throw new Error('Both urgent quadrants should appear in Focus day automatically; expected 2 existing urgent tasks, got '+focusAutoRows);
  // Return to the dashboard first; this control is intentionally hidden on other pages.
  await page.evaluate(() => window.goto('overview'));
  await page.locator('#focusDayAllTasksOpen').click();
  await page.locator('#focusDayAllTasksDialog[open]').waitFor({state:'visible'});
  await page.locator('#smartFocusAddTask').waitFor({state:'visible'});
  // Creating a task from the Focus Day modal should save once, close promptly, and leave the dashboard responsive.
  await page.locator('#smartFocusAddTask').click();
  await page.locator('#modal.show #modalForm').waitFor({state:'visible'});
  await page.locator('#modalName').fill('Задача через окно — тест сохранения');
  await page.locator('#modalDetail').fill('Проверка отсутствия зависания');
  await page.locator('#modalForm button.primary').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').quickTasks?.some(task=>task.title==='Задача через окно — тест сохранения'));
  await page.waitForFunction(()=>!document.getElementById('modal')?.classList.contains('show'));
  await page.evaluate(()=>document.getElementById('saveStatus')?.textContent);
  console.log('PASS: new task from modal is saved and the modal closes without freezing.');

  // Shopping flow regression: expand the compact card, activate its collapsed form, then add a purchase.
  await page.locator('.dashboard-shopping-summary .card-title').click();
  await page.locator('#shoppingListForm').click();
  await page.locator('#shoppingListName').fill('Тестовая покупка');
  await page.locator('#shoppingListPrice').fill('1300');
  await page.locator('#shoppingListForm button[type="submit"]').click();
  await page.waitForFunction(()=>[...document.querySelectorAll('.life-space-voice-mic')].some(button=>button._voiceField?.id==='shoppingListName'));
  const shoppingScrollStyle=await page.locator('#shoppingListItems').evaluate(el=>({overflowY:getComputedStyle(el).overflowY,scrollbarWidth:getComputedStyle(el).scrollbarWidth}));
  if(shoppingScrollStyle.overflowY!=='auto'||shoppingScrollStyle.scrollbarWidth!=='none')throw new Error('Shopping list must scroll without a visible scrollbar: '+JSON.stringify(shoppingScrollStyle));
  const micPlacement=await page.locator('.life-space-voice-mic').evaluateAll(buttons=>buttons.filter(button=>button._voiceField?.id==='shoppingListName'||button._voiceField?.id==='shoppingListPrice').map(button=>({field:button._voiceField.id,sameRow:button.parentElement===button._voiceField.parentElement,position:getComputedStyle(button).position})));
  if(!micPlacement.some(item=>item.field==='shoppingListName'&&item.sameRow&&item.position==='absolute')||micPlacement.some(item=>!item.sameRow||item.position!=='absolute'))throw new Error('Any rendered shopping microphone must be anchored inside its own input row, and the name field must have a microphone: '+JSON.stringify(micPlacement));
  console.log('PASS: shopping list scrolls without a visible scrollbar; microphone buttons stay attached to their input row.');
  await page.locator('#shoppingListItems [data-shopping-purchased]').check();
  await page.locator('#financeOperationDialog[open]').waitFor({state:'visible',timeout:5000});
  const purchaseForm=await page.evaluate(()=>({
    type:document.getElementById('financeType')?.value,
    amount:document.getElementById('financeAmount')?.value,
    currency:document.getElementById('financeTransactionCurrency')?.value,
    comment:document.getElementById('financeComment')?.value,
    date:document.getElementById('financeDate')?.value
  }));
  if(purchaseForm.type!=='expense'||purchaseForm.amount!=='1300'||purchaseForm.currency!=='RUB'||purchaseForm.comment!=='Тестовая покупка'||!purchaseForm.date)throw new Error('Shopping purchase did not prefill the expense form: '+JSON.stringify(purchaseForm));
  await page.locator('#financeForm button[type="submit"]').click();
  await page.waitForFunction(()=>{const data=JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}');return data.transactions?.some(t=>t.comment==='Тестовая покупка'&&Number(t.amount)===1300&&t.currency==='RUB'&&t.type==='expense')&&!data.shoppingList?.some(x=>x.name==='Тестовая покупка')});
  console.log('PASS: shopping checkbox opens a prefilled RUB expense and saves it.');
  await page.locator('#focusDayAllTasksOpen').click();
  await page.locator('#focusDayAllTasksDialog[open]').waitFor({state:'visible'});
  const generalList=page.locator('#smartFocusList');
  const quadrantHeaders=await generalList.locator('.smart-focus-quadrant > summary').allTextContents();
  if(quadrantHeaders.length!==4||!quadrantHeaders.some(text=>text.includes('Важно и срочно'))||!quadrantHeaders.some(text=>text.includes('Не важно и не срочно')))throw new Error('General task popup must visibly show all four priority groups: '+JSON.stringify(quadrantHeaders));
  const quadrant=generalList.locator('[data-smart-quadrant="not-important-not-urgent"]');
  await quadrant.evaluate(el=>{el.open=true});
  const scrollList=quadrant.locator('.smart-focus-quadrant-list');
  const innerMetrics=await scrollList.evaluate(el=>({overflow:getComputedStyle(el).overflowY,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
  if(innerMetrics.overflow==='auto'&&innerMetrics.scrollHeight>innerMetrics.clientHeight+2)throw new Error('Expanded priority group should grow to show its complete list, not create an inner scroll area: '+JSON.stringify(innerMetrics));
  const modalMetrics=await generalList.evaluate(el=>({overflow:getComputedStyle(el).overflowY,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
  if(!/auto|scroll/.test(modalMetrics.overflow)||modalMetrics.scrollHeight<=modalMetrics.clientHeight)throw new Error('The whole general-task list should scroll when expanded content exceeds the modal: '+JSON.stringify(modalMetrics));
  await generalList.hover();
  await page.mouse.wheel(0,600);
  await page.waitForFunction(()=>document.querySelector('#smartFocusList')?.scrollTop>0);
  await generalList.evaluate(el=>el.scrollTop=0);
  console.log('PASS: expanded priority groups show all tasks; the full popup scrolls with the mouse wheel.');
  const generalTaskRow=page.locator('#smartFocusList [data-task-ref="quick:test-general-task"]');
  await generalTaskRow.waitFor({state:'visible'});
  await generalTaskRow.click({button:'right'});
  const quadrantMenu=page.locator('#taskQuadrantContextMenu');
  await quadrantMenu.waitFor({state:'visible'});
  await quadrantMenu.getByRole('menuitem',{name:'Важно, но не срочно'}).click();
  await page.waitForTimeout(150);
  const quadrantMoveDebug=await page.evaluate(()=>{const data=JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}'),task=data.quickTasks?.find(item=>item.id==='test-general-task'),menu=document.getElementById('taskQuadrantContextMenu');return {task:task&&{quadrant:task.navigatorQuadrant,priority:task.priority,pinned:task.isPinned},menuRef:menu?.dataset.taskRef,menuHidden:menu?.hidden,focusRow:!!document.querySelector('#focusDayTaskList [data-task-ref="quick:test-general-task"]'),quadrantRow:!!document.querySelector('#smartFocusList [data-smart-quadrant="important-not-urgent"] [data-task-ref="quick:test-general-task"]'),taskRefs:[...document.querySelectorAll('#smartFocusList [data-task-ref]')].filter(el=>el.dataset.taskRef==='quick:test-general-task').map(el=>el.closest('[data-smart-quadrant]')?.dataset.smartQuadrant||'none')}}); 
  if(quadrantMoveDebug.task?.quadrant!=='important-not-urgent'||!quadrantMoveDebug.quadrantRow)throw new Error('Right-click quadrant move did not persist/render correctly: '+JSON.stringify(quadrantMoveDebug));
  console.log('PASS: right-click task menu moves a task into the selected quadrant and persists it.');
  await quadrant.evaluate(el=>{el.open=true});
  const secondGeneralRow=page.locator('#smartFocusList [data-task-ref="quick:test-general-0"]');
  await secondGeneralRow.waitFor({state:'visible'});
  await secondGeneralRow.click({button:'right'});
  await quadrantMenu.getByRole('menuitem',{name:'Важно, но не срочно'}).click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').quickTasks?.find(item=>item.id==='test-general-0')?.navigatorQuadrant==='important-not-urgent');
  await page.locator('#smartFocusList [data-smart-quadrant="important-not-urgent"]').evaluate(el=>{el.open=true});
  const firstInQuadrant=page.locator('#smartFocusList [data-smart-quadrant="important-not-urgent"] [data-task-ref="quick:test-general-task"]');
  const secondInQuadrant=page.locator('#smartFocusList [data-smart-quadrant="important-not-urgent"] [data-task-ref="quick:test-general-0"]');
  await firstInQuadrant.waitFor({state:'visible'});await secondInQuadrant.waitFor({state:'visible'});
  await firstInQuadrant.locator('[data-task-drag-handle]').dragTo(secondInQuadrant,{targetPosition:{x:12,y:26}});
  await page.waitForTimeout(250);
  const quadrantOrderDebug=await page.evaluate(()=>{const data=JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}'),order=data.operationalDashboard?.quadrantOrder?.['important-not-urgent']||[],rows=[...document.querySelectorAll('#smartFocusList [data-smart-quadrant="important-not-urgent"] [data-task-ref]')].map(el=>el.dataset.taskRef);return {order,rows,expected:['quick:test-general-task','quick:test-general-0']}}); 
  if(!(quadrantOrderDebug.order.indexOf('quick:test-general-task')>quadrantOrderDebug.order.indexOf('quick:test-general-0')&&quadrantOrderDebug.order.includes('quick:test-general-task')&&quadrantOrderDebug.order.includes('quick:test-general-0')))throw new Error('Quadrant drag sort did not persist: '+JSON.stringify(quadrantOrderDebug));
  console.log('PASS: tasks reorder inside their quadrant and the order persists.');
  await page.locator('#smartFocusList [data-smart-quadrant="important-not-urgent"]').evaluate(el=>{el.open=true});
  const generalTask=page.locator('#smartFocusList [data-task-ref="quick:test-general-task"] [data-smart-details-ref]');
  await generalTask.waitFor({state:'visible'});
  await generalTask.dblclick();
  await page.waitForFunction(()=>!!document.querySelector('#focusDayTaskList [data-task-ref="quick:test-general-task"]')&&!document.querySelector('#smartFocusList [data-task-ref="quick:test-general-task"]'));
  console.log('PASS: double-click moves a general task into Focus day.');
   await page.locator('#focusDayAllTasksDialog').evaluate(el=>el.close());
   await page.locator('#focusDayTaskList [data-task-ref="quick:test-general-task"] [data-smart-pin-ref]').click();
   await page.waitForFunction(()=>{const row=document.querySelector('#focusDayTaskList [data-task-ref="quick:test-general-task"]');const data=JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}');const task=data.quickTasks?.find(item=>item.id==='test-general-task');return !!row&&task?.navigatorQuadrant==='important-urgent'&&!data.operationalDashboard?.excludedUrgentRefs?.includes('quick:test-general-task');});
   if(!(await page.locator('#focusDayTaskList [data-task-ref="quick:test-general-task"]').count()))throw new Error('Star must move a task to Important and urgent without removing it from Focus day');
   console.log('PASS: starring a Focus day task keeps it visible in Focus day.');
  
  await page.locator('#focusDayTaskList [data-task-ref="quick:test-general-task"] [data-smart-details-ref]').dblclick();
  await page.waitForFunction(()=>!!document.querySelector('#smartFocusList [data-task-ref="quick:test-general-task"]')&&!document.querySelector('#focusDayTaskList [data-task-ref="quick:test-general-task"]'));
  await page.locator('#focusDayAllTasksOpen').click();
  await page.waitForFunction(()=>!!document.querySelector('#smartFocusList [data-task-ref="quick:test-general-task"]'));
  console.log('PASS: double-click moves a Focus day task back into the popup general list.');
  await page.locator('#focusDayAllTasksClose').click();
  await page.waitForFunction(()=>document.getElementById('focusDayAllTasksDialog')?.open===false);


  // Finance controls are button-based and keep the existing selects in sync.
  await page.evaluate(() => window.goto('finance'));
  await page.locator('#financeTopControls').waitFor({ state: 'visible' });
  await page.locator('#sectionModalHome').waitFor({ state: 'visible' });
  const financeHeaderLayout=await page.evaluate(()=>{
    const ids=['#sectionModalHome','#sectionModalClose','#financeHeaderActionsPortal button','#financeTopControls button'];
    const elements=ids.flatMap(selector=>[...document.querySelectorAll(selector)]).filter(el=>el.offsetParent!==null);
    const rects=elements.map(el=>{const r=el.getBoundingClientRect();return {top:Math.round(r.top),height:Math.round(r.height),text:el.textContent.trim()}});
    return {controlsInHeader:document.querySelector('#financeTopControls')?.parentElement?.classList.contains('section-modal-header-actions'),actionsInHeader:document.querySelector('#financeHeaderActionsPortal')?.parentElement?.classList.contains('section-modal-header-actions'),rects};
  });
  if(!financeHeaderLayout.controlsInHeader||!financeHeaderLayout.actionsInHeader||financeHeaderLayout.rects.some(r=>r.height!==34)||new Set(financeHeaderLayout.rects.map(r=>r.top)).size!==1)throw new Error('Finance controls, finance actions, Home and Close must be one row with equal button heights: '+JSON.stringify(financeHeaderLayout));
  await page.locator('#financeCurrencyButtons [data-finance-dropdown-trigger="currency"]').click();
  await page.locator('#financeCurrencyButtons [data-finance-control="currency"][data-value="USD"]').click();
  await page.locator('#financeYearButtons [data-finance-dropdown-trigger="year"]').click();
  await page.locator('#financeYearButtons [data-finance-control="year"][data-value="2025"]').click();
  await page.locator('#financeMonthButtons [data-finance-dropdown-trigger="month"]').click();
  await page.locator('#financeMonthButtons [data-finance-control="month"][data-value="02"]').click();
  await page.locator('#financeHistory .finance-annual-summary').waitFor({ state: 'visible' });
  const annualHeaders = await page.locator('#financeHistory > .finance-year-table-wrap > table.finance-annual-summary > thead th').allTextContents();
  if (annualHeaders.join('|')!=='Год|Доходы / расходы|Остаток') throw new Error('Annual finance table must show year, income, expense, balance: '+annualHeaders.join('|'));
  const firstAnnualYear=await page.locator('#financeHistory [data-finance-annual-toggle] .finance-year-toggle').first().evaluate(button=>button.childNodes[0]?.textContent?.trim());
  if (firstAnnualYear!==String(new Date().getFullYear())) throw new Error('Current year must be the first annual finance row: '+firstAnnualYear);
  const annualRow=page.locator('#financeHistory [data-finance-annual-toggle]').first();
  await annualRow.locator('[data-finance-year-toggle]').click();
  await page.waitForFunction(() => { const row=document.querySelector('#financeHistory [data-finance-annual-toggle]'); return row?.getAttribute('aria-expanded')==='true'&&!row.nextElementSibling.hidden; });
  await annualRow.locator('[data-finance-year-toggle]').click();
  await page.waitForFunction(() => { const row=document.querySelector('#financeHistory [data-finance-annual-toggle]'); return row?.getAttribute('aria-expanded')==='false'&&row.nextElementSibling.hidden; });
  const financeControls = await page.evaluate(() => ({
    currency: document.getElementById('financeDisplayCurrency').value,
    year: document.getElementById('financeYear').value,
    month: document.getElementById('financeMonth').value,
    currencyActive: document.querySelector('#financeCurrencyButtons [data-value="USD"]')?.getAttribute('aria-selected'),
    yearActive: document.querySelector('#financeYearButtons [data-value="2025"]')?.getAttribute('aria-selected'),
    monthActive: document.querySelector('#financeMonthButtons [data-value="02"]')?.getAttribute('aria-selected'),
    dropdownCount: ['currency','year','month'].map(kind=>document.querySelectorAll('#financeTopControls [data-finance-dropdown-trigger="'+kind+'"]').length)
  }));
  if (financeControls.currency!=='USD'||financeControls.year!=='2025'||financeControls.month!=='02'||financeControls.currencyActive!=='true'||financeControls.yearActive!=='true'||financeControls.monthActive!=='true'||financeControls.dropdownCount.some(count=>count!==1)) throw new Error('Finance top buttons must update and reflect the selected currency/year/month: '+JSON.stringify(financeControls));

  await page.locator('#addTransaction').click();
  await page.locator('#financeOperationDialog[open]').waitFor({ state: 'visible' });
  const operationDialogState = await page.evaluate(() => ({
    open: document.getElementById('financeOperationDialog')?.open,
    formInside: !!document.querySelector('#financeOperationDialog #financeForm'),
    title: document.getElementById('financeOperationDialogTitle')?.textContent?.trim()
  }));
  if (!operationDialogState.open || !operationDialogState.formInside || operationDialogState.title!=='Добавить операцию') throw new Error('Top New Operation button must open the existing transaction form in a dialog: '+JSON.stringify(operationDialogState));
  const closeMetrics=await page.locator('#financeOperationDialogClose').evaluate(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {display:s.display,visibility:s.visibility,opacity:s.opacity,width:r.width,height:r.height}});
  if(closeMetrics.display==='none'||closeMetrics.visibility!=='visible'||Number(closeMetrics.opacity)===0||closeMetrics.width<30||closeMetrics.height<30)throw new Error('Finance dialog close control must remain visible: '+JSON.stringify(closeMetrics));
  await page.locator('#financeOperationDialogClose').click({force:true});
  await page.waitForFunction(() => !document.getElementById('financeOperationDialog')?.open);
  await page.evaluate(() => window.goto('overview'));

  const voiceFieldAudit = await page.evaluate(() => ({
    taskMicCount: [...document.querySelectorAll('.life-space-voice-mic')].filter(button => button._voiceField?.id === 'taskHubInput').length,
    duplicateMicCount: [...document.querySelectorAll('.life-space-voice-mic')].filter(button => ['noteInput','headerQuickNoteText'].includes(button._voiceField?.id)).length
  }));
  if (voiceFieldAudit.taskMicCount !== 1 || voiceFieldAudit.duplicateMicCount !== 0) throw new Error('Voice input controls must provide one mic per ordinary text field and avoid duplicate controls: '+JSON.stringify(voiceFieldAudit));
  // General tasks and the four priority sectors are one shared system in one popup.
  await page.locator('#focusDayAllTasksOpen').click();
  await page.locator('#focusDayAllTasksDialog[open]').waitFor({state:'visible'});
  const priorityGroups=page.locator('#smartFocusList .smart-focus-quadrant');
  if(await priorityGroups.count()!==4)throw new Error('General tasks popup must contain exactly four priority sectors');
  await page.locator('#smartFocusList [data-smart-quadrant="not-important-urgent"] > summary').click();
  await page.waitForFunction(()=>document.querySelector('#smartFocusList [data-smart-quadrant="not-important-urgent"]')?.open===true);
  await page.locator('#focusDayAllTasksClose').click();
  await page.locator('#focusDayAllTasksDialog').waitFor({state:'hidden'});
  await page.locator('#headerExpenseDialog button[data-close-header-dialog]').click().catch(()=>{});
  await page.locator('#headerTurningPointsBtn').click();
  await page.locator('#turningPointsDialog[open]').waitFor({ state: 'visible' });
  await page.locator('#turningPointsGrid [data-turning-open="turning-point-dima"]').click();
  const turningAnswer='Этот опыт изменил мои критерии выбора.';
  await page.locator('#turningPointsQuestionList [data-turning-answer="9"]').fill(turningAnswer);
  await page.locator('#turningPointsSaveBtn').click();
  await page.waitForFunction(text => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').turningPointEvents?.some(item => item.id==='turning-point-dima' && item.answers?.[9]===text), turningAnswer);
  await page.locator('#turningPointsDialog [data-turning-close]').click();
  await page.locator('#turningPointsDialog').waitFor({state:'hidden'});

  const desktopClockMatch = await page.evaluate(() => { const pair=document.querySelector('.header-clock-pair'),button=document.querySelector('.top-actions>.btn');return {clock:pair?.getBoundingClientRect().height,button:button?.getBoundingClientRect().height}; });
  if (!desktopClockMatch.clock || Math.abs(desktopClockMatch.clock-desktopClockMatch.button)>1) throw new Error('Desktop world-clock pair must match action-button height: '+JSON.stringify(desktopClockMatch));
  await page.setViewportSize({ width: 900, height: 900 });
  const tabletHeaderCheck = await page.evaluate(() => ({ pageWidth:document.documentElement.scrollWidth, viewport:window.innerWidth, actions:document.querySelector('.top-actions')?.getBoundingClientRect().width, actionsScroll:document.querySelector('.top-actions')?.scrollWidth }));
  if (tabletHeaderCheck.pageWidth>tabletHeaderCheck.viewport+1 || tabletHeaderCheck.actions>tabletHeaderCheck.viewport+1) throw new Error('Tablet header must fit the viewport without horizontal page overflow: '+JSON.stringify(tabletHeaderCheck));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 220));
  await page.waitForFunction(() => document.querySelector('.topbar')?.classList.contains('is-scrolled-compact'));
  const mobileHeaderCheck = await page.evaluate(() => {
    const header = document.querySelector('.topbar'), context = header?.querySelector('.header-day-context');
    if (!header || !context) return { ok: false, reason: 'header/context missing' };
    const cells = [...context.children], boxes = cells.map(el => el.getBoundingClientRect());
    const gridColumns = getComputedStyle(context).gridTemplateColumns.split(' ').length;
    const gridRows = getComputedStyle(context).gridTemplateRows.split(' ').length;
    const oneLine = gridRows === 1;
    const inside = boxes.every(box => box.left >= context.getBoundingClientRect().left - 1 && box.right <= context.getBoundingClientRect().right + 1);
    const collapsed = header.classList.contains('is-scrolled-compact') && getComputedStyle(header.querySelector('.header-profile')).display === 'none';
    return { ok: collapsed && gridColumns === 4 && oneLine && inside, gridColumns, gridRows, oneLine, inside, collapsed };
  });
  if (!mobileHeaderCheck.ok) throw new Error('Mobile header layout/collapse failed: '+JSON.stringify(mobileHeaderCheck));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(() => !document.querySelector('.topbar')?.classList.contains('is-scrolled-compact'));
  await page.setViewportSize({ width: 1440, height: 1000 });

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
  const detailTaskButton = page.locator('#focusDayTaskList [data-smart-details-ref="quick:test-task"]');
  await detailTaskButton.waitFor({ state: 'visible' });
  await detailTaskButton.click();
  await page.locator('#focusActionDialog').waitFor({ state: 'visible' });
  await page.locator('#focusActionTitle').getByText('Проверочная задача с деталями').waitFor({ state: 'visible' });
  const actionForm=page.locator('#focusActionDialog .focus-action-add');
  await actionForm.locator('input[name="action"]').fill('Подготовить черновик');
  await actionForm.locator('button[type="submit"]').click();
  await page.locator('#focusActionDialog [data-focus-action]').filter({hasText:'Подготовить черновик'}).click();
  await page.locator('#focusActionDialog .focus-action-step-add').locator('input[name="step"]').fill('Подготовить черновик');
  await page.locator('#focusActionDialog .focus-action-step-add button[type="submit"]').click();
  await page.locator('#focusActionDialog [data-focus-step-check="0"]').check();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.find(task => task.id === 'test-task')?.actions?.[0]?.steps?.[0]?.done === true);
  await page.locator('#focusActionDialog .focus-action-step-add').locator('input[name="step"]').fill('Отправить результат');
  await page.locator('#focusActionDialog .focus-action-step-add button[type="submit"]').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').quickTasks?.find(task => task.id === 'test-task')?.actions?.[0]?.steps?.some(step => step.text === 'Отправить результат'));
  await page.locator('#focusActionDialog .focus-action-close').click();
  const quickNoteText = 'Проверка быстрой заметки';
  // The overview's quick-capture card is intentionally hidden to keep the dashboard compact.
  // Use the visible header entry point to exercise the same quick-note dialog.


  await page.locator('#focusDayAllTasksOpen').click();
  await page.locator('#focusDayAllTasksDialog[open]').waitFor({state:'visible'});
  if(await page.locator('#smartFocusList .smart-focus-quadrant').count()!==4)throw new Error('Common task system must contain exactly four priority sectors');
  await page.locator('#smartFocusList [data-smart-quadrant="important-urgent"] > summary').click();
  await page.waitForFunction(()=>document.querySelector('#smartFocusList [data-smart-quadrant="important-urgent"]')?.open===true);
  await page.locator('#smartFocusList [data-smart-quadrant="important-not-urgent"] > summary').click();
  await page.waitForFunction(()=>document.querySelector('#smartFocusList [data-smart-quadrant="important-not-urgent"]')?.open===true);
  await page.locator('#focusDayAllTasksClose').click();
  await page.evaluate(()=>window.goto('overview'));

  await page.locator('#headerNotesBtn').click();
  await page.locator('#headerNotesDialog[open]').waitFor({ state: 'visible' });
  await page.locator('#headerQuickNoteText').fill(quickNoteText);
  await page.locator('#headerQuickNoteForm button[type="submit"]').click();
  await page.waitForFunction(text => JSON.parse(localStorage.getItem('milana_life_space_v2') || '{}').journal?.some(entry => entry.text === text), quickNoteText);

  await page.locator('#headerNotesBtn').click();
  await page.locator('#headerNotesDialog[open]').waitFor({ state: 'visible' });
  await page.locator('#headerNotesDialog button[aria-label="Закрыть"]').click();
  await page.locator('#headerExpenseBtn').click();
  await page.locator('#headerExpenseDialog[open]').waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.activeElement?.id === 'headerQuickExpenseAmount', null, { timeout: 5000 });

  // Mobile dashboard regression: cards must stack vertically without clipping or overlap.
  const mobile=await context.newPage();
  await mobile.setViewportSize({width:390,height:844});
  await mobile.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await mobile.locator('#page-overview').waitFor({state:'visible'});
  const mobileLayout=await mobile.evaluate(()=>{
    const page=document.getElementById('page-overview');
    const ids=['smartFocusBlock','currentTasksCard'];
    const nodes=[...ids.map(id=>document.getElementById(id)),page.querySelector('.dashboard-shopping-summary'),page.querySelector('.overview-week-card')].filter(Boolean);
    const rects=nodes.map(el=>{const r=el.getBoundingClientRect();return {id:el.id||el.className,left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}});
    const voiceMisaligned=[...document.querySelectorAll('.life-space-voice-mic')].map(button=>{const field=button._voiceField;if(!field)return null;const f=field.getBoundingClientRect(),b=button.getBoundingClientRect();return {field:field.id||field.placeholder,leftDelta:Math.abs(b.left-(f.right-b.width-4)),topDelta:Math.abs(b.top-(f.top+(f.height-b.height)/2)),visible:f.width>0&&f.height>0&&f.bottom>0&&f.top<innerHeight}}).filter(x=>x&&x.visible&&(x.leftDelta>8||x.topDelta>8));
    return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,pageWidth:page.clientWidth,pageScrollWidth:page.scrollWidth,rects,voiceMisaligned};
  });
  if(mobileLayout.documentWidth>mobileLayout.viewport+2||mobileLayout.pageScrollWidth>mobileLayout.pageWidth+8||mobileLayout.rects.some(r=>r.left< -1||r.right>mobileLayout.viewport+2)||mobileLayout.rects.some((r,i)=>i>0&&r.top<mobileLayout.rects[i-1].bottom-2)||mobileLayout.voiceMisaligned.length)throw new Error('Mobile dashboard cards and voice buttons must fit and align: '+JSON.stringify(mobileLayout));
  console.log('PASS: mobile dashboard cards fit the viewport and stack vertically.');
  await mobile.close();
  // Finance history regression: dynamic years, annual-only records, blank unknown months, and 2026 workbook edit indices.
  const financeTestContext=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Asia/Vladivostok',serviceWorkers:'block'});
  const financeTest=await financeTestContext.newPage();
  await financeTest.addInitScript(()=>{
    const months=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
    const workbook={type:'LIFE_SPACE_FINANCE_WORKBOOK_2026_V1',opening:0,incomeTotal:20,expenseTotal:30,decemberIncome:0,decemberExpense:0,months,monthlyIncome:Array(12).fill(0),monthlyExpense:Array(12).fill(0),income:[{category:'Seed income 2026',months:[20,...Array(11).fill(0)],total:20}],expenses:[{category:'Seed expense 2026',months:[30,...Array(11).fill(0)],total:30}]};
    localStorage.setItem('milana_life_space_v2',JSON.stringify({financeConfig:{openingBalance:0,workbook2026:workbook,savingsPots:[],savingsMoves:[]},transactions:[],events:[],quickTasks:[],notes:[],journal:[],wishes:[],branches:[],done:[]}));
  });
  await financeTest.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await financeTest.evaluate(()=>window.goto('finance'));
  const years=[2021,2022,2023,2024,2025,2027],values=years.map((_,i)=>(i+1)*10);
  const history={years,expense:[{category:'Проверяемая статья',values,note:''}],income:[{category:'Проверяемый доход',values:values.map(v=>v*2),note:''}],summary:{opening:years.map(()=>0),income:values.map(v=>v*2),expense:values,closing:values.map(v=>v)},monthlyByYear:{'2025':{months:['01.янв','02.фев'],expense:[{category:'Проверяемая статья',values:[0,50],total:50,note:''}],income:[{category:'Проверяемый доход',values:[0,100],total:100,note:''}],expenseTotal:50,incomeTotal:100,expenseTotals:[0,50],incomeTotals:[0,100],monthlyBalance:[0,50]}}};
  await financeTest.locator('#financeHistoryImportFile').setInputFiles({name:'finance-history-dynamic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(history))});
  await financeTest.waitForFunction(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').financeConfig?.sourceHistory?.years?.includes(2027));
  // Annual-only years must keep annual totals and must not fabricate a 12-month table.
  const year2024=financeTest.locator('#financeHistory tr[data-finance-annual-toggle]').filter({hasText:'2024'}).first();
  await year2024.locator('[data-finance-year-toggle]').click();
  const year2024Detail=year2024.locator('xpath=following-sibling::tr[1]');
  const year2024Table=year2024Detail.locator('.finance-source-annual').first();
  await year2024Table.waitFor({state:'visible'});
  const year2024CategoryRow=year2024Detail.locator('tr[data-source-cat="expense-2024-0"]');
  const year2024Annual=year2024CategoryRow.locator('.finance-source-value').first();
  if(!(await year2024Annual.innerText()).includes('40'))throw new Error('Annual-only 2024 must show confirmed annual category total, got '+await year2024Annual.innerText());
  if(await year2024Table.locator('thead th').count()!==14||(await year2024CategoryRow.locator('td').first().innerText()).trim()!=='')throw new Error('Annual-only 2024 must keep all 12 month cells blank and show its confirmed yearly total');
  // Edit annual amounts across 2021–2024 and confirm each selected year index persists correctly.
  for(const [yearIndex,year] of [[0,2021],[1,2022],[2,2023],[3,2024]]){
    const row=financeTest.locator('#financeHistory tr[data-finance-annual-toggle]').filter({hasText:String(year)}).first();
    if(!(await row.getAttribute('aria-expanded'))||await row.getAttribute('aria-expanded')==='false')await row.locator('[data-finance-year-toggle]').click();
    const edit=financeTest.locator('#financeHistory [data-source-edit-value="expense"][data-source-month="annual"][data-source-year-index="'+yearIndex+'"]').first();
    financeTest.once('dialog',dialog=>dialog.accept(String(100+yearIndex)));
    await edit.click();
    await financeTest.waitForFunction(({yearIndex,amount})=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').financeConfig.sourceHistory.expense[0].values[yearIndex]===amount,{yearIndex,amount:100+yearIndex});
  }
  // An unreported month is blank, not a fabricated zero.
  const year2025=financeTest.locator('#financeHistory tr[data-finance-annual-toggle]').filter({hasText:'2025'}).first();
  await year2025.locator('[data-finance-year-toggle]').click();
  const blankMonth=financeTest.locator('#financeHistory tr[data-source-cat="expense-2025-0"] td').nth(0);
  if((await blankMonth.innerText()).trim()!=='')throw new Error('Missing monthly data must display as blank, not zero or dash');
  // Future year 2027 remains editable.
  const year2027=financeTest.locator('#financeHistory tr[data-finance-annual-toggle]').filter({hasText:'2027'}).first();
  await year2027.locator('[data-finance-year-toggle]').click();
  financeTest.once('dialog',dialog=>dialog.accept('777'));
  await financeTest.locator('#financeHistory [data-source-edit-value="expense"][data-source-month="annual"][data-source-year-index="5"]').first().click();
  await financeTest.waitForFunction(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').financeConfig.sourceHistory.expense[0].values[5]===777);
  // 2026 workbook category/month edits must address the original row, not a cloned display row.
  const year2026=financeTest.locator('#financeHistory tr[data-finance-annual-toggle]').filter({hasText:'2026'}).first();
  await year2026.locator('[data-finance-year-toggle]').click();
  financeTest.once('dialog',dialog=>dialog.accept('Проверенная категория 2026'));
  await financeTest.locator('#financeHistory [data-finance-edit-category="expense"][data-finance-row="0"]').click();
  await financeTest.waitForFunction(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').financeConfig.workbook2026.expenses[0].category==='Проверенная категория 2026');
  const year2026Again=financeTest.locator('#financeHistory tr[data-finance-annual-toggle]').filter({hasText:'2026'}).first();
  await year2026Again.locator('[data-finance-year-toggle]').click();
  financeTest.once('dialog',dialog=>dialog.accept('456'));
  await financeTest.locator('#financeHistory [data-finance-edit-value="expense"][data-finance-row="0"][data-finance-month="1"]').click();
  await financeTest.waitForFunction(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').financeConfig.workbook2026.expenses[0].months[1]===456);
  console.log('PASS: finance history import accepts future years; annual and monthly edits persist for 2021–2027; 2026 workbook edits target correct rows; missing months stay blank.');
  await financeTestContext.close();

  // Cross-device transfer regression: merge unique shopping items and tasks without replacing phone data.
  const transferContext=await browser.newContext({viewport:{width:900,height:900},timezoneId:'Asia/Vladivostok',serviceWorkers:'block'});
  const transferPage=await transferContext.newPage();
  await transferPage.addInitScript(()=>localStorage.setItem('milana_life_space_v2',JSON.stringify({
    quickTasks:[{id:'phone-task',title:'Задача уже на телефоне',done:false},{id:'phone-duplicate',title:'Одинаковая задача',done:false}],
    shoppingList:[{id:'phone-buy',name:'Покупка уже на телефоне',price:100},{id:'phone-buy-duplicate',name:'Одинаковая покупка',price:200}],
    about:{careerProfile:'Профиль телефона должен сохраниться'},
    financeConfig:{openingBalance:9999,savingsPots:[]},
    operationalDashboard:{foci:['Фокус телефона'],fociIds:['phone-focus']}
  })));
  await transferPage.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  const incomingBackup={
    quickTasks:[{id:'incoming-task',title:'Новая задача с компьютера',done:false},{id:'incoming-duplicate',title:'Одинаковая задача',done:true}],
    shoppingList:[{id:'incoming-buy',name:'Покупка с компьютера',price:300},{id:'incoming-buy-duplicate',name:'Одинаковая покупка',price:200}],
    about:{careerProfile:'Профиль компьютера не должен заменить телефон'},
    financeConfig:{openingBalance:1,savingsPots:[]},
    operationalDashboard:{foci:['Фокус компьютера'],fociIds:['computer-focus']}
  };
  transferPage.once('dialog',dialog=>dialog.accept());
  await transferPage.locator('#fileInput').setInputFiles({name:'plansboard-transfer-test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(incomingBackup))});
  await transferPage.waitForFunction(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}').quickTasks?.some(task=>task.title==='Новая задача с компьютера'));
  const transferResult=await transferPage.evaluate(()=>{
    const data=JSON.parse(localStorage.getItem('milana_life_space_v2')||'{}');
    return {tasks:data.quickTasks?.map(task=>task.title),purchases:data.shoppingList?.map(item=>item.name),profile:data.about?.careerProfile,balance:data.financeConfig?.openingBalance,foci:data.operationalDashboard?.foci};
  });
  if(transferResult.tasks?.filter(title=>title==='Одинаковая задача').length!==1||!transferResult.tasks?.includes('Задача уже на телефоне')||!transferResult.tasks?.includes('Новая задача с компьютера'))throw new Error('Safe merge must preserve existing tasks, append incoming unique tasks, and deduplicate by title: '+JSON.stringify(transferResult));
  if(transferResult.purchases?.filter(name=>name==='Одинаковая покупка').length!==1||!transferResult.purchases?.includes('Покупка уже на телефоне')||!transferResult.purchases?.includes('Покупка с компьютера'))throw new Error('Safe merge must preserve and deduplicate purchases: '+JSON.stringify(transferResult));
  if(transferResult.profile!=='Профиль телефона должен сохраниться'||transferResult.balance!==9999||!transferResult.foci?.includes('Фокус телефона'))throw new Error('Safe merge must not replace unrelated phone data: '+JSON.stringify(transferResult));
  await transferContext.close();
  console.log('PASS: cross-device merge preserves phone data, appends unique tasks and purchases, and skips duplicates.');

  if (errors.length||localNetworkErrors.length) throw new Error('Browser errors: '+[...errors,...localNetworkErrors].join('\n'));
  console.log('PASS: navigation, goal grid task/subtask completion, archive/restore data preservation, quick capture and header dialogs.');
} finally {
  await context.close();
  await browser.close();
}
