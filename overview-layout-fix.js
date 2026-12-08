/* PlansBoard overview layout repair v11.
   The authored DOM has a wrapper containing the wheel and global goals.
   Preserve that wrapper and all card nodes/IDs; arrange only the existing containers. */
(function(){
 'use strict';
 var scheduled=false, observer=null;
 function important(el,props){if(!el)return;Object.keys(props).forEach(function(k){el.style.setProperty(k,props[k],'important')});}
 function arrange(){
  scheduled=false;
  var page=document.getElementById('page-overview');if(!page)return;
  var focus=page.querySelector(':scope > #smartFocusBlock');
  var shopping=page.querySelector(':scope > .dashboard-shopping-summary');
  var tasks=page.querySelector(':scope > .current-tasks-card');
  var pair=page.querySelector(':scope > .overview-goals-wheel-grid');
  var goals=pair&&pair.querySelector('.global-goals-card');
  var wheel=pair&&pair.querySelector(':scope > .overview-goals-pair > .overview-wheel-card');
  var summary=page.querySelector(':scope > .dashboard-summary-grid');
  if(!focus||!shopping||!tasks||!pair||!goals||!wheel||!summary)return;
  /* Put the paired cards first in a stable inner wrapper, without cloning/rebuilding them. */
  var inner=pair.querySelector(':scope > .overview-goals-pair');
  if(!inner){inner=document.createElement('div');inner.className='overview-goals-pair';pair.insertBefore(inner,pair.firstChild);}
  if(wheel.parentElement!==inner)inner.appendChild(wheel);
  /* Goals is its own top-row card; wheel stays in the full-width wrapper. */
  if(goals.parentElement!==page)page.insertBefore(goals,tasks);
  /* Restore screenshot order: four cards, three summaries, then full-width wheel. */
  var ordered=[focus,shopping,goals,tasks,summary,pair];
  var current=ordered.map(function(el){return Array.prototype.indexOf.call(page.children,el)});
  if(current.some(function(pos,i){return pos<0||(i>0&&pos<current[i-1])}))ordered.forEach(function(el){page.appendChild(el)});
  var width=window.innerWidth||document.documentElement.clientWidth||1200;
  important(page,{'display':'grid','grid-auto-flow':'row','align-items':'stretch','width':'100%','min-width':'0','gap':width<=620?'10px':'14px'});
  if(width<=620){
   important(page,{'grid-template-columns':'minmax(0,1fr)'});
   [[focus,'1'],[shopping,'2'],[goals,'3'],[tasks,'4'],[summary,'5'],[pair,'6']].forEach(function(a){important(a[0],{'grid-column':'1 / -1','grid-row':a[1],'width':'100%','min-width':'0','height':'auto','min-height':'0','max-height':'none','margin':'0','position':'relative','visibility':'visible','opacity':'1'})});
   important(inner,{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'12px','min-width':'0'});
   important(summary,{'display':'grid','grid-template-columns':'minmax(0,1fr)'});
   important(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'12px'});
   important(wheel.querySelector('.overview-wheel-visual'),{'width':'100%','max-width':'280px','aspect-ratio':'1','margin':'0 auto'});
   important(wheel.querySelector('#overviewLifeWheel'),{'width':'100%','height':'100%','max-height':'300px'});
   important(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'5px'});
  }else if(width<=1050){
   important(page,{'grid-template-columns':'repeat(2,minmax(0,1fr))'});
   [[focus,'1','1/2'],[shopping,'1','2/3'],[goals,'2','1/2'],[tasks,'2','2/3'],[summary,'3','1/-1'],[pair,'4','1/-1']].forEach(function(a){important(a[0],{'grid-column':a[2],'grid-row':a[1],'width':'100%','min-width':'0','height':'auto','min-height':'0','max-height':'none','margin':'0','position':'relative','visibility':'visible','opacity':'1'})});
   important(inner,{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'12px','min-width':'0'});
   important(summary,{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))'});
   important(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(220px,.8fr) minmax(0,2.2fr)','gap':'18px'});
   important(wheel.querySelector('.overview-wheel-visual'),{'width':'100%','max-width':'330px','aspect-ratio':'1','margin':'0 auto'});
   important(wheel.querySelector('#overviewLifeWheel'),{'width':'100%','height':'auto','max-height':'350px'});
   important(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'6px 12px'});
  }else{
   important(page,{'grid-template-columns':'repeat(4,minmax(0,1fr))','grid-template-rows':'auto auto auto'});
   [[focus,'1','1/2'],[shopping,'1','2/3'],[goals,'1','3/4'],[tasks,'1','4/5'],[summary,'2','1/-1'],[pair,'3','1/-1']].forEach(function(a){important(a[0],{'grid-column':a[2],'grid-row':a[1],'width':'100%','min-width':'0','height':'auto','min-height':'0','max-height':'none','margin':'0','position':'relative','visibility':'visible','opacity':'1'})});
   important(inner,{'display':'grid','grid-template-columns':'minmax(0,1.15fr) minmax(280px,.85fr)','gap':'16px','align-items':'stretch','min-width':'0'});
   important(summary,{'display':'grid','grid-template-columns':'repeat(3,minmax(0,1fr))'});
   important(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(240px,.95fr) minmax(0,1.35fr)','gap':'22px'});
   important(wheel.querySelector('.overview-wheel-visual'),{'width':'100%','max-width':'360px','aspect-ratio':'1','margin':'0 auto'});
   important(wheel.querySelector('#overviewLifeWheel'),{'width':'100%','height':'100%','max-height':'420px'});
   important(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'6px 14px'});
  }
  important(pair,{'display':'block','grid-column':'1/-1','min-width':'0','height':'auto','overflow':'visible','position':'relative'});
  important(goals,{'display':'flex','flex-direction':'column','min-width':'0','min-height':'220px','height':'auto','max-height':'none','overflow':'hidden','position':'relative','visibility':'visible','opacity':'1','z-index':'1'});
  important(goals.querySelector('.global-goals-list'),{'display':'flex','flex-direction':'column','flex':'1 1 auto','min-height':'120px','overflow-y':'auto'});
  important(wheel,{'display':'flex','flex-direction':'column','min-width':'0','min-height':'380px','height':'auto','max-height':'none','overflow':'visible','position':'relative','visibility':'visible','opacity':'1','z-index':'1'});
  if(typeof window.renderLifeMapWheel==='function'){try{window.renderLifeMapWheel('','overviewLifeWheel')}catch(e){console.warn('Overview wheel render:',e)}}
 }
 function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(arrange)}
 function init(){
  var page=document.getElementById('page-overview');if(!page)return;
  schedule();
  if(window.MutationObserver){
   observer=new MutationObserver(function(records){if(records.some(function(r){return r.type==='childList'}))schedule()});
   observer.observe(page,{childList:true,subtree:false});
  }
  window.addEventListener('resize',schedule,{passive:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.addEventListener('load',schedule,{once:true});
 window.addEventListener('pageshow',schedule);
})();