/* Stage 5: existing project records and task references, never copy a task. */
(() => {
 'use strict';
 const by=id=>document.getElementById(id);
 const panel=document.querySelector('.ls-project-task-panel'),detail=by('activityDetailView'),hub=by('headerActivityDialog');
 if(!panel||!detail||!hub||by('lsProjectNextStep'))return;
 const norm=s=>String(s||'').trim().toLocaleLowerCase('ru').replace(/\s+/g,' ');
 const refsOf=id=>Array.isArray(state.lifeActivities?.[id]?.taskRefs)?state.lifeActivities[id].taskRefs:[];
 const getProject=id=>activityItems().find(item=>item.id===id);
 const rank={urgent:0,important:1,normal:2};
 function related(id){
  const p=getProject(id);if(!p)return [];
  const explicit=new Set(refsOf(id));
  return collectTaskHubItems().filter(r=>explicit.has(r.taskRef)||r.task?.activityProjectId===id||(r.project&&(r.projectId===id||norm(r.project.name)===norm(p.title))))
   .sort((a,b)=>Number(!!a.task?.done)-Number(!!b.task?.done)||(a.dueDate||'9999-12-31').localeCompare(b.dueDate||'9999-12-31')||(rank[a.priority]??2)-(rank[b.priority]??2)||String(a.title).localeCompare(String(b.title),'ru'));
 }
 const next=id=>related(id).find(r=>!r.task?.done);
 function taskButton(r){const b=document.createElement('button');b.type='button';b.textContent=r.title+(r.task?.done?' · выполнено':'')+(r.dueDate?' · '+formatTaskDueDate(r.dueDate):'');b.onclick=()=>{if(hub.open)hub.close();openTaskByRef(r.taskRef)};return b}
 const step=document.createElement('section');step.id='lsProjectNextStep';step.className='ls-project-next';
 step.innerHTML='<h4>Ближайший шаг</h4><div id="lsNextStepContent"></div>';
 panel.classList.add('ls-project-tasks-v5');
 const oldHeading=panel.querySelector('h4');if(oldHeading)oldHeading.textContent='Задачи проекта';
 const controls=document.createElement('div');controls.className='ls-project-controls';
 controls.innerHTML='<details><summary>＋ Новая задача</summary><form id="lsProjectStepForm"><label for="lsProjectStepTitle">Что сделать?</label><input id="lsProjectStepTitle" maxlength="180" required placeholder="Например, подобрать материалы"><label for="lsProjectStepDate">Срок (необязательно)</label><input id="lsProjectStepDate" type="date"><button type="submit" class="btn primary">Добавить задачу</button></form></details><details><summary>Связать существующую задачу</summary><form id="lsProjectLinkTaskForm"><select id="lsProjectLinkTask" aria-label="Задача для проекта"></select><button type="submit" class="btn">Связать</button></form></details>';
 panel.insertBefore(controls,panel.querySelector('.ls-project-alltasks'));
 by('activityDetailDescription').after(step,panel);
 const note=by('activityDetailNotes');note.previousElementSibling?.classList.add('ls-project-notes-label');
 let selected='';
 function redraw(id){
  selected=id;
  const rows=related(id),upcoming=rows.find(r=>!r.task?.done),nextHost=by('lsNextStepContent'),list=by('lsLinkedTasks');
  nextHost.replaceChildren();list.replaceChildren();
  if(upcoming)nextHost.append(taskButton(upcoming));
  else{const p=document.createElement('p');p.textContent='Ближайший шаг ещё не задан.';nextHost.append(p)}
  const other=rows.filter(r=>!upcoming||r.taskRef!==upcoming.taskRef);
  for(const row of other)list.append(taskButton(row));
  if(!other.length){const p=document.createElement('p');p.textContent=upcoming?'Других задач пока нет.':'Добавь задачу или свяжи уже существующую.';list.append(p)}
  const linked=new Set(rows.map(r=>r.taskRef));const select=by('lsProjectLinkTask');select.replaceChildren();
  const options=collectTaskHubItems().filter(r=>!r.task?.done&&!linked.has(r.taskRef));
  for(const r of options){const o=document.createElement('option');o.value=r.taskRef;o.textContent=r.title+' · '+r.context;select.append(o)}
  if(!options.length){const o=document.createElement('option');o.textContent='Нет свободных активных задач';o.value='';select.append(o)}
  by('lsProjectLinkTaskForm').querySelector('button').disabled=!options.length;
 }
 by('lsProjectStepForm').addEventListener('submit',e=>{
  e.preventDefault();if(!selected||!getProject(selected))return;
  const title=by('lsProjectStepTitle').value.trim(),date=by('lsProjectStepDate').value;if(!title)return;
  if(related(selected).some(r=>!r.task?.done&&norm(r.title)===norm(title))){toast('Такая задача уже связана с проектом');return}
  state.quickTasks ||= [];
  const list=state.quickTasks,task={id:'qt-project-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),title,done:false,createdAt:Date.now(),dueDate:date,priority:'important',activityProjectId:selected,source:'project-card'};
  list.push(task);
  if(!save()){list.pop();return}
  e.target.reset();redraw(selected);renderTasks();renderSmartFocus();renderActivityCards();toast('Задача проекта добавлена');
 });
 by('lsProjectLinkTaskForm').addEventListener('submit',e=>{
  e.preventDefault();if(!selected||!getProject(selected))return;
  const ref=by('lsProjectLinkTask').value;
  if(!ref||!collectTaskHubItems().some(r=>r.taskRef===ref)||related(selected).some(r=>r.taskRef===ref))return;
  const item=activityStorage(selected),old=item.taskRefs;
  item.taskRefs=[...new Set([...refsOf(selected),ref])];
  if(!save()){if(old===undefined)delete item.taskRefs;else item.taskRefs=old;return}
  redraw(selected);renderActivityCards();toast('Задача связана без копирования');
 });
 const openBase=openActivityDetail;
 openActivityDetail=function(id){const result=openBase(id);if(getProject(id))redraw(id);return result};
 const renderBase=renderActivityCards;
 renderActivityCards=function(){
  const result=renderBase();
  for(const card of document.querySelectorAll('#activityCardGrid [data-activity-open]')){
   if(card.hidden){card.style.setProperty('display','none','important');continue}
   const r=next(card.dataset.activityOpen),line=document.createElement('span');line.className='ls-card-next-step';
   line.textContent=r?'Следующий шаг: '+r.title:'Шаг не задан';
   card.insertBefore(line,card.querySelector('.activity-status-badge'));
  }
  return result
 };
 renderActivityCards();
 window.LSProjectSteps={related,next};
})();
