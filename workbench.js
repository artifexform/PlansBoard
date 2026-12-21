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
  trigger.onclick = () => {
    drawer.showModal();
    trigger.setAttribute('aria-expanded','true');
  };
  drawer.onclose = () => trigger.setAttribute('aria-expanded','false');
  drawer.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (e.target !== drawer && !b) return;
    drawer.close();
    if (!b) return;
    if (b.dataset.page === 'overview') window.scrollTo(0,0);
    if (b.dataset.page === 'finance') {
      const card = document.querySelector('#page-overview .pb-fin-card');
      if (card) { e.stopPropagation(); card.click(); }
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
})();
