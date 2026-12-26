/* Goal map: presentation only; existing goal/task references and editors remain canonical. */
(()=>{
 function compact(){
  const atlas=document.querySelector('#atlas');if(!atlas)return;
  const header=atlas.querySelector('header small');
  if(header&&!header.dataset.clarified){
   const parts=header.textContent.match(/Уточнить\s*·\s*(\d+).*Конфликты\s*·\s*(\d+)/s);
   if(parts){header.textContent=[+parts[1]?'Нужно уточнить ('+parts[1]+')':'',+parts[2]?'Конфликты ('+parts[2]+')':''].filter(Boolean).join(' · ');header.hidden=!header.textContent;header.dataset.clarified='true'}
  }
  const map=atlas.querySelector('.gp-map');
  if(map&&!map.querySelector('.ls-map-filters')){
   const aside=map.querySelector('aside'),plan=map.querySelector('.gp-branches'),list=map.querySelector('.gp-list');
   if(!aside||!plan||!list)return;
   const details=document.createElement('details');details.className='ls-map-filters';
   const summary=document.createElement('summary');const active=aside.querySelector('[data-area][aria-pressed=true]');
   summary.textContent='Фильтры и сферы · '+(active?.textContent.trim()||'Все сферы');
   aside.before(details);details.append(summary,aside);
   const name=plan.querySelector('.gp-selected')?.textContent.trim();
   if(name){const label=document.createElement('p');label.className='ls-goal-selected';label.textContent=name;plan.querySelector('h3')?.after(label)}
   list.style.removeProperty('height');list.style.removeProperty('max-height');
   for(const row of list.children)row.style.removeProperty('visibility');
  }
  const filters=atlas.querySelector('.gp-review .gp-filters');
  if(filters&&!filters.closest('details')){
   const details=document.createElement('details');details.className='ls-review-filters';
   const summary=document.createElement('summary');summary.textContent='Фильтр задач · '+(filters.querySelector('[aria-pressed=true]')?.textContent.trim()||'Все');
   filters.before(details);details.append(summary,filters);
  }
 }
 let queued=false;
 const run=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;compact()})}};
 new MutationObserver(run).observe(document.body,{childList:true,subtree:true});run();
})();
