/* PlansBoard overview layout v16 — reference-accurate layout.
   Reorders existing cards without recreating nodes, IDs, handlers or user data. */
(function(){
 'use strict';
 var scheduled=false, observer=null;
 function set(el,styles){
  if(!el)return;
  Object.keys(styles).forEach(function(key){el.style.setProperty(key,styles[key],'important');});
 }
 function arrange(){
  scheduled=false;
  var page=document.getElementById('page-overview');
  if(!page)return;
  var focus=page.querySelector('#smartFocusBlock');
  var shopping=page.querySelector('.dashboard-shopping-summary');
  var goals=page.querySelector('.global-goals-card');
  var tasks=page.querySelector('.current-tasks-card');
  var summary=page.querySelector('.dashboard-summary-grid');
  var pair=page.querySelector('.overview-goals-wheel-grid');
  var wheel=pair&&pair.querySelector('.overview-wheel-card');
  if(!focus||!shopping||!goals||!tasks||!summary||!pair||!wheel)return;

  /* Keep the existing wheel wrapper and move only the goals card out of it. */
  var inner=pair.querySelector('.overview-goals-pair');
  if(!inner){
   inner=document.createElement('div');
   inner.className='overview-goals-pair';
   pair.appendChild(inner);
  }
  if(wheel.parentElement!==inner)inner.appendChild(wheel);
  if(goals.parentElement!==page)page.insertBefore(goals,pair);

  /* Exact desktop reference order: Focus / Shopping / Goals / Tasks. */
  var ordered=[focus,shopping,goals,tasks,summary,pair];
  var cursor=page.firstElementChild;
  ordered.forEach(function(el){
   if(el!==cursor)page.insertBefore(el,cursor);
   cursor=el.nextElementSibling;
  });

  var width=window.innerWidth||document.documentElement.clientWidth||1200;
  var desktop=width>1050, tablet=width>700&&width<=1050, mobile=width<=700;
  set(page,{
   display:'grid',
   width:'100%',
   minWidth:'0',
   gridAutoFlow:'row',
   gridAutoRows:'auto',
   alignItems:'stretch',
   gap:mobile?'10px':'14px',
   gridTemplateColumns:desktop?'repeat(4,minmax(0,1fr))':(tablet?'repeat(2,minmax(0,1fr))':'minmax(0,1fr)')
  });
  var cardBase={
   boxSizing:'border-box',width:'100%',minWidth:'0',maxWidth:'none',
   margin:'0',position:'relative',visibility:'visible',opacity:'1',
   borderRadius:mobile?'14px':'16px',
   background:'rgba(255,255,255,.88)',
   overflow:'hidden'
  };
  var topCards=[focus,shopping,goals,tasks];
  topCards.forEach(function(card){
   set(card,Object.assign({},cardBase,{
    display:'flex',flexDirection:'column',
    height:mobile?'auto':'232px',
    minHeight:mobile?'0':'232px',
    maxHeight:mobile?'none':'232px',
    alignSelf:'stretch'
   }));
  });

  if(desktop){
   [[focus,'1','1'],[shopping,'1','2'],[goals,'1','3'],[tasks,'1','4']].forEach(function(x){
    set(x[0],{gridRow:x[1],gridColumn:x[2]});
   });
   set(summary,{gridRow:'2',gridColumn:'1 / -1',display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:'14px',margin:'0',minWidth:'0'});
   set(pair,{gridRow:'3',gridColumn:'1 / -1',display:'block',minWidth:'0',height:'auto',overflow:'visible'});
   set(wheel,{display:'flex',flexDirection:'column',width:'100%',minWidth:'0',height:'auto',minHeight:'360px',maxHeight:'none',padding:'16px',overflow:'visible'});
   set(wheel.querySelector('.overview-wheel-content'),{display:'grid',gridTemplateColumns:'minmax(260px,300px) minmax(0,1fr)',gap:'24px',alignItems:'center'});
   set(wheel.querySelector('.overview-wheel-visual'),{width:'100%',maxWidth:'300px',aspectRatio:'1',margin:'0 auto'});
   set(wheel.querySelector('#overviewLifeWheel'),{display:'block',width:'100%',height:'auto',maxHeight:'320px'});
   set(wheel.querySelector('.overview-wheel-side'),{display:'block',minWidth:'0'});
   set(wheel.querySelector('.overview-wheel-sliders'),{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:'8px 14px',minWidth:'0'});
  }else if(tablet){
   [[focus,'1','1'],[shopping,'1','2'],[goals,'2','1'],[tasks,'2','2']].forEach(function(x){
    set(x[0],{gridRow:x[1],gridColumn:x[2]});
   });
   set(summary,{gridRow:'3',gridColumn:'1 / -1',display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'12px',margin:'0',minWidth:'0'});
   set(pair,{gridRow:'4',gridColumn:'1 / -1',display:'block',minWidth:'0',height:'auto',overflow:'visible'});
   set(wheel,{display:'flex',flexDirection:'column',width:'100%',minWidth:'0',height:'auto',minHeight:'0',maxHeight:'none',padding:'14px',overflow:'visible'});
   set(wheel.querySelector('.overview-wheel-content'),{display:'grid',gridTemplateColumns:'minmax(220px,280px) minmax(0,1fr)',gap:'16px',alignItems:'center'});
   set(wheel.querySelector('.overview-wheel-visual'),{width:'100%',maxWidth:'280px',aspectRatio:'1',margin:'0 auto'});
   set(wheel.querySelector('.overview-wheel-sliders'),{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'7px 10px'});
  }else{
   [[focus,'1'],[shopping,'2'],[goals,'3'],[tasks,'4']].forEach(function(x){
    set(x[0],{gridRow:x[1],gridColumn:'1'});
   });
   set(summary,{display:'contents',margin:'0',minWidth:'0'});
   var finance=summary.querySelector('.dashboard-finance-summary');
   var events=summary.querySelector('.dashboard-today-events');
   var activities=summary.querySelector('.dashboard-activities-summary');
   [[finance,'5'],[events,'6'],[activities,'7']].forEach(function(x){
    if(x[0])set(x[0],Object.assign({},cardBase,{display:'flex',flexDirection:'column',gridRow:x[1],gridColumn:'1',height:'auto',minHeight:'0',padding:'13px'}));
   });
   set(pair,{gridRow:'8',gridColumn:'1',display:'block',minWidth:'0',height:'auto',overflow:'visible'});
   set(wheel,{display:'flex',flexDirection:'column',width:'100%',minWidth:'0',height:'auto',minHeight:'0',maxHeight:'none',padding:'13px',overflow:'visible'});
   set(wheel.querySelector('.overview-wheel-content'),{display:'flex',flexDirection:'column',gap:'12px',alignItems:'stretch'});
   set(wheel.querySelector('.overview-wheel-visual'),{width:'100%',maxWidth:'260px',aspectRatio:'1',margin:'0 auto'});
   set(wheel.querySelector('.overview-wheel-sliders'),{display:'grid',gridTemplateColumns:'minmax(0,1fr)',gap:'6px',width:'100%'});
  }

  /* The matrix remains in the DOM with its IDs and handlers, but is not on the reference home screen. */
  var matrix=summary.querySelector('.dashboard-priorities-summary');
  if(matrix)set(matrix,{display:'none'});

  /* Compact and consistent card interiors; preserve each list's native behavior. */
  [focus,shopping,goals,tasks].forEach(function(card){
   set(card.querySelector('.card-title'),{flex:'0 0 auto',marginBottom:'10px'});
  });
  set(focus.querySelector('.focus-day-task-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:mobile?'visible':'auto',overflowX:'hidden'});
  set(focus.querySelector('.focus-day-all-tasks-open'),{flex:'0 0 auto'});
  set(shopping.querySelector('#shoppingListForm'),{flex:'0 0 auto'});
  set(shopping.querySelector('.shopping-list-items'),{flex:'1 1 auto',minHeight:'0',maxHeight:mobile?'none':'none',overflowY:mobile?'visible':'auto',overflowX:'hidden'});
  set(shopping.querySelector('.shopping-list-note'),{flex:'0 0 auto'});
  set(tasks.querySelector('.current-tasks-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:mobile?'visible':'auto',overflowX:'hidden'});
  set(goals.querySelector('.global-goals-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:mobile?'visible':'auto',overflowX:'hidden'});

  var summaryCards=[summary.querySelector('.dashboard-finance-summary'),summary.querySelector('.dashboard-today-events'),summary.querySelector('.dashboard-activities-summary')].filter(Boolean);
  summaryCards.forEach(function(card){
   set(card,Object.assign({},cardBase,{
    display:'flex',flexDirection:'column',
    height:mobile?'auto':(desktop?'232px':'210px'),
    minHeight:mobile?'0':(desktop?'232px':'210px'),
    maxHeight:mobile?'none':(desktop?'232px':'210px'),
    padding:mobile?'13px':'15px'
   }));
   set(card.querySelector('.card-title'),{flex:'0 0 auto',marginBottom:'10px'});
  });
  set(summary.querySelector('.dashboard-finance-metrics'),{flex:'1 1 auto',minHeight:'0',display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'8px'});
  set(summary.querySelector('.dashboard-finance-metrics .dashboard-balance'),{gridColumn:'1 / -1'});
  set(summary.querySelector('.dashboard-today-events-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto'});
  set(summary.querySelector('.dashboard-activity-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto'});

  /* Do not rebuild the wheel: its existing SVG, sliders and listeners stay intact. */
 }
 function schedule(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(arrange);
 }
 function init(){
  var page=document.getElementById('page-overview');
  if(!page)return;
  schedule();
  if(window.MutationObserver){
   observer=new MutationObserver(function(records){
    if(records.some(function(record){return record.type==='childList'}))schedule();
   });
   observer.observe(page,{childList:true});
  }
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
 window.addEventListener('load',schedule,{once:true});
})();