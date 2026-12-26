/* Stage 4: Today dashboard. Reuse existing cards, IDs, handlers and stored records. */
(function(){
 'use strict';
 let scheduled=false;
 const imp=(el,styles)=>{if(el)Object.entries(styles).forEach(([key,value])=>el.style.setProperty(key,value,'important'))};
 function arrange(){
  scheduled=false;
  const page=document.getElementById('page-overview');if(!page)return;
  const q=s=>page.querySelector(s);
  const focus=q('#smartFocusBlock'), tasks=q('#currentTasksCard'), events=q('.dashboard-today-events'), projects=q('.dashboard-activities-summary'), shopping=q('.dashboard-shopping-summary'), goals=q('.global-goals-card'), summary=q('.dashboard-summary-grid'), pair=q('.overview-goals-wheel-grid'), wheel=q('.overview-wheel-card');
  if(![focus,tasks,events,projects,shopping,goals,summary,pair,wheel].every(Boolean))return;
  const inner=pair.querySelector('.overview-goals-pair');if(inner&&wheel.parentElement!==inner)inner.append(wheel);
  // Move, rather than duplicate, all four original working cards.
  const cards=[focus,tasks,events,projects,shopping,goals,summary,pair];
  let cursor=page.firstElementChild;
  for(const card of cards){if(card!==cursor)page.insertBefore(card,cursor);cursor=card.nextElementSibling}
  const narrow=innerWidth<=700;
  imp(page,{'grid-template-columns':narrow?'minmax(0,1fr)':'repeat(2,minmax(0,1fr))','grid-template-areas':'none','grid-template-rows':'none','grid-auto-rows':'auto','grid-auto-flow':'row','align-items':'start','align-content':'start','width':'100%','min-width':'0','gap':narrow?'12px':'16px'});
  const basic={'width':'100%','min-width':'0','height':'auto','min-height':'0','max-height':'none','margin':'0','position':'relative','visibility':'visible','opacity':'1','box-sizing':'border-box','align-self':'start'};
  cards.forEach((card,i)=>{
   const full=i>=6;
   imp(card,{...basic,'grid-row':narrow?String(i+1):String(full?i-2:Math.floor(i/2)+1),'grid-column':narrow||full?'1/-1':(i%2===0?'1/2':'2/3')});
  });
  const principal=[focus,tasks,events,projects];
  principal.forEach(card=>imp(card,{'display':'flex','flex-direction':'column','height':'auto','min-height':narrow?'0':'210px','max-height':'none','overflow':'visible'}));
  for(const card of [shopping,goals])imp(card,{'display':'flex','flex-direction':'column','min-height':narrow?'0':'180px','overflow':'visible'});
  for(const [card,selector] of [[focus,'.focus-day-task-list'],[tasks,'.current-tasks-list'],[events,'.dashboard-today-events-list'],[projects,'.dashboard-activity-list'],[shopping,'.shopping-list-items'],[goals,'.global-goals-list']]){
   const list=card.querySelector(selector);imp(list,{'flex':'1 1 auto','min-height':'0','max-height':narrow?'245px':'270px','height':'auto','overflow-y':'auto','overflow-x':'hidden','padding-top':'0'});
   imp(card.querySelector('.card-title'),{'flex':'0 0 auto','margin-bottom':'10px'});
  }
  imp(summary,{'display':'grid','grid-template-columns':narrow?'minmax(0,1fr)':'repeat(2,minmax(0,1fr))','align-items':'start','gap':'12px','height':'auto','min-height':'0'});
  for(const c of summary.children)imp(c,{...basic,'display':c.matches('.dashboard-priorities-summary:not([data-expanded])')?'none':'flex','flex-direction':'column'});
  imp(pair,{'display':pair.dataset.expanded?'block':'none','height':'auto','overflow':'visible'});imp(inner,{'display':'block','min-width':'0'});
  imp(wheel,{'display':'flex','flex-direction':'column','height':'auto','max-height':'none','overflow':'visible'});
  imp(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':narrow?'minmax(0,1fr)':'minmax(220px,.8fr) minmax(0,1.2fr)','gap':'16px','align-items':'center'});
  imp(wheel.querySelector('.overview-wheel-visual'),{'width':'100%','max-width':'none','aspect-ratio':'544 / 480','margin':'0 auto'});
  imp(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':narrow?'minmax(0,1fr)':'repeat(2,minmax(0,1fr))','gap':'6px'});
  if(!events.querySelector('.today-calendar-link')){const b=document.createElement('button');b.type='button';b.className='btn today-calendar-link';b.textContent='Открыть календарь';b.onclick=()=>goto('calendar');events.append(b)}
  if(!projects.querySelector('.today-projects-link')){const b=document.createElement('button');b.type='button';b.className='btn today-projects-link';b.textContent='Все проекты';b.onclick=()=>document.getElementById('headerActivityBtn')?.click();projects.append(b)}
  page.dataset.todayReady='true';
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(arrange)}}
 function init(){const page=document.getElementById('page-overview');if(!page)return;schedule();new MutationObserver(records=>{if(records.some(r=>r.type==='childList'))schedule()}).observe(page,{childList:true});addEventListener('resize',schedule,{passive:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 addEventListener('pageshow',schedule);addEventListener('load',schedule,{once:true});
})();
