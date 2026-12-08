/* PlansBoard overview layout recovery: restore wheel + global goals paired card. */
(function(){
 'use strict';
 function important(el,props){if(!el)return;Object.keys(props).forEach(function(k){el.style.setProperty(k,props[k],'important')});}
 function apply(){
  var page=document.getElementById('page-overview');if(!page)return;
  var wheel=page.querySelector('.overview-wheel-card');
  var goals=page.querySelector('.global-goals-card');
  var wrap=page.querySelector('.overview-goals-wheel-grid');
  if(!wheel||!goals)return;
  if(!wrap){wrap=document.createElement('div');wrap.className='overview-goals-wheel-grid';wrap.setAttribute('aria-label','Колесо жизни и глобальные цели');}
  if(wheel.parentElement!==wrap)wrap.appendChild(wheel);
  if(goals.parentElement!==wrap)wrap.appendChild(goals);
  var focus=page.querySelector('#smartFocusBlock');
  var shopping=page.querySelector('.dashboard-shopping-summary');
  var tasks=page.querySelector('.current-tasks-card');
  var summary=page.querySelector('.dashboard-summary-grid');
  important(page,{'display':'grid','grid-template-columns':'repeat(4,minmax(0,1fr))','grid-template-rows':'auto auto auto','grid-auto-flow':'row','gap':'14px','align-items':'stretch','width':'100%','min-width':'0'});
  important(focus,{'grid-column':'1 / 2','grid-row':'1','min-width':'0','height':'auto','max-height':'none'});
  important(shopping,{'grid-column':'2 / 3','grid-row':'1','min-width':'0','height':'360px','min-height':'360px','max-height':'360px'});
  important(tasks,{'grid-column':'3 / 5','grid-row':'1','min-width':'0','height':'360px','min-height':'360px','max-height':'360px'});
  important(wrap,{'display':'grid','grid-column':'1 / -1','grid-row':'2','grid-template-columns':'minmax(0,1.15fr) minmax(280px,.85fr)','gap':'16px','align-items':'stretch','min-width':'0','min-height':'380px','height':'auto','margin':'0','position':'relative','visibility':'visible','opacity':'1'});
  important(wheel,{'display':'flex','flex-direction':'column','grid-column':'auto','grid-row':'auto','min-width':'0','min-height':'360px','height':'auto','max-height':'none','visibility':'visible','opacity':'1','overflow':'visible'});
  important(goals,{'display':'flex','flex-direction':'column','grid-column':'auto','grid-row':'auto','min-width':'0','min-height':'360px','height':'auto','max-height':'none','visibility':'visible','opacity':'1','overflow':'hidden'});
  important(wheel.querySelector('.overview-wheel-content'),{'display':'grid','grid-template-columns':'minmax(0,.85fr) minmax(0,1.15fr)','gap':'14px','align-items':'center','min-width':'0'});
  important(wheel.querySelector('.overview-wheel-visual'),{'display':'flex','width':'100%','max-width':'390px','min-width':'0','aspect-ratio':'1','margin':'0 auto','align-items':'center','justify-content':'center'});
  important(wheel.querySelector('#overviewLifeWheel'),{'display':'block','width':'100%','height':'100%','max-width':'560px','max-height':'390px','overflow':'visible'});
  important(wheel.querySelector('.overview-wheel-side'),{'display':'flex','flex-direction':'column','min-width':'0','gap':'10px'});
  important(wheel.querySelector('.overview-wheel-sliders'),{'display':'grid','grid-template-columns':'minmax(0,1fr)','gap':'5px','min-width':'0'});
  important(goals.querySelector('.global-goals-list'),{'display':'flex','flex-direction':'column','flex':'1 1 auto','min-height':'120px','overflow-y':'auto'});
  important(summary,{'display':'grid','grid-column':'1 / -1','grid-row':'3','grid-template-columns':'repeat(3,minmax(0,1fr))','gap':'14px','min-width':'0','margin':'0'});
  if(typeof window.renderLifeMapWheel==='function'){try{window.renderLifeMapWheel('','overviewLifeWheel')}catch(e){console.warn('Overview wheel render:',e)}}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
 window.addEventListener('load',apply,{once:true});
})();
