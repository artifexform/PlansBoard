/* PlansBoard overview layout — match the approved desktop/mobile reference.
   Moves existing nodes only: all IDs, data, listeners and app logic remain intact. */
(function(){
 'use strict';
 var resizeFrame=0;
 function important(el,styles){
  if(!el)return;
  Object.keys(styles).forEach(function(key){el.style.setProperty(key,styles[key],'important');});
 }
 function applyLayout(){
  var page=document.getElementById('page-overview');
  if(!page)return;
  var focus=page.querySelector('#smartFocusBlock');
  var shopping=page.querySelector('.dashboard-shopping-summary');
  var goals=page.querySelector('.global-goals-card');
  var tasks=page.querySelector('#currentTasksCard');
  var summary=page.querySelector('.dashboard-summary-grid');
  var pair=page.querySelector('.overview-goals-wheel-grid');
  var wheel=page.querySelector('.overview-wheel-card');
  if(!(focus&&shopping&&goals&&tasks&&summary&&wheel))return;

  /* Extract both existing cards from the old wheel/goals wrapper. */
  if(goals.parentElement!==page)page.insertBefore(goals, pair||summary);
  if(wheel.parentElement!==page)page.insertBefore(wheel, pair||summary);
  if(pair&&pair.parentElement===page)pair.remove();

  /* Explicit reading order: four cards, three summaries, then the wheel. */
  var ordered=[focus,shopping,goals,tasks,summary,wheel];
  var cursor=page.firstElementChild;
  ordered.forEach(function(el){
   if(el!==cursor)page.insertBefore(el,cursor);
   cursor=el.nextElementSibling;
  });

  var visualWidth=window.visualViewport&&window.visualViewport.width;
  var width=visualWidth?Math.min(window.innerWidth||visualWidth,visualWidth):(document.documentElement.clientWidth||window.innerWidth||page.clientWidth);
  /* Mobile browsers can keep a wide layout viewport while zoomed in. */
  var desktop=width>1100, tablet=width>900&&width<=1100, mobile=width<=900;
  important(page,{
   display:'grid',width:'100%',maxWidth:'none',minWidth:'0',boxSizing:'border-box',
   gridTemplateColumns:desktop?'repeat(12,minmax(0,1fr))':(tablet?'repeat(2,minmax(0,1fr))':'minmax(0,1fr)'),
   gridAutoFlow:'row',gridAutoRows:'auto',alignItems:'stretch',
   columnGap:mobile?'12px':'16px',rowGap:mobile?'12px':'16px'
  });

  [focus,shopping,goals,tasks].forEach(function(card){
   important(card,{
    display:'flex',flexDirection:'column',gridColumn:desktop?'span 3':(tablet?'span 1':'1 / -1'),
    gridRow:'auto',width:'100%',maxWidth:'none',minWidth:'0',minHeight:mobile?'0':'230px',
    height:'auto',maxHeight:'none',margin:'0',boxSizing:'border-box',overflow:'hidden'
   });
  });

  important(summary,{
   display:'grid',gridColumn:'1 / -1',gridRow:'auto',width:'100%',maxWidth:'100%',
   minWidth:'0',margin:'0',boxSizing:'border-box',
   gridTemplateColumns:desktop?'repeat(3,minmax(0,1fr))':(tablet?'repeat(2,minmax(0,1fr))':'minmax(0,1fr)'),
   gap:mobile?'12px':'16px',alignItems:'stretch'
  });
  var finance=summary.querySelector('.dashboard-finance-summary');
  var events=summary.querySelector('.dashboard-today-events');
  var activities=summary.querySelector('.dashboard-activities-summary');
  var priorities=summary.querySelector('.dashboard-priorities-summary');
  [finance,events,activities].forEach(function(card,index){
   important(card,{
    display:'flex',flexDirection:'column',gridColumn:mobile?'1 / -1':((!desktop&&tablet&&index===2)?'1 / -1':'auto'),
    width:'100%',maxWidth:'100%',minWidth:'0',minHeight:mobile?'0':'220px',height:'auto',maxHeight:'none',
    margin:'0',boxSizing:'border-box',overflow:'hidden'
   });
  });
  if(priorities)important(priorities,{display:'none'});

  important(wheel,{
   display:'flex',flexDirection:'column',gridColumn:'1 / -1',gridRow:'auto',
   width:'100%',maxWidth:'none',minWidth:'0',minHeight:'0',height:'auto',
   margin:'0',boxSizing:'border-box',overflow:'visible'
  });
  var wheelContent=wheel.querySelector('.overview-wheel-content');
  var visual=wheel.querySelector('.overview-wheel-visual');
  var side=wheel.querySelector('.overview-wheel-side');
  var sliders=wheel.querySelector('.overview-wheel-sliders');
  important(wheelContent,{
   display:'grid',width:'100%',minWidth:'0',gridTemplateColumns:mobile?'minmax(0,1fr)':(tablet?'minmax(190px,.8fr) minmax(0,1.2fr)':'minmax(240px,320px) minmax(0,1fr)'),
   gap:mobile?'12px':'20px',alignItems:'center'
  });
  important(visual,{display:'block',width:'100%',maxWidth:mobile?'260px':'320px',minWidth:'0',margin:'0 auto'});
  var svg=wheel.querySelector('#overviewLifeWheel');
  important(svg,{display:'block',width:'100%',height:'auto',maxHeight:mobile?'280px':'340px'});
  important(side,{display:'block',width:'100%',minWidth:'0'});
  important(sliders,{
   display:'grid',width:'100%',minWidth:'0',
   gridTemplateColumns:mobile?'minmax(0,1fr)':(tablet?'repeat(2,minmax(0,1fr))':'repeat(4,minmax(0,1fr))'),
   gap:mobile?'5px 12px':'7px 12px'
  });

  /* Keep long lists usable without making the top row infinitely tall. */
  important(focus.querySelector('.focus-day-task-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:mobile?'none':'190px',overflowY:'auto',overflowX:'hidden'});
  important(tasks.querySelector('.current-tasks-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:mobile?'none':'190px',overflowY:'auto',overflowX:'hidden'});
  important(shopping.querySelector('.shopping-list-items'),{flex:'1 1 auto',minHeight:'0',maxHeight:mobile?'none':'190px',overflowY:'auto',overflowX:'hidden'});
  important(goals.querySelector('.global-goals-list'),{flex:'1 1 auto',minHeight:'0',maxHeight:mobile?'none':'190px',overflowY:'auto',overflowX:'hidden'});
  page.dataset.layoutRepair=desktop?'reference-desktop-4-3-wheel':(tablet?'reference-tablet-2col':'reference-mobile-1col');
 }
 function schedule(){
  if(resizeFrame)return;
  resizeFrame=requestAnimationFrame(function(){resizeFrame=0;applyLayout();});
 }
 function init(){
  applyLayout();
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('orientationchange',schedule,{passive:true});
  if(window.visualViewport){window.visualViewport.addEventListener('resize',schedule,{passive:true});window.visualViewport.addEventListener('scroll',schedule,{passive:true});}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})();