/* PlansBoard overview layout v15 — explicit reference layout.
   Moves existing cards only; preserves IDs, event handlers and stored data. */
(function(){
 'use strict';
 var scheduled=false;
 function imp(el,styles){if(!el)return;Object.keys(styles).forEach(function(k){el.style.setProperty(k,styles[k],'important')});}
 function arrange(){
  scheduled=false;
  var page=document.getElementById('page-overview');
  if(!page)return;
  var focus=page.querySelector('#smartFocusBlock');
  var shopping=page.querySelector('.dashboard-shopping-summary');
  var tasks=page.querySelector('.current-tasks-card');
  var pair=page.querySelector('.overview-goals-wheel-grid');
  var goals=pair&&pair.querySelector('.global-goals-card');
  var summary=page.querySelector('.dashboard-summary-grid');
  var wheel=pair&&pair.querySelector('.overview-wheel-card');
  if(!focus||!shopping||!tasks||!pair||!goals||!summary||!wheel)return;
  var inner=pair.querySelector('.overview-goals-pair');
  if(!inner){inner=document.createElement('div');inner.className='overview-goals-pair';pair.insertBefore(inner,pair.firstChild);}
  if(wheel.parentElement!==inner)inner.appendChild(wheel);
  if(goals.parentElement!==page)page.insertBefore(goals,tasks);
  /* Stable DOM order matching the supplied reference: 4 cards / 4 cards / full-width life wheel. */
  var ordered=[focus,shopping,tasks,goals,summary,pair];
  var cursor=page.firstElementChild;
  ordered.forEach(function(el){
   if(el!==cursor)page.insertBefore(el,cursor);
   cursor=el.nextElementSibling;
  });
  var w=window.innerWidth||document.documentElement.clientWidth||1200;
  imp(page,{'display':'grid','grid-auto-flow':'row','align-items':'stretch','grid-template-rows':'auto auto auto','width':'100%','min-width':'0','gap':w<=620?'10px':'14px'});
  var common={'width':'100%','min-width':'0','height':'auto','min-height':'0','max-height':'none','margin':'0','position':'relative','visibility':'visible','opacity':'1','background':'rgba(255,255,255,.84)','background-image':'none','border':'1px solid rgba(226,211,202,.82)','box-shadow':'0 5px 18px rgba(104,75,66,.045)','backdrop-filter':'none','-webkit-backdrop-filter':'none'};
  if(w>1180){
   imp(page,{'grid-template-columns':'repeat(4,minmax(0,1fr))'});
   [[focus,'1','1/2'],[shopping,'1','2/3'],[tasks,'1','3/4'],[goals,'1','4/5'],[summary,'2','1/-1'],[pair,'3','1/-1']].forEach(function(x){imp(x[0],Object.assign({},common,{'grid-row':x[1],'grid-column':x[2]}));});
   imp(summary,{'display':'grid','grid-template-columns':'repeat(4,minmax(0,1fr))','gap':'14px'});
   imp(inner,{'display':'block','min-width':'0'});
   imp(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(300px,.85fr) minmax(0,1.15fr)','gap':'24px','align-items':'center'});
   imp(wheel.querySelector('.overview-wheel-visual'),{'width':'100%','max-width':'440px','aspect-ratio':'1','margin':'0 auto'});
   imp(wheel.querySelector('#overviewLifeWheel'),{'width':'100%','height':'100%','max-height':'380px'});
   imp(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'6px 12px'});
  }else if(w>700){
   imp(page,{'grid-template-columns':'repeat(2,minmax(0,1fr))'});
   [[focus,'1','1/2'],[shopping,'1','2/3'],[goals,'2','1/2'],[tasks,'2','2/3'],[summary,'3','1/-1'],[pair,'4','1/-1']].forEach(function(x){imp(x[0],Object.assign({},common,{'grid-row':x[1],'grid-column':x[2]}));});
   imp(summary,{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'12px'});
   imp(inner,{'display':'block','min-width':'0'});
   imp(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(220px,.8fr) minmax(0,1.2fr)','gap':'16px'});
   imp(wheel.querySelector('.overview-wheel-visual'),{'width':'100%','max-width':'340px','aspect-ratio':'1','margin':'0 auto'});
   imp(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'6px 10px'});
  }else{
   imp(page,{'grid-template-columns':'minmax(0,1fr)'});
   [[focus,'1'],[shopping,'2'],[goals,'3'],[tasks,'4'],[summary,'5'],[pair,'6']].forEach(function(x){imp(x[0],Object.assign({},common,{'grid-row':x[1],'grid-column':'1/-1'}));});
   imp(summary,{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'10px'});
   imp(inner,{'display':'block','min-width':'0'});
   imp(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'12px'});
   imp(wheel.querySelector('.overview-wheel-visual'),{'width':'100%','max-width':'300px','aspect-ratio':'1','margin':'0 auto'});
   imp(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'5px'});
  }
  imp(pair,{'display':'block','grid-column':'1/-1','min-width':'0','height':'auto','overflow':'visible','position':'relative'});
  imp(goals,{'display':'flex','flex-direction':'column','min-width':'0','min-height':'220px','height':'auto','max-height':'none','overflow':'hidden','position':'relative','visibility':'visible','opacity':'1'});
  imp(wheel,{'display':'flex','flex-direction':'column','min-width':'0','min-height':'320px','height':'auto','max-height':'none','overflow':'visible','position':'relative','visibility':'visible','opacity':'1'});
  /* Compact reference cards: keep long lists inside their own scroll areas. */
  var topCards=[focus,shopping,tasks,goals];
  var topHeight=w>1180?'374px':(w>700?'350px':'auto');
  topCards.forEach(function(card){
   imp(card,{'display':'flex','flex-direction':'column','height':topHeight,'min-height':topHeight,'max-height':topHeight,'overflow':'hidden','box-sizing':'border-box','align-self':'start'});
  });
  imp(focus.querySelector('.card-title'),{'flex':'0 0 auto'});
  imp(focus.querySelector('.operational-focus-caption'),{'flex':'0 0 auto'});
  imp(focus.querySelector('.focus-day-task-list'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow-y':'auto','overflow-x':'hidden'});
  imp(focus.querySelector('.focus-day-all-tasks-open'),{'flex':'0 0 auto'});
  imp(shopping.querySelector('.card-title'),{'flex':'0 0 auto'});
  imp(shopping.querySelector('#shoppingListForm'),{'flex':'0 0 auto'});
  imp(shopping.querySelector('.shopping-list-items'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow-y':'auto','overflow-x':'hidden'});
  imp(shopping.querySelector('.shopping-list-note'),{'flex':'0 0 auto'});
  imp(tasks.querySelector('.card-title'),{'flex':'0 0 auto'});
  imp(tasks.querySelector('.current-tasks-list'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow-y':'auto','overflow-x':'hidden','padding-top':w>720?'12px':'0'});
  imp(goals.querySelector('.card-title'),{'flex':'0 0 auto'});
  imp(goals.querySelector('.global-goals-list'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow-y':'auto','overflow-x':'hidden'});
  imp(summary,{'align-items':'stretch','align-content':'start'});
  Array.prototype.forEach.call(summary.children,function(card){
   imp(card,{'display':'flex','flex-direction':'column','height':w>1180?'204px':(w>700?'200px':'auto'),'min-height':w>1180?'204px':(w>700?'200px':'0'),'max-height':w>1180?'204px':(w>700?'200px':'none'),'overflow':'hidden','box-sizing':'border-box'});
  });
  imp(summary.querySelector('.dashboard-finance-metrics'),{'flex':'1 1 auto','min-height':'0'});
  imp(summary.querySelector('.dashboard-today-events-list'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow-y':'auto','overflow-x':'hidden'});
  imp(summary.querySelector('.dashboard-activity-list'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow-y':'auto','overflow-x':'hidden'});
  imp(summary.querySelector('.dashboard-priority-quadrants'),{'flex':'1 1 auto','min-height':'0'});
  Array.prototype.forEach.call(page.querySelectorAll('.smart-focus-item,.operational-focus-row,.shopping-list-row,.global-goal-row,.current-tasks-list .row-item,.dashboard-today-event,.dashboard-activity-item'),function(row){
   imp(row,{'background':'rgba(255,253,250,.94)','background-image':'none','border':'1px solid #e8dcd5','box-shadow':'none','border-radius':'10px'});
  });
  Array.prototype.forEach.call(page.querySelectorAll('.operational-focus-row,.shopping-list-row,.global-goal-row,.current-tasks-list .row-item'),function(row){
   imp(row,{'height':'36px','min-height':'36px','box-sizing':'border-box'});
  });
  if(typeof window.renderLifeMapWheel==='function'){try{window.renderLifeMapWheel('','overviewLifeWheel')}catch(e){console.warn('Life wheel:',e);}}
 }
 function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(arrange);}
 function init(){
  var page=document.getElementById('page-overview');if(!page)return;
  schedule();
  if(window.MutationObserver){
   new MutationObserver(function(records){if(records.some(function(r){return r.type==='childList'}))schedule();}).observe(page,{childList:true});
  }
  window.addEventListener('resize',schedule,{passive:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.addEventListener('pageshow',schedule);
 window.addEventListener('load',schedule,{once:true});
})();
