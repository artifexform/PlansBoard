/* Compact project menu. Preserve the existing card renderer and data model. */
(function(){
'use strict';
let activityFilter='active';
const originalRender=renderActivityCards;
renderActivityCards=function(){
 originalRender();
 const host=document.getElementById('activityCardGrid');if(!host)return;
 const cards=[...host.querySelectorAll('[data-activity-open]')];
 const customIds=new Set((state.lifeActivities?.customCards||[]).map(item=>item.id));
 const add=host.querySelector('[data-activity-add]');
 for(const card of cards){
  card.hidden=activityFilter==='active'&&activityStorage(card.dataset.activityOpen).status!=='active';
  if(activityFilter==='active'&&customIds.has(card.dataset.activityOpen)&&!card.hidden)host.insertBefore(card,add);
 }
 if(activityFilter==='active'){
  for(const card of cards.filter(c=>customIds.has(c.dataset.activityOpen)&&!c.hidden).reverse())host.prepend(card);
 }
 host.querySelector('.project-menu-empty')?.remove();
 if(!cards.some(card=>!card.hidden)){
  const empty=document.createElement('p');empty.className='project-menu-empty';empty.textContent='Нет активных проектов. Открой все идеи или добавь новый.';host.prepend(empty);
 }
 document.querySelectorAll('[data-activity-filter]').forEach(button=>{const on=button.dataset.activityFilter===activityFilter;button.classList.toggle('primary',on);button.setAttribute('aria-pressed',String(on))});
};
document.querySelector('.project-menu-filters')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-activity-filter]');if(!button)return;
 activityFilter=button.dataset.activityFilter==='all'?'all':'active';renderActivityCards();
});
renderActivityCards();
/* One-time project-list import. Contents stay in this browser's existing
   project storage; the fragment is never part of the HTTP request. */
function importProjectMenuFromHash(){
 const prefix='#project-menu=';
 if(!location.hash.startsWith(prefix))return;
 let rows;
 try{
  if(location.hash.length>18000)throw new Error('size');
  rows=JSON.parse(decodeURIComponent(location.hash.slice(prefix.length)));
  if(!Array.isArray(rows)||rows.length>30||rows.some(r=>!r||typeof r.title!=='string'||!r.title.trim()||r.title.length>120))throw new Error('format');
 }catch(e){toast('Не удалось прочитать список проектов');return}
 const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const key=v=>clean(v,120).toLocaleLowerCase('ru').replace(/\s+/g,' ');
 const known=new Set(activityItems().map(p=>key(p.title)));
 const additions=[];
 for(const row of rows){
  const title=clean(row.title,120),normalized=key(title);
  if(known.has(normalized))continue;
  known.add(normalized);
  let link='';
  try{const u=new URL(row.url||'');if(u.protocol==='https:')link=u.href}catch(e){}
  additions.push({title,icon:clean(row.icon,12)||'✦',caption:clean(row.caption,150)||'Проект',notes:clean(row.notes,4000),url:link});
 }
 const clearHash=()=>history.replaceState(null,'',location.pathname+location.search);
 if(!additions.length){clearHash();openActivityDialog();toast('Эти проекты уже добавлены');return}
 if(!window.confirm('Добавить '+additions.length+' проектов в «Мои проекты»? Существующие карточки, заметки и данные останутся без изменений.')){clearHash();return}
 const before=structuredClone(state.lifeActivities||{});
 state.lifeActivities ||= {};state.lifeActivities.customCards ||= [];
 const cards=additions.map((row,index)=>{
  const id='menu-'+Date.now().toString(36)+'-'+index+'-'+Math.random().toString(36).slice(2,7);
  state.lifeActivities[id]={notes:row.notes,links:row.url?[{title:'Открыть проект',url:row.url}]:[],files:[],status:'active'};
  return {id,title:row.title,icon:row.icon,caption:row.caption,description:'',createdAt:Date.now()};
 });
 state.lifeActivities.customCards.unshift(...cards);
 if(!save()){state.lifeActivities=before;return}
 clearHash();activityFilter='active';openActivityDialog();toast('Проекты добавлены');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',importProjectMenuFromHash,{once:true});
else setTimeout(importProjectMenuFromHash,0);

})();
