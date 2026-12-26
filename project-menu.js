/* Compact project menu. Preserve the existing card renderer and data model. */
(function(){
'use strict';
let activityFilter='active';
const generalIdeaIds=new Set(['ai-art','ai-stories']);
const isActiveProject=id=>!generalIdeaIds.has(id)&&activityStorage(id).status==='active';
const originalRender=renderActivityCards;
renderActivityCards=function(){
 originalRender();
 const host=document.getElementById('activityCardGrid');if(!host)return;
 const cards=[...host.querySelectorAll('[data-activity-open]')];
 const customIds=new Set((state.lifeActivities?.customCards||[]).map(item=>item.id));
 const add=host.querySelector('[data-activity-add]');
 for(const card of cards){
  card.hidden=activityFilter==='active'&&!isActiveProject(card.dataset.activityOpen);
  if(activityFilter==='all'&&generalIdeaIds.has(card.dataset.activityOpen)){const badge=card.querySelector('.activity-status-badge');if(badge&&activityStorage(card.dataset.activityOpen).status==='active'){badge.textContent='В идеях';badge.classList.remove('is-active');badge.classList.add('is-inactive')}}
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
// Use the same active project list on the overview; preserve all card data.
renderDashboardActivityList=function(){
 const host=document.getElementById('dashboardActivityList');if(!host)return;
 const list=activityItems();const customIds=new Set((state.lifeActivities?.customCards||[]).map(item=>item.id));
 list.sort((a,b)=>Number(customIds.has(b.id))-Number(customIds.has(a.id)));
 const active=list.filter(item=>isActiveProject(item.id));
 host.innerHTML=active.map(item=>'<button type="button" class="dashboard-activity-item" data-dashboard-activity="'+esc(item.id)+'"><span aria-hidden="true">'+esc(item.icon||'✦')+'</span><span>'+esc(item.title)+'</span><span class="activity-status-badge is-active">Активен</span><span aria-hidden="true">↗</span></button>').join('');
 const title=host.closest('.dashboard-activity-card')?.querySelector('h3')||host.parentElement?.querySelector('h3');if(title&&title.textContent.trim()==='Мои активности')title.textContent='Мои проекты';
};
renderDashboardActivityList();
// Drive folders are primary archives; retain other links without changing data.
const baseRenderLinks=renderActivityLinks;
renderActivityLinks=function(){
 baseRenderLinks();const host=document.getElementById('activityLinkList');if(!host)return;
 const driveRows=[...host.querySelectorAll('.activity-link-row')].filter(row=>{try{return new URL(row.querySelector('a')?.href||'').hostname==='drive.google.com'}catch(e){return false}});
 for(const row of driveRows.reverse())host.prepend(row);
};
/* One-time project-list import. Contents stay in this browser's existing
   project storage; the fragment is never part of the HTTP request. */
function importProjectMenuFromHash(){
 const prefix='#project-menu=';
 if(location.hash==='#my-projects'){activityFilter='active';openActivityDialog();return}
 if(!location.hash.startsWith(prefix))return;
 let rows;
 try{
  if(location.hash.length>18000)throw new Error('size');
  const raw=location.hash.slice(prefix.length);
  const decoded=raw.startsWith('~')?new TextDecoder().decode(Uint8Array.from(atob(raw.slice(1).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))):decodeURIComponent(raw);
  rows=JSON.parse(decoded);
  if(!Array.isArray(rows)||rows.length>30||rows.some(r=>!r||typeof r.title!=='string'||!r.title.trim()||r.title.length>120))throw new Error('format');
 }catch(e){toast('Не удалось прочитать список проектов');return}
 const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const key=v=>clean(v,120).toLocaleLowerCase('ru').replace(/\s+/g,' ');
 const known=new Map(activityItems().map(p=>[key(p.title),p]));
 const additions=[],updates=[];
 const safeLinks=row=>{
  const proposed=[...(Array.isArray(row.links)?row.links.slice(0,20):[]),...(row.url?[{title:'Открыть проект',url:row.url}]:[])];
  const result=[];
  for(const entry of proposed){
   if(!entry||typeof entry.url!=='string'||entry.url.length>2000)continue;
   try{const u=new URL(entry.url);if(u.protocol==='https:'&&!result.some(link=>link.url===u.href))result.push({title:clean(entry.title,100)||'Материал',url:u.href})}catch(e){}
  }
  return result;
 };
 const handled=new Set();
 for(const row of rows){
  const title=clean(row.title,120),normalized=key(title);
  if(handled.has(normalized))continue;handled.add(normalized);
  const links=safeLinks(row),existing=known.get(normalized);
  if(existing){
   const oldLinks=Array.isArray(state.lifeActivities?.[existing.id]?.links)?state.lifeActivities[existing.id].links:[];
   const missing=links.filter(link=>!oldLinks.some(old=>old.url===link.url));
   if(missing.length)updates.push({id:existing.id,links:missing});
   continue;
  }
  additions.push({title,icon:clean(row.icon,12)||'✦',caption:clean(row.caption,150)||'Проект',notes:clean(row.notes,4000),links});
 }
 const clearHash=()=>history.replaceState(null,'',location.pathname+location.search+'#my-projects');
 if(!additions.length&&!updates.length){clearHash();openActivityDialog();toast('Эти проекты и материалы уже добавлены');return}
 if(!window.confirm('Добавить проектов: '+additions.length+'. Дополнить материалами: '+updates.length+'. Существующие карточки, заметки и данные останутся без изменений.')){clearHash();return}
 const before=structuredClone(state.lifeActivities||{});
 state.lifeActivities ||= {};state.lifeActivities.customCards ||= [];
 const cards=additions.map((row,index)=>{
  const id='menu-'+Date.now().toString(36)+'-'+index+'-'+Math.random().toString(36).slice(2,7);
  state.lifeActivities[id]={notes:row.notes,links:row.links,files:[],status:'active'};
  return {id,title:row.title,icon:row.icon,caption:row.caption,description:'',createdAt:Date.now()};
 });
 state.lifeActivities.customCards.unshift(...cards);
 for(const update of updates)activityStorage(update.id).links.push(...update.links);
 if(!save()){state.lifeActivities=before;return}
 clearHash();activityFilter='active';if(typeof renderDashboardActivityList==='function')renderDashboardActivityList();openActivityDialog();toast('Проекты и материалы добавлены');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',importProjectMenuFromHash,{once:true});
else setTimeout(importProjectMenuFromHash,0);
window.addEventListener('hashchange',importProjectMenuFromHash);

})();
