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
  const projects=document.createElement('button');projects.textContent='Мои проекты';projects.onclick=()=>one('#headerActivityBtn').click();more.prepend(projects);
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

  overview();
  if(location.hash==='#about')showProfile();
})();

/* Страховка прокрутки: если после колеса ничего не сдвинулось, прокручиваем сами. */
(()=>{
  let job=null;
  const root=()=>document.scrollingElement;
  function chain(start){
    const list=[];
    for(let e=start;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){
      if(e.scrollHeight>e.clientHeight+2&&/auto|scroll/.test(getComputedStyle(e).overflowY))list.push(e);
    }
    const modal=document.querySelector(':modal');
    if(!modal)list.push(root());
    else{const body=modal.querySelector('.section-modal-content');list.push(body&&!list.includes(body)?body:modal)}
    return list;
  }
  addEventListener('wheel',event=>{
    const t=event.target;
    if(!(t instanceof Element)||event.ctrlKey||event.shiftKey||Math.abs(event.deltaY)<=Math.abs(event.deltaX))return;
    if(t.closest('.map-viewport,select,input[type=range],input[type=number]'))return;
    const step=event.deltaY*(event.deltaMode===1?40:event.deltaMode===2?innerHeight:1);
    if(job){job.delta+=step;return}
    const list=chain(t);
    job={delta:step,list,before:list.map(e=>e.scrollTop)};
    setTimeout(()=>{
      const {delta,list,before}=job;job=null;
      if(list.some((e,i)=>Math.abs(e.scrollTop-before[i])>1))return;
      const box=list.find(e=>delta>0?e.scrollTop+e.clientHeight<e.scrollHeight-1:e.scrollTop>0);
      if(box)box.scrollBy({top:delta,behavior:'instant'});
    },150);
  },{capture:true,passive:true});
})();

/* «Обо мне»: разделы карточками с превью */
(()=>{
  const page=document.getElementById('page-about'),tabs=document.getElementById('aboutTabs');
  if(!page||!tabs)return;
  const art={career:'chart.png',character:'mind-map.png',style:'about.png',relationshipsProfile:'wishes.png',values:'01_peony_large.png',life:'overview.png',interests:'journal.png',vision:'studio-valley.jpg',genealogy:'02_blossom_branch.png',projects:'notes.png',relationships:'archive.png',health:'02_rose_branch.png',inner:'06_favorite.png'};
  const grid=document.createElement('div');grid.id='aboutGallery';
  const back=document.createElement('button');back.type='button';back.id='aboutBack';back.textContent='← Все разделы';
  tabs.before(grid,back);
  const preview=id=>{const panel=document.getElementById('about-'+id);if(!panel)return '';
    return [...new Set([...panel.querySelectorAll('h3,h4,label,h2')].map(e=>e.textContent.trim()).filter(t=>t&&t.length<40))].slice(0,3).join(' · ')};
  function home(){
    grid.replaceChildren(...[...tabs.querySelectorAll('button')].map(tab=>{
      const id=tab.dataset.about,card=document.createElement('button');card.type='button';
      const pic=document.createElement('span');pic.className='ag-pic';pic.style.backgroundImage=`url(images/${art[id]||'mind-map.png'})`;
      const name=document.createElement('b');name.textContent=tab.textContent.trim();
      const text=document.createElement('small');text.textContent=(id?preview(id):'Баланс сфер жизни')||'Открыть раздел';
      card.append(pic,name,text);
      card.onclick=()=>{page.classList.remove('ag-home');tab.click()};
      return card;
    }));
    page.classList.add('ag-home');
  }
  back.onclick=()=>{home();scrollTo(0,0)};
  const openTab=activateAboutTab;
  activateAboutTab=id=>{page.classList.remove('ag-home');return openTab(id)};
  const go=goto;
  goto=key=>{const r=go(key);if(key==='about')home();return r};
  home();
})();

/* Списки целей: до низа экрана и только целые строки */
(()=>{
  let queued=false;
  function fit(){
    queued=false;
    document.querySelectorAll('.goal-plan .gp-list').forEach(list=>{
      if(!list.offsetParent||list.closest('#atlas'))return;
      const h=Math.max(200,innerHeight-list.getBoundingClientRect().top-100)+'px';
      if(list.style.maxHeight!==h){list.style.setProperty('max-height',h,'important');list.style.setProperty('height',h,'important')}
      const box=list.getBoundingClientRect();
      for(const row of list.children){const r=row.getBoundingClientRect();row.style.visibility=r.height<box.height&&(r.bottom>box.bottom+1||r.top<box.top-1)?'hidden':''}
    });
  }
  const later=()=>{if(!queued){queued=true;requestAnimationFrame(fit)}};
  addEventListener('resize',later);addEventListener('scroll',later,true);
  new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
})();

/* Календарь: сегодня, месяц, фильтр календарей, план */
(()=>{
  const page=document.getElementById('page-calendar');if(!page)return;
  const box=document.createElement('div');box.id='calBoard';page.prepend(box);
  const add=page.querySelector('#addEvent'),editor=page.querySelector('#calendarEventEditor');
  const listHost=page.querySelector('#eventsList'),listCard=listHost.closest('.card');
  listCard.classList.add('cb-list-card');
  const controls=document.createElement('div');controls.id='cbFilters';listHost.before(controls);
  const note=document.createElement('p');note.className='cb-filter-empty';note.hidden=true;listHost.after(note);
  const more=document.createElement('button');more.type='button';more.className='cb-more';more.textContent='Показать ещё';more.hidden=true;note.after(more);
  const el=(tag,cls,text,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;e.append(...kids);return e};
  const btn=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
  const key=d=>localISODate(d),dayOf=e=>String(e.date||e.start||'').slice(0,10),timeOf=e=>String(e.start||'').slice(11,16);
  const categories=[['all','Все'],['birthday','Дни рождения'],['personal','Личные события'],['afisha','Мероприятия'],['holiday','Праздники']];
  const categoryOf=e=>{
    const calendar=String(e.target||'').toLocaleLowerCase('ru-RU');
    if(/дни рождения|birthday/.test(calendar))return 'birthday';
    if(/афиша владивостока/.test(calendar))return 'afisha';
    if(/праздники россии|holidays/.test(calendar))return 'holiday';
    return 'personal';
  };
  let month=new Date(),picked=key(new Date()),category='all',range='upcoming',visibleLimit=12;
  const choose=(cls,name,value,active,fn)=>{const b=btn(cls,name,fn);b.dataset.value=value;b.setAttribute('aria-pressed',String(active));return b};
  function draw(){
    const source=displayedEvents(),events=source.slice().sort((a,b)=>String(a.start||a.date).localeCompare(String(b.start||b.date))),today=key(new Date());
    const occurs=(e,k)=>{const first=dayOf(e),last=String(e.end||'').slice(0,10);return k===first||!!(last&&first<k&&(e.allDay?k<last:k<=last))};
    const matches=e=>category==='all'||categoryOf(e)===category;
    const eventRow=(e,showDate=false)=>{const day=dayOf(e),prefix=(showDate&&day?new Date(day+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'})+' · ':'')+(timeOf(e)?timeOf(e)+'  ':'');const b=btn('cb-event',prefix+e.title,()=>openEventDetail(displayedEvents().findIndex(x=>x===e||x.id===e.id)));if(e.google){b.style.setProperty('--calendar-color',e.color);b.classList.add('google');b.title=e.target}return b};
    const todays=events.filter(e=>occurs(e,today));
    const todayCard=el('section','cb-card cb-today',null,el('h2','cb-today-date',new Date(today+'T12:00').toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})),...(todays.length?todays.map(e=>eventRow(e)): [el('p',null,'На сегодня событий нет')]));
    const y=month.getFullYear(),m=month.getMonth(),shift=(new Date(y,m,1).getDay()+6)%7;
    const grid=el('div','cb-grid',null,...['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>el('small',null,d)),...Array.from({length:shift},()=>el('span')));
    for(let d=1;d<=new Date(y,m+1,0).getDate();d++){
      const k=key(new Date(y,m,d,12)),b=btn((k===picked?'on ':'')+(events.some(e=>matches(e)&&occurs(e,k))?'has':''),d,()=>{picked=k;range='day';visibleLimit=12;draw()});
      b.setAttribute('aria-label',new Date(k+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}));b.setAttribute('aria-pressed',String(k===picked));grid.append(b);
    }
    const moveMonth=delta=>{month=new Date(y,m+delta,1);picked=key(month);range='day';visibleLimit=12;draw()};
    const prev=btn('', '‹',()=>moveMonth(-1)),next=btn('','›',()=>moveMonth(1));
    prev.setAttribute('aria-label','Предыдущий месяц');next.setAttribute('aria-label','Следующий месяц');
    const cal=el('section','cb-card cb-cal',null,
      el('div','cb-month-view',null,el('div','cb-nav',null,prev,el('b',null,month.toLocaleDateString('ru-RU',{month:'long',year:'numeric'})),next,add),grid));
    const setRange=v=>{range=v;visibleLimit=12;draw()};
    controls.replaceChildren(
      el('div','cb-filter-row cb-categories',null,...categories.map(([v,n])=>choose('cb-filter',n,v,category===v,()=>{category=v;visibleLimit=12;draw()}))),
      el('div','cb-filter-row cb-ranges',null,choose('cb-filter','Ближайшие','upcoming',range==='upcoming',()=>setRange('upcoming')),choose('cb-filter',new Date(picked+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'}),'day',range==='day',()=>setRange('day')))
    );
    const selected=events.filter(e=>matches(e)&&(range==='day'?occurs(e,picked):dayOf(e)>=today||occurs(e,today)));
    const indexes=new Set(selected.slice(0,visibleLimit).map(e=>source.indexOf(e)));
    for(const row of listHost.querySelectorAll('.calendar-event-row')){
      row.hidden=!indexes.has(Number(row.querySelector('[data-open-event]')?.dataset.openEvent));
    }
    const count=page.querySelector('#calendarCount');if(count)count.textContent=String(selected.length);
    note.hidden=!!selected.length;note.textContent=selected.length?'':'В выбранной категории событий нет';
    more.hidden=selected.length<=visibleLimit;more.onclick=()=>{visibleLimit+=12;draw()};
    const now=new Date(),plan=el('section','cb-card cb-plan',null,el('h2',null,'План на ближайшие месяцы'),el('div','cb-months',null,...[0,1,2,3].map(i=>{
      const d=new Date(now.getFullYear(),now.getMonth()+i,1),pre=key(d).slice(0,7),items=events.filter(e=>dayOf(e).startsWith(pre)&&dayOf(e)>=today).slice(0,3);
      return el('div',null,null,el('b',null,d.toLocaleDateString('ru-RU',{month:'long'})),...(items.length?items.map(e=>eventRow(e,true)):[el('p',null,'Пока без событий')]))})));
    if(!box.contains(editor)){box.replaceChildren(todayCard,cal,editor,listCard,plan)}
    else{box.querySelector('.cb-today').replaceWith(todayCard);box.querySelector('.cb-cal').replaceWith(cal);box.querySelector('.cb-plan').replaceWith(plan)}
  }
  const render=renderEvents;
  renderEvents=(...a)=>{const r=render(...a);draw();return r};
  draw();
})();

/* Дневник: удаление записей */
(()=>{
  const render=renderJournal;
  renderJournal=(...a)=>{
    const result=render(...a);
    const sorted=(state.journal||[]).slice().sort((x,y)=>(Number(y.createdAt)||0)-(Number(x.createdAt)||0));
    document.querySelectorAll('.journal-entry').forEach(card=>{
      const entry=sorted[[...card.parentNode.querySelectorAll(':scope > .journal-entry')].indexOf(card)];
      if(!entry||card.querySelector('.je-del'))return;
      const x=document.createElement('button');x.type='button';x.className='je-del';x.textContent='×';x.title='Удалить запись';x.setAttribute('aria-label','Удалить запись');
      x.onclick=()=>{
        if(!confirm('Удалить эту запись? Вернуть её будет нельзя.'))return;
        const before=state.journal;state.journal=before.filter(j=>j!==entry);
        if(!save()){state.journal=before;return}
        renderJournal();
      };
      card.append(x);
    });
    return result;
  };
  renderJournal();
})();

/* Колесо жизни по референсу */
function lifeWheel(host,selected=1){
  const NS='http://www.w3.org/2000/svg',C=280,R=265,r0=82,areas=LIFE_AREAS,a=areas[selected];
  const score=x=>Math.max(1,Math.min(10,Number(state.wheelScores?.[x.id]??5)));
  const pt=(r,t)=>[C+r*Math.sin(t),C-r*Math.cos(t)].map(v=>v.toFixed(1)).join(' ');
  const sector=(i,outer)=>{const s=i*Math.PI/4,e=s+Math.PI/4;return `M${pt(r0,s)}L${pt(outer,s)}A${outer} ${outer} 0 0 1 ${pt(outer,e)}L${pt(r0,e)}A${r0} ${r0} 0 0 0 ${pt(r0,s)}Z`};
  const photo=document.querySelector('#headerProfileBtn img')?.getAttribute('src')||'images/about.png';
  const svg=areas.map((x,i)=>{const [tx,ty]=pt(178,(i+.5)*Math.PI/4).split(' ');
    return `<g data-i="${i}" tabindex="0" role="button" aria-label="${x.short}: ${score(x)}"><path d="${sector(i,R)}" fill="${x.color}" fill-opacity="${i===selected?.6:.34}" stroke="#fffaf6" stroke-width="3"/><path d="${sector(i,r0+(R-r0)*score(x)/10)}" fill="${x.color}" fill-opacity=".9"/><text x="${tx}" y="${ty}">${x.short}<tspan x="${tx}" dy="26">${score(x)}</tspan></text></g>`}).join('');
  host.classList.add('lw');
  host.innerHTML=`<svg xmlns="${NS}" viewBox="0 0 560 560">${[2,4,6,8,10].map(n=>`<circle cx="${C}" cy="${C}" r="${r0+(R-r0)*n/10}" fill="none" stroke="#c9a995" stroke-opacity=".35"/>`).join('')}${svg}<clipPath id="lwFace"><circle cx="${C}" cy="${C}" r="${r0-4}"/></clipPath><image href="${esc(photo)}" x="${C-r0}" y="${C-r0}" width="${r0*2}" height="${r0*2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#lwFace)"/></svg>
  <article class="card"><h3>${esc(a.name)}</h3><p>${esc(a.description||'')}</p><label>Оценка <b>${score(a)} / 10</b><input type="range" min="1" max="10" value="${score(a)}"></label><h4>Шаги в этой сфере</h4><div class="lw-steps"></div><div class="lw-add"><input type="text" placeholder="Новый шаг" aria-label="Новый шаг"><button type="button" title="Добавить шаг">+</button></div></article>`;
  host.querySelectorAll('g[data-i]').forEach(g=>{const pick=()=>lifeWheel(host,Number(g.dataset.i));g.onclick=pick;g.onkeydown=e=>{if(e.key==='Enter')pick()}});
  host.querySelector('input[type=range]').onchange=e=>{setLifeAreaScore(a.id,e.target.value);lifeWheel(host,selected)};
  const steps=host.querySelector('.lw-steps');
  (state.quickTasks||[]).filter(t=>t.lifeArea===a.id).forEach(t=>{const row=document.createElement('label'),c=document.createElement('input'),s=document.createElement('span');c.type='checkbox';c.checked=!!t.done;s.textContent=t.title;c.onchange=()=>{t.done=c.checked;save()};row.append(c,s);steps.append(row)});
  const input=host.querySelector('.lw-add input'),add=()=>{const title=input.value.trim();if(!title)return;state.quickTasks||=[];state.quickTasks.push({id:'qt'+Date.now(),title,done:false,createdAt:Date.now(),lifeArea:a.id});if(!save()){state.quickTasks.pop();return}lifeWheel(host,selected)};
  host.querySelector('.lw-add button').onclick=add;input.onkeydown=e=>{if(e.key==='Enter')add()};
}
(()=>{
  const open=setAboutLifeWheelOpen;
  setAboutLifeWheelOpen=(isOpen,scroll)=>{open(isOpen,scroll);const host=document.querySelector('#aboutLifeWheelPanel .about-life-wheel-chart');if(isOpen&&host)lifeWheel(host)};
})();
