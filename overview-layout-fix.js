/* PlansBoard overview layout repair.
   Keeps all authored cards and data nodes; only reorders layout containers.
   Goals remain in the top row; the life-wheel card is a full-width section below the summary. */
(function(){
 'use strict';
 var page, focus, shopping, goals, tasks, summary, wheel, dialog, scheduled=false;
 function important(el,props){if(!el)return;Object.keys(props).forEach(function(k){el.style.setProperty(k,props[k],'important')});}
 function arrange(){
  scheduled=false;
  page=document.getElementById('page-overview');if(!page)return;
  focus=page.querySelector('#smartFocusBlock');
  shopping=page.querySelector('.dashboard-shopping-summary');
  goals=page.querySelector('.global-goals-card');
  tasks=page.querySelector('.current-tasks-card');
  summary=page.querySelector('.dashboard-summary-grid');
  wheel=page.querySelector('.overview-wheel-card');
  dialog=page.querySelector('#dailyContextDialog');
  if(!focus||!shopping||!goals||!tasks||!summary||!wheel)return;
  /* Unwrap the old wheel/goals wrapper without replacing either card or its IDs. */
  var wrap=page.querySelector('.overview-goals-wheel-grid');
  if(wheel.parentElement!==page)page.appendChild(wheel);
  if(goals.parentElement!==page)page.insertBefore(goals,tasks);
  if(wrap&&wrap.parentElement){wrap.remove();}
  /* Restore stable authored order: focus, shopping, goals, tasks, summary, wheel. */
  var ordered=[focus,shopping,goals,tasks,summary,wheel];
  var current=ordered.map(function(el){return Array.prototype.indexOf.call(page.children,el)});
  var needsOrder=current.some(function(pos,i){return pos<0||(i>0&&pos<current[i-1])});
  if(needsOrder)ordered.forEach(function(el){page.appendChild(el)});
  var width=window.innerWidth||document.documentElement.clientWidth||1200;
  if(width<=620){
   important(page,{'display':'grid','grid-template-columns':'minmax(0,1fr)','grid-template-rows':'auto','grid-auto-flow':'row','gap':'10px','align-items':'stretch','width':'100%','min-width':'0'});
   [focus,shopping,goals,tasks,summary,wheel].forEach(function(el,i){important(el,{'grid-column':'1 / -1','grid-row':String(i+1),'width':'100%','min-width':'0','height':'auto','min-height':'0','max-height':'none','margin':'0','position':'relative','visibility':'visible','opacity':'1'})});
   important(summary,{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'10px'});
   important(wheel,{'display':'flex','flex-direction':'column','overflow':'visible'});
   important(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'12px','align-items':'center'});
   important(wheel.querySelector('.overview-wheel-visual'),{'display':'flex','width':'100%','max-width':'280px','aspect-ratio':'1','margin':'0 auto','align-items':'center','justify-content':'center'});
   important(wheel.querySelector('#overviewLifeWheel'),{'display':'block','width':'100%','height':'100%','max-height':'300px','overflow':'visible'});
   important(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'5px'});
  }else if(width<=1000){
   important(page,{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','grid-template-rows':'auto auto auto auto','grid-auto-flow':'row','gap':'12px','align-items':'stretch','width':'100%','min-width':'0'});
   [[focus,'1','1 / 2'],[shopping,'1','2 / 3'],[goals,'2','1 / 2'],[tasks,'2','2 / 3'],[summary,'3','1 / -1'],[wheel,'4','1 / -1']].forEach(function(a){important(a[0],{'grid-column':a[2],'grid-row':a[1],'width':'100%','min-width':'0','height':'auto','min-height':'0','max-height':'none','margin':'0','position':'relative','visibility':'visible','opacity':'1'})});
   important(summary,{'display':'grid','grid-template-columns':'repeat(3,minmax(0,1fr))','gap':'12px'});
   important(wheel,{'display':'flex','flex-direction':'column','overflow':'visible'});
   important(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(220px,.8fr) minmax(0,2.2fr)','gap':'18px','align-items':'center'});
   important(wheel.querySelector('.overview-wheel-visual'),{'display':'flex','width':'100%','max-width':'330px','aspect-ratio':'1','margin':'0 auto','align-items':'center','justify-content':'center'});
   important(wheel.querySelector('#overviewLifeWheel'),{'display':'block','width':'100%','height':'auto','max-height':'350px','overflow':'visible'});
   important(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'6px 12px'});
  }else{
   important(page,{'display':'grid','grid-template-columns':'repeat(4,minmax(0,1fr))','grid-template-rows':'auto auto auto','grid-auto-flow':'row','gap':'14px','align-items':'stretch','width':'100%','min-width':'0'});
   [[focus,'1','1 / 2'],[shopping,'1','2 / 3'],[goals,'1','3 / 4'],[tasks,'1','4 / 5'],[summary,'2','1 / -1'],[wheel,'3','1 / -1']].forEach(function(a){important(a[0],{'grid-column':a[2],'grid-row':a[1],'width':'100%','min-width':'0','height':'auto','min-height':'0','max-height':'none','margin':'0','position':'relative','visibility':'visible','opacity':'1'})});
   important(summary,{'display':'grid','grid-template-columns':'repeat(3,minmax(0,1fr))','gap':'14px'});
   important(wheel,{'display':'flex','flex-direction':'column','overflow':'visible'});
   important(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(260px,.8fr) minmax(0,2.2fr)','gap':'22px','align-items':'center'});
   important(wheel.querySelector('.overview-wheel-visual'),{'display':'flex','width':'100%','max-width':'390px','aspect-ratio':'1','margin':'0 auto','align-items':'center','justify-content':'center'});
   important(wheel.querySelector('#overviewLifeWheel'),{'display':'block','width':'100%','height':'100%','max-height':'420px','overflow':'visible'});
   important(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'repeat(4,minmax(0,1fr))','gap':'6px 14px'});
  }
  important(wheel,{'order':'6','min-height':'360px','padding':'18px 22px','z-index':'1'});
  important(goals,{'display':'flex','flex-direction':'column','overflow':'hidden','z-index':'1'});
  important(goals.querySelector('.global-goals-list'),{'display':'flex','flex-direction':'column','flex':'1 1 auto','min-height':'120px','overflow-y':'auto'});
  important(summary,{'z-index':'1','min-width':'0'});
  if(typeof window.renderLifeMapWheel==='function'){try{window.renderLifeMapWheel('','overviewLifeWheel')}catch(e){console.warn('Overview wheel render:',e)}}
 }
 function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(arrange)}
 function init(){
  page=document.getElementById('page-overview');
  schedule();
  if(page&&window.MutationObserver){
   var observer=new MutationObserver(function(){schedule()});
   observer.observe(page,{childList:true,subtree:false});
  }
  window.addEventListener('resize',schedule,{passive:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.addEventListener('load',schedule,{once:true});
})();