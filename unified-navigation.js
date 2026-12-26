/* One navigation surface for desktop and phone. Views read the existing state;
   links and tasks remain owned by their original editors. No data migration. */
(() => {
 'use strict';
 const one=s=>document.querySelector(s), by=id=>document.getElementById(id);
 const header=one('.topbar'),identity=one('.topbar .ls-identity'),legacy=by('lsDrawer');
 if(!header||!identity||!legacy||by('lsUnifiedMenu'))return;
 const root=document.documentElement;
 const act=(selector)=>{const control=one(selector);if(control)control.click();else toast('Раздел пока недоступен')};
 const nav=(key)=>act('#lsDrawer .nav [data-page="'+key+'"]');
 const extra=(key)=>act('#lsDrawer [data-extra="'+key+'"]');
 const dock=(index)=>{const b=by('dailyDock')?.children[index];if(b)b.click();else toast('Раздел пока недоступен')};
 const menu=document.createElement('dialog');menu.id='lsUnifiedMenu';menu.setAttribute('aria-labelledby','lsUnifiedTitle');
 menu.innerHTML='<header class="ls-menu-head"><div><small>ПРОСТРАНСТВО ЖИЗНИ</small><h2 id="lsUnifiedTitle">Меню</h2></div><button type="button" class="ls-menu-close" aria-label="Закрыть меню">×</button></header><nav id="lsUnifiedItems" aria-label="Разделы LIFE SPACE"></nav>';
 document.body.append(menu);
 const trigger=document.createElement('button');trigger.type='button';trigger.id='lsUnifiedMenuButton';trigger.className='ls-unified-trigger';trigger.innerHTML='<span aria-hidden="true">☰</span><span>Меню</span>';trigger.setAttribute('aria-controls',menu.id);trigger.setAttribute('aria-expanded','false');
 identity.append(trigger);
 const clickClose=()=>{if(menu.open)menu.close()};
 const open=()=>{if(legacy.open)legacy.close();if(!menu.open)menu.showModal();trigger.setAttribute('aria-expanded','true')};
 trigger.onclick=open;menu.querySelector('.ls-menu-close').onclick=clickClose;
 menu.addEventListener('click',e=>{if(e.target===menu)clickClose()});
 menu.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'));
 const hub=by('headerActivityDialog'), body=hub?.querySelector('.activity-dialog-content');
 const cards=by('activityCardsView'),detail=by('activityDetailView');
 const materialPane=document.createElement('section');materialPane.id='lsMaterialsView';materialPane.hidden=true;
 materialPane.innerHTML='<label class="ls-material-search">Поиск по проекту и названию материала<input id="lsMaterialQuery" type="search" placeholder="Например, контент-план" autocomplete="off"></label><div id="lsMaterialResults"></div>';
 const tabs=document.createElement('div');tabs.className='ls-project-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Рабочее пространство');
 const tab=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;tabs.append(b);return b};
 function displayProjects(){materialPane.hidden=true;showActivityCards();tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)))}
 function openTasks(){if(hub?.open)hub.close();taskHubSelectedRef='';taskHubFilter='active';if(by('taskHubSearch'))by('taskHubSearch').value='';goto('tasks');renderTasks()}
 function validLink(raw){try{let u=new URL(String(raw));return ['https:','http:'].includes(u.protocol)?u:null}catch{return null}}
 function renderMaterials(){
  const target=by('lsMaterialResults');if(!target)return;target.replaceChildren();
  const q=(by('lsMaterialQuery')?.value||'').trim().toLocaleLowerCase('ru');
  const projects=activityItems();
  for(const p of projects){
   const data=state.lifeActivities?.[p.id]||{},links=Array.isArray(data.links)?data.links:[],files=Array.isArray(data.files)?data.files:[];
   const projectMatches=String(p.title).toLocaleLowerCase('ru').includes(q);
   const visibleLinks=links.filter(l=>validLink(l.url)&&(projectMatches||String(l.title||l.url).toLocaleLowerCase('ru').includes(q)));
   const visibleFiles=files.filter(f=>projectMatches||String(f.name||'').toLocaleLowerCase('ru').includes(q));
   if(!visibleLinks.length&&!visibleFiles.length&&!projectMatches)continue;
   if(!visibleLinks.length&&!visibleFiles.length&&!q)continue;
   const group=document.createElement('article');group.className='ls-material-group';const title=document.createElement('button');title.type='button';title.className='ls-material-project';title.textContent=p.title+' →';title.onclick=()=>{materialPane.hidden=true;openActivityDetail(p.id);tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)))};group.append(title);
   const sorted=[...visibleLinks].sort((a,b)=>Number(validLink(b.url)?.hostname==='drive.google.com')-Number(validLink(a.url)?.hostname==='drive.google.com'));
   for(const l of sorted){const a=document.createElement('a');a.textContent=l.title||l.url;a.href=validLink(l.url).href;a.target='_blank';a.rel='noopener noreferrer';group.append(a)}
   for(const file of visibleFiles){const b=document.createElement('button');b.type='button';b.className='ls-file-ref';b.textContent='Файл: '+(file.name||'Вложение');b.onclick=()=>{materialPane.hidden=true;openActivityDetail(p.id);requestAnimationFrame(()=>by('activityLinkList')?.scrollIntoView({block:'start'}))};group.append(b)}
   if(!visibleLinks.length&&!visibleFiles.length){const p=document.createElement('p');p.textContent='Материалов пока нет';group.append(p)}
   target.append(group);
  }
  if(!target.children.length){const p=document.createElement('p');p.textContent=q?'Совпадений нет.':'Здесь появятся ссылки и вложения твоих проектов. Добавить их можно в карточке проекта.';target.append(p)}
 }
 function displayMaterials(){cards.hidden=true;detail.hidden=true;materialPane.hidden=false;renderMaterials();tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===2)))}
 if(body&&cards&&detail){tab('Проекты',displayProjects);tab('Задачи',openTasks);tab('Материалы',displayMaterials);body.prepend(tabs);body.append(materialPane);by('lsMaterialQuery').addEventListener('input',renderMaterials);
  const oldShow=showActivityCards;showActivityCards=function(){materialPane.hidden=true;const x=oldShow();tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)));return x};
  const oldDetail=openActivityDetail;
  const taskPanel=document.createElement('section');taskPanel.className='ls-project-task-panel';taskPanel.innerHTML='<h4>Связанные задачи</h4><div id="lsLinkedTasks"></div><button type="button" class="ls-project-alltasks">Все задачи →</button>';taskPanel.querySelector('button').onclick=openTasks;by('activityLinkList').after(taskPanel);
  const normalize=s=>String(s||'').trim().toLocaleLowerCase('ru').replace(/\s+/g,' ');
  openActivityDetail=function(id){materialPane.hidden=true;const result=oldDetail(id);tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)));
   const project=activityItems().find(item=>item.id===id),host=by('lsLinkedTasks');host.replaceChildren();
   if(project){const rows=collectTaskHubItems().filter(r=>r.project&&(r.projectId===id||normalize(r.project.name)===normalize(project.title))&&!r.task?.done);
    for(const row of rows){const b=document.createElement('button');b.type='button';b.textContent=row.title;b.onclick=()=>{if(hub.open)hub.close();openTaskByRef(row.taskRef)};host.append(b)}
    if(!rows.length){const p=document.createElement('p');p.textContent='Нет явно связанных задач. Общий список доступен ниже.';host.append(p)}
   }return result
  };
 }
 function openProjects(materials=false){act('#headerActivityBtn');if(materials&&body)displayMaterials()}
 const groups=[
  ['Работа и планы',[['Главная','⌂',()=>nav('overview')],['Мои проекты','▤',()=>openProjects()],['Задачи','☑',openTasks],['Материалы','▱',()=>openProjects(true)],['Карта целей','◎',()=>nav('map')],['Колесо жизни','◉',()=>act('#lsDrawer [data-block=".overview-goals-wheel-grid"]')]]],
  ['Каждый день',[['Фокус дня','☆',()=>dock(0)],['Покупки','◇',()=>dock(1)],['Календарь','▦',()=>nav('calendar')],['События на 3 дня','◫',()=>dock(2)],['Финансы','₽',()=>nav('finance')],['Быстрый расход','＋',()=>act('#headerExpenseBtn')],['Матрица приоритетов','▦',()=>act('#lsDrawer [data-block=".dashboard-priorities-summary"]')]]],
  ['Личное',[['Идеи и заметки','✎',()=>nav('notes')],['Быстрая запись','＋',()=>act('#headerNotesBtn')],['Дневник','▣',()=>nav('journal')],['Желания','♡',()=>extra('wishes')],['Поворотные события','↗',()=>act('#headerTurningPointsBtn')],['Обо мне','○',()=>nav('about')],['Опора отношений','♡',()=>act('#relationshipSupportLink')],['Кино','▷',()=>act('.top-film-link')],['Mind Map и история','◎',()=>goto('map')]]],
  ['Настройки и данные',[['Статистика','↗',()=>extra('stats')],['Архив','▣',()=>extra('archive')],['Экспорт данных','⇩',()=>act('#exportBtn')],['Импорт данных','⇧',()=>act('#importBtn')],['Восстановить копию','↶',()=>act('#restoreBackupBtn')],['Синхронизация','☁',()=>act('.pb-sync-fab')],['Погода','☀',()=>act('#smartWeatherOpen')],['Время и календарь','◷',()=>act('#smartDateOpen')],['Рекомендации сегодня','☾',()=>act('#dailyContextOpen')],['Оформление','◐',()=>{const select=by('lsPalette')?.querySelector('select');if(select){select.focus();try{select.showPicker()}catch{}}}],['Обложка','✦',()=>{[...legacy.querySelectorAll('button')].find(x=>x.textContent.trim()==='Обложка')?.click()}]]]
 ];
 const list=by('lsUnifiedItems');
 for(const [label,items] of groups){const section=document.createElement('section');const h=document.createElement('h3');h.textContent=label;section.append(h);const grid=document.createElement('div');grid.className='ls-menu-grid';section.append(grid);
  for(const [name,icon,fn] of items){const b=document.createElement('button');b.type='button';const span=document.createElement('span');span.setAttribute('aria-hidden','true');span.textContent=icon;const title=document.createElement('span');title.textContent=name;b.append(span,title);b.onclick=()=>{clickClose();fn()};grid.append(b)}list.append(section)}
 if(legacy.open)legacy.close();
 // Keep the original controls available for programmatic routing only.
 for(const el of document.querySelectorAll('#lsMenu,#lsMore,#dailyDock,.topbar .top-actions,.pb-sync-fab')){el.style.setProperty('display','none','important');el.setAttribute('aria-hidden','true');if(el.matches('button'))el.tabIndex=-1;}
 root.classList.add('ls-unified-nav');
 window.LSUnifiedNavigation={open,openProjects,openTasks,renderMaterials};
})();
