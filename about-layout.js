/* Compact "Обо мне" layout, move existing controls only (no data changes). */
(()=>{
 const page=document.getElementById('page-about');if(!page)return;
 const head=page.querySelector(':scope > .page-head');
 const actions=head?.querySelector('.about-data-actions');
 if(actions&&!actions.closest('details')){
  const details=document.createElement('details');details.className='ls-about-data';
  const summary=document.createElement('summary');summary.textContent='Управление данными и резервные копии';
  actions.before(details);details.append(summary,actions);
 }
 const hero=page.querySelector(':scope > .profile-hero');
 const intro=head?.querySelector('p');
 if(hero&&!hero.querySelector('.ls-about-privacy')){
  const details=document.createElement('details');details.className='ls-about-privacy';
  const summary=document.createElement('summary');summary.textContent='Как хранятся личные данные';
  const content=hero.querySelector(':scope > div:last-child');
  if(content){const warnings=[...content.querySelectorAll(':scope > .muted')];if(intro)details.append(summary,intro);else details.append(summary);for(const node of warnings)details.append(node);content.append(details)}
 }
 const gallery=document.getElementById('aboutGallery');const back=document.getElementById('aboutBack');
 if(gallery&&back){
  const sections=document.createElement('h2');sections.className='ls-about-sections';sections.textContent='Мои разделы';
  gallery.before(sections);
  const onOpen=()=>{if(!page.classList.contains('ag-home')&&back.isConnected)back.scrollIntoView({block:'start',behavior:'instant'})};
  gallery.addEventListener('click',()=>requestAnimationFrame(onOpen));
 }
})();
