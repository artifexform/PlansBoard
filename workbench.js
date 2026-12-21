(() => {
  const bar = document.querySelector('.topbar');
  const sidebar = document.querySelector('.sidebar');
  if (!bar || !sidebar || document.querySelector('#mobileTools')) return;
  const root = document.documentElement;
  const tools = document.createElement('div');
  tools.id = 'mobileTools';
  tools.innerHTML='<button id="lsMenu" type="button" aria-label="Меню" aria-expanded="false" aria-controls="lsDrawer">☰</button><button type="button" id="light" title="Выключатель света" aria-label="Приглушить свет">◐</button>';
  bar.querySelector('.ls-identity').append(tools);
  const lamp=tools.querySelector('#light');
  function reflect(){lamp.setAttribute('aria-pressed',String(root.dataset.dim==='1'));lamp.textContent=root.dataset.dim==='1'?'☀':'◐'}
  reflect();
  lamp.onclick=()=>{
    root.dataset.dim=root.dataset.dim==='1'?'0':'1';reflect();
    try{localStorage.setItem('lifeSpace.dim',root.dataset.dim)}catch{}
  };
  document.querySelector('#lsRead').onclick=()=>{
    const dest=document.querySelector('#headerQuickNoteDestination').value;
    document.querySelector('#headerNotesDialog').close();
    goto(({journal:'journal',event:'calendar',joy:'wishes',task:'tasks'})[dest]||'notes');
  };
  const drawer = document.createElement('dialog');
  drawer.id = 'lsDrawer';
  drawer.setAttribute('aria-label','Разделы');
  drawer.innerHTML = '<button type="button" aria-label="Закрыть меню">×</button>';
  document.body.append(drawer);
  drawer.append(sidebar);
  const more = document.createElement('div');
  more.className = 'lsExtra';
  more.innerHTML = '<button type="button" data-block=".dashboard-priorities-summary">Матрица приоритетов</button><button type="button" data-block=".overview-goals-wheel-grid">Колесо жизни</button>';
  sidebar.querySelector('.nav').after(more);
  const trigger = tools.querySelector('button');
  document.body.append(trigger);
  trigger.textContent='›';
  drawer.firstElementChild.textContent='‹';
  sidebar.querySelector('[data-page=map] .nav-text').textContent='Карта целей';
  trigger.onclick = () => {
    if(drawer.open){drawer.close();trigger.textContent='›';return}
    drawer.show();
    trigger.setAttribute('aria-expanded','true');
  };
  drawer.onclose = () => trigger.setAttribute('aria-expanded','false');
  drawer.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (e.target !== drawer && !b) return;
    if(innerWidth<=1100||!b||b===drawer.firstElementChild)drawer.close();
    if (!b) return;
    if(b===drawer.firstElementChild)return;
    if(sidebar.querySelector('.railSearch')?.value){directory.value='';directory.oninput()}
    if(current)clearPaper();
    if(profile.classList.contains("profilePage")&&b.dataset.page!=="about")leaveProfile();
    if(b.dataset.page==='map'){e.stopPropagation();map();return}
    if(b.dataset.block==='.overview-goals-wheel-grid'){wheel();return}
    if(b.dataset.page==='overview'||b.dataset.block)overview();
    if (b.dataset.page === 'overview') window.scrollTo(0,0);
    if (b.dataset.page === 'finance') {
      e.stopPropagation(); window.PlansBoardFinance.open(); return;
    }
    if (b.dataset.block) {
      const card = document.querySelector(b.dataset.block);
      if (!card) return;
      card.dataset.expanded = 'true';
      card.style.setProperty('display',card.matches('.overview-goals-wheel-grid')?'block':'flex','important');
      window.dispatchEvent(new Event('resize'));
      requestAnimationFrame(() => requestAnimationFrame(() => {
        card.scrollIntoView({block:'start'});
        card.querySelector('.lsFold')?.focus({preventScroll:true});
      }));
    }
  },true);
  for (const selector of ['.dashboard-priorities-summary','.overview-goals-wheel-grid']) {
    const block = document.querySelector(selector);
    if (!block) continue;
    const fold = document.createElement('button');
    fold.className = 'lsFold';
    fold.type = 'button';
    fold.textContent = 'Свернуть ↑';
    fold.onclick = () => {
      delete block.dataset.expanded;
      block.style.setProperty('display','none','important');
      window.dispatchEvent(new Event('resize'));
      trigger.focus();
    };
    (block.querySelector('.card-title') || block).append(fold);
  }
  const compact = matchMedia('(max-width: 760px)');
  const toggle = document.createElement('button');
  toggle.type='button';
  toggle.id='lsMore';
  toggle.textContent='Ещё';
  bar.append(toggle);
  function details(show) {
    bar.classList.toggle('lsOpen',show);
    toggle.setAttribute('aria-expanded',String(show));
    toggle.textContent=show?'Скрыть':'Ещё';
  }
  details(false);
  toggle.onclick=()=>details(!bar.classList.contains('lsOpen'));
  bar.addEventListener('keydown',e=>{if(e.key==='Escape' && compact.matches){details(false);toggle.focus()}});
  const hint = document.querySelector('.focus-day-drag-hint');
  if(hint){
    const original=hint.textContent;
    const update=()=>{hint.textContent=compact.matches?'Нажми «Фокус дня», чтобы открыть список':original};
    compact.addEventListener('change',update);
    update();
  }
  for(const [key,name] of Object.entries({tasks:'Задачи',wishes:'Желания',stats:'Статистика',archive:'Архив'})){
    const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.extra=key;b.onclick=()=>goto(key);more.append(b);
  }
  bar.insertAdjacentHTML('beforeend','<svg id="motor" width="62" height="32" viewBox="0 0 64 32" fill="none" stroke="#394953" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="21" r="9"/><circle cx="51" cy="21" r="9"/><path d="M12 21L24 9H34L42 6 51 21M43 8L40 2H33M42 8L31 22H12M30 22L20 8H8M22 10Q32 0 39 9"/></svg>');

  const one=s=>document.querySelector(s);
  function overview(){
    active('overview');const a=one('#atlas');if(a)a.remove();
    one('#balanceView')?.remove();
    window.scrollTo(0,0);
  }
  function map(area=''){
    overview();
    active("map");const a=goalPlan('',true,area);
    a.setAttribute('aria-label','Карта целей');
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    function paths(){
      const host=a.querySelector('.gp-map');
      if(!host)return;
      if(svg.parentNode!==host){svg.id='links';host.append(svg)}
      const base=host.getBoundingClientRect();
      let lines='';
      function link(x,y){
        if(!x||!y)return;
        const l=x.getBoundingClientRect(),r=y.getBoundingClientRect();
        const X=l.right-base.left,Y=l.top+l.height/2-base.top,U=r.left-base.left,V=r.top+r.height/2-base.top,M=(X+U)/2;
        if(U>X&&Y>0&&V>0&&l.top>=x.parentElement.getBoundingClientRect().top-1&&l.bottom<=x.parentElement.getBoundingClientRect().bottom+1&&V<base.height)lines+='<path d="M'+X+' '+Y+' C'+M+' '+Y+' '+M+' '+V+' '+U+' '+V+'"/>';
      }
      const g=host.querySelector('[data-pick][aria-pressed=true]');
      link(host.querySelector('[data-area][aria-pressed=true]'),g);
      host.querySelectorAll('.gp-task').forEach(t=>link(g,t));
      svg.innerHTML=lines;
    }
    const observer=new MutationObserver(()=>{if(!a.isConnected){observer.disconnect();resize.disconnect();return}if(!a.contains(svg))requestAnimationFrame(paths)});
    const resize=new ResizeObserver(paths);resize.observe(a);
    observer.observe(a.parentNode,{childList:true,subtree:true});
    a.addEventListener('scroll',paths,true);paths();
  }
  function wheel(){
    overview();
    const panel=document.createElement('section');panel.id='balanceView';one('#page-overview').before(panel);
    function draw(i){
      const areas=LIFE_AREAS, a=areas[i],score=k=>state.wheelScores?.[k.id]??5;
      panel.innerHTML='<h2>Колесо жизни</h2><div class="disc"></div><article><h3>'+esc(a.name)+'</h3><label>Оценка　<output>'+score(a)+'</output> / 10<input type="range" min="1" max="10" value="'+score(a)+'"></label><button class="go">Мои цели и шаги →</button><button class="history">Все оценки и история</button></article>';
      areas.forEach((v,j)=>{
        const b=document.createElement('button'),angle=(j+.5)*Math.PI*2/areas.length;
        b.style.left=50+35*Math.sin(angle)+'%';b.style.top=50-35*Math.cos(angle)+'%';
        b.innerHTML=esc(v.short)+'<br>'+score(v);b.setAttribute('aria-pressed',j===i);b.onclick=()=>draw(j);panel.querySelector('.disc').append(b)
      });
      const range=panel.querySelector('input');
      range.oninput=()=>panel.querySelector('output').value=range.value;
      range.onchange=()=>{setLifeAreaScore(a.id,range.value);draw(i)};
      panel.querySelector('.go').onclick=()=>map(a.id);
      panel.querySelector('.history').onclick=()=>{goto('map');activateMapTab('wheel')};
    }
    draw(0);
  }
  const shortcuts=document.createElement('nav');shortcuts.id='dailyDock';
  shortcuts.setAttribute('aria-label','Быстрый доступ');
  for(const [name,target] of [['☆ Фокус дня','#smartFocusBlock'],['Покупки','.dashboard-shopping-summary'],['События на 3 дня','.dashboard-today-events'],['Финансы','.pb-fin-card']]){
    const b=document.createElement('button');b.textContent=name;
    b.onclick=()=>{overview();requestAnimationFrame(()=>{const card=one(target);if(target==='.pb-fin-card')window.PlansBoardFinance.open();else card?.scrollIntoView({block:'center'})})};
    shortcuts.append(b)
  }
  document.body.append(shortcuts);
  const oldMap=document.createElement('button');oldMap.textContent='Mind Map и история';oldMap.onclick=()=>goto('map');more.append(oldMap);
  const projects=document.createElement('button');projects.textContent='Идеи и проекты';projects.onclick=()=>one('#headerActivityBtn').click();more.prepend(projects);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!one(':modal')&&drawer.open)drawer.close()});
  new ResizeObserver(()=>root.style.setProperty('--bar',bar.getBoundingClientRect().height+'px')).observe(bar);
  function active(name){sidebar.querySelectorAll('[data-page]').forEach(b=>{b.classList.toggle('active',b.dataset.page===name);if(b.dataset.page===name)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}

  const paths=[
    'M3 10L12 2 21 10V22H15V14H9V22H3Z',
    'M22 12a10 10 0 1 1-10-10M18 12a6 6 0 1 1-6-6M12 12L22 2M17 7V3M17 7H21',
    'M3 5H21V21H3ZM7 2V8M17 2V8M3 11H21',
    'M3 6Q12 0 21 6V18Q12 24 3 18ZM3 6Q12 12 21 6M3 12Q12 18 21 12',
    'M13 4H3V21H20V12M9 15L10 11 19 2 22 5 13 14Z',
    'M12 6Q7 3 2 4V19Q7 18 12 21Q17 18 22 19V4Q17 3 12 6V21',
    'M17 7A5 5 0 1 1 7 7A5 5 0 1 1 17 7M3 22Q3 14 12 14T21 22',
    'M12 2L15 9 23 10 17 15 19 22 12 18 5 22 7 15 1 10 9 9Z',
    'M1 3H5L8 16H19L22 7H6M10 21h1M17 21h1'
  ];
  function icon(i){return '<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
  sidebar.querySelectorAll('.nav button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin',icon(i)));
  [...shortcuts.children].forEach((b,i)=>{b.textContent=b.textContent.replace('☆ ','');b.insertAdjacentHTML('afterbegin',icon([7,8,2,3][i]))});
  const extra=document.createElement('details');extra.innerHTML='<summary>Другие разделы</summary>';more.before(extra);extra.append(more);
  sidebar.insertAdjacentHTML('afterbegin','<div class="railTitle">LIFE SPACE</div>');
  if(innerWidth>1100)trigger.click();
  const profile=one('#page-about');
  const previousGoto=goto;
  function showProfile(){
    if(one('#sectionModal')?.open)closeSectionModal();
    profile.classList.add('active','profilePage');
    active('about');
    renderGenealogy();
    window.scrollTo(0,0);
  }
  function leaveProfile(){
    profile.classList.remove('profilePage','active');
    if(location.hash==='#about')history.pushState(null,'',location.pathname+location.search);
    active(one('#atlas')?'map':'overview');
  }
  goto=function(page){
    if(page==='about'){
      if(location.hash!=='#about') history.pushState(null,'','#about');
      showProfile();return;
    }
    if(profile.classList.contains('profilePage'))leaveProfile();
    return previousGoto(page);
  };
  window.addEventListener('popstate',()=>location.hash==='#about'?showProfile():leaveProfile());
  window.addEventListener('hashchange',()=>{if(location.hash==='#about')showProfile()});

  const painter=()=>root.dataset.lsTheme==='art';
  const content=one('#page-overview').parentNode;
  let current=null;
  function clearPaper(){
    if(!current)return;
    const prev=current;current=null;
    prev.classList.remove('artSheet','active');
    if(prev.open)prev.close();
    delete root.dataset.sheet;
    active(one('#atlas')?'map':'overview')
  }
  function paper(el,key){
    if(!painter()||one(':modal'))return false;
    if(current!==el)clearPaper();
    if(profile.classList.contains('profilePage'))leaveProfile();
    current=el;
    root.dataset.sheet=key;
    if(compact.matches)details(false);
    if(key==='calendar')window.refreshAlmanac?.();
    for(const input of el.querySelectorAll('.recordSearch')){input.value='';input.oninput()}
    if(key==='journal'){
      const layout=el.querySelector('.journal-layout');
      if(layout)for(const card of el.querySelectorAll('.journal-checkin-card,.journal-history-card'))layout.before(card);
    }
    el.classList.add('artSheet','active');
    if(el.tagName==='DIALOG'){
      if(!el.open)el.show();
      el.onclose=()=>{if(current===el&&!el.open)clearPaper()}
    }
    active(key);window.scrollTo(0,0);
    return true
  }
  window.artPaper=paper;
  const regular=goto;
  goto=function(key){
    if(painter()&&['journal','archive','calendar','notes','tasks','wishes','stats'].includes(key)){
      const el=one('#page-'+key);
      if(el&&paper(el,key)){
        ({journal:renderJournal,archive:renderArchive,calendar:renderEvents,notes:renderNotes,tasks:renderTasks,wishes:renderWishes,stats:renderStats})[key]();
        return
      }
    }
    clearPaper();return regular(key)
  };
  window.addEventListener('popstate',clearPaper,true);
  one('#lsPalette select').addEventListener('change',()=>{clearPaper();if(painter())welcome()});
  const welcomePanel=document.createElement('dialog');
  welcomePanel.id='artWelcome';
  welcomePanel.innerHTML='<section><p></p><h1>MILANA · LIFE SPACE</h1><em>Твоё личное пространство</em><button>Войти</button></section>';
  document.body.append(welcomePanel);
  function welcome(){
    if(!painter()||one(':modal')||location.hash)return;
    welcomePanel.querySelector('p').textContent=one('#smartDateOpen time')?.textContent||new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
    welcomePanel.showModal();
  }
  welcomePanel.querySelector('button').onclick=()=>welcomePanel.close();
  welcomePanel.onclose=()=>{try{sessionStorage.setItem('ls.art.entered','1')}catch{}};
  const cover=document.createElement('button');cover.textContent='Обложка';cover.onclick=welcome;more.append(cover);
  try{if(!sessionStorage.getItem('ls.art.entered'))welcome()}catch{}
  const today=document.createElement('h1');today.id='todayHeading';today.textContent='Сегодня';one('#page-overview').before(today);

  // Shortcuts point to existing panels and use their original data and controls.
  const linkTo=(caption,run)=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=caption; b.onclick=run; more.append(b);
  };
  for(const tab of document.querySelectorAll('#aboutTabs [data-about]')){
    if(['projects','health','relationships','inner','genealogy'].includes(tab.dataset.about))
      linkTo(tab.textContent,()=>{goto('about');tab.click()});
  }
  linkTo('Экспорт всех данных',()=>one('#exportBtn')?.click());
  linkTo('Восстановить копию',()=>one('#restoreBackupBtn')?.click());
  linkTo('Финансы · операции',()=>goto('finance'));
  const totals=document.createElement('details');
  const title=document.createElement('summary');title.textContent='Данные на устройстве';
  const values=document.createElement('div');values.className='deviceTotals';
  totals.append(title,values);extra.after(totals);
  function showTotals(){
    values.replaceChildren();
    for(const [key,name] of Object.entries({notes:'Заметки',journal:'Дневник',events:'События',quickTasks:'Быстрые задачи',branches:'Ветки целей',wishes:'Желания'})){
      const line=document.createElement('div');
      line.textContent=name+' · '+(Array.isArray(state[key])?state[key].length:'—');values.append(line);
    }
    const hint=document.createElement('p');hint.textContent='Только этот браузер. Копии и экспорт доступны в других разделах меню.';values.append(hint);
  }
  totals.ontoggle=showTotals;
  drawer.addEventListener('beforetoggle',()=>{if(totals.open)showTotals()});
  const directory=document.createElement('input');
  directory.type='search';directory.placeholder='Найти раздел';directory.className='railSearch';
  directory.setAttribute('aria-label',directory.placeholder);
  extra.before(directory);
  directory.oninput=()=>{
    const q=directory.value.trim().toLocaleLowerCase('ru');
    extra.open=!!q;
    for(const button of sidebar.querySelectorAll('.nav button,.lsExtra button'))
      button.classList.toggle('noMatch',!button.textContent.toLocaleLowerCase('ru').includes(q));
  };
  for(const id of ['notesList','journalList','eventsList','archiveGoalsList','archiveList']){
    const list=one('#'+id);if(!list)continue;
    const search=document.createElement('input');
    search.type='search';search.placeholder=id==='eventsList'?'Поиск по всем событиям':'Поиск по записям';
    search.className='recordSearch';search.setAttribute('aria-label',search.placeholder);
    const count=document.createElement('small');count.setAttribute('aria-live','polite');
    list.before(search,count);
    function filter(){
      const q=search.value.trim().toLocaleLowerCase('ru');let found=0;
      for(const row of list.children){
        const match=row.textContent.toLocaleLowerCase('ru').includes(q);
        row.classList.toggle('noMatch',!match);if(match)found++;
      }
      count.textContent=q?'Найдено записей · '+found:'';
    }
    search.oninput=filter;
    new MutationObserver(filter).observe(list,{childList:true});
  }
  const calendar=one('#page-calendar'), form=one('#calendarEventForm').closest('.card');
  const board=document.createElement('div');board.id='almanac';
  board.innerHTML='<section><header><button aria-label="Предыдущий месяц">‹</button><h2 aria-live="polite"></h2><button aria-label="Следующий месяц">›</button><button>Сегодня</button></header><div class="monthGrid"></div></section><aside><h3></h3><div class="dayItems"></div><button class="newDay">＋ Добавить событие</button></aside>';
  calendar.querySelector('.page-head').after(board);
  let selected=localISODate();
  const dayKey=e=>String(e.start||e.date||e.startDate||'').slice(0,10);
  const grid=board.querySelector('.monthGrid'),items=board.querySelector('.dayItems');
  function paintMonth(date){
    if(date&&/^\d{4}-\d\d-\d\d/.test(date))selected=date.slice(0,10);
    const d=smartItemDate(selected),y=d.getFullYear(),m=d.getMonth();
    const events=Array.isArray(state.events)?state.events:[];
    const byDate=new Map();
    events.forEach((e,i)=>{const key=dayKey(e);if(!byDate.has(key))byDate.set(key,[]);byDate.get(key).push(i)});
    board.querySelector('h2').textContent=d.toLocaleDateString('ru',{month:'long',year:'numeric'});
    board.querySelector('h3').textContent=d.toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'});
    grid.replaceChildren();
    for(const label of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс']){
      const span=document.createElement('span');span.textContent=label;grid.append(span);
    }
    for(let i=1;i<=new Date(y,m+1,0).getDate();i++){
      const dt=new Date(y,m,i),key=localISODate(dt),b=document.createElement('button');
      if(i===1)b.style.gridColumnStart=(dt.getDay()+6)%7+1;
      b.textContent=i;b.dataset.day=key;b.setAttribute('aria-pressed',String(key===selected));
      if(key===localISODate())b.setAttribute('aria-current','date');
      const n=byDate.get(key)?.length||0;
      b.classList.toggle('hasEvent',n>0);b.setAttribute('aria-label',dt.toLocaleDateString('ru')+' · событий '+n);
      b.onclick=()=>{paintMonth(key);grid.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
      grid.append(b);
    }
    items.replaceChildren();
    const indices=byDate.get(selected)||[];
    if(!indices.length)items.textContent='На этот день событий нет';
    for(const i of indices.sort((a,b)=>String(events[a].start||'').localeCompare(String(events[b].start||'')))){
      const b=document.createElement('button'),ev=events[i];
      b.textContent=(ev.allDay||!ev.start?'Весь день':String(ev.start).slice(11,16))+' · '+ev.title;
      b.onclick=()=>openEventDetail(i);items.append(b);
    }
  }
  const [back,next,now]=board.querySelectorAll('header button');
  function shiftMonth(delta){
    const d=smartItemDate(selected);
    paintMonth(localISODate(new Date(d.getFullYear(),d.getMonth()+delta,1)));
  }
  back.onclick=()=>shiftMonth(-1);next.onclick=()=>shiftMonth(1);now.onclick=()=>paintMonth(localISODate());
  board.querySelector('.newDay').onclick=()=>{
    if(editingEventIndex===null){
      const all=one('#eventAllDay').checked;
      one('#eventStart').value=selected+(all?'':'T10:00');
      if(!all)one('#eventEnd').value=selected+'T11:00';
    }
    form.scrollIntoView({block:'center'});one('#eventTitle').focus({preventScroll:true});
  };
  window.refreshAlmanac=paintMonth;
  calendar.querySelector('.calendar-local-note')?.classList.add('localInfo');
  one('#eventsList').closest('.card').classList.add('eventArchive');

  map();
  if(location.hash==='#about')showProfile();
})();
