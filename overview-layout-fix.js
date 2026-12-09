/* PlansBoard overview layout v17 — responsive reference layout.
   Existing nodes are moved, never recreated: IDs, handlers and stored data stay intact. */
(function(){
 'use strict';
 var queued=false, observer=null, page=null;
 function important(el, styles){
  if(!el)return;
  Object.keys(styles).forEach(function(k){el.style.setProperty(k,styles[k],'important');});
 }
 function arrange(){
  queued=false;
  page=document.getElementById('page-overview');
  if(!page)return;
  var focus=page.querySelector('#smartFocusBlock');
  var shopping=page.querySelector('.dashboard-shopping-summary');
  var goals=page.querySelector('.global-goals-card');
  var tasks=page.querySelector('.current-tasks-card');
  var summary=page.querySelector('.dashboard-summary-grid');
  var pair=page.querySelector('.overview-goals-wheel-grid');
  var wheel=pair&&pair.querySelector('.overview-wheel-card');
  if(!(focus&&shopping&&goals&&tasks&&summary&&pair&&wheel)){
   page.dataset.layoutRepair='waiting-for-dashboard-nodes';
   return;
  }

  /* Group the three compact summary cards and the wheel in one shared bottom row. */
  var inner=pair.querySelector('.overview-goals-pair');
  if(!inner){inner=document.createElement('div');inner.className='overview-goals-pair';pair.appendChild(inner);}
  if(wheel.parentElement!==inner)inner.appendChild(wheel);

  var bottom=page.querySelector(':scope > .overview-bottom-grid');
  if(!bottom){
   bottom=document.createElement('div');
   bottom.className='overview-bottom-grid';
  }
  if(bottom.parentElement!==page)page.appendChild(bottom);
  if(summary.parentElement!==bottom)bottom.appendChild(summary);
  if(pair.parentElement!==bottom)bottom.appendChild(pair);

  /* Stable DOM order: four primary cards, then the balanced summary + wheel row. */
  var ordered=[focus,shopping,goals,tasks,bottom];
  var cursor=page.firstElementChild;
  ordered.forEach(function(el){
   if(el!==cursor)page.insertBefore(el,cursor);
   cursor=el.nextElementSibling;
  });

  var available=page.clientWidth||document.documentElement.clientWidth||900;
  var desktop=available>=760, tablet=available>=520&&!desktop, mobile=available<520;
  important(page,{
   display:'grid',width:'100%',maxWidth:'none',minWidth:'0',boxSizing:'border-box',
   gridAutoFlow:'row',gridAutoRows:'auto',alignItems:'stretch',
   gap:mobile?'12px':(tablet?'14px':'16px'),
   gridTemplateColumns:desktop?'repeat(4,minmax(0,1fr))':(tablet?'repeat(2,minmax(0,1fr))':'minmax(0,1fr)')
  });
  var base={boxSizing:'border-box',width:'100%',minWidth:'0',maxWidth:'none',margin:'0',position:'relative',visibility:'visible',opacity:'1',borderRadius:mobile?'14px':'16px',overflow:'hidden'};
  [focus,shopping,goals,tasks].forEach(function(card){
   important(card,Object.assign({},base,{
    display:'flex',flexDirection:'column',height:'auto',
    minHeight:mobile?'0':(tablet?'210px':'226px'),
    maxHeight:'none',alignSelf:'stretch',padding:mobile?'14px':'16px'
   }));
   important(card.querySelector('.card-title'),{display:'flex',flexDirection:'column',alignItems:'flex-start',gap:'6px',flex:'0 0 auto',marginBottom:'10px'});
  });

  important(bottom,{
   display:'grid',gridColumn:'1 / -1',gridRow:'auto',width:'100%',minWidth:'0',
   gridTemplateColumns:desktop?'minmax(0,.92fr) minmax(0,1.08fr)':(tablet?'minmax(0,1fr)':'minmax(0,1fr)'),
   gap:mobile?'12px':'16px',alignItems:'stretch',margin:'0'
  });
  important(summary,{
   display:'grid',gridColumn:'auto',gridRow:'auto',width:'100%',minWidth:'0',
   gridTemplateColumns:desktop?'repeat(3,minmax(0,1fr))':(tablet?'repeat(3,minmax(0,1fr))':'minmax(0,1fr)'),
   gap:mobile?'10px':'12px',alignItems:'stretch',margin:'0'
  });
  var finance=summary.querySelector('.dashboard-finance-summary');
  var events=summary.querySelector('.dashboard-today-events');
  var activities=summary.querySelector('.dashboard-activities-summary');
  var matrix=summary.querySelector('.dashboard-priorities-summary');
  [finance,events,activities].filter(Boolean).forEach(function(card){
   important(card,Object.assign({},base,{
    display:'flex',flexDirection:'column',height:'auto',
    minHeight:mobile?'150px':(tablet?'180px':'205px'),
    maxHeight:'none',padding:mobile?'14px':'16px'
   }));
   important(card.querySelector('.card-title'),{flex:'0 0 auto',marginBottom:'10px'});
  });
  if(matrix)important(matrix,{display:'none'});

  important(pair,{display:'block',gridColumn:'auto',gridRow:'auto',width:'100%',minWidth:'0',height:'auto',margin:'0',overflow:'visible'});
  important(inner,{display:'block',width:'100%',minWidth:'0',margin:'0'});
  important(wheel,Object.assign({},base,{
   display:'flex',flexDirection:'column',width:'100%',height:'auto',
   minHeight:mobile?'0':'350px',maxHeight:'none',padding:mobile?'14px':'18px',overflow:'visible'
  }));
  var wheelContent=wheel.querySelector('.overview-wheel-content');
  important(wheelContent,{
   display:'grid',
   gridTemplateColumns:mobile?'minmax(0,1fr)':(tablet?'minmax(220px,.8fr) minmax(0,1.2fr)':'minmax(250px,320px) minmax(0,1fr)'),
   gap:mobile?'12px':'20px',alignItems:'center',width:'100%',minWidth:'0'
  });
  important(wheel.querySelector('.overview-wheel-visual'),{width:'100%',maxWidth:mobile?'250px':'300px',aspectRatio:'1',margin:'0 auto',minWidth:'0'});
  important(wheel.querySelector('#overviewLifeWheel'),{display:'block',width:'100%',height:'auto',maxHeight:'340px'});
  important(wheel.querySelector('.overview-wheel-side'),{display:'block',width:'100%',minWidth:'0'});
  important(wheel.querySelector('.overview-wheel-sliders'),{
   display:'grid',gridTemplateColumns:mobile?'minmax(0,1fr)':(tablet?'repeat(2,minmax(0,1fr))':'repeat(2,minmax(0,1fr))'),
   gap:'7px 12px',width:'100%',minWidth:'0'
  });
  important(focus.querySelector('.focus-day-task-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto',overflowX:'hidden'});
  important(focus.querySelector('.focus-day-all-tasks-open'),{flex:'0 0 auto'});
  important(shopping.querySelector('#shoppingListForm'),{flex:'0 0 auto'});
  important(shopping.querySelector('.shopping-list-items'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto',overflowX:'hidden'});
  important(shopping.querySelector('.shopping-list-note'),{flex:'0 0 auto'});
  important(tasks.querySelector('.current-tasks-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto',overflowX:'hidden'});
  important(goals.querySelector('.global-goals-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto',overflowX:'hidden'});
  page.dataset.layoutRepair=desktop?'desktop-bottom-split':(tablet?'tablet-stacked-bottom':'mobile-stacked-bottom');
 }
 function schedule(){
  if(queued)return;
  queued=true;
  if(window.requestAnimationFrame)requestAnimationFrame(arrange);else setTimeout(arrange,0);
 }
 function init(){
  page=document.getElementById('page-overview');
  if(!page)return;
  schedule();
  if(window.MutationObserver){
   observer=new MutationObserver(function(records){
    if(records.some(function(r){return r.type==='childList'}))schedule();
   });
   observer.observe(page,{childList:true});
  }
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('load',schedule,{once:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();