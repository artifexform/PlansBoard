/* PlansBoard overview layout v18 — explicit grid placement, no wrapper-induced compression.
   Reuses original cards and their nodes; no data, IDs or event handlers are recreated. */
(function(){
 'use strict';
 var queued=false, observer=null, page=null;
 function set(el,styles){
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
  var inner=pair&&pair.querySelector('.overview-goals-pair');
  if(!(focus&&shopping&&goals&&tasks&&summary&&pair&&wheel)){
   page.dataset.layoutRepair='waiting-for-dashboard-nodes';return;
  }
  if(!inner){inner=document.createElement('div');inner.className='overview-goals-pair';pair.appendChild(inner);}
  if(wheel.parentElement!==inner)inner.appendChild(wheel);

  /* Undo the previous experimental wrapper; restore six direct grid children. */
  var bottom=page.querySelector(':scope > .overview-bottom-grid');
  if(bottom){
   if(summary.parentElement===bottom)page.insertBefore(summary,bottom);
   if(pair.parentElement===bottom)page.insertBefore(pair,bottom);
   bottom.remove();
  }
  /* The goals card used to share a two-column wrapper with the wheel. It belongs
     in the fourth top slot; keep only the wheel in its lower full-width section. */
  if(goals.parentElement!==page)page.insertBefore(goals,summary);
  if(summary.parentElement!==page)page.appendChild(summary);
  if(pair.parentElement!==page)page.appendChild(pair);

  var ordered=[focus,shopping,goals,tasks,summary,pair];
  var cursor=page.firstElementChild;
  ordered.forEach(function(el){
   if(el!==cursor)page.insertBefore(el,cursor);
   cursor=el.nextElementSibling;
  });

  var width=page.clientWidth||document.documentElement.clientWidth||900;
  var desktop=width>1050, tablet=width>700&&!desktop, mobile=width<=700;
  set(page,{
   display:'grid',width:'100%',maxWidth:'none',minWidth:'0',boxSizing:'border-box',
   gridAutoFlow:'row',gridAutoRows:'auto',alignItems:'stretch',
   gap:mobile?'12px':(tablet?'14px':'16px'),
   gridTemplateColumns:desktop?'repeat(4,minmax(0,1fr))':(tablet?'repeat(2,minmax(0,1fr))':'minmax(0,1fr)')
  });
  var base={boxSizing:'border-box',width:'100%',minWidth:'0',maxWidth:'none',margin:'0',position:'relative',visibility:'visible',opacity:'1',borderRadius:mobile?'14px':'16px'};
  var top=[focus,shopping,goals,tasks];
  top.forEach(function(card,index){
   set(card,Object.assign({},base,{
    display:'flex',flexDirection:'column',alignSelf:'stretch',
    gridColumn:desktop?(index+1)+' / '+(index+2):(tablet?(index%2+1)+' / '+(index%2+2):'1 / -1'),
    gridRow:desktop?'1 / 2':(tablet?Math.floor(index/2)+1:'auto'),
    height:'auto',minHeight:mobile?'0':(tablet?'220px':'230px'),
    maxHeight:'none',padding:mobile?'14px':'16px',overflow:'hidden'
   }));
   set(card.querySelector('.card-title'),{display:'flex',flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:'8px',flex:'0 0 auto',marginBottom:'10px'});
  });

  set(summary,{
   display:'grid',gridColumn:'1 / -1',gridRow:desktop?'2 / 3':'auto',
   width:'100%',minWidth:'0',margin:'0',
   gridTemplateColumns:desktop?'repeat(3,minmax(0,1fr))':(tablet?'repeat(2,minmax(0,1fr))':'minmax(0,1fr)'),
   gap:mobile?'12px':'14px',alignItems:'stretch'
  });
  var finance=summary.querySelector('.dashboard-finance-summary');
  var events=summary.querySelector('.dashboard-today-events');
  var activities=summary.querySelector('.dashboard-activities-summary');
  var matrix=summary.querySelector('.dashboard-priorities-summary');
  [finance,events,activities].filter(Boolean).forEach(function(card,index){
   set(card,Object.assign({},base,{
    display:'flex',flexDirection:'column',gridColumn:(!desktop&&tablet&&index===2)?'1 / -1':'auto',
    height:'auto',minHeight:mobile?'0':(tablet?'160px':'190px'),
    maxHeight:'none',padding:mobile?'14px':'16px',overflow:'hidden'
   }));
   set(card.querySelector('.card-title'),{display:'flex',flexDirection:mobile?'row':'column',alignItems:'flex-start',justifyContent:'space-between',gap:'6px',flex:'0 0 auto',marginBottom:'10px'});
  });
  if(matrix)set(matrix,{display:'none'});

  set(pair,{
   display:'block',gridColumn:'1 / -1',gridRow:desktop?'3 / 4':'auto',
   width:'100%',minWidth:'0',height:'auto',margin:'0',overflow:'visible'
  });
  set(inner,{display:'block',width:'100%',minWidth:'0',margin:'0'});
  set(wheel,Object.assign({},base,{
   display:'flex',flexDirection:'column',gridColumn:'auto',gridRow:'auto',
   width:'100%',height:'auto',minHeight:'mobile'==='never'?'0':(mobile?'0':'340px'),
   maxHeight:'none',padding:mobile?'14px':'18px',overflow:'visible'
  }));
  set(wheel.querySelector('.card-title'),{display:'flex',flexDirection:'row',alignItems:'center',justifyContent:'space-between'});
  set(wheel.querySelector('.overview-wheel-content'),{
   display:'grid',gridTemplateColumns:mobile?'minmax(0,1fr)':(tablet?'minmax(220px,.8fr) minmax(0,1.2fr)':'minmax(250px,320px) minmax(0,1fr)'),
   gap:mobile?'12px':'20px',alignItems:'center',width:'100%',minWidth:'0'
  });
  set(wheel.querySelector('.overview-wheel-visual'),{width:'100%',maxWidth:mobile?'250px':'320px',aspectRatio:'1',margin:'0 auto',minWidth:'0'});
  set(wheel.querySelector('#overviewLifeWheel'),{display:'block',width:'100%',height:'auto',maxHeight:'340px'});
  set(wheel.querySelector('.overview-wheel-side'),{display:'block',width:'100%',minWidth:'0'});
  set(wheel.querySelector('.overview-wheel-sliders'),{display:'grid',gridTemplateColumns:mobile?'minmax(0,1fr)':'repeat(2,minmax(0,1fr))',gap:'7px 12px',width:'100%',minWidth:'0'});

  set(focus.querySelector('.focus-day-task-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto',overflowX:'hidden'});
  set(focus.querySelector('.focus-day-all-tasks-open'),{flex:'0 0 auto'});
  set(shopping.querySelector('#shoppingListForm'),{flex:'0 0 auto'});
  set(shopping.querySelector('.shopping-list-items'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto',overflowX:'hidden'});
  set(shopping.querySelector('.shopping-list-note'),{flex:'0 0 auto'});
  set(tasks.querySelector('.current-tasks-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto',overflowX:'hidden'});
  set(goals.querySelector('.global-goals-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:'none',overflowY:'auto',overflowX:'hidden'});
  page.dataset.layoutRepair=desktop?'desktop-4top-3bottom-wheel':(tablet?'tablet-2col':'mobile-1col');
 }
 function schedule(){
  if(queued)return;queued=true;
  if(window.requestAnimationFrame)requestAnimationFrame(arrange);else setTimeout(arrange,0);
 }
 function init(){
  page=document.getElementById('page-overview');if(!page)return;
  schedule();
  if(window.MutationObserver){
   observer=new MutationObserver(function(records){if(records.some(function(r){return r.type==='childList'}))schedule();});
   observer.observe(page,{childList:true});
  }
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('load',schedule,{once:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();