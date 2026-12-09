/* PlansBoard overview layout — 4 cards / 4 cards reference.
   Repositions existing DOM nodes only; all data IDs and handlers remain intact. */
(function(){
 'use strict';
 function imp(el,styles){if(!el)return;Object.keys(styles).forEach(function(k){el.style.setProperty(k,styles[k],'important')});}
 function arrange(){
  var page=document.getElementById('page-overview');if(!page)return;
  var focus=page.querySelector('#smartFocusBlock'),shopping=page.querySelector('.dashboard-shopping-summary'),tasks=page.querySelector('.current-tasks-card');
  var pair=page.querySelector('.overview-goals-wheel-grid'),inner=pair&&pair.querySelector('.overview-goals-pair'),goals=pair&&pair.querySelector('.global-goals-card'),wheel=pair&&pair.querySelector('.overview-wheel-card');
  var summary=page.querySelector('.dashboard-summary-grid'),finance=summary&&summary.querySelector('.dashboard-finance-summary'),events=summary&&summary.querySelector('.dashboard-today-events'),activities=summary&&summary.querySelector('.dashboard-activities-summary'),matrix=summary&&summary.querySelector('.dashboard-priorities-summary');
  if(!focus||!shopping||!tasks||!pair||!goals||!wheel||!summary||!finance||!events||!activities||!matrix)return;
  var width=window.innerWidth||document.documentElement.clientWidth||1200,cards=[focus,shopping,tasks,goals,finance,events,activities,matrix];
  imp(page,{'display':'grid','width':'100%','max-width':'none','min-width':'0','margin':'0','gap':width>1050?'14px':'12px','align-items':'stretch','grid-auto-flow':'row'});
  imp(pair,{'display':'contents','min-width':'0','margin':'0','padding':'0'});imp(inner,{'display':'contents','min-width':'0','margin':'0','padding':'0'});imp(summary,{'display':'contents','min-width':'0','margin':'0','padding':'0'});
  imp(wheel,{'display':'none','visibility':'hidden','width':'0','height':'0','min-height':'0','overflow':'hidden'});
  var common={'box-sizing':'border-box','display':'flex','flex-direction':'column','width':'100%','min-width':'0','min-height':'0','height':'100%','max-height':'none','margin':'0','padding':'14px','overflow':'hidden','position':'relative','visibility':'visible','opacity':'1'};
  if(width>1050){
   imp(page,{'grid-template-columns':'repeat(4,minmax(0,1fr))','grid-template-rows':'minmax(360px,1.72fr) minmax(205px,1fr)','height':'min(630px,calc(100vh - 250px))','min-height':'565px','max-height':'630px'});
   cards.forEach(function(el,i){imp(el,Object.assign({},common,{'grid-row':i<4?'1':'2','grid-column':String((i%4)+1)}));});
  }else if(width>620){
   imp(page,{'grid-template-columns':'repeat(2,minmax(0,1fr))','grid-template-rows':'repeat(4,minmax(260px,auto))','height':'auto','min-height':'0','max-height':'none'});
   cards.forEach(function(el,i){imp(el,Object.assign({},common,{'grid-row':String(Math.floor(i/2)+1),'grid-column':String((i%2)+1),'height':'auto','min-height':'260px'}));});
  }else{
   imp(page,{'grid-template-columns':'minmax(0,1fr)','grid-template-rows':'repeat(8,minmax(230px,auto))','height':'auto','min-height':'0','max-height':'none'});
   cards.forEach(function(el,i){imp(el,Object.assign({},common,{'grid-row':String(i+1),'grid-column':'1','height':'auto','min-height':'230px'}));});
  }
  page.querySelectorAll('.card-title').forEach(function(el){imp(el,{'flex':'0 0 auto','min-width':'0','margin-bottom':'8px','gap':'8px'});});
  imp(focus.querySelector('.focus-day-task-list'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow':'auto'});
  imp(tasks.querySelector('.current-tasks-list'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow':'auto'});
  imp(shopping.querySelector('.shopping-list-items'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow':'auto'});
  imp(goals.querySelector('.global-goals-list'),{'flex':'1 1 auto','min-height':'0','max-height':'none','overflow':'auto'});
  imp(finance.querySelector('.dashboard-finance-metrics'),{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'8px','margin':'8px 0 0','min-height':'0'});
  imp(finance.querySelector('.dashboard-balance'),{'grid-column':'1/-1'});
  imp(events.querySelector('.dashboard-today-events-list'),{'display':'flex','flex':'1 1 auto','flex-direction':'column','min-height':'0','max-height':'none','overflow':'auto'});
  imp(activities.querySelector('.dashboard-activity-list'),{'display':'flex','flex':'1 1 auto','flex-direction':'column','gap':'6px','min-height':'0','max-height':'none','overflow':'auto'});
  imp(matrix.querySelector('.dashboard-priority-quadrants'),{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'7px','min-height':'0'});
  matrix.querySelectorAll('.life-nav-quadrant-tasks').forEach(function(el){imp(el,{'display':'none'});});
  matrix.querySelectorAll('.life-nav-quadrant-toggle').forEach(function(el){imp(el,{'padding':'9px 10px','min-height':'52px','font-size':'12px','line-height':'1.25','gap':'7px'});});
  imp(matrix.querySelector('.dashboard-priority-hint'),{'flex':'0 0 auto','margin':'8px 0 0','font-size':'11px','color':'var(--muted,#8d817a)'});
 }
 function schedule(){if(window.requestAnimationFrame)requestAnimationFrame(arrange);else arrange();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule,{once:true});else schedule();
 window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pageshow',schedule);window.addEventListener('load',schedule,{once:true});
})();