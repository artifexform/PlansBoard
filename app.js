/* EARLY ABOUT NAVIGATION SAFETY NET
   Register before application initialization so dossier tabs remain usable
   even if an unrelated widget fails during startup. */
document.addEventListener('click',function(event){
 const button=event.target.closest('#aboutTabs button[data-about]');
 if(button){
  event.preventDefault();
  const id=button.dataset.about;
  const panel=document.getElementById('about-'+id);
  if(!panel)return;
  document.querySelectorAll('#aboutTabs button[data-about]').forEach(item=>{
   const active=item===button;
   item.classList.toggle('active',active);
   item.setAttribute('aria-selected',String(active));
  });
  document.querySelectorAll('#page-about .about-panel').forEach(item=>{
   const active=item===panel;
   item.classList.toggle('active',active);
   item.hidden=!active;
  });
  try{localStorage.setItem('milana_life_space_view_v1',JSON.stringify({...JSON.parse(localStorage.getItem('milana_life_space_view_v1')||'{}'),aboutTab:id}))}catch(error){}
  if(id==='genealogy'&&typeof renderGenealogy==='function'){
   try{renderGenealogy()}catch(error){console.error('Genealogy render error:',error)}
  }
  return;
 }
 const genealogyButton=event.target.closest('#genealogyTabs button[data-genealogy-tab]');
 if(genealogyButton&&typeof activateGenealogyTab==='function'){
  event.preventDefault();
  activateGenealogyTab(genealogyButton.dataset.genealogyTab);
 }
},true);
document.addEventListener('keydown',function(event){
 if((event.key==='Enter'||event.key===' ')&&event.target.matches('#aboutTabs button[data-about]')){
  event.preventDefault();
  event.target.click();
 }
},true);

const KEY='milana_life_space_v2';
const RECOVERY_KEY='milana_life_space_recovery_v1';
const branches=[
{id:'travel',n:'01',title:'✈️ Поездка: Вьетнам + Камбоджа + Таиланд',color:'#ff4d8d',x:250,y:145,items:[
['Купить билеты ВВО → Ханой + Бангкок → ВВО','Январь · Aviasales / Trip.com · бюджет 30–40 тыс. ₽'],
['Забронировать хостелы','Ханой — 300 ₽/ночь · Пномпень — 600 ₽/ночь · Бангкок — 500 ₽/ночь'],
['Оформить страховку','Перед поездкой · ориентир 1 500 ₽'],
['Маршрут: Ханой → Пномпень → Бангкок','10 дней · 2 ночи в транспорте · 5 ночей в хостелах'],
['Бюджет поездки: 50–64 тыс. ₽','Из подушки 60 тыс. ₽ · расчётный запас 0–10 тыс. ₽']]},
{id:'work',n:'02',title:'💼 Работа: карточки маркетплейсов',color:'#a855f7',x:1010,y:145,items:[
['Переписать резюме','Добавить около 10 лет кондитерского опыта · Владивосток · актуализировать срок обучения карточкам: 1 месяц'],
['Портфолио: 3–5 карточек','Учебные проекты для кондитерских брендов · срок 2 недели'],
['Биржи: Kwork, FL.ru, Профи.ру','Заполнить профили и оформить услуги'],
['10 откликов в неделю','Цель: 30–40 тыс. ₽ за первый месяц'],
['Ниша: карточки кондитерских изделий','10 лет кондитерского опыта + дизайн = точка входа']]},
{id:'logistics',n:'03',title:'🏠 Расчистка логистики',color:'#f59e0b',x:250,y:365,items:[
['Продать машину в Москве','Машина у Сергея · договориться о передаче'],
['Продать мотоцикл в Сочи','Актив заморожен · согласовать продажу'],
['Перевезти вещи из Москвы','После продаж'],
['Купить авто + электровелосипед','Владивосток']]},
{id:'space',n:'04',title:'📦 Склад / гараж',color:'#10b981',x:1010,y:365,items:[
['Снять склад / гараж во Владивостоке','После поездки · 5–15 тыс. ₽/мес. · вещи + личное пространство'],
['Перевезти вещи на склад','После продажи машины'],
['Гараж для машины','Если купишь авто']]},
{id:'wellbeing',n:'05',title:'🧠 Состояние',color:'#3b82f6',x:250,y:590,items:[
['Поддерживать бережные привычки','Следить за самочувствием и режимом'],
['Тусовка 5 декабря','План: пойти · общение и смена обстановки'],
['Личное пространство','Пока у родителей сложно · цель — своё место'],
['Сон 7+ часов','Основа ежедневного восстановления']]},
{id:'finance',n:'06',title:'💰 Финансы',color:'#ec4899',x:1010,y:590,items:[
['Подушка: 60 000 ₽','Не трогать до поездки, кроме срочной необходимости'],
['Целевой доход: 70 000 ₽/мес.','После найма и/или развития фриланса'],
['Накопления: 50 000 ₽/мес.','Целевой ориентир — когда бюджет позволит']]}
];

const FINANCE_EXPENSE_CATEGORIES=['телефон,подписки, карты банка','благотворительность','жильё','проезд по городу/бензин','КОТ. Зверюшки','Продукты','Услуги (помогайки)','Уход за лицом и телом','кафе,рестораны','здоровье (аптека, доктор)','для дома\\химия+интерьер','реклама\\зарплата\\мотивация','Машина','машина(обслуживание, ремонт)','техника','хобби(тут все)','подарки','одежда, украшения','документы,страховка','Обучение, ПСИХОЛОГ,курсы,танцы','Путшествие, переезд, поездка','штраф/кража/потеря','налоги'];
const FINANCE_INCOME_CATEGORIES=['з\\п','подработка/премия','ИП пампаду','проценты банка /баллы/кэшбек','продала не нужное','семья','от друзей','фото, ретушь, реставрация','Шмель :)','Антон'];
const FINANCE_2026_EXPENSES=[
['телефон,подписки, карты банка',[829,829,334,2534,1352,1152,1152,1152,1152,3081,0,0],13567,0],
['благотворительность',[500,0,0,0,2580,300,300,200,0,1500,0,0],5380,0],
['жильё',[20000,20000,48600,32700,31200,0,0,0,0,0,0,0],152500,0],
['проезд по городу/бензин',[50,4733.25,645,1140,10869,6820,5140,2600,3400,100,824,0],36321.25,0],
['КОТ. Зверюшки',[3223,3667.5,780,2565,77300,0,0,0,0,400,0,0],87935.5,0],
['Продукты',[6546,18588,10334,35082,22100,33389,24940,27830,8200,1800,220,0],189029,0],
['Услуги (помогайки)',[0,0,0,150,0,0,0,0,0,0,0,0],150,0],
['Уход за лицом и телом',[16283,8104,10938,3480,10050,20655,44950,35070,20060,30400,23985,0],223975,0],
['кафе,рестораны',[0,0,270,1500,5520,1760,7150,4600,1300,1900,0,0],24000,0],
['здоровье (аптека, доктор)',[2163,0,2195,0,600,27632,6100,6200,0,0,0,0],44890,0],
['для дома\\химия+интерьер',[0,0,7409,8093,2490,2630,1030,580,0,9315,354,0],31901,0],
['реклама\\зарплата\\мотивация',[0,0,0,0,0,0,0,0,0,250,0,0],250,0],
['Машина',[0,0,0,0,0,0,0,0,0,0,0,570000],570000,570000],
['машина(обслуживание, ремонт)',[59623,17255,0,0,0,0,0,0,0,0,0,0],76878,0],
['техника',[1700,182,0,0,0,15139,1300,1580,500,0,0,0],20401,0],
['хобби(тут все)',[0,0,620,724,2300,5067,4610,3400,0,501,6200,0],23422,0],
['подарки',[0,2620,0,0,6000,22550,24470,8800,8900,1200,3000,0],77540,0],
['одежда, украшения',[1285,1824,619,265,2850,8602,14910,1740,200,5080,0,0],37375,0],
['документы,страховка',[18130,9735,0,0,7755,0,0,0,0,0,0,0],35620,0],
['Обучение, ПСИХОЛОГ,курсы,танцы',[4500,4000,0,0,0,4500,4500,0,0,0,720,0],18220,0],
['Путшествие, переезд, поездка',[0,12000,0,0,14837,89338,0,5550,0,0,0,0],121725,0],
['штраф/кража/потеря',[0,750,20343.26,9791,12000,7563,9000,10000,9000,28120,0,0],106567.26,0],
['налоги',[78,0,0,0,0,0,0,0,360,0,0,0],438,0]
];
const FINANCE_2026_INCOME=[
['з\\п',[0,0,0,0,0,0,0,0,0,0,0,0],0],
['подработка/премия',[0,0,0,0,0,0,0,0,0,0,0,0],0],
['ИП пампаду',[1942,0,0,0,0,0,0,0,0,0,0,0],1942],
['проценты банка /баллы/кэшбек',[50,0,0,0,0,0,160,610,1000,1900,0,0],3720],
['продала не нужное',[2622,2000,0,0,0,0,0,0,0,0,0,0],4622],
['семья',[20000,0,0,0,0,0,0,10000,0,2000,10000,0],42000],
['от друзей',[500,0,0,0,0,0,0,0,0,0,0,0],500],
['фото, ретушь, реставрация',[0,0,0,0,0,0,0,0,0,0,0,0],0],
['Шмель :)',[0,44000,105440,116000,257330,272000,254200,100000,143000,20000,0,0],1311970],
['Антон',[0,0,0,0,0,0,0,0,0,3200,0,0],3200]
];
const FINANCE_HISTORY=[
{year:2021,opening:47787,income:577681,expense:529895,closing:95573},
{year:2022,opening:95573,income:922708,expense:663418,closing:354863},
{year:2023,opening:354863,income:914187,expense:870454,closing:398596},
{year:2024,opening:398596,income:820272,expense:763421,closing:455447},
{year:2025,opening:455447,income:1005264,expense:781100,closing:679611},
{year:2026,opening:679611,income:1367954,expense:1898085.01,closing:149479.99}
];
const DEFAULT_GENEALOGY = {
 me: { name: "Милана Вольная", role: "Владелица сайта" },
 parents: [
  { name: "Юлия Сабельникова", role: "Мать", line: "maternal", confidence: "confirmed" },
  { name: "Игорь Александрович Сабельников", role: "Отец", line: "paternal", confidence: "confirmed" }
 ],
 paternal: [
  { name: "Александр Михайлович Сабельников", role: "Дедушка", confidence: "confirmed" },
  { name: "Татьяна Яковлевна Терещенко", role: "Бабушка", confidence: "confirmed" }
 ],
 maternal: [
  { name: "Света", role: "Бабушка", note: "Полное имя и фамилия не установлены", confidence: "genotek" },
  { name: "Неизвестный дедушка", role: "Дедушка", note: "Имя неизвестно", confidence: "genotek" }
 ],
 unconfirmed: [
  "Евдокия Ивановна Козырева",
  "Яков Павлович Терещенко (отчество требует проверки)",
  "Владимир Сабельников",
  "Людмила Сабельникова",
  "Вера Сабельникова",
  "Михаил Сабельников (родственная связь требует уточнения)",
  "Ольга, Юра, Саша, Андрей, Лена (не идентифицированы, нужна сверка с архивами)"
 ],
 lazarevBranch: ["Юлия Лазарева","Людмила Лазарева","Александрович (точная идентификация отсутствует)"],
 dna: {
  ukrainian: 96, armenian: 4, haplogroup: "U5 (материнская)", populationsTested: 548,
  regions: {
   ukrainian: ["Краснодарский край","Ростовская область","Центральная Украина","Белгородская область","Восточная часть бывшей УССР","Западная Украина"],
   armenian: ["Азербайджан","Армения","Грузия"]
  },
  matches: [
   { name: "Руслан Агафонов", relation: "пятиюродный брат или дальнее родство", note: "Ветвь не установлена" },
   { name: "Людмила Полякова", relation: "пятиюродная сестра или дальнее родство", note: "Ветвь не установлена" },
   { name: "Диана Гаррусова", relation: "пятиюродная сестра или дальнее родство", note: "Ветвь не установлена" },
   { name: "Марк Москвитин", relation: "пятиюродный брат или дальнее родство", note: "Ветвь не установлена" }
  ],
  healthRisks: ["Ишемическая болезнь сердца","Дефицит B9","Дефицит B6","Дефицит A","Дефицит E"],
  healthNote: "Это генетические предрасположенности, а не диагнозы. Рекомендовано 29 медицинских анализов."
 }
};

const DEFAULT_INNER_CORE={
 code:[
  {principle:"Осмотрительность",meaning:"Не раскрывать каждую мысль без необходимости"},
  {principle:"Разумность",meaning:"Не идти за неразумными желаниями"},
  {principle:"Простота",meaning:"Быть открытой, но не терять достоинства"},
  {principle:"Верность",meaning:"Беречь проверенных друзей"},
  {principle:"Умеренность",meaning:"Не тратить силы на бессмысленные конфликты"},
  {principle:"Доброжелательность",meaning:"Сохранять хорошие отношения с людьми"},
  {principle:"Сдержанность",meaning:"Не осуждать поспешно"},
  {principle:"Финансовая грамотность",meaning:"Жить по средствам, избегать ненужных долгов"},
  {principle:"Самоуважение",meaning:"Не предавать собственные убеждения"}
 ],
 centralThought:"Я не жду, когда жизнь начнётся. Я сама её создаю. Я берегу свою энергию, выбираю людей осознанно, не предаю собственные желания и отвечаю за свои решения.",
 drains:["Говорить «да», когда хочется сказать «нет»","Подавлять эмоции и слёзы","Не отдыхать","Терпеть без понимания цели","Обижаться вместо того, чтобы просить","Заниматься чужими делами","Общение с неинтересными людьми","Негативное окружение","Сплетни","Нелюбимая работа","Жизнь в страхе","Ожидание, что кто-то изменит жизнь","Обесценивание себя"],
 restores:["Знакомство с новыми людьми","Получение знаний","Путешествия","Преодоление страхов","Новые впечатления","Прогулки без цели","Творчество","Поддерживающее окружение","Забота о теле (баня, бассейн, практики)","Освобождение пространства","Эмоциональное освобождение","Умение говорить «нет» и «да» по желанию","Деятельность, которая интересна"],
 ideasBank:[]
};
const initial={genealogyVersion:2,genealogy:structuredClone(DEFAULT_GENEALOGY),innerCore:structuredClone(DEFAULT_INNER_CORE),branches,events:[{title:'Тусовка',detail:'План: пойти, если хочется и позволяет самочувствие',date:'2026-12-05'},{title:'Подготовка к поездке',detail:'Билеты, хостелы, страховка',date:'2027-01-15'}],notes:[],wishes:['Свой дом во Владивостоке','Зимовка во Вьетнаме на 4–5 месяцев','Студия дизайна: карточки и шаблоны','Финансовая свобода и доход 200 000+ ₽'],journal:[],transactions:[],financeConfig:{openingBalance:679611},done:[]};
let state=load(),activeModal=null,scale=Number(state.uiSettings?.mapScale)||.72,tx=Number(state.uiSettings?.mapX)||0,ty=Number(state.uiSettings?.mapY)||0;
let cbrRates={RUB:1},cbrRateDate="",financeDisplayCurrency=state.financeConfig?.displayCurrency||"RUB",lastTransactionCurrency="RUB";
state.financeConfig ||= {openingBalance:679611};state.financeConfig.savingsPots ||= [];state.financeConfig.savingsMoves ||= [];
function normalizeState(x){
 if(!x||!Array.isArray(x.branches))return null;
 if(Number(x.genealogyVersion || 0) < 2){x.genealogy=structuredClone(DEFAULT_GENEALOGY);x.genealogyVersion=2;}else{x.genealogy=x.genealogy&&typeof x.genealogy==='object'?x.genealogy:structuredClone(DEFAULT_GENEALOGY);}
 x.innerCore=x.innerCore&&typeof x.innerCore==='object'?x.innerCore:structuredClone(DEFAULT_INNER_CORE);
 x.innerCore.code=Array.isArray(x.innerCore.code)?x.innerCore.code:structuredClone(DEFAULT_INNER_CORE.code);
 x.innerCore.drains=Array.isArray(x.innerCore.drains)?x.innerCore.drains:structuredClone(DEFAULT_INNER_CORE.drains);
 x.innerCore.restores=Array.isArray(x.innerCore.restores)?x.innerCore.restores:structuredClone(DEFAULT_INNER_CORE.restores);
 x.innerCore.centralThought=typeof x.innerCore.centralThought==='string'?x.innerCore.centralThought:DEFAULT_INNER_CORE.centralThought;
 x.innerCore.ideasBank=Array.isArray(x.innerCore.ideasBank)?x.innerCore.ideasBank.map((idea,i)=>typeof idea==='string'?{id:'idea-'+i+'-'+Date.now(),text:idea,status:'Идея'}:{id:idea.id||'idea-'+i+'-'+Date.now(),text:String(idea.text||''),status:['Идея','Проект','Отложено'].includes(idea.status)?idea.status:'Идея'}):[];

 x._smartFocusMigratedAt=Number(x._smartFocusMigratedAt)||Date.now();
 x.branches=x.branches.map(b=>({...b,createdAt:Number(b.createdAt)||x._smartFocusMigratedAt,deadline:b.deadline||b.dueDate||b.targetDate||null,items:Array.isArray(b.items)?b.items.map(it=>Array.isArray(it)?{title:it[0]||'',note:it[1]||'',done:false,subtasks:[]}:({...it,title:it?.title||it?.name||'',note:it?.note||'',done:!!it?.done,subtasks:Array.isArray(it?.subtasks)?it.subtasks.map(sub=>typeof sub==='string'?{title:sub,done:false}:{...sub,title:sub?.title||sub?.name||'',done:!!sub?.done}):[]})):[]}));
 x.events=Array.isArray(x.events)?x.events:[];
 x.notes=Array.isArray(x.notes)?x.notes:[];
 x.wishes=Array.isArray(x.wishes)?x.wishes:[];
 x.wishPlans=x.wishPlans&&typeof x.wishPlans==='object'?x.wishPlans:{};
 x.journal=Array.isArray(x.journal)?x.journal:[];
 x.wheelScores=x.wheelScores&&typeof x.wheelScores==='object'?x.wheelScores:{};
 if(x.wheelScores.spirit!=null&&x.wheelScores.growth==null)x.wheelScores.growth=x.wheelScores.spirit;
 if(x.wheelScores.leisure!=null&&x.wheelScores.rest==null)x.wheelScores.rest=x.wheelScores.leisure;
 x.wheelHistory=Array.isArray(x.wheelHistory)?x.wheelHistory:[];
 x.wishSphereMap=x.wishSphereMap&&typeof x.wishSphereMap==='object'?x.wishSphereMap:{};
 x.uiSettings=x.uiSettings&&typeof x.uiSettings==='object'?x.uiSettings:{};
 x.uiSettings.expandedLifeGoals=Array.isArray(x.uiSettings.expandedLifeGoals)?x.uiSettings.expandedLifeGoals:[];

 x.transactions=Array.isArray(x.transactions)?x.transactions:[];
 x.done=Array.isArray(x.done)?x.done:[];
 x.financeConfig=x.financeConfig&&typeof x.financeConfig==='object'?x.financeConfig:{openingBalance:679611};
 x.financeConfig.savingsPots=Array.isArray(x.financeConfig.savingsPots)?x.financeConfig.savingsPots:[];
 x.financeConfig.savingsMoves=Array.isArray(x.financeConfig.savingsMoves)?x.financeConfig.savingsMoves:[];
 return x;
}
function setLocalStorageSafely(key,value){
 try{localStorage.setItem(key,value);return true}
 catch(error){
  const quota=error&&(error.name==='QuotaExceededError'||error.name==='NS_ERROR_DOM_QUOTA_REACHED'||error.code===22||error.code===1014);
  if(quota)toast('Память браузера переполнена. Сделайте экспорт резервной копии и очистите архив');
  throw error;
 }
}
function load(){
 let best=null;
 for(const key of [KEY,RECOVERY_KEY]){
  try{const raw=localStorage.getItem(key);if(!raw)continue;const parsed=normalizeState(JSON.parse(raw));if(parsed&&(!best||Number(parsed._savedAt||0)>Number(best._savedAt||0)))best=parsed}
  catch(e){try{const raw=localStorage.getItem(key);if(raw)setLocalStorageSafely('milana_life_space_corrupt_backup',raw)}catch(ignore){}}
 }
 try{
  const financeBackup=JSON.parse(localStorage.getItem('milana_life_space_finance_v1')||'null');
  if(financeBackup&&(!best||Number(financeBackup.savedAt||0)>Number(best._savedAt||0))){
   best ||= normalizeState(structuredClone(initial));
   if(financeBackup.financeConfig)best.financeConfig=financeBackup.financeConfig;
   if(Array.isArray(financeBackup.transactions))best.transactions=financeBackup.transactions;
   best._savedAt=Number(financeBackup.savedAt||Date.now());
  }
 }catch(e){}
 return best||normalizeState(structuredClone(initial));
}
function save(){
 state.uiSettings ||= {};
 if(document.getElementById('financeYear'))state.uiSettings.financeYear=document.getElementById('financeYear').value;
 if(document.getElementById('financeMonth'))state.uiSettings.financeMonth=document.getElementById('financeMonth').value;
 state.uiSettings.financePrivacy=!!document.getElementById('page-finance')?.classList.contains('privacy-on');
 state.uiSettings.mapScale=scale;state.uiSettings.mapX=tx;state.uiSettings.mapY=ty;
 captureLifeWheelSnapshot();
 state._savedAt=Date.now();
 const serialized=JSON.stringify(state);
 try{
  setLocalStorageSafely(KEY,serialized);
  if(localStorage.getItem(KEY)!==serialized)throw new Error('Проверка сохранения не пройдена');
  try{setLocalStorageSafely(RECOVERY_KEY,serialized)}catch(backupError){console.warn('LIFE SPACE recovery copy unavailable',backupError)}
  try{setLocalStorageSafely('milana_life_space_finance_v1',JSON.stringify({savedAt:state._savedAt,financeConfig:state.financeConfig||{},transactions:state.transactions||[]}))}catch(financeBackupError){console.warn('LIFE SPACE finance backup unavailable',financeBackupError)}
  const status=document.getElementById('saveStatus');if(status)status.textContent='Сохранено на устройстве';
 }catch(storageError){
  const status=document.getElementById('saveStatus');if(status)status.textContent='Ошибка сохранения — экспортируй резервную копию';
  if(!(storageError&&(storageError.name==='QuotaExceededError'||storageError.name==='NS_ERROR_DOM_QUOTA_REACHED'||storageError.code===22||storageError.code===1014)))toast('Не удалось записать данные в браузер. Не закрывай страницу: экспортируй резервную копию.');
  console.error('LIFE SPACE storage error',storageError);return false;
 }
 try{renderOverview();renderStats();renderArchive();if(document.getElementById('financeIncome'))renderFinance()}catch(renderError){console.error('LIFE SPACE render after save',renderError);toast('Данные записаны, но один из блоков не обновился. Перезагрузи страницу.')}
 return true;
}
function toast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function allItems(){return state.branches.flatMap(b=>b.items.map((it,i)=>({...it,branch:b,idx:i})))}
function pct(b){return b.items.length?Math.round(b.items.filter(i=>i.done).length/b.items.length*100):0}
const VIEW_KEY='milana_life_space_view_v1';
let viewState={page:'overview',scrollByPage:{},aboutTab:'',financeDisplayCurrency:'RUB'};
try{const savedView=JSON.parse(localStorage.getItem(VIEW_KEY)||'null');if(savedView&&typeof savedView==='object')viewState={...viewState,...savedView,scrollByPage:savedView.scrollByPage||{}}}catch(e){}
let restoringView=false,viewSaveTimer=null;
function persistView(){
 if(restoringView)return;
 const active=document.querySelector('.page.active')?.id?.replace('page-','')||'overview';
 viewState.page=active;viewState.scrollByPage[active]=window.scrollY||document.documentElement.scrollTop||0;
 const aboutActive=document.querySelector('[data-about].active');if(aboutActive)viewState.aboutTab=aboutActive.dataset.about;
 const currency=document.getElementById('financeDisplayCurrency');if(currency)viewState.financeDisplayCurrency=currency.value;
 try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
}
function restoreScrollForPage(p){
 const y=Math.max(0,Number(viewState.scrollByPage?.[p]||0));
 restoringView=true;window.scrollTo(0,y);
 requestAnimationFrame(()=>{window.scrollTo(0,y);restoringView=false});
}
window.addEventListener('scroll',()=>{if(restoringView)return;clearTimeout(viewSaveTimer);viewSaveTimer=setTimeout(persistView,140)},{passive:true});
/* Save the current application state before the page is hidden or closed. */
window.addEventListener('pagehide',()=>{try{save()}catch(error){console.error('LIFE SPACE final save failed',error)}persistView()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{save()}catch(error){console.error('LIFE SPACE background save failed',error)}persistView()}});
function goto(p){
 persistView();
 document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+p));
 document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===p));
 document.getElementById('crumb').textContent='LIFE SPACE / '+({overview:'ОБЗОР',map:'КОЛЕСО ЖИЗНИ',calendar:'КАЛЕНДАРЬ',finance:'ФИНАНСЫ',notes:'ЗАМЕТКИ',wishes:'ЖЕЛАНИЯ',journal:'ДНЕВНИК',stats:'СТАТИСТИКА',archive:'АРХИВ',about:'ОБО МНЕ',inner:'ВНУТРЕННЯЯ ОПОРА',genealogy:'РОДОСЛОВНАЯ И ДНК'}[p]||p).toUpperCase();
 viewState.page=p;
 if(p==='map')drawMap();if(p==='journal')requestAnimationFrame(()=>renderJournal());if(p==='about')renderGenealogy();if(p==='inner')renderInnerCore();
 try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
 restoreScrollForPage(p);
}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>goto(b.dataset.page));


document.getElementById('innerTabs')?.addEventListener('click',e=>{const button=e.target.closest('[data-inner-tab]');if(button)activateInnerTab(button.dataset.innerTab)});
document.getElementById('genealogyTabs')?.addEventListener('click',e=>{const button=e.target.closest('[data-genealogy-tab]');if(button)activateGenealogyTab(button.dataset.genealogyTab)});
document.getElementById('genealogyHealthReveal')?.addEventListener('click',()=>{genealogyHealthRevealed=!genealogyHealthRevealed;renderGenealogy()});
document.getElementById('smartQuickTaskForm')?.addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('smartQuickTaskInput'),title=input?.value.trim();if(!title)return;state.quickTasks ||= [];state.quickTasks.push({id:'qt'+Date.now(),title,done:false,isPinned:false,createdAt:Date.now()});input.value='';save();renderSmartFocus()});
document.getElementById('lifeQuickTaskForm')?.addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('lifeQuickTaskInput'),title=input?.value.trim();if(!title)return;state.quickTasks ||= [];state.quickTasks.push({id:'qt'+Date.now(),title,done:false,createdAt:Date.now()});input.value='';save();renderLifeNavigator();});
document.getElementById('lifeZodiac')?.addEventListener('change',e=>{state.lifeNavigator ||= {};state.lifeNavigator.zodiac=e.target.value;save();updateLifeHoroscope()});
document.getElementById('lifeWeatherRefresh')?.addEventListener('click',loadLifeWeather);
document.getElementById('addMainGoal')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openModal('branch')});
document.getElementById('homeLogo')?.addEventListener('click',()=>{goto('overview');window.scrollTo({top:0,behavior:'smooth'})});document.querySelectorAll('[data-goto]').forEach(b=>{b.onclick=e=>{if(e.target.closest('button,input,a,label,select,textarea'))return;goto(b.dataset.goto)};if(b.classList.contains('dashboard-link'))b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goto(b.dataset.goto)}}});
const GOAL_PLANS={
travel:[
['Определить маршрут и даты',['Выбрать порядок стран и города','Сверить сезон, погоду и визовые условия','Составить календарь поездки']],
['Рассчитать бюджет поездки',['Оценить перелёты и переезды','Посчитать жильё, питание и связь','Заложить страховку и резерв']],
['Подготовить документы',['Проверить срок действия паспорта','Проверить правила въезда каждой страны','Оформить страховку и сохранить копии документов']],
['Забронировать транспорт и жильё',['Сравнить билеты и багаж','Выбрать безопасные районы проживания','Проверить условия отмены бронирований']],
['Собрать вещи и подготовиться к выезду',['Подготовить банковские карты и наличные','Настроить связь, карты и офлайн-доступ','Собрать аптечку и проверить багаж']]
],
work:[
['Определить услуги и позиционирование',['Выбрать категории товаров для портфолио','Сформировать 2–3 пакета услуг и цены','Описать преимущества опыта в кондитерском деле']],
['Создать портфолио из 5 кейсов',['Подготовить исходные фото и материалы','Сделать главные и дополнительные слайды','Показать задачу, решение и результат каждого кейса']],
['Подготовить рабочие шаблоны',['Собрать сетки и типографику','Создать шаблоны в Canva или Figma','Проверить адаптацию под Ozon и Wildberries']],
['Оформить профили и поиск клиентов',['Заполнить профили на подходящих площадках','Подготовить короткое коммерческое предложение','Составить список потенциальных клиентов']],
['Запустить продажи и улучшать процесс',['Отправлять 5–10 целевых откликов в неделю','Собирать обратную связь и отзывы','Отслеживать доход, время и прибыльность заказов']]
],
logistics:[
['Собрать информацию по активам и вещам',['Составить список автомобиля, мотоцикла и вещей','Собрать документы, фото и сведения о состоянии','Определить ответственных и сроки']],
['Организовать продажу автомобиля в Москве',['Согласовать с Сергеем состояние и документы','Определить рыночную цену и способ продажи','Оформить сделку и передачу денег']],
['Организовать продажу мотоцикла в Сочи',['Проверить документы и состояние','Согласовать цену и показ','Оформить сделку и передачу']],
['Спланировать перевозку вещей',['Составить опись и объём груза','Сравнить перевозчиков и стоимость','Согласовать адрес, дату и приёмку']],
['Определить транспорт во Владивостоке',['Сформировать бюджет на автомобиль и электровелосипед','Сравнить варианты и расходы на содержание','Покупать после расчёта бюджета']]
],
space:[
['Выбрать подходящий склад или гараж',['Определить объём и тип хранения','Сравнить районы, доступ и безопасность','Сравнить стоимость, залог и условия договора']],
['Подготовить вещи к перевозке',['Разобрать вещи на хранение, продажу и утилизацию','Подписать коробки и составить опись','Защитить хрупкие и сезонные вещи']],
['Организовать перевозку и размещение',['Заказать транспорт','Проверить помещение до завоза','Разложить вещи по зонам и сохранить схему']],
['Организовать доступ и порядок',['Продумать хранение ключей и доступ','Составить список содержимого','Запланировать регулярную проверку']]
],
wellbeing:[
['Выстроить комфортный ежедневный режим',['Выбрать реалистичное время сна и подъёма','Добавить регулярные приёмы пищи и отдых','Оставить время без обязательств']],
['Поддерживать физическую активность',['Выбрать приятный вид движения','Начать с посильной регулярности','Отмечать самочувствие без жёстких нормативов']],
['Создать личное пространство и границы',['Определить, что помогает чувствовать себя спокойно','Организовать личное место даже временно','Обозначить бытовые границы и время для себя']],
['Поддерживать общение и впечатления',['Планировать встречи по желанию и самочувствию','Добавить небольшие приятные события','Оставлять возможность отменить планы без чувства вины']],
['Отслеживать состояние бережно',['Коротко отмечать энергию и настроение','Замечать факторы, влияющие на самочувствие','Корректировать нагрузку по ощущениям']]
],
finance:[
['Составить реальную финансовую картину',['Сверить остатки по счетам и наличным','Разделить обязательные и переменные расходы','Проверить регулярные платежи и долги']],
['Создать и защитить финансовую подушку',['Определить размер резерва в месяцах расходов','Выбрать отдельное место хранения','Установить комфортное пополнение']],
['Организовать стабильный доход',['Определить минимальный и целевой доход','Составить план поиска работы и заказов','Отслеживать поступления по источникам']],
['Настроить накопления на крупные цели',['Создать отдельные накопительные цели','Определить сумму и срок для каждой','Пересматривать план раз в месяц']],
['Вести ежемесячный финансовый обзор',['Записывать доходы и расходы','Сверять план с фактом','Корректировать бюджет на следующий месяц']]
]};
function inferGoalPlan(title){
 const t=String(title||'').toLowerCase();
 if(/вьетнам|камбодж|таиланд|поезд|путешеств|зимовк|отпуск|переезд/.test(t))return GOAL_PLANS.travel;
 if(/работ|карточк|дизайн|студи|клиент|портфолио|фриланс|бизнес|магазин/.test(t))return GOAL_PLANS.work;
 if(/логист|машин|авто|мото|продат|перевез|транспорт/.test(t))return GOAL_PLANS.logistics;
 if(/склад|гараж|вещ|пространств|квартир|дом|жиль/.test(t))return GOAL_PLANS.space;
 if(/состояни|здоров|режим|сон|привыч|самочувств|спорт|уход/.test(t))return GOAL_PLANS.wellbeing;
 if(/финанс|доход|деньг|накоп|подушк|бюджет|заработ/.test(t))return GOAL_PLANS.finance;
 return [
 ['Уточнить результат и критерии успеха',['Сформулировать конкретный измеримый результат','Определить желаемый срок и ограничения','Зафиксировать исходную точку']],
 ['Разбить цель на этапы',['Выделить 3–5 ключевых этапов','Определить зависимости и порядок действий','Назначить ориентировочные сроки']],
 ['Подготовить ресурсы',['Рассчитать бюджет и необходимые ресурсы','Определить нужные знания, документы и инструменты','Найти исполнителей или источники помощи']],
 ['Выполнить первые действия',['Выбрать самый маленький следующий шаг','Запланировать дату выполнения','Зафиксировать результат и препятствия']],
 ['Проверять прогресс и корректировать план',['Проверять продвижение раз в неделю','Обновлять сроки и список задач','Отмечать завершённые этапы']]
 ];
}
function makeGoalItems(title){return inferGoalPlan(title).map(([task,subs])=>({title:task,note:'',done:false,subtasks:subs.map(title=>({title,done:false}))}))}
function enrichGoal(branch){
 const seeds=GOAL_PLANS[branch.id]||inferGoalPlan(branch.title);
 if(!Array.isArray(branch.items))branch.items=[];
 const valid=branch.items.filter(it=>it&&String(it.title||'').trim());
 if(!valid.length){branch.items=seeds.map(([title,subs])=>({title,note:'',done:false,subtasks:subs.map(title=>({title,done:false}))}));return true}
 branch.items=branch.items.map((it,i)=>{
  if(!it.title&&seeds[i])it.title=seeds[i][0];
  if(!Array.isArray(it.subtasks))it.subtasks=[];
  if(!it.subtasks.length&&seeds[i])it.subtasks=seeds[i][1].map(title=>({title,done:false}));
  return it;
 });
 return false;
}

function renderGoalsPreviewEarly(){
 const host=document.getElementById('upcomingList');if(!host)return;
 const branches=(state.branches||[]).filter(b=>!b.archived);
 if(!branches.length){host.innerHTML='<p class="muted small">Пока нет активных целей. Добавь цель в Mind Map.</p>';return;}
 host.innerHTML=branches.map((b)=>{
  const items=Array.isArray(b.items)?b.items:[];
  const total=items.reduce((n,x)=>n+1+(Array.isArray(x.subtasks)?x.subtasks.length:0),0);
  const done=items.reduce((n,x)=>n+(x.done?1:0)+(Array.isArray(x.subtasks)?x.subtasks.filter(y=>y&&typeof y==='object'&&y.done).length:0),0);
  const pct=total?Math.round(done/total*100):0;
  const tasks=items.map((x,i)=>{
   const subs=Array.isArray(x.subtasks)?x.subtasks:[];
   return '<div class="goal-preview-task"><label><input type="checkbox" data-goal-task="'+esc(b.id)+':'+i+'" '+(x.done?'checked':'')+'><span>'+esc(x.title||'Новая задача')+'</span></label><button type="button" class="goal-edit-task" data-task-edit="'+esc(b.id)+':'+i+'" aria-label="Изменить задачу">✎</button>'+
    (x.note?'<small>'+esc(x.note)+'</small>':'')+
    (subs.length?'<div class="goal-preview-subtasks">'+subs.map((y,j)=>'<div class="goal-preview-subrow"><label><input type="checkbox" data-goal-subtask="'+esc(b.id)+':'+i+':'+j+'" '+(y&&typeof y==='object'&&y.done?'checked':'')+'><span>'+esc(typeof y==='string'?y:(y.title||'Подзадача'))+'</span></label><button type="button" class="goal-edit-subtask" data-subtask-edit="'+esc(b.id)+':'+i+':'+j+'" aria-label="Изменить подзадачу">✎</button></div>').join('')+'</div>':'')+
    '<button type="button" class="goal-add-subtask" data-subtask-add="'+esc(b.id)+':'+i+'">＋ Добавить подзадачу</button><form class="goal-subtask-form" data-subtask-form="'+esc(b.id)+':'+i+'" hidden><input type="text" maxlength="180" placeholder="Название подзадачи" required><button type="submit">Добавить</button></form></div>';
  }).join('');
  return '<section class="goal-preview-item"><div class="goal-preview-top"><button type="button" class="goal-preview-name" data-goal-open="'+esc(b.id)+'">'+esc((b.title||'Новая цель').replace(/^.{1,3}/,''))+'</button><button type="button" class="goal-preview-toggle" data-goal-preview-toggle="'+esc(b.id)+'" aria-expanded="false">⌄</button></div><div class="goal-preview-meta">'+done+' из '+total+' шагов · '+pct+'%</div><span class="goal-preview-progress"><i style="width:'+pct+'%"></i></span><div class="goal-preview-tasks" data-goal-preview-tasks="'+esc(b.id)+'" hidden>'+(tasks||'<p class="muted small">Для этой цели пока нет шагов.</p>')+'</div></section>';
 }).join('');
}

const LIFE_ZODIAC_MESSAGES=[
 'День подходит, чтобы спокойно расставить приоритеты и завершить одно важное дело.',
 'Не торопись с решениями: небольшая пауза поможет увидеть больше вариантов.',
 'Обрати внимание на общение — честный разговор может многое прояснить.',
 'Хороший момент, чтобы позаботиться о себе и восстановить силы.',
 'Смелая идея заслуживает маленького первого шага. Не обязательно делать всё сразу.'
];
function lifeMoonInfo(date){
 const synodic=29.530588853,known=Date.UTC(2000,0,6,18,14),days=(date.getTime()-known)/86400000,age=((days%synodic)+synodic)%synodic,illum=(1-Math.cos(2*Math.PI*age/synodic))/2;
 const phases=[['Новолуние','🌑'],['Молодая Луна','🌒'],['Первая четверть','🌓'],['Растущая Луна','🌔'],['Полнолуние','🌕'],['Убывающая Луна','🌖'],['Последняя четверть','🌗'],['Старая Луна','🌘']];
 const index=Math.round(age/synodic*8)%8;return {name:phases[index][0],icon:phases[index][1],illumination:Math.round(illum*100)};
}
function renderLifeNavigator(){
 const now=new Date(),dateEl=document.getElementById('lifeNavDate');if(dateEl)dateEl.textContent=now.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const moon=lifeMoonInfo(now),mi=document.getElementById('lifeMoonIcon'),mp=document.getElementById('lifeMoonPhase'),ml=document.getElementById('lifeMoonIllumination');
 if(mi)mi.textContent=moon.icon;if(mp)mp.textContent=moon.name;if(ml)ml.textContent='Освещённость около '+moon.illumination+'%';
 const taskHost=document.getElementById('lifeQuickTasks'),tasks=Array.isArray(state.quickTasks)?state.quickTasks:[];
 const count=document.getElementById('lifeQuickTaskCount');if(count)count.textContent=tasks.filter(t=>!t.done).length;
 if(taskHost)taskHost.innerHTML=tasks.length?tasks.map((t,i)=>'<label class="life-quick-item '+(t.done?'done':'')+'"><input type="checkbox" data-life-task-check="'+i+'" '+(t.done?'checked':'')+'><span>'+esc(t.title)+'</span><button type="button" class="life-quick-remove" data-life-task-remove="'+i+'" aria-label="Удалить задачу">×</button></label>').join(''):'<div class="life-nav-empty">Пока нет быстрых задач. Добавь сюда бытовые и рабочие дела.</div>';
 if(taskHost){taskHost.querySelectorAll('[data-life-task-check]').forEach(el=>el.addEventListener('change',()=>{const t=state.quickTasks?.[Number(el.dataset.lifeTaskCheck)];if(t){t.done=el.checked;save();renderLifeNavigator()}}));taskHost.querySelectorAll('[data-life-task-remove]').forEach(el=>el.addEventListener('click',()=>{state.quickTasks.splice(Number(el.dataset.lifeTaskRemove),1);save();renderLifeNavigator()}))}
 const goalsHost=document.getElementById('lifeNavGoals'),branches=(state.branches||[]).filter(b=>!b.archived&&!lifeBranchCompleted(b));
 if(goalsHost)goalsHost.innerHTML=branches.length?branches.slice(0,6).map(b=>{const n=(b.items||[]).length,d=(b.items||[]).filter(x=>x.done).length,p=n?Math.round(d/n*100):0;return '<button type="button" class="life-nav-goal" data-life-goal="'+esc(b.id)+'"><b>'+esc(String(b.title||'Цель').replace(/^.{1,3}/,''))+'</b><small>'+p+'% · '+d+'/'+n+'</small></button>'}).join(''):'<div class="life-nav-empty">Добавь цели в разделе «Колесо жизни».</div>';
 if(goalsHost)goalsHost.querySelectorAll('[data-life-goal]').forEach(el=>el.addEventListener('click',()=>goto('map')));
 const eventsHost=document.getElementById('lifeNavEvents'),start=new Date(now.getFullYear(),now.getMonth(),now.getDate()),end=new Date(start);end.setDate(end.getDate()+7);
 const upcoming=(state.events||[]).map((e,i)=>({e,i,date:new Date(e.start||e.date||'')})).filter(x=>!isNaN(x.date)&&x.date>=start&&x.date<end).sort((a,b)=>a.date-b.date);
 if(eventsHost)eventsHost.innerHTML=upcoming.length?upcoming.map(({e,i,date})=>'<div class="life-nav-event"><time>'+date.toLocaleDateString('ru-RU',{day:'2-digit',month:'short'})+'</time><div><b>'+esc(e.title||'Событие')+'</b>'+(e.detail?'<small>'+esc(e.detail)+'</small>':'')+'</div></div>').join(''):'<div class="life-nav-empty">На ближайшие 7 дней событий нет.</div>';
 const city=document.getElementById('lifeWeatherCity'),zodiac=document.getElementById('lifeZodiac');
 if(city&&state.lifeNavigator?.city)city.value=state.lifeNavigator.city;if(zodiac&&state.lifeNavigator?.zodiac)zodiac.value=state.lifeNavigator.zodiac;
 updateLifeHoroscope();
}
function updateLifeHoroscope(){
 const zodiac=document.getElementById('lifeZodiac'),out=document.getElementById('lifeHoroscopeText');if(!zodiac||!out)return;
 const sign=zodiac.value;if(!sign){out.textContent='Выбери знак — покажу небольшой развлекательный прогноз дня.';return}
 const day=Math.floor(Date.now()/86400000),idx=(day+Array.from(sign).reduce((a,c)=>a+c.charCodeAt(0),0))%LIFE_ZODIAC_MESSAGES.length;
 out.textContent=LIFE_ZODIAC_MESSAGES[idx]+' Это развлекательная подсказка, а не достоверное предсказание.';
}
async function loadLifeWeather(){
 const temp=document.getElementById('smartWeatherTemp'),desc=document.getElementById('smartWeatherPressure'),icon=document.getElementById('smartWeatherIcon'),status=document.getElementById('lifeWeatherStatus');
 try{
  if(temp)temp.textContent='Загружаем погоду…';
  const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=43.1056&longitude=131.8735&current=temperature_2m,weather_code,pressure_msl&timezone=Asia%2FVladivostok');
  if(!response.ok)throw new Error('Погода временно недоступна');
  const current=(await response.json()).current,code=Number(current.weather_code);
  const labels=code===0?'Ясно':code<=3?'Облачность':code<=48?'Туман':code<=67?'Дождь':code<=77?'Снег':code<=82?'Ливень':code<=86?'Снегопад':'Гроза';
  const symbols=code===0?'☀️':code<=3?'⛅':code<=48?'🌫️':code<=67?'🌧️':code<=77?'❄️':code<=82?'🌦️':code<=86?'🌨️':'⛈️';
  if(temp)temp.textContent=Math.round(current.temperature_2m)+'°C · '+labels;
  if(desc)desc.textContent='Владивосток · '+Math.round(current.pressure_msl)+' гПа';
  if(icon)icon.textContent=symbols;if(status)status.textContent='Текущая погода · Open-Meteo';
 }catch(error){if(temp)temp.textContent='Погода недоступна';if(desc)desc.textContent='Владивосток · ошибка загрузки';if(icon)icon.textContent='☁️';if(status)status.textContent='Проверь подключение к интернету.'}
}


function localDateKey(date){const d=new Date(date);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function smartItemDate(value){if(!value)return null;if(value instanceof Date)return Number.isNaN(value.getTime())?null:value;const raw=String(value).trim();const dateOnly=raw.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);const d=dateOnly?new Date(Number(dateOnly[1]),Number(dateOnly[2])-1,Number(dateOnly[3])):new Date(raw);return Number.isNaN(d.getTime())?null:d}
let smartWeatherRequested=false;
function renderSmartFocus(){
 if(!smartWeatherRequested){smartWeatherRequested=true;loadLifeWeather()}
 const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),threeDays=new Date(today);threeDays.setDate(threeDays.getDate()+4);
 const threeMonths=new Date(today);threeMonths.setMonth(threeMonths.getMonth()+3);
 const dateEl=document.getElementById('smartTodayDate');if(dateEl)dateEl.textContent=now.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
 const moon=lifeMoonInfo(now),moonIcon=document.getElementById('smartMoonIcon'),moonPhase=document.getElementById('smartMoonPhase');
 if(moonIcon)moonIcon.textContent=moon.icon;if(moonPhase)moonPhase.textContent=moon.name;
 const todayKey=localDateKey(today),todayEvents=(state.events||[]).map((e,i)=>({e,i,date:smartItemDate(e.start||e.date)})).filter(x=>x.date&&localDateKey(x.date)===todayKey).sort((a,b)=>a.date-b.date);
 const eventHost=document.getElementById('smartTodayEvent');
 if(eventHost)eventHost.innerHTML=todayEvents.length?todayEvents.map(({e,date})=>'<span class="smart-event-label">СЕГОДНЯ</span> <b>'+esc(e.title||'Событие')+'</b><small>'+date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})+'</small>').join('<span class="smart-event-separator"> · </span>'):'Событий на сегодня нет';
 const items=[],seen=new Set(),add=(obj,source,index,title,tag,extra={})=>{if(!obj||obj.done)return;const key=source+':'+String(obj.id??((extra.branchId?extra.branchId+':':'')+index));if(seen.has(key))return;seen.add(key);items.push({obj,source,index,title:String(title||obj.title||'Задача'),tag,...extra})};
 (state.quickTasks||[]).forEach((t,i)=>add(t,'quick',i,t.title,'Ручная'));
 (state.events||[]).forEach((e,i)=>{const raw=e.start||e.date,d=smartItemDate(raw);if(!d||d<today||d>=threeDays)return;if(/[T ]\d{2}:\d{2}/.test(String(raw))&&d<now)return;const days=Math.max(0,Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate())-today)/86400000));add(e,'event',i,'До '+(e.title||'события')+' осталось '+days+' дн.','Срочно (≤ 3 дня)',{date:d})});
 (state.branches||[]).filter(b=>!b.archived&&!lifeBranchCompleted(b)).forEach((b,bi)=>{
  const raw=b.deadline||b.dueDate||b.targetDate||b.endDate||b.date;
  const created=smartItemDate(b.createdAt||b.created||b.dateCreated);
  const deadline=smartItemDate(raw)||(created?new Date(created.getTime()+90*86400000):null);
  if(!deadline||deadline<today||deadline>threeMonths)return;
  (b.items||[]).forEach((task,ti)=>{if(items.filter(x=>x.source==='branch'&&x.branchId===b.id).length>=2)return;add(task,'branch',ti,task.title||b.title,'Стратегия (≤ 3 мес)',{branchId:b.id,branchTitle:b.title})});
 });
 (state.quickTasks||[]).forEach((t,i)=>{if(t.isPinned&&!t.done)add(t,'quick',i,t.title,'Ручная',{pinned:true})});
 (state.branches||[]).forEach(b=>(b.items||[]).forEach((t,i)=>{if(t.isPinned&&!t.done){add(t,'branch',i,t.title||b.title,'Ручная',{branchId:b.id,branchTitle:b.title,pinned:true});const pinned=items.find(x=>x.obj===t);if(pinned){pinned.tag='Ручная';pinned.pinned=true}}}));
 const host=document.getElementById('smartFocusList');if(!host)return;
 if(!items.length){host.innerHTML='<div class="smart-focus-empty">Пока нет приоритетных задач. Добавь небольшое дело, которое приблизит тебя к важному.</div>'}
 else host.innerHTML=items.map((x,i)=>'<article class="smart-focus-item '+(x.tag.startsWith('Срочно')?'urgent':'')+(x.obj.isPinned?' pinned':'')+'"><input type="checkbox" data-smart-done="'+i+'" aria-label="Отметить выполненной задачу"><div class="smart-focus-task-copy"><b>'+esc(x.title)+'</b>'+(x.branchTitle?'<small>'+esc(x.branchTitle)+'</small>':'')+'<span class="smart-focus-tag '+(x.tag.startsWith('Срочно')?'urgent-tag':x.tag.startsWith('Стратегия')?'strategy-tag':'manual-tag')+'">'+esc(x.tag)+'</span></div><button type="button" class="smart-pin-button '+(x.obj.isPinned?'active':'')+'" data-smart-pin="'+i+'" aria-label="'+(x.obj.isPinned?'Открепить':'Закрепить')+'" title="'+(x.obj.isPinned?'Открепить':'Закрепить')+'">📌</button></article>').join('');
 host.querySelectorAll('[data-smart-done]').forEach(el=>el.addEventListener('change',()=>{const x=items[Number(el.dataset.smartDone)];if(!x)return;x.obj.done=true;save();renderSmartFocus()}));
 host.querySelectorAll('[data-smart-pin]').forEach(el=>el.addEventListener('click',()=>{const x=items[Number(el.dataset.smartPin)];if(!x)return;x.obj.isPinned=!x.obj.isPinned;save();renderSmartFocus()}));
 const caption=document.getElementById('smartFocusCaption');if(caption)caption.textContent=items.length+' приоритетных задач · ручные дела, ближайшие события и стратегические шаги';
}

function renderOverview(){
 renderSmartFocus();
 renderLifeOverviewDashboard();
 renderGoalsPreviewEarly();
 if(document.getElementById('overviewLifeWheel')){renderLifeMapWheel('', 'overviewLifeWheel');const bs=(state.branches||[]).filter(b=>!b.archived),total=bs.reduce((n,b)=>n+b.items.length,0),done=bs.reduce((n,b)=>n+b.items.filter(i=>i.done).length,0),pct=total?Math.round(done/total*100):0;const t=document.getElementById('overviewWheelTasks'),a=document.getElementById('overviewWheelActive'),bar=document.getElementById('overviewWheelProgress'),label=document.getElementById('overviewWheelProgressLabel');if(t)t.textContent=done+'/'+total;if(a)a.textContent=bs.length;if(bar)bar.style.width=pct+'%';if(label)label.textContent='Общий прогресс целей — '+pct+'%';}const all=allItems(),doneAll=all.filter(x=>x.done).length,overall=all.length?Math.round(doneAll/all.length*100):0;const pctEl=document.getElementById('overallPct'),barEl=document.getElementById('overallBar'),countEl=document.getElementById('taskCount'),doneEl=document.getElementById('doneCount');if(pctEl)pctEl.textContent=overall+'%';if(barEl)barEl.style.width=overall+'%';if(countEl)countEl.textContent=all.length+' задач';if(doneEl)doneEl.textContent=doneAll+' выполнено';const ob=document.getElementById('overviewBalance');if(ob){const fy=String(new Date().getFullYear()),baseline=financeYearBaseline(fy),txs=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(fy+'-')),net=txs.reduce((sum,t)=>sum+((t.type==='income'||t.kind==='Доход')?1:-1)*rubValue(t),0),base=baseline.openingBalance+baseline.income-baseline.expense,saved=(state.financeConfig?.savingsPots||[]).reduce((sum,p)=>sum+Number(p.balance||0),0);ob.textContent=money(base+net-saved)}
const wishPreview=document.getElementById('wishPreview');if(wishPreview){wishPreview.innerHTML=(state.wishes||[]).length?state.wishes.map((w,i)=>`<button type="button" class="wish-preview-item" data-open-wish="${i}" aria-label="Открыть план: ${esc(w)}"><span class="wish-preview-number">${i+1}</span><span>${esc(w)}</span><span class="wish-preview-arrow">›</span></button>`).join(''):'<div class="wish-preview-empty">Пока нет желаний — добавь первое</div>'}
const goals=state.branches||[];
let goalsEnriched=false;goals.forEach(branch=>{if(enrichGoal(branch))goalsEnriched=true});if(goalsEnriched)save();
state.uiSettings ||= {};state.uiSettings.expandedGoalIds=Array.isArray(state.uiSettings.expandedGoalIds)?state.uiSettings.expandedGoalIds:[];
const renderGoal=branch=>{
 const isOpen=state.uiSettings.expandedGoalIds.includes(branch.id);
 const units=branch.items.reduce((n,item)=>n+1+(item.subtasks||[]).length,0);
 const done=branch.items.reduce((n,item)=>n+(item.done?1:0)+(item.subtasks||[]).filter(x=>x.done).length,0);
 const progress=units?Math.round(done/units*100):0;
 return `<section class="goal-card">
  <div class="goal-heading">
   <span class="goal-heading-main"><button type="button" class="goal-title-link" data-goto="map" title="Открыть Mind Map"><span class="goal-title">${esc(branch.title.replace(/^.{1,3}/,''))}</span></button><span class="goal-meta">${done} из ${units} шагов · ${progress}%</span><span class="goal-progress"><i style="width:${progress}%"></i></span></span>
   <button type="button" class="goal-chevron-button" data-goal-toggle="${esc(branch.id)}" aria-expanded="${isOpen}" aria-label="Показать шаги"><span class="goal-chevron">⌄</span></button>
  </div>
  <div class="goal-task-list" data-goal-tasks="${esc(branch.id)}" ${isOpen?"":"hidden"}>
   ${branch.items.length?branch.items.map((item,i)=>`<div class="goal-task-group">
    <label class="goal-task ${item.done?'done':''}"><input type="checkbox" data-goal-task="${esc(branch.id)}:${i}" ${item.done?'checked':''}><span class="goal-task-copy"><b>${esc(item.title||'Новая задача')}</b>${item.note?`<small>${esc(item.note)}</small>`:''}</span><button type="button" class="goal-edit-task" data-task-edit="${esc(branch.id)}:${i}" aria-label="Изменить задачу">✎</button></label>
    <div class="goal-subtasks">
     ${(item.subtasks||[]).map((sub,si)=>`<label class="goal-subtask ${sub.done?'done':''}"><input type="checkbox" data-goal-subtask="${esc(branch.id)}:${i}:${si}" ${sub.done?'checked':''}><span>${esc(typeof sub==='string'?sub:sub.title||'Подзадача')}</span><button type="button" class="goal-edit-subtask" data-subtask-edit="${esc(branch.id)}:${i}:${si}" aria-label="Изменить подзадачу">✎</button></label>`).join('')}
     <button type="button" class="goal-add-subtask" data-subtask-add="${esc(branch.id)}:${i}">＋ Добавить подзадачу</button>
     <form class="goal-subtask-form" data-subtask-form="${esc(branch.id)}:${i}" hidden><input type="text" maxlength="180" placeholder="Название подзадачи" required><button type="submit">Добавить</button></form>
    </div>
   </div>`).join(''):'<div class="muted small">Пока нет задач. Добавь их в Mind Map.</div>'}
   <div class="goal-management-actions">
    ${branch.archived?'<button type="button" class="goal-restore-button" data-goal-restore="'+esc(branch.id)+'">Вернуть в активные</button>':'<button type="button" class="goal-archive-button" data-goal-archive="'+esc(branch.id)+'">Перенести в архив</button>'}
    <button type="button" class="goal-delete-button" data-goal-delete="${esc(branch.id)}">Удалить цель</button>
   </div>
  </div>
 </section>`;
};
const isGoalCompleted=branch=>branch.items.length>0&&branch.items.every(item=>item.done&&(item.subtasks||[]).every(sub=>sub.done));
const activeGoals=goals.filter(branch=>!branch.archived&&!isGoalCompleted(branch));
const archivedGoals=goals.filter(branch=>!!branch.archived||isGoalCompleted(branch));
const goalsPreview=document.getElementById('upcomingList');
if(goalsPreview){
 goalsPreview.innerHTML=activeGoals.length?activeGoals.map(branch=>{
  const items=Array.isArray(branch.items)?branch.items:[];
  const units=items.reduce((n,item)=>n+1+(Array.isArray(item.subtasks)?item.subtasks.length:0),0);
  const done=items.reduce((n,item)=>n+(item.done?1:0)+(Array.isArray(item.subtasks)?item.subtasks.filter(x=>typeof x==='object'&&x.done).length:0),0);
  const pct=units?Math.round(done/units*100):0;
  const taskMarkup=items.length?items.map((item,i)=>{
   const subs=Array.isArray(item.subtasks)?item.subtasks:[];
   return '<div class="goal-preview-task"><label><input type="checkbox" data-goal-task="'+esc(branch.id)+':'+i+'" '+(item.done?'checked':'')+'><span>'+esc(item.title||'Без названия')+'</span></label><button type="button" class="goal-edit-task" data-task-edit="'+esc(branch.id)+':'+i+'" aria-label="Изменить задачу">✎</button>'+
    (item.note?'<small>'+esc(item.note)+'</small>':'')+
    (subs.length?'<div class="goal-preview-subtasks">'+subs.map((sub,j)=>{
      const subTitle=typeof sub==='string'?sub:(sub.title||'Подзадача');
      return '<label><input type="checkbox" data-goal-subtask="'+esc(branch.id)+':'+i+':'+j+'" '+(typeof sub==='object'&&sub.done?'checked':'')+'><span>'+esc(subTitle)+'</span></label><button type="button" class="goal-edit-subtask" data-subtask-edit="'+esc(branch.id)+':'+i+':'+j+'" aria-label="Изменить подзадачу">✎</button>';
    }).join('')+'</div>':'')+
    '<button type="button" class="goal-add-subtask" data-subtask-add="'+esc(branch.id)+':'+i+'">＋ Добавить подзадачу</button><form class="goal-subtask-form" data-subtask-form="'+esc(branch.id)+':'+i+'" hidden><input type="text" maxlength="180" placeholder="Название подзадачи" required><button type="submit">Добавить</button></form></div>';
  }).join(''):'<p class="muted small">Задачи пока не добавлены. Их можно записать в Mind Map.</p>';
  return '<section class="goal-preview-item"><div class="goal-preview-top"><button type="button" class="goal-preview-name" data-goal-open="'+esc(branch.id)+'">'+esc(branch.title.replace(/^.{1,3}/,''))+'</button><button type="button" class="goal-preview-toggle" data-goal-preview-toggle="'+esc(branch.id)+'" aria-expanded="false" aria-label="Показать шаги">⌄</button></div><div class="goal-preview-meta">'+done+' из '+units+' шагов · '+pct+'%</div><span class="goal-preview-progress"><i style="width:'+pct+'%"></i></span><div class="goal-preview-tasks" data-goal-preview-tasks="'+esc(branch.id)+'" hidden>'+taskMarkup+'</div></section>';
 }).join(''):'<span class="muted small">Пока нет активных целей. Добавь цель в разделе Mind Map.</span>';
}
document.getElementById('openAllGoals')?.addEventListener('click',()=>goto('map'));
document.querySelectorAll('[data-goal-open]').forEach(btn=>btn.addEventListener('click',()=>goto('map')));
document.querySelectorAll('[data-goal-preview-toggle]').forEach(btn=>btn.addEventListener('click',()=>{
 const panel=document.querySelector('[data-goal-preview-tasks="'+CSS.escape(btn.dataset.goalPreviewToggle)+'"]');
 if(!panel)return;panel.hidden=!panel.hidden;btn.setAttribute('aria-expanded',String(!panel.hidden));btn.classList.toggle('expanded',!panel.hidden);
}));
const goalsCountEl=document.getElementById('goalsCount');
if(goalsCountEl)goalsCountEl.textContent=activeGoals.length+' активных целей';
const priorityListEl=document.getElementById('priorityList');
if(priorityListEl)priorityListEl.innerHTML=activeGoals.map(renderGoal).join('')+(archivedGoals.length?`<details class="goals-archive"><summary>Архив выполненных целей <span>${archivedGoals.length}</span></summary><div class="goals-archive-list">${archivedGoals.map(renderGoal).join('')}</div></details>`:'');
const priorityAddRowEl=document.getElementById('priorityAddRow');
if(priorityAddRowEl)priorityAddRowEl.innerHTML='';
document.querySelectorAll('[data-goal-archive]').forEach(btn=>btn.onclick=()=>{
 const branch=state.branches.find(b=>b.id===btn.dataset.goalArchive);if(!branch)return;
 branch.archived=true;save();renderOverview();renderMap();
});
document.querySelectorAll('[data-goal-restore]').forEach(btn=>btn.onclick=()=>{
 const branch=state.branches.find(b=>b.id===btn.dataset.goalRestore);if(!branch)return;
 branch.archived=false;save();renderOverview();renderMap();
});
document.querySelectorAll('[data-goal-delete]').forEach(btn=>btn.onclick=()=>{
 const branch=state.branches.find(b=>b.id===btn.dataset.goalDelete);if(!branch)return;
 if(!confirm('Удалить цель «'+branch.title+'» вместе со всеми задачами и подзадачами? Это действие нельзя отменить.'))return;
 state.branches=state.branches.filter(b=>b.id!==branch.id);save();renderOverview();renderMap();
});
document.querySelectorAll('[data-goal-toggle]').forEach(btn=>btn.onclick=()=>{
 const panel=btn.closest('.goal-card').querySelector('[data-goal-tasks]');if(!panel)return;const open=panel.hidden,id=btn.dataset.goalToggle;panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));btn.classList.toggle('expanded',open);
 state.uiSettings.expandedGoalIds=state.uiSettings.expandedGoalIds.filter(x=>x!==id);if(open)state.uiSettings.expandedGoalIds.push(id);save();
});
document.querySelectorAll('[data-goal-task]').forEach(input=>input.onchange=()=>{
 const [id,index]=input.dataset.goalTask.split(':'),branch=state.branches.find(b=>b.id===id),item=branch?.items[+index];if(!item)return;
 item.done=input.checked;save();renderOverview();renderMap();
});
document.querySelectorAll('[data-task-edit]').forEach(btn=>btn.onclick=()=>{const [id,index]=btn.dataset.taskEdit.split(':'),branch=state.branches.find(b=>b.id===id),item=branch?.items[+index];if(!item)return;const title=prompt('Название задачи',item.title||'');if(title===null)return;const note=prompt('Дополнение или описание',item.note||'');if(note===null)return;item.title=title.trim()||item.title;item.note=note.trim();save();renderOverview();renderMap()});
document.querySelectorAll('[data-goal-subtask]').forEach(input=>input.onchange=()=>{
 const [id,index,subIndex]=input.dataset.goalSubtask.split(':'),branch=state.branches.find(b=>b.id===id),sub=branch?.items[+index]?.subtasks?.[+subIndex];if(!sub)return;
 if(typeof sub==='string')branch.items[+index].subtasks[+subIndex]={title:sub,done:input.checked};else sub.done=input.checked;
 save();renderOverview();renderMap();
});
document.querySelectorAll('[data-subtask-edit]').forEach(btn=>btn.onclick=()=>{const [id,index,si]=btn.dataset.subtaskEdit.split(':'),branch=state.branches.find(b=>b.id===id),item=branch?.items[+index],sub=item?.subtasks?.[+si];if(!sub)return;const current=typeof sub==='string'?sub:sub.title||'';const title=prompt('Название подзадачи',current);if(title===null)return;if(typeof sub==='string')item.subtasks[+si]={title:title.trim(),done:false};else sub.title=title.trim()||current;save();renderOverview();renderMap()});
document.querySelectorAll('[data-subtask-add]').forEach(btn=>btn.onclick=()=>{
 const form=btn.parentElement.querySelector('[data-subtask-form]');if(form){form.hidden=false;form.querySelector('input').focus();btn.hidden=true}
});
document.querySelectorAll('[data-subtask-form]').forEach(form=>form.onsubmit=e=>{
 e.preventDefault();const [id,index]=form.dataset.subtaskForm.split(':'),branch=state.branches.find(b=>b.id===id),item=branch?.items[+index],title=form.querySelector('input').value.trim();if(!item||!title)return;
 if(!Array.isArray(item.subtasks))item.subtasks=[];item.subtasks.push({title,done:false});save();renderOverview();renderMap();
 const panel=document.querySelector('[data-goal-tasks="'+CSS.escape(id)+'"]'),heading=panel?.parentElement.querySelector('[data-goal-toggle]');if(panel)panel.hidden=false;if(heading){heading.classList.add('expanded');heading.setAttribute('aria-expanded','true')}
});
}
const LIFE_AREAS=[
{id:'health',name:'Здоровье',short:'Здоровье',color:'#b8cdb2'},
{id:'finance',name:'Финансы',short:'Финансы',color:'#b9c5dc'},
{id:'career',name:'Карьера и дело',short:'Карьера',color:'#e9dca0'},
{id:'growth',name:'Саморазвитие',short:'Развитие',color:'#b9dce0'},
{id:'rest',name:'Отдых и путешествия',short:'Отдых',color:'#e6bfd3'},
{id:'home',name:'Дом и пространство',short:'Дом',color:'#e8c99e'},
{id:'relations',name:'Отношения',short:'Отношения',color:'#e4b7b2'},
{id:'family',name:'Семья',short:'Семья',color:'#c9b9d8'}
];
const DEFAULT_AREA_BY_BRANCH={travel:'rest',work:'career',logistics:'home',space:'home',wellbeing:'health',finance:'finance'};
function areaForBranch(branch){return LIFE_AREAS.some(a=>a.id===branch.sphere)?branch.sphere:(DEFAULT_AREA_BY_BRANCH[branch.id]||'growth')}
function lifeBranchCompleted(branch){return !!branch&&Array.isArray(branch.items)&&branch.items.length>0&&branch.items.every(item=>item.done&&(item.subtasks||[]).every(sub=>sub.done))}

function classifyWishArea(wish){
 const t=String(wish||'').toLowerCase();
 if(/здоров|спорт|сон|питани|врач|самочувств|трениров/.test(t))return 'health';
 if(/деньг|финанс|доход|накоп|бюджет|ипотек|зарплат|свобод/.test(t))return 'finance';
 if(/работ|карьер|студи|дизайн|клиент|заказ|маркетплейс|ozon|wildberries|портфолио|бизнес|кондитер/.test(t))return 'career';
 if(/обуч|курс|навык|развити|книг|язык|психолог|образован/.test(t))return 'growth';
 if(/поезд|путеше|вьетнам|камбодж|таиланд|отдых|отпуск|билет|зимовк/.test(t))return 'rest';
 if(/дом|квартир|жиль|ремонт|интерьер|пространств/.test(t))return 'home';
 if(/отношен|партн|друз|общени|знакомств|любов/.test(t))return 'relations';
 if(/семь|родител|мам|пап|родствен|дет/.test(t))return 'family';
 return 'growth';
}
function wishAreaFor(wish){
 state.wishSphereMap ||= {};
 if(!state.wishSphereMap[wish])state.wishSphereMap[wish]=classifyWishArea(wish);
 return state.wishSphereMap[wish];
}
function captureLifeWheelSnapshot(){
 if(typeof LIFE_AREAS==='undefined'||typeof computedLifeScores!=='function')return;
 state.wheelHistory ||= [];
 const date=new Date(),dateKey=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 const scores=Object.fromEntries(computedLifeScores().map(a=>[a.id,Number(a.score.toFixed(1))]));
 const last=state.wheelHistory[state.wheelHistory.length-1],dateLabel=date.toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'});
 if(last&&last.date===dateKey){last.scores=scores;last.updatedAt=Date.now();last.dateLabel=dateLabel}
 else state.wheelHistory.push({date:dateKey,dateLabel,updatedAt:Date.now(),scores});
 if(state.wheelHistory.length>180)state.wheelHistory=state.wheelHistory.slice(-180);
}
function setLifeAreaScore(id,value){
 state.wheelScores ||= {};
 state.wheelScores[id]=Math.max(1,Math.min(10,Number(value)||1));
 save();
 /* Do not rebuild the range input while the user is dragging it. */
 renderWheel(false);
 const list=document.getElementById('sphereList');
 const row=list?.querySelector('[data-sphere-score="'+id+'"]')?.closest('.sphere-row');
 if(row){
  const score=state.wheelScores[id];
  const output=row.querySelector('[data-sphere-value]');
  if(output)output.textContent=score+'/10';
  row.querySelectorAll('[data-sphere-pick]').forEach(button=>{
   const active=Number(button.dataset.score)===score;
   button.classList.toggle('active',active);
   button.setAttribute('aria-pressed',String(active));
  });
  const hint=row.querySelector('.sphere-hint');
  if(hint)hint.textContent=score<=3?'Сфера требует внимания':score<=6?'Есть пространство для улучшений':score<=8?'В целом устраивает':'Сейчас это твоя сильная сторона';
 }
 renderMap();
 renderOverview();
}

function renderLifeOverviewDashboard(){
 const total=document.getElementById('lifeOverviewTotals'),cards=document.getElementById('overviewSphereCards');if(!total||!cards)return;
 const all=state.branches||[],items=all.flatMap(b=>(b.items||[]).flatMap(it=>[it,...(it.subtasks||[])])),done=items.filter(x=>x.done).length;
 const active=all.filter(b=>!b.archived&&!lifeBranchCompleted(b)).length,wishes=(state.wishes||[]).length,archived=all.filter(b=>b.archived||lifeBranchCompleted(b)).length;
 total.innerHTML=[['Активные цели',active],['Активные задачи',items.length-done],['Желания',wishes],['В архиве',archived+done]].map(([l,v])=>'<div class="life-overview-total"><b>'+v+'</b><span>'+l+'</span></div>').join('');
 cards.innerHTML=LIFE_AREAS.map(a=>{
  const bs=all.filter(b=>areaForBranch(b)===a.id&&!b.archived&&!lifeBranchCompleted(b)),ws=(state.wishes||[]).filter(w=>wishAreaFor(w)===a.id);
  const its=all.filter(b=>areaForBranch(b)===a.id).flatMap(b=>(b.items||[]).flatMap(it=>[it,...(it.subtasks||[])])),d=its.filter(x=>x.done).length;
  const score=Number(computedLifeScores().find(x=>x.id===a.id)?.score||5);
  return '<button type="button" class="life-overview-sphere" data-overview-sphere="'+a.id+'"><span class="life-overview-sphere-top"><b>'+a.name+'</b><strong>'+score.toFixed(1)+'/10</strong></span><small>'+bs.length+' целей · '+ws.length+' желаний · '+d+'/'+its.length+' шагов</small><i><em style="width:'+(its.length?Math.round(d/its.length*100):0)+'%"></em></i></button>';
 }).join('');
 cards.querySelectorAll('[data-overview-sphere]').forEach(b=>b.onclick=()=>{goto('map');setTimeout(()=>document.getElementById('life-area-'+b.dataset.overviewSphere)?.scrollIntoView({behavior:'smooth',block:'start'}),80)});
 const feed=document.getElementById('lifeOverviewFeed');
 if(feed){
  const entries=[];
  LIFE_AREAS.forEach(a=>{
   all.filter(b=>areaForBranch(b)===a.id&&!b.archived&&!lifeBranchCompleted(b)).forEach(b=>entries.push({sphere:a.name,type:'ЦЕЛЬ',title:b.title.replace(/^.{1,3}/,''),area:a.id}));
   (state.wishes||[]).filter(w=>wishAreaFor(w)===a.id).forEach(w=>entries.push({sphere:a.name,type:'ЖЕЛАНИЕ',title:w,area:a.id}));
  });
  feed.innerHTML='<div class="life-overview-feed-title"><b>Цели и желания по всем сферам</b><span>'+entries.length+' записей</span></div>'+(entries.length?entries.map(e=>'<button type="button" class="life-overview-feed-item" data-feed-area="'+e.area+'"><span class="life-overview-feed-type">'+e.type+'</span><span class="life-overview-feed-name">'+esc(e.title)+'</span><small>'+e.sphere+'</small></button>').join(''):'<p class="muted small">Пока нет целей и желаний. Добавь их в подходящей сфере.</p>');
  feed.querySelectorAll('[data-feed-area]').forEach(b=>b.onclick=()=>{goto('map');setTimeout(()=>document.getElementById('life-area-'+b.dataset.feedArea)?.scrollIntoView({behavior:'smooth',block:'start'}),80)});
 }
}
function renderLifeWheelHistory(){
 const host=document.getElementById('lifeWheelHistory');if(!host)return;
 const rows=(state.wheelHistory||[]).slice(-12).reverse();
 host.innerHTML=rows.length?'<div class="life-history-table"><div class="life-history-header"><span>Дата</span>'+LIFE_AREAS.map(a=>'<span>'+a.short+'</span>').join('')+'</div>'+rows.map(r=>'<div class="life-history-row"><time>'+esc(r.dateLabel||r.date||'')+'</time>'+LIFE_AREAS.map(a=>'<b>'+Number(r.scores?.[a.id]??5).toFixed(0)+'</b>').join('')+'</div>').join('')+'</div>':'<p class="muted small">Пока нет сохранённых измерений. Измени оценку хотя бы одной сферы — первая запись появится здесь.</p>';
}

function lifeDiaryScore(){
 const recent=(state.journal||[]).filter(j=>j.createdAt&&Date.now()-Number(j.createdAt)<=30*86400000).slice(0,10);
 if(!recent.length)return null;
 const moodScore=m=>({ 'Радостно':9,'Воодушевлённо':9,'Спокойно':7,'По-разному':5,'Устала':4,'Тревожно':3,'Грустно':3 }[m]||5);
 const scores=recent.map(j=>(moodScore(j.mood)+Math.max(1,Math.min(10,Number(j.energy)||5)))/2);
 return scores.reduce((a,b)=>a+b,0)/scores.length;
}
function financeYearBaseline(year){
 const config=state.financeConfig||{},entry=config.yearlyBalances?.[String(year)];
 if(entry&&typeof entry==='object')return {income:Number(entry.income??entry.baseIncome??0),expense:Number(entry.expense??entry.baseExpense??0),openingBalance:Number(entry.openingBalance??config.openingBalance??0)};
 return {income:0,expense:0,openingBalance:Number(config.openingBalance??0)};
}
function lifeFinanceScore(){
 const year=String(new Date().getFullYear()),txs=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'));
 const baseline=financeYearBaseline(year),baseIncome=baseline.income,baseExpense=baseline.expense;
 const income=baseIncome+txs.filter(t=>t.type==='income'||t.kind==='Доход').reduce((n,t)=>n+rubValue(t),0);
 const expense=baseExpense+txs.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((n,t)=>n+rubValue(t),0);
 const balance=baseline.openingBalance+income-expense-(state.financeConfig?.savingsPots||[]).reduce((n,p)=>n+Number(p.balance||0),0);
 const hasData=income>0||expense>0||txs.length>0;
 if(!hasData)return null;
 const cashflow=income-expense;
 const cashScore=cashflow>0?Math.min(9,6.5+Math.min(2.5,cashflow/Math.max(income,1)*10)):cashflow===0?5:Math.max(2,5+cashflow/Math.max(expense,1)*5);
 const balanceScore=balance>0?7:2.5;
 return Math.max(1,Math.min(10,cashScore*.7+balanceScore*.3));
}
function lifeGoalProgress(areaId){
 const branches=(state.branches||[]).filter(b=>!b.archived&&areaForBranch(b)===areaId);
 let total=0,done=0;
 branches.forEach(b=>(b.items||[]).forEach(item=>{total++;if(item.done)done++;(item.subtasks||[]).forEach(sub=>{total++;if(sub.done)done++})}));
 return {branches,total,done,progress:total?done/total:null};
}
function computedLifeScores(){
 const diary=lifeDiaryScore(),finance=lifeFinanceScore();
 return LIFE_AREAS.map(area=>{
  const manual=Math.max(1,Math.min(10,Number(state.wheelScores?.[area.id]??5)));
  const goals=lifeGoalProgress(area.id);
  const goalScore=goals.progress===null?manual:2+8*goals.progress;
  let score;
  if(area.id==='finance'&&finance!==null)score=manual*.25+goalScore*.35+finance*.4;
  else if(diary!==null)score=manual*.4+goalScore*.4+diary*.2;
  else score=manual*.55+goalScore*.45;
  return {...area,score:Math.max(1,Math.min(10,score)),goal:goals,source:{diary,finance}};
 });
}
function renderLifeMapWheel(selected,targetId='lifeMapWheel'){
 const svg=document.getElementById(targetId);if(!svg)return;
 const cx=280,cy=280,R=174,areas=computedLifeScores(),angles=areas.map((_,i)=>-Math.PI/2+i*Math.PI/4),pt=(r,a)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r];
 let h='';
 areas.forEach((area,i)=>{const a=angles[i],p1=pt(R,a-Math.PI/8),p2=pt(R,a+Math.PI/8);h+=`<path data-life-sector="${area.id}" class="${selected===area.id?'selected':''}" d="M ${cx} ${cy} L ${p1[0]} ${p1[1]} A ${R} ${R} 0 0 1 ${p2[0]} ${p2[1]} Z" fill="${area.color}" fill-opacity=".26" stroke="#fffaf6" stroke-width="2"><title>${area.name}: ${area.score.toFixed(1)}/10</title></path>`});
 for(let n=1;n<=10;n++)h+=`<circle cx="${cx}" cy="${cy}" r="${R*n/10}" fill="none" stroke="#bfa9a1" stroke-opacity="${n===10?'.72':'.28'}" stroke-width="${n===10?1.5:'.8'}" pointer-events="none"/>`;
 angles.forEach(a=>{const p=pt(R,a);h+=`<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#bfa9a1" stroke-opacity=".35" pointer-events="none"/>`});
 const poly=areas.map((a,i)=>pt(R*a.score/10,angles[i]));
 h+=`<polygon points="${poly.map(p=>p.join(',')).join(' ')}" fill="#c58e8c" fill-opacity=".34" stroke="#ae7778" stroke-width="2.6" stroke-linejoin="round" pointer-events="none"/>`;
 poly.forEach((p,i)=>h+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${areas[i].color}" stroke="#fffaf6" stroke-width="2" pointer-events="none"/>`);
 areas.forEach((a,i)=>{const p=pt(R+48,angles[i]);h+=`<text x="${p[0]}" y="${p[1]}" text-anchor="middle" dominant-baseline="middle" class="life-map-wheel-label">${a.short}</text><text x="${p[0]}" y="${p[1]+15}" text-anchor="middle" class="life-map-wheel-score">${a.score.toFixed(1)}</text>`});
 h+=`<circle cx="${cx}" cy="${cy}" r="26" fill="#fffaf6" stroke="#d9bdb5" stroke-width="1.5" pointer-events="none"/><text x="${cx}" y="${cy+5}" text-anchor="middle" class="wheel-center" pointer-events="none">Я</text>`;
 svg.innerHTML=h;
 const avg=areas.reduce((n,a)=>n+a.score,0)/areas.length;
 const average=document.getElementById('lifeMapAverage');if(average)average.textContent=avg.toFixed(1).replace('.',',')+'/10';
 const label=document.getElementById('lifeMapAverageLabel');if(label)label.textContent='Расчёт по целям, дневнику и финансам';
 const overviewAverage=document.getElementById('overviewWheelAverage');if(overviewAverage)overviewAverage.textContent=avg.toFixed(1).replace('.',',')+'/10';
 const details=document.getElementById('overviewWheelDetails');
 if(details){const diary=lifeDiaryScore(),fin=lifeFinanceScore();details.innerHTML=`<div class="overview-wheel-stat"><b>${areas.reduce((n,a)=>n+a.goal.done,0)}/${areas.reduce((n,a)=>n+a.goal.total,0)}</b><span>задач выполнено</span></div><div class="overview-wheel-stat"><b>${state.branches.filter(b=>!b.archived).length}</b><span>активных целей</span></div><div class="overview-wheel-stat"><b>${diary===null?'Нет записей':diary.toFixed(1).replace('.',',')+'/10'}</b><span>самочувствие · дневник</span></div><div class="overview-wheel-stat"><b>${fin===null?'Нет данных':fin.toFixed(1).replace('.',',')+'/10'}</b><span>финансовая устойчивость</span></div><small>Оценки обновляются после отметок задач, записей в дневнике и финансовых операций.</small><button type="button" class="btn" data-goto="map">Открыть все сферы и цели</button>`;}
}
function renderMap(){
 const host=document.getElementById('lifeMapAreas');if(!host)return;
 const areas=LIFE_AREAS,selected=state.uiSettings?.selectedLifeArea||'';
 state.uiSettings ||= {};state.uiSettings.expandedLifeGoals ||= [];
 renderLifeMapWheel(selected);
 host.innerHTML=areas.map(area=>{
  const allAreaGoals=(state.branches||[]).filter(b=>areaForBranch(b)===area.id);
  const active=allAreaGoals.filter(b=>!b.archived&&!lifeBranchCompleted(b));
  const archived=allAreaGoals.filter(b=>!!b.archived||lifeBranchCompleted(b));
  const allItems=allAreaGoals.flatMap(b=>(b.items||[]).flatMap(it=>[it,...(it.subtasks||[])]));
  const completed=allItems.filter(x=>x.done).length,total=allItems.length;
  const score=Number(computedLifeScores().find(x=>x.id===area.id)?.score??5);
  const wishes=(state.wishes||[]).map((w,i)=>({w,i})).filter(x=>wishAreaFor(x.w)===area.id);
  const history=(state.wheelHistory||[]).filter(x=>x.scores&&x.scores[area.id]!=null).slice(-6);
  const goalsMarkup=active.map(branch=>{
   const done=(branch.items||[]).reduce((n,it)=>n+(it.done?1:0)+(it.subtasks||[]).filter(x=>x.done).length,0);
   const count=(branch.items||[]).reduce((n,it)=>n+1+(it.subtasks||[]).length,0),pct=count?Math.round(done/count*100):0;
   const open=state.uiSettings.expandedLifeGoals.includes(branch.id);
   const tasks=(branch.items||[]).map((item,i)=>'<label class="'+(item.done?'done':'')+'"><input type="checkbox" data-life-task="'+esc(branch.id)+':'+i+'" '+(item.done?'checked':'')+'><span>'+esc(item.title)+'</span></label>'+(item.subtasks||[]).map((sub,si)=>'<label class="'+(sub.done?'done':'')+'" style="padding-left:18px"><input type="checkbox" data-life-subtask="'+esc(branch.id)+':'+i+':'+si+'" '+(sub.done?'checked':'')+'><span>'+esc(typeof sub==='string'?sub:sub.title||'Подзадача')+'</span></label>').join('')).join('');
   return '<article class="life-area-goal"><div class="life-area-goal-top"><b>'+esc(branch.title.replace(/^.{1,3}/,''))+'</b><button type="button" class="goal-chevron-button '+(open?'expanded':'')+'" data-life-goal-toggle="'+esc(branch.id)+'" aria-expanded="'+String(open)+'" aria-label="Показать задачи">⌄</button></div><div class="life-area-meta">'+done+' из '+count+' шагов · '+pct+'%</div><div class="life-area-goal-progress"><i style="width:'+pct+'%"></i></div><div class="life-area-goal-tasks" data-life-goal-tasks="'+esc(branch.id)+'" '+(open?'':'hidden')+'>'+tasks+'<div class="life-goal-actions"><button type="button" data-life-goal-archive="'+esc(branch.id)+'">В архив</button><button type="button" data-life-goal-add-task="'+esc(branch.id)+'">＋ Задача</button></div></div></article>';
  }).join('')||'<div class="life-area-empty">Активных целей пока нет</div>';
  const archivedTaskRows=allAreaGoals.flatMap(b=>(b.items||[]).flatMap(it=>[...(it.done?['<div class="life-archive-row"><span>✓ '+esc(it.title)+' <small>· '+esc(b.title.replace(/^.{1,3}/,''))+'</small></span></div>']:[]),...(it.subtasks||[]).filter(sub=>sub.done).map(sub=>'<div class="life-archive-row"><span>✓ '+esc(sub.title||'Подзадача')+' <small>· '+esc(it.title)+'</small></span></div>')])).join('');
  const archiveMarkup=(archived.map(b=>'<div class="life-archive-row"><span>'+esc(b.title.replace(/^.{1,3}/,''))+'</span><button type="button" data-life-goal-restore="'+esc(b.id)+'">Вернуть</button></div>').join('')+archivedTaskRows)||'<p class="muted small">Завершённых или архивных целей пока нет.</p>';
  const wishMarkup=wishes.map(x=>'<div class="life-wish-row"><button type="button" data-life-open-wish="'+x.i+'">♡ '+esc(x.w)+'</button><select data-life-wish-area="'+x.i+'" aria-label="Сфера желания">'+areas.map(a=>'<option value="'+a.id+'" '+(wishAreaFor(x.w)===a.id?'selected':'')+'>'+a.name+'</option>').join('')+'</select><button type="button" class="life-wish-remove" data-life-wish-remove="'+x.i+'" aria-label="Удалить желание">×</button></div>').join('')||'<p class="muted small">Желаний в этой сфере пока нет.</p>';
  const historyMarkup=history.length?history.map(h=>'<div><time>'+esc(h.dateLabel||h.date||'')+'</time><b>'+Number(h.scores[area.id]).toFixed(1)+'/10</b></div>').join(''):'<p class="muted small">История оценок появится после изменения оценки.</p>';
  return '<section class="life-area-card" id="life-area-'+area.id+'" style="--area-color:'+area.color+'"><div class="life-area-head" data-life-area-select="'+area.id+'" role="button" tabindex="0"><span class="life-area-dot" style="background:'+area.color+'"></span><span class="life-area-head-main"><h3>'+area.name+'</h3><span class="life-area-meta">'+active.length+' активных целей · '+completed+'/'+total+' шагов выполнено</span></span><span class="life-area-score">'+score.toFixed(1)+'/10</span></div><div class="life-area-goals">'+goalsMarkup+'</div><div class="life-area-create"><button type="button" data-life-add="'+area.id+'">＋ Добавить цель в эту сферу</button></div><section class="life-area-inner"><h4>Желания · '+wishes.length+'</h4>'+wishMarkup+'<form class="life-add-wish" data-life-wish-form="'+area.id+'"><input name="wish" maxlength="160" placeholder="Добавить желание в эту сферу…" required><button type="submit">＋ Добавить</button></form></section><details class="life-area-inner life-area-archive"><summary>Архив и завершённые цели <span>'+archived.length+'</span></summary>'+archiveMarkup+'</details><details class="life-area-inner life-area-statistics"><summary>Статистика и история сферы</summary><div class="life-area-stats"><span><b>'+active.length+'</b> активных целей</span><span><b>'+wishes.length+'</b> желаний</span><span><b>'+completed+'</b> выполнено шагов</span><span><b>'+score.toFixed(1)+'/10</b> текущая оценка</span></div><div class="life-score-history">'+historyMarkup+'</div></details></section>';
 }).join('');
 host.querySelectorAll('[data-life-add]').forEach(btn=>btn.onclick=()=>openModal('branch',null,btn.dataset.lifeAdd));
 host.querySelectorAll('[data-life-goal-toggle]').forEach(btn=>btn.onclick=()=>{const id=btn.dataset.lifeGoalToggle,panel=btn.closest('.life-area-goal').querySelector('[data-life-goal-tasks]'),open=panel.hidden;panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));btn.classList.toggle('expanded',open);state.uiSettings.expandedLifeGoals=state.uiSettings.expandedLifeGoals.filter(x=>x!==id);if(open)state.uiSettings.expandedLifeGoals.push(id);save()});
 host.querySelectorAll('[data-life-task]').forEach(input=>input.onchange=()=>{const [id,i]=input.dataset.lifeTask.split(':'),b=state.branches.find(x=>x.id===id);if(!b?.items[+i])return;b.items[+i].done=input.checked;save();renderMap()});
 host.querySelectorAll('[data-life-subtask]').forEach(input=>input.onchange=()=>{const [id,i,j]=input.dataset.lifeSubtask.split(':'),sub=state.branches.find(x=>x.id===id)?.items[+i]?.subtasks?.[+j];if(!sub||typeof sub==='string')return;sub.done=input.checked;save();renderMap()});
 host.querySelectorAll('[data-life-goal-archive]').forEach(btn=>btn.onclick=()=>{const b=state.branches.find(x=>x.id===btn.dataset.lifeGoalArchive);if(b){b.archived=true;save();renderMap();renderOverview()}});
 host.querySelectorAll('[data-life-goal-restore]').forEach(btn=>btn.onclick=()=>{const b=state.branches.find(x=>x.id===btn.dataset.lifeGoalRestore);if(b){b.archived=false;b.items.forEach(it=>{it.done=false;(it.subtasks||[]).forEach(sub=>{sub.done=false})});save();renderMap();renderOverview()}});
 host.querySelectorAll('[data-life-goal-add-task]').forEach(btn=>btn.onclick=()=>{const b=state.branches.find(x=>x.id===btn.dataset.lifeGoalAddTask);if(!b)return;const title=prompt('Название новой задачи');if(!title?.trim())return;b.items.push({title:title.trim(),note:'',done:false,subtasks:[]});state.uiSettings.expandedLifeGoals=[...new Set([...(state.uiSettings.expandedLifeGoals||[]),b.id])];save();renderMap()});
 host.querySelectorAll('[data-life-wish-form]').forEach(form=>form.onsubmit=e=>{e.preventDefault();const input=form.elements.wish,w=input.value.trim();if(!w)return;state.wishes||=[];state.wishes.push(w);state.wishSphereMap||={};state.wishSphereMap[w]=form.dataset.lifeWishForm;save();renderMap();renderOverview()});
 host.querySelectorAll('[data-life-wish-area]').forEach(sel=>sel.onchange=()=>{const w=state.wishes[Number(sel.dataset.lifeWishArea)];if(!w)return;state.wishSphereMap||={};state.wishSphereMap[w]=sel.value;save();renderMap();renderOverview()});
 host.querySelectorAll('[data-life-wish-remove]').forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.lifeWishRemove),w=state.wishes[i];if(!w)return;if(!confirm('Удалить желание «'+w+'»?'))return;state.wishes.splice(i,1);if(state.wishSphereMap)delete state.wishSphereMap[w];delete state.wishPlans[w];save();renderMap();renderOverview()});
 host.querySelectorAll('[data-life-open-wish]').forEach(btn=>btn.onclick=()=>openWishPlan(Number(btn.dataset.lifeOpenWish)));
 host.querySelectorAll('[data-life-area-select]').forEach(el=>{const select=()=>{state.uiSettings.selectedLifeArea=el.dataset.lifeAreaSelect;renderLifeMapWheel(el.dataset.lifeAreaSelect);document.querySelectorAll('.life-area-card').forEach(c=>c.classList.toggle('selected',c.id==='life-area-'+el.dataset.lifeAreaSelect))};el.onclick=select;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}}});
 const wheel=document.getElementById('lifeMapWheel');if(wheel)wheel.onclick=e=>{const sector=e.target.closest('[data-life-sector]');if(!sector)return;const area=sector.dataset.lifeSector,point=wheel.createSVGPoint();point.x=e.clientX;point.y=e.clientY;const local=point.matrixTransform(wheel.getScreenCTM().inverse()),radius=Math.hypot(local.x-280,local.y-280);setLifeAreaScore(area,Math.max(1,Math.min(10,Math.round(radius/174*10))))};
 document.getElementById('addBranch').onclick=()=>openModal('branch');
}
function drawMap(){renderMap()}
function renderEvents(){
 const host=document.getElementById('eventsList');
 const count=document.getElementById('calendarCount');
 const events=Array.isArray(state.events)?state.events:[];
 if(count)count.textContent=events.length+' '+(events.length===1?'событие':events.length>=2&&events.length<=4?'события':'событий');
 if(!host)return;
 if(!events.length){host.innerHTML='<div class="empty-state muted">Пока нет событий. Добавь первое событие выше.</div>';return;}
 const rows=events.map((event,index)=>({event,index,stamp:Date.parse(event.start||event.date||'')||0})).sort((a,b)=>(a.stamp||Infinity)-(b.stamp||Infinity));
 host.innerHTML=rows.map(({event,index})=>{
  const dateValue=event.start||event.date||'';
  const dateLabel=dateValue?esc(dateValue.replace('T',' ')):'Дата не указана';
  const endLabel=event.end?' — '+esc(event.end.replace('T',' ')):'';
  const detail=event.detail||event.description||event.notes||'';
  return '<article class="calendar-event-row"><button type="button" class="calendar-event-open" data-open-event="'+index+'"><span class="calendar-event-date">'+dateLabel+endLabel+'</span><b>'+esc(event.title||'Событие')+'</b>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</button><button type="button" class="delete calendar-event-delete" data-delete-event="'+index+'" aria-label="Удалить событие">×</button></article>';
 }).join('');
 host.querySelectorAll('[data-delete-event]').forEach(button=>button.addEventListener('click',()=>{
  const index=Number(button.dataset.deleteEvent);if(!Number.isInteger(index)||!state.events[index])return;
  if(!confirm('Удалить это событие?'))return;
  state.events.splice(index,1);save();renderEvents();
 }));
}

function renderTransactions(){renderFinance()}
function currencyRate(code){return code==='RUB'?1:Number(cbrRates[code]||0)}
function rubValue(t){return Number(t.amount||0)*Number(t.rateToRub||1)}
function money(v){const code=financeDisplayCurrency||'RUB',rate=currencyRate(code),value=rate?Number(v)/rate:Number(v);return new Intl.NumberFormat('ru-RU',{style:'currency',currency:code,maximumFractionDigits:code==='VND'?0:2}).format(value)}
function transactionMoney(t){const code=t.currency||'RUB';return new Intl.NumberFormat('ru-RU',{style:'currency',currency:code,maximumFractionDigits:2}).format(Number(t.amount)||0)}
async function loadCBRRates(force=false){try{const cached=JSON.parse(localStorage.getItem('milanaCbrRates')||'null');if(!force&&cached&&Date.now()-cached.savedAt<6*60*60*1000){cbrRates=cached.rates;cbrRateDate=cached.date;updateRateUI();return}const res=await fetch('https://www.cbr-xml-daily.ru/daily_json.js',{cache:'no-store'});if(!res.ok)throw new Error('HTTP '+res.status);const data=await res.json(),rates={RUB:1};Object.entries(data.Valute||{}).forEach(([code,v])=>{rates[code]=Number(v.Value)/Number(v.Nominal)});cbrRates=rates;cbrRateDate=data.Date||data.Timestamp||'';setLocalStorageSafely('milanaCbrRates',JSON.stringify({rates,date:cbrRateDate,savedAt:Date.now()}));updateRateUI()}catch(e){const cached=JSON.parse(localStorage.getItem('milanaCbrRates')||'null');if(cached){cbrRates=cached.rates;cbrRateDate=cached.date;updateRateUI('Нет связи — показан последний сохранённый курс')}else{document.getElementById('cbrRateInfo').textContent='Не удалось загрузить курсы. Проверь интернет и попробуй ещё раз.';document.getElementById('cbrRateDate').textContent='Нет данных'}}}
function updateRateUI(message=''){const d=cbrRateDate?new Date(cbrRateDate).toLocaleDateString('ru-RU'):'дата неизвестна';document.getElementById('cbrRateDate').textContent='Курс на '+d;document.getElementById('cbrRateInfo').textContent=(message?message+' · ':'')+'Загружено валют: '+Object.keys(cbrRates).length+'. Курс указан в рублях за 1 единицу валюты.';const tx=document.getElementById('financeTransactionCurrency'),keep=tx.value;tx.innerHTML=Object.keys(cbrRates).sort().map(c=>'<option value="'+c+'">'+c+'</option>').join('');tx.value=cbrRates[keep]?keep:'RUB';updateTransactionRateInfo();document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;renderFinance()}
let transactionRateDate='',transactionRateForDate='';
function isoDateForRate(d){return d||new Date().toISOString().slice(0,10)}
function cbrArchiveUrl(date){const [y,m,day]=date.split('-');return 'https://www.cbr-xml-daily.ru/archive/'+y+'/'+m+'/'+day+'/daily_json.js'}
async function fetchRatesForOperationDate(date){
 const target=isoDateForRate(date),cacheKey='milanaCbrRates_'+target;
 try{const cached=JSON.parse(localStorage.getItem(cacheKey)||'null');if(cached?.rates&&cached?.date)return cached}catch(e){}
 // Архив зеркала содержит ежедневные публикации Банка России. В выходные и праздники берём последний опубликованный курс, действовавший на дату операции.
 for(let back=0;back<=7;back++){
  const d=new Date(target+'T12:00:00');d.setDate(d.getDate()-back);
  const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  try{
   const url=back===0&&target===new Date().toISOString().slice(0,10)?'https://www.cbr-xml-daily.ru/daily_json.js':cbrArchiveUrl(iso);
   const res=await fetch(url,{cache:'no-store'});if(!res.ok)continue;
   const data=await res.json(),rates={RUB:1};
   Object.entries(data.Valute||{}).forEach(([code,v])=>{rates[code]=Number(v.Value)/Number(v.Nominal)});
   if(Object.keys(rates).length>1){const result={rates,date:data.Date||data.Timestamp||iso};setLocalStorageSafely(cacheKey,JSON.stringify(result));return result}
  }catch(e){}
 }
 throw new Error('Курс ЦБ на выбранную дату недоступен');
}
function updateTransactionRateInfo(){
 const code=document.getElementById('financeTransactionCurrency').value,rate=currencyRate(code);
 const amount=Number(document.getElementById('financeAmount').value)||0;
 const d=transactionRateDate||cbrRateDate;
 const dateLabel=d?new Date(d).toLocaleDateString('ru-RU'):'дата не определена';
 const rateLabel=code==='RUB'?'1 RUB = 1 RUB':rate?'Курс ЦБ: 1 '+code+' = '+rate.toLocaleString('ru-RU',{maximumFractionDigits:6})+' ₽':'Курс пока недоступен. Обнови данные.';
 const equivalent=rate&&amount>0?' · Эквивалент: '+(amount*rate).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽':'';
 document.getElementById('transactionRateInfo').textContent=rateLabel+(code==='RUB'?'':' · дата курса '+dateLabel)+equivalent;
}
async function refreshOperationDateRate(convertAmount=true){
 const date=document.getElementById('financeDate').value||new Date().toISOString().slice(0,10);
 const field=document.getElementById('financeAmount'),code=document.getElementById('financeTransactionCurrency').value;
 const oldRate=currencyRate(code),oldAmount=Number(field.value);
 document.getElementById('transactionRateInfo').textContent='Загружаю курс ЦБ на дату операции…';
 try{
  const result=await fetchRatesForOperationDate(date);
  cbrRates=result.rates;transactionRateDate=result.date;transactionRateForDate=date;
  const newRate=currencyRate(code);
  if(convertAmount&&oldAmount>0&&oldRate>0&&newRate>0)field.value=(oldAmount*oldRate/newRate).toFixed(2);
  lastTransactionCurrency=code;updateTransactionRateInfo();
 }catch(err){transactionRateForDate='';document.getElementById('transactionRateInfo').textContent='Не удалось получить курс ЦБ на выбранную дату. Сумма не пересчитана.'}
}
document.getElementById('financeTransactionCurrency').onchange=async e=>{
 const next=e.target.value,field=document.getElementById('financeAmount'),amount=Number(field.value),date=document.getElementById('financeDate').value||new Date().toISOString().slice(0,10),previous=lastTransactionCurrency;
 document.getElementById('transactionRateInfo').textContent='Пересчитываю сумму по курсу ЦБ…';
 try{
  let rates=cbrRates,rateDate=transactionRateDate;
  if(transactionRateForDate!==date){const result=await fetchRatesForOperationDate(date);rates=result.rates;rateDate=result.date}
  const oldRate=previous==='RUB'?1:Number(rates[previous]||0),newRate=next==='RUB'?1:Number(rates[next]||0);
  cbrRates=rates;transactionRateDate=rateDate;transactionRateForDate=date;
  if(amount>0&&oldRate>0&&newRate>0)field.value=(amount*oldRate/newRate).toFixed(2);
  else if(amount>0){document.getElementById('transactionRateInfo').textContent='Нет курса для пересчёта '+previous+' → '+next+'. Сумма не изменена.';lastTransactionCurrency=next;return}
  lastTransactionCurrency=next;updateTransactionRateInfo();
 }catch(err){transactionRateForDate='';lastTransactionCurrency=next;document.getElementById('transactionRateInfo').textContent='Не удалось загрузить курс на выбранную дату. Сумма пока не пересчитана.'}
};
document.getElementById('financeDate').addEventListener('change',()=>refreshOperationDateRate(false));
document.getElementById('financeAmount').addEventListener('input',updateTransactionRateInfo);
document.getElementById('financeDisplayCurrency').onchange=e=>{financeDisplayCurrency=e.target.value;state.financeConfig.displayCurrency=financeDisplayCurrency;document.getElementById('financeBaseCurrency').textContent='Итоги в '+financeDisplayCurrency;document.getElementById('savingsCurrencyLabel').textContent=financeDisplayCurrency;save();renderFinance()};
document.getElementById('refreshCBR').onclick=()=>loadCBRRates(true);
document.getElementById('toggleFinancePrivacy').onclick=()=>{const page=document.getElementById('page-finance');const hidden=page.classList.toggle('privacy-on');document.getElementById('toggleFinancePrivacy').textContent=hidden?'Показать суммы':'Скрыть суммы';state.uiSettings ||= {};state.uiSettings.financePrivacy=hidden;save()};

function financePeriod(){return {year:document.getElementById('financeYear').value,month:document.getElementById('financeMonth').value}}
function financeExpenseCategories(){return state.financeConfig.expenseCategories||FINANCE_EXPENSE_CATEGORIES}function financeIncomeCategories(){return state.financeConfig.incomeCategories||FINANCE_INCOME_CATEGORIES}
function financeOptions(){const type=document.getElementById('financeType').value,arr=type==='income'?financeIncomeCategories():financeExpenseCategories(),sel=document.getElementById('financeCategory'),prev=sel.value;sel.innerHTML=arr.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');if(arr.includes(prev))sel.value=prev}
function renderAnnualDetail(h){if(h.year===2026){const exp=FINANCE_2026_EXPENSES.filter(x=>Number(x[2])!==0).map(x=>({type:'Расход',name:x[0],months:x[1],total:x[2],comment:Number(x[3])>0?'В исходной таблице отмечена разовая покупка; отдельный комментарий не перенесён.':'Комментарий не добавлен.'}));const inc=FINANCE_2026_INCOME.filter(x=>Number(x[2])!==0).map(x=>({type:'Доход',name:x[0],months:x[1],total:x[2],comment:'Комментарий не добавлен.'}));const rows=inc.concat(exp);return '<div class="finance-detail-box"><b>Детализация 2026 по категориям</b><p>Это перенесённые сводные суммы по категориям и месяцам, а не список отдельных покупок и поступлений.</p><table><thead><tr><th>Тип</th><th>Категория</th><th>Сумма за год</th><th>Комментарий</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+x.type+'</td><td>'+esc(x.name)+'</td><td>'+money(x.total)+'</td><td class="detail-comment">'+esc(x.comment)+'</td></tr>').join('')+'</tbody></table><b>Помесячные суммы</b><div style="overflow:auto"><table><thead><tr><th>Категория</th>'+['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'].map(m=>'<th>'+m+'</th>').join('')+'</tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.name)+'</td>'+x.months.map(v=>'<td>'+((Number(v)||0)?money(v):'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></div>';}return '<div class="finance-detail-box"><b>Годовой итог '+h.year+'</b><table><thead><tr><th>Тип</th><th>Сумма</th><th>Комментарий</th></tr></thead><tbody><tr><td>Доходы за год</td><td>'+money(h.income)+'</td><td class="detail-comment">В доступном переносе исходной таблицы сохранён только годовой итог. Построчная расшифровка и комментарии за этот год отсутствуют.</td></tr><tr><td>Расходы за год</td><td>'+money(h.expense)+'</td><td class="detail-comment">В доступном переносе исходной таблицы сохранён только годовой итог. Построчная расшифровка и комментарии за этот год отсутствуют.</td></tr></tbody></table></div>';}
function renderSavings(){
 const pots=state.financeConfig.savingsPots||[],sel=document.getElementById('savingsPotSelect'),keep=sel.value;
 sel.innerHTML=pots.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('');if(pots.some(p=>p.id===keep))sel.value=keep;
 document.getElementById('savingsPots').innerHTML=pots.length?pots.map(p=>'<div class="card"><div class="card-title"><h3>'+esc(p.name)+'</h3><button class="finance-delete" data-savings-delete="'+esc(p.id)+'" title="Удалить копилку">×</button></div><div class="big-number finance-money">'+money(p.balance||0)+'</div><div class="muted small">Отложено · не входит в доступный остаток</div></div>').join(''):'<p class="muted small">Пока нет копилок. Создай первую — например, «Подушка безопасности».</p>';
 document.querySelectorAll('[data-savings-delete]').forEach(b=>b.onclick=()=>{const p=state.financeConfig.savingsPots.find(x=>x.id===b.dataset.savingsDelete);if(!p)return;if(Number(p.balance||0)>0){toast('Сначала верни деньги из копилки');return}if(confirm('Удалить копилку «'+p.name+'»?')){state.financeConfig.savingsPots=state.financeConfig.savingsPots.filter(x=>x.id!==p.id);save();renderSavings()}});
 const moves=state.financeConfig.savingsMoves||[];document.getElementById('savingsHistory').innerHTML=moves.length?'<h3 style="font-size:14px">История перемещений</h3>'+moves.slice().reverse().slice(0,12).map(m=>'<div class="metric-row"><span>'+esc(m.date)+' · '+esc(m.potName)+' · '+(m.action==='deposit'?'Отложено':'Возвращено')+'</span><b>'+money(m.rubAmount)+'</b></div>').join(''):'<p class="muted small">Здесь появится история пополнений и снятий.</p>';
 const year=String(document.getElementById('financeYear').value),baseline=financeYearBaseline(year),opening=baseline.openingBalance,baseIncome=baseline.income,baseExpense=baseline.expense,yearOps=(state.transactions||[]).filter(t=>(t.date||'').startsWith(year+'-')),allFunds=opening+baseIncome-baseExpense+yearOps.reduce((sum,t)=>sum+((t.type==='income'||t.kind==='Доход')?1:-1)*rubValue(t),0),saved=pots.reduce((sum,p)=>sum+Number(p.balance||0),0),free=allFunds-saved;
 document.getElementById('savingsTotalSummary').innerHTML='<div class="savings-total-head"><span>Все средства</span><strong>'+money(allFunds)+'</strong></div><div class="savings-total-lines"><div><span>Свободный остаток</span><b>'+money(free)+'</b></div><div><span>Во всех копилках</span><b>'+money(saved)+'</b></div></div><p class="muted small">Общий капитал = свободный остаток + все накопления. Переводы между ними не меняют общую сумму.</p>';
}
document.getElementById('addSavingsPot').onclick=()=>{const name=document.getElementById('savingsName').value.trim();if(!name){toast('Укажи название копилки');return}const pot={id:'pot'+Date.now(),name,balance:0};state.financeConfig.savingsPots.push(pot);if(!save()){state.financeConfig.savingsPots=state.financeConfig.savingsPots.filter(p=>p.id!==pot.id);return}document.getElementById('savingsName').value='';renderSavings();toast('Копилка сохранена')};
document.getElementById('moveSavings').onclick=()=>{const pot=state.financeConfig.savingsPots.find(p=>p.id===document.getElementById('savingsPotSelect').value),amount=Number(document.getElementById('savingsAmount').value),action=document.getElementById('savingsAction').value,rate=currencyRate(financeDisplayCurrency);if(!pot){toast('Сначала создай копилку');return}if(!(amount>0)||!rate){toast('Проверь сумму и курс валюты');return}const rubAmount=amount*rate,currentYear=String(new Date().getFullYear()),baseline=financeYearBaseline(currentYear),baseFree=baseline.openingBalance+baseline.income-baseline.expense,currentOps=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(currentYear+'-')),available=baseFree+currentOps.reduce((sum,t)=>sum+((t.type==='income'||t.kind==='Доход')?1:-1)*rubValue(t),0)-(state.financeConfig.savingsPots||[]).reduce((sum,p)=>sum+Number(p.balance||0),0);if(action==='deposit'&&rubAmount>available){toast('Недостаточно свободных средств для такого перевода');return}if(action==='withdraw'&&rubAmount>Number(pot.balance||0)){toast('В копилке недостаточно средств');return}const oldBalance=Number(pot.balance||0),move={id:'sm'+Date.now(),potId:pot.id,potName:pot.name,action,amount,currency:financeDisplayCurrency,rubAmount,date:new Date().toLocaleDateString('ru-RU')};pot.balance=oldBalance+(action==='deposit'?rubAmount:-rubAmount);state.financeConfig.savingsMoves.push(move);if(!save()){pot.balance=oldBalance;state.financeConfig.savingsMoves=state.financeConfig.savingsMoves.filter(m=>m.id!==move.id);return}document.getElementById('savingsAmount').value='';renderFinance();toast(action==='deposit'?'Пополнение копилки сохранено':'Снятие из копилки сохранено')};
function renderEditableCategories(){
 const render=(kind,items)=>items.map((name,i)=>'<div class="finance-cat-row"><span>'+esc(name)+'</span><span class="finance-cat-actions"><button type="button" data-cat-edit="'+kind+'" data-cat-index="'+i+'" aria-label="Переименовать">✎</button><button type="button" data-cat-delete="'+kind+'" data-cat-index="'+i+'" aria-label="Удалить">×</button></span></div>').join('');
 document.getElementById('expenseCategoryList').innerHTML=render('expense',financeExpenseCategories());
 document.getElementById('incomeCategoryList').innerHTML=render('income',financeIncomeCategories());
 document.querySelectorAll('[data-cat-edit]').forEach(btn=>btn.onclick=()=>{const kind=btn.dataset.catEdit,key=kind==='income'?'incomeCategories':'expenseCategories',base=kind==='income'?FINANCE_INCOME_CATEGORIES:FINANCE_EXPENSE_CATEGORIES,arr=[...(state.financeConfig[key]||base)],i=Number(btn.dataset.catIndex),next=prompt('Новое название категории',arr[i]);if(next===null)return;const value=next.trim();if(!value){toast('Название не может быть пустым');return}if(arr.some((x,j)=>j!==i&&x.toLowerCase()===value.toLowerCase())){toast('Такая категория уже есть');return}arr[i]=value;state.financeConfig[key]=arr;save();renderEditableCategories();financeOptions()});
 document.querySelectorAll('[data-cat-delete]').forEach(btn=>btn.onclick=()=>{const kind=btn.dataset.catDelete,key=kind==='income'?'incomeCategories':'expenseCategories',base=kind==='income'?FINANCE_INCOME_CATEGORIES:FINANCE_EXPENSE_CATEGORIES,arr=[...(state.financeConfig[key]||base)],i=Number(btn.dataset.catIndex);if(!confirm('Убрать категорию «'+arr[i]+'» из списка? Старые операции останутся в истории.'))return;arr.splice(i,1);state.financeConfig[key]=arr;save();renderEditableCategories();financeOptions()});
}
function addFinanceCategory(kind){const name=prompt('Название новой категории');if(name===null)return;const value=name.trim();if(!value){toast('Введи название категории');return}const key=kind==='income'?'incomeCategories':'expenseCategories',base=kind==='income'?FINANCE_INCOME_CATEGORIES:FINANCE_EXPENSE_CATEGORIES,arr=[...(state.financeConfig[key]||base)];if(arr.some(x=>x.toLowerCase()===value.toLowerCase())){toast('Такая категория уже есть');return}arr.push(value);state.financeConfig[key]=arr;save();renderEditableCategories();financeOptions()}
document.getElementById('addExpenseCategory').onclick=()=>addFinanceCategory('expense');
document.getElementById('addIncomeCategory').onclick=()=>addFinanceCategory('income');
function isInternalSavingsTransfer(t){return !!(t&&(t.isSavingsTransfer||t.internalTransfer||t.type==='savings_transfer'||t.kind==='Перевод в копилку'||t.category==='Перевод в копилку'||t.category==='Пополнение копилки'));}
function renderFinance(){
 const {year,month}=financePeriod(),items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'+month)).sort((a,b)=>a.date.localeCompare(b.date));
 const income=items.filter(t=>t.type==='income'||t.kind==='Доход').reduce((s,t)=>s+rubValue(t),0),expense=items.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((s,t)=>s+rubValue(t),0);
 const yearItems=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'));
 const baseline=financeYearBaseline(year),baseYearIncome=baseline.income,baseYearExpense=baseline.expense;
 const yearIncome=baseYearIncome+yearItems.filter(t=>t.type==='income'||t.kind==='Доход').reduce((s,t)=>s+rubValue(t),0),yearExpense=baseYearExpense+yearItems.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((s,t)=>s+rubValue(t),0);
 const opening=baseline.openingBalance,savingsTotal=(state.financeConfig?.savingsPots||[]).reduce((sum,p)=>sum+Number(p.balance||0),0),currentBalance=opening+yearIncome-yearExpense-savingsTotal;
 if(document.getElementById('financeOpening'))document.getElementById('financeOpening').textContent=money(opening);document.getElementById('financeIncome').textContent=money(income);document.getElementById('financeExpense').textContent=money(expense);document.getElementById('financeBalance').textContent=money(currentBalance);
 document.getElementById('monthIncome').textContent=money(income);document.getElementById('monthExpense').textContent=money(expense);document.getElementById('monthNet').textContent=money(income-expense);
 document.getElementById('financePeriodLabel').textContent=document.getElementById('financeMonth').selectedOptions[0].text+' '+year;
 document.getElementById('financeMonthHint').textContent=`За весь ${year} год внесено: доходы ${money(yearIncome)}, расходы ${money(yearExpense)}.`;
 const max=Math.max(income,expense,1);document.getElementById('financeExpenseBar').style.width=Math.min(100,expense/max*100)+'%';
 const catTotals={},incomeCatTotals={};items.filter(t=>t.type!=='income'&&t.kind!=='Доход').forEach(t=>catTotals[t.category]=(catTotals[t.category]||0)+rubValue(t));items.filter(t=>t.type==='income'||t.kind==='Доход').forEach(t=>incomeCatTotals[t.category]=(incomeCatTotals[t.category]||0)+rubValue(t));
 const catRoot=document.getElementById('financeCategoryTotals'),catRows=Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);catRoot.innerHTML=catRows.length?catRows.map(([c,v])=>`<div class="finance-cat-row"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join(''):'<span class="muted small">В этом месяце пока нет расходов.</span>';
 const incRoot=document.getElementById('financeIncomeCategoryTotals'),incRows=Object.entries(incomeCatTotals).sort((a,b)=>b[1]-a[1]);incRoot.innerHTML=incRows.length?incRows.map(([c,v])=>`<div class="finance-cat-row"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join(''):'<span class="muted small">В этом месяце пока нет доходов.</span>';
 document.getElementById('financeOperationCount').textContent=items.length+' записей';
 document.getElementById('financeOperations').innerHTML=items.length?items.map(t=>'<tr class="finance-expandable" data-operation-toggle="'+esc(t.id)+'" tabindex="0" role="button" aria-expanded="false"><td>'+esc(t.date)+'</td><td class="'+(t.type==='income'?'finance-type-income':'finance-type-expense')+'">'+(t.type==='income'?'Доход':'Расход')+'</td><td><button class="finance-expand-toggle" type="button"><span class="chevron">›</span>'+esc(t.category||t.title)+' <span class="finance-row-hint">Подробнее</span></button></td><td>'+(t.comment?'Комментарий':'Открыть детали')+'</td><td><b>'+transactionMoney(t)+'</b><small>≈ '+money(rubValue(t))+'</small></td><td><button class="finance-delete" data-finance-delete="'+esc(t.id)+'" title="Удалить операцию">×</button></td></tr><tr class="finance-detail-row" data-operation-detail="'+esc(t.id)+'" hidden><td colspan="6"><div class="finance-detail-box"><b>Комментарий к операции</b><p>'+esc(t.comment||'Комментарий не добавлен.')+'</p><p>Категория: '+esc(t.category||t.title||'—')+' · Валюта: '+esc(t.currency||'RUB')+' · Курс зафиксирован: '+esc(t.rateDate||'не указан')+'</p><p>Сумма в валюте операции: '+transactionMoney(t)+' · Эквивалент: '+money(rubValue(t))+'</p></div></td></tr>').join(''):'<tr><td colspan="6" class="muted">Операций за выбранный месяц пока нет.</td></tr>';
document.querySelectorAll('[data-operation-toggle]').forEach(row=>{const toggle=()=>{const id=row.dataset.operationToggle,detail=document.querySelector('[data-operation-detail="'+CSS.escape(id)+'"]'),open=row.getAttribute('aria-expanded')==='true';row.setAttribute('aria-expanded',String(!open));detail.hidden=open;row.querySelector('.finance-row-hint').textContent=open?'Подробнее':'Скрыть'};row.addEventListener('click',e=>{if(e.target.closest('[data-finance-delete]'))return;toggle()});row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
document.querySelectorAll('[data-finance-delete]').forEach(b=>b.onclick=()=>{if(confirm('Удалить эту финансовую операцию?')){state.transactions=state.transactions.filter(t=>t.id!==b.dataset.financeDelete);save();renderFinance()}});
 document.getElementById('financeHistory').innerHTML=[...FINANCE_HISTORY].sort((a,b)=>b.year-a.year).map(h=>'<tr class="finance-expandable" data-year-toggle="'+h.year+'" tabindex="0" role="button" aria-expanded="false"><td><button class="finance-expand-toggle" type="button"><span class="chevron">›</span><b>'+h.year+'</b><span class="finance-row-hint">Открыть детализацию</span></button></td><td>'+money(h.opening)+'</td><td>'+money(h.income)+'</td><td>'+money(h.expense)+'</td><td><b>'+money(h.closing)+'</b></td></tr><tr class="finance-detail-row" data-year-detail="'+h.year+'" hidden><td colspan="5">'+renderAnnualDetail(h)+'</td></tr>').join('');
document.querySelectorAll('[data-year-toggle]').forEach(row=>{const toggle=()=>{const year=row.dataset.yearToggle,detail=document.querySelector('[data-year-detail="'+year+'"]'),open=row.getAttribute('aria-expanded')==='true';row.setAttribute('aria-expanded',String(!open));detail.hidden=open;row.querySelector('.finance-row-hint').textContent=open?'Открыть детализацию':'Скрыть детализацию'};row.addEventListener('click',()=>toggle());row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
 renderSavings();
 renderEditableCategories();
}

function renderNotes(){document.getElementById('notesList').innerHTML=state.notes.map((n,i)=>`<div class="list-row"><span>${esc(n.text)}<small>${esc(n.date)}</small></span><button class="delete" data-note="${i}">×</button></div>`).join('');document.querySelectorAll('[data-note]').forEach(x=>x.onclick=()=>{state.notes.splice(+x.dataset.note,1);save();renderNotes()})}
function openEventDetail(index){
 const event=state.events?.[index];if(!event)return;
 const modal=document.getElementById('eventDetailModal');if(modal.parentElement!==document.body)document.body.appendChild(modal);
 document.getElementById('eventDetailTitle').textContent=event.title||'Событие';
 const date=event.date||event.start||event.startDate||'Дата не указана',end=event.end||event.endDate||'';
 document.getElementById('eventDetailDate').textContent='Дата: '+date+(end?' — '+end:'');
 document.getElementById('eventDetailDescription').textContent=event.detail||event.description||event.notes||'Подробности не добавлены.';
 const extra=[];if(event.location)extra.push('Место: '+event.location);if(event.reminder)extra.push('Напоминание: '+event.reminder);if(event.target)extra.push('Календарь: '+event.target);
 document.getElementById('eventDetailExtra').textContent=extra.join(' · ');
 modal.classList.add('show');modal.style.display='flex';modal.style.zIndex='99999';document.body.style.overflow='hidden';
}
function closeEventDetail(){const modal=document.getElementById('eventDetailModal');modal.classList.remove('show');modal.style.display='none';document.body.style.overflow='';}
let activeWishName=null;
function wishStarterSteps(wish){
 const t=String(wish||'').toLowerCase();
 if(/владивосток|дом|квартир|жиль/.test(t))return ['Определить желаемый район, тип и параметры жилья','Изучить цены и подходящие варианты','Рассчитать первоначальный взнос и комфортный платёж','Составить финансовый план покупки','Подготовить документы и выбрать способ покупки'];
 if(/вьетнам|камбодж|таиланд|ази|зимовк|путешеств|поездк/.test(t))return ['Определить даты, длительность и маршрут поездки','Составить бюджет: перелёты, жильё, транспорт и расходы','Проверить правила въезда, визы и сроки пребывания','Подобрать и сравнить билеты и жильё','Подготовить документы, страховку и резерв денег'];
 if(/студи|дизайн|карточк|шаблон|маркетплейс|работ/.test(t))return ['Определить услуги и конкретного клиента','Собрать 3–5 сильных работ в портфолио','Подготовить описание услуг и стоимость','Оформить площадки и каналы для поиска клиентов','Отправить первые предложения и получить обратную связь'];
 if(/финанс|доход|свобод/.test(t))return ['Определить желаемую сумму и срок','Зафиксировать текущие доходы и обязательные расходы','Выбрать 1–2 реалистичных источника роста дохода','Составить ежемесячный план накоплений','Раз в месяц проверять прогресс и корректировать план'];
 return ['Сформулировать, как будет выглядеть достигнутая цель','Определить срок и необходимые ресурсы','Разбить цель на конкретные небольшие действия','Выполнить первый шаг','Проверить результат и обновить план'];
}
function openWishPlan(index){
 const wish=state.wishes[index];if(typeof wish!=='string')return;
 const modal=document.getElementById('wishPlanModal');if(!modal)return;
 if(modal.parentElement!==document.body)document.body.appendChild(modal);
 activeWishName=wish;state.wishPlans||={};
 if(!Array.isArray(state.wishPlans[wish])){state.wishPlans[wish]=wishStarterSteps(wish).map(text=>({text,done:false}));save()}
 document.getElementById('wishPlanTitle').textContent=wish;
 renderWishPlan();
 modal.classList.add('show');modal.style.display='flex';modal.style.visibility='visible';modal.style.opacity='1';modal.style.zIndex='99999';
 document.body.style.overflow='hidden';
}
function closeWishPlan(){const modal=document.getElementById('wishPlanModal');modal.classList.remove('show');modal.style.display='none';modal.style.visibility='';modal.style.opacity='';modal.style.zIndex='';document.body.style.overflow='';activeWishName=null;renderWishes();renderOverview()}
function renderWishPlan(){
 const steps=state.wishPlans?.[activeWishName]||[],done=steps.filter(x=>x.done).length,pct=steps.length?Math.round(done/steps.length*100):0;
 document.getElementById('wishPlanPercent').textContent=pct+'%';
 document.getElementById('wishPlanCount').textContent=done+' из '+steps.length+' шагов';
 document.getElementById('wishPlanBar').style.width=pct+'%';
 document.getElementById('wishPlanList').innerHTML=steps.length?steps.map((step,i)=>'<div class="wish-plan-step '+(step.done?'done':'')+'"><input type="checkbox" data-wish-step="'+i+'" '+(step.done?'checked':'')+' aria-label="Отметить шаг выполненным"><span class="wish-plan-step-text">'+esc(step.text)+'</span><button type="button" class="wish-plan-step-remove" data-remove-wish-step="'+i+'" aria-label="Удалить шаг">×</button></div>').join(''):'<div class="wish-plan-empty">План пока пуст. Добавь первый шаг к исполнению желания ниже.</div>';
 document.querySelectorAll('[data-wish-step]').forEach(el=>el.onchange=()=>{const step=state.wishPlans[activeWishName]?.[+el.dataset.wishStep];if(!step)return;step.done=el.checked;save();renderWishPlan()});
 document.querySelectorAll('[data-remove-wish-step]').forEach(el=>el.onclick=()=>{state.wishPlans[activeWishName].splice(+el.dataset.removeWishStep,1);save();renderWishPlan()});
}
function addWishPlanStep(text){const v=String(text||'').trim();if(!v||!activeWishName)return;state.wishPlans[activeWishName]||=[];state.wishPlans[activeWishName].push({text:v,done:false});save();renderWishPlan()}
function renderWishes(){document.getElementById('wishesList').innerHTML=state.wishes.map((w,i)=>{const p=state.wishPlans[w]||[],done=p.filter(x=>x.done).length,pct=p.length?Math.round(done/p.length*100):0;return `<div class="wish-full-row"><button type="button" class="wish-open-row" data-open-wish="${i}"><span class="wish-row-heart">♡</span><span class="wish-row-main"><b>${esc(w)}</b><small>${p.length?`${done} из ${p.length} шагов · ${pct}%`:'План реализации ещё не создан'}</small>${p.length?`<span class="wish-row-progress"><i style="width:${pct}%"></i></span>`:''}</span><span class="wish-row-chevron">›</span></button><button class="delete" data-wish="${i}" aria-label="Удалить желание">×</button></div>`}).join('')||'<p class="muted small">Пока нет желаний. Добавь первое выше.</p>';document.querySelectorAll('[data-wish]').forEach(x=>x.onclick=()=>{const w=state.wishes[+x.dataset.wish];if(confirm('Удалить желание и его план реализации?')){state.wishes.splice(+x.dataset.wish,1);delete state.wishPlans[w];save();renderWishes();renderOverview()}});document.querySelectorAll('[data-open-wish]').forEach(x=>{x.onclick=e=>{e.preventDefault();e.stopPropagation();openWishPlan(Number(x.dataset.openWish))}})}
const WHEEL_SPHERES=LIFE_AREAS;
function renderWheel(updateControls=true){
 state.wheelScores ||= {};
 const svg=document.getElementById('lifeWheel');
 const list=document.getElementById('sphereList');
 if(!svg||!list)return;
 const cx=260,cy=260,R=164;
 const angles=WHEEL_SPHERES.map((_,i)=>-Math.PI/2+i*Math.PI/4);
 const pt=(r,a)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r];
 const vals=WHEEL_SPHERES.map(sp=>Math.max(1,Math.min(10,Number(state.wheelScores[sp.id]??5))));
 let h='';
 WHEEL_SPHERES.forEach((sp,i)=>{
  const a=angles[i],p1=pt(R,a-Math.PI/8),p2=pt(R,a+Math.PI/8);
  h+=`<path data-wheel-index="${i}" d="M ${cx} ${cy} L ${p1[0]} ${p1[1]} A ${R} ${R} 0 0 1 ${p2[0]} ${p2[1]} Z" fill="${sp.color}" fill-opacity=".32" stroke="#fffaf6" stroke-width="2" style="cursor:pointer"><title>${sp.name}: ${vals[i]}/10 — нажми, чтобы оценить</title></path>`;
 });
 for(let n=1;n<=10;n++)h+=`<circle cx="${cx}" cy="${cy}" r="${R*n/10}" fill="none" stroke="#bfa9a1" stroke-opacity="${n===10?'.9':'.48'}" stroke-width="${n===10?1.8:1}" pointer-events="none"/>`;
 angles.forEach(a=>{const p=pt(R,a);h+=`<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#bfa9a1" stroke-opacity=".7" stroke-width="1" pointer-events="none"/>`});
 const poly=vals.map((v,i)=>pt(R*v/10,angles[i]));
 h+=`<polygon points="${poly.map(p=>p.join(',')).join(' ')}" fill="#b77e83" fill-opacity=".36" stroke="#a96f75" stroke-width="3" stroke-linejoin="round" pointer-events="none"/>`;
 poly.forEach((p,i)=>h+=`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${WHEEL_SPHERES[i].color}" stroke="#fffaf6" stroke-width="2.5" pointer-events="none"/>`);
 WHEEL_SPHERES.forEach((sp,i)=>{const p=pt(R+48,angles[i]);h+=`<text x="${p[0]}" y="${p[1]}" text-anchor="middle" dominant-baseline="middle" class="wheel-label" pointer-events="none">${sp.short}</text>`});
 h+=`<circle cx="${cx}" cy="${cy}" r="23" fill="#fffaf6" stroke="#d9bdb5" stroke-width="1.5" pointer-events="none"/><text x="${cx}" y="${cy+4}" text-anchor="middle" class="wheel-center" pointer-events="none">Я</text>`;
 svg.innerHTML=h;
 const avg=vals.reduce((a,b)=>a+b,0)/vals.length;
 const average=document.getElementById('wheelAverage');if(average)average.textContent=avg.toFixed(1).replace('.',',')+'/10';
 const label=document.getElementById('wheelBalanceLabel');if(label)label.textContent=avg>=8?'Хороший баланс':avg>=6?'Есть точки роста':avg>=4?'Нужна поддержка сфер':'Время уделить себе внимание';
 if(updateControls){
  list.innerHTML=WHEEL_SPHERES.map((sp,i)=>{const v=vals[i];return `<div class="sphere-row" style="--sphere-color:${sp.color}"><div class="sphere-row-top"><span class="sphere-dot" style="background:${sp.color}"></span><b>${sp.name}</b><output data-sphere-value="${sp.id}">${v}/10</output></div><div class="sphere-score-buttons" role="group" aria-label="Оценка сферы ${sp.name} от 1 до 10">${Array.from({length:10},(_,n)=>`<button type="button" data-sphere-pick="${sp.id}" data-score="${n+1}" class="${v===n+1?'active':''}" aria-pressed="${v===n+1}" aria-label="${n+1} из 10">${n+1}</button>`).join('')}</div><div class="sphere-range-wrap"><span>1</span><input type="range" min="1" max="10" step="1" value="${v}" data-sphere-score="${sp.id}" style="--sphere-color:${sp.color}" aria-label="Оценка сферы ${sp.name}"><span>10</span></div><div class="sphere-hint">${v<=3?'Сфера требует внимания':v<=6?'Есть пространство для улучшений':v<=8?'В целом устраивает':'Сейчас это твоя сильная сторона'}</div></div>`}).join('');
 }
}
function setWheelScore(id,value){setLifeAreaScore(id,value)}

document.getElementById('sphereList')?.addEventListener('input',e=>{
 const input=e.target.closest('[data-sphere-score]');if(input)setWheelScore(input.dataset.sphereScore,input.value);
});
document.getElementById('sphereList')?.addEventListener('click',e=>{
 const button=e.target.closest('[data-sphere-pick]');if(button)setWheelScore(button.dataset.spherePick,button.dataset.score);
});
document.getElementById('lifeWheel')?.addEventListener('click',e=>{
 const sector=e.target.closest('[data-wheel-index]');if(!sector)return;
 const i=Number(sector.dataset.wheelIndex),sp=WHEEL_SPHERES[i];if(!sp)return;
 const svg=sector.ownerSVGElement,point=svg.createSVGPoint();point.x=e.clientX;point.y=e.clientY;
 const local=point.matrixTransform(svg.getScreenCTM().inverse());
 const radius=Math.hypot(local.x-260,local.y-260);
 setWheelScore(sp.id,Math.max(1,Math.min(10,Math.round(radius/164*10))));
});
function renderJournal(){const d=new Date();document.getElementById('journalToday').textContent=d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});renderWheel();document.getElementById('journalList').innerHTML=state.journal.length?[...state.journal].reverse().map(j=>`<article class="journal-entry"><div class="journal-entry-top"><b>${esc(j.mood||'Запись')}</b><time>${esc(j.date||'')}</time></div><div class="journal-entry-meta">${j.energy?'Энергия: '+esc(j.energy)+'/10':''}</div><p>${esc(j.text||'')}</p></article>`).join(''):'<div class="journal-empty">Пока нет записей. Напиши первую.</div>'
 renderLifeWheelHistory();
}
function renderStats(){const total=allItems().length;document.getElementById('statTotal').textContent=total+' задач';document.getElementById('branchStats').innerHTML=state.branches.map(b=>`<div class="metric-row"><span>${esc(b.title)}</span><b>${pct(b)}%</b></div><div class="progress"><i style="width:${pct(b)}%;background:${b.color}"></i></div>`).join('<div style="height:12px"></div>')}
function renderArchive(){const done=allItems().filter(x=>x.done);document.getElementById('archiveList').innerHTML=done.length?done.map(x=>`<div class="list-row"><span><b>${esc(x.title)}</b><small>${esc(x.branch.title)}</small></span><span class="pill">Выполнено</span></div>`).join(''):'Здесь появятся отмеченные выполненными задачи.'}
let genealogyHealthRevealed=false;
function genealogyConfidenceBadge(confidence){
 const badges={confirmed:'<span class="badge badge-confirmed">✅ Подтверждено</span>',genotek:'<span class="badge badge-genotek">🧬 По данным ДНК</span>',unconfirmed:'<span class="badge badge-unconfirmed">⚠️ Требует проверки</span>'};
 return badges[confidence]||badges.unconfirmed;
}
function renderGenealogy(){
 const g=state.genealogy||DEFAULT_GENEALOGY,family=document.getElementById('genealogyFamilyContent');
 if(family){
  const person=p=>'<div class="genealogy-person"><div><b>'+esc(p.name||'')+'</b><small>'+esc(p.role||'')+(p.note?' · '+esc(p.note):'')+'</small></div>'+genealogyConfidenceBadge(p.confidence)+'</div>';
  const item=n=>'<div class="genealogy-person"><b>'+esc(n)+'</b>'+genealogyConfidenceBadge('unconfirmed')+'</div>';
  const groups=[['Я',g.me?[g.me]:[],true],['Родители',g.parents||[]],['Отцовская линия',g.paternal||[]],['Материнская линия',g.maternal||[]]];
  family.innerHTML=groups.map(([t,people,me])=>'<section class="card genealogy-group '+(me?'genealogy-me-card':'')+'"><h2>'+esc(t)+'</h2>'+people.map(person).join('')+'</section>').join('')+'<section class="card genealogy-group"><h2>Требует проверки</h2>'+(g.unconfirmed||[]).map(item).join('')+'</section><section class="card genealogy-group"><h2>Ветвь Лазаревых</h2>'+(g.lazarevBranch||[]).map(item).join('')+'</section>';
 }
 const dna=g.dna||{},host=document.getElementById('genealogyDnaContent');
 if(host){
  const chips=arr=>(arr||[]).map(x=>'<span class="genealogy-chip">'+esc(x)+'</span>').join('');
  host.innerHTML='<div class="genealogy-dna-summary"><article class="card genealogy-percent-card"><span>Украинское происхождение</span><strong>'+esc(dna.ukrainian)+'%</strong><div class="genealogy-meter"><i style="width:'+Math.max(0,Math.min(100,Number(dna.ukrainian)||0))+'%"></i></div></article><article class="card genealogy-percent-card"><span>Армянское происхождение</span><strong>'+esc(dna.armenian)+'%</strong><div class="genealogy-meter"><i style="width:'+Math.max(0,Math.min(100,Number(dna.armenian)||0))+'%"></i></div></article><article class="card genealogy-haplo-card"><span>Материнская гаплогруппа</span><strong>'+esc(dna.haplogroup||'—')+'</strong></article></div><section class="card genealogy-group"><h2>География происхождения</h2><p class="muted small">Популяций в сравнении: '+esc(dna.populationsTested||'—')+'</p><h3>Украинские регионы</h3><div class="genealogy-chips">'+chips(dna.regions?.ukrainian)+'</div><h3>Армянские регионы</h3><div class="genealogy-chips">'+chips(dna.regions?.armenian)+'</div></section><section class="card genealogy-group"><h2>Генетические совпадения</h2>'+(dna.matches||[]).map(m=>'<div class="genealogy-match"><div><b>'+esc(m.name)+'</b><small>'+esc(m.relation)+'</small></div><span>'+esc(m.note||'')+'</span></div>').join('')+'</section>';
 }
 const health=document.getElementById('genealogyHealthContent');
 if(health){health.innerHTML='<ul class="genealogy-health-list">'+(dna.healthRisks||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="genealogy-health-note">'+esc(dna.healthNote||'')+'</p>';health.classList.toggle('is-blurred',!genealogyHealthRevealed)}
 const reveal=document.getElementById('genealogyHealthReveal');if(reveal){reveal.textContent=genealogyHealthRevealed?'Скрыть данные':'🔒 Показать данные';reveal.setAttribute('aria-pressed',String(genealogyHealthRevealed))}
}
function activateGenealogyTab(id){
 if(!['family','dna','health'].includes(id))return;
 document.querySelectorAll('#genealogyTabs [data-genealogy-tab]').forEach(b=>{const on=b.dataset.genealogyTab===id;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on))});
 document.querySelectorAll('#about-genealogy .genealogy-panel').forEach(p=>{const on=p.id==='genealogy-'+id;p.classList.toggle('active',on);p.hidden=!on});
 renderGenealogy();
}


function renderInnerCore(){
 const core=state.innerCore||DEFAULT_INNER_CORE;
 const codeHost=document.getElementById('innerCodeContent');
 if(codeHost)codeHost.innerHTML='<blockquote class="inner-central-thought">“'+esc(core.centralThought||'')+'”</blockquote><div class="inner-code-grid">'+(core.code||[]).map((item,i)=>'<article class="inner-code-card"><span class="inner-code-number">'+String(i+1).padStart(2,'0')+'</span><div><h3>'+esc(item.principle||'')+'</h3><p>'+esc(item.meaning||'')+'</p></div></article>').join('')+'</div>';
 const energyHost=document.getElementById('innerEnergyContent');
 if(energyHost)energyHost.innerHTML='<div class="inner-energy-grid"><section class="inner-energy-card drains"><h2>Что истощает</h2><ul>'+(core.drains||[]).map(x=>'<li class="inner-drain-item">'+esc(x)+'</li>').join('')+'</ul></section><section class="inner-energy-card restores"><h2>Что наполняет</h2><ul>'+(core.restores||[]).map(x=>'<li class="inner-restore-item">'+esc(x)+'</li>').join('')+'</ul></section></div>';
 const ideasHost=document.getElementById('innerIdeasContent');
 if(ideasHost){
  const ideas=core.ideasBank||[];
  ideasHost.innerHTML='<form class="inner-idea-form" id="innerIdeaForm"><input id="innerIdeaInput" maxlength="240" required placeholder="Записать новую идею…" aria-label="Новая идея"><button class="btn primary" type="submit">＋ Добавить</button></form><div class="inner-ideas-list">'+(ideas.length?ideas.map(idea=>'<article class="inner-idea-item" data-idea-id="'+esc(idea.id)+'"><span class="inner-idea-text">'+esc(idea.text)+'</span><span class="idea-status-badge '+(idea.status==='Проект'?'project':idea.status==='Отложено'?'deferred':'idea')+'">'+esc(idea.status)+'</span><select class="inner-idea-status" data-idea-status="'+esc(idea.id)+'" aria-label="Статус идеи"><option'+(idea.status==='Идея'?' selected':'')+'>Идея</option><option'+(idea.status==='Проект'?' selected':'')+'>Проект</option><option'+(idea.status==='Отложено'?' selected':'')+'>Отложено</option></select><button type="button" class="inner-idea-delete" data-idea-delete="'+esc(idea.id)+'" aria-label="Удалить идею">×</button></article>').join(''):'<p class="inner-ideas-empty">Банк пока пуст. Добавь сюда мысль, к которой захочется вернуться.</p>')+'</div>';
  const form=document.getElementById('innerIdeaForm');
  form?.addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('innerIdeaInput'),value=input?.value.trim();if(!value)return;state.innerCore ||= structuredClone(DEFAULT_INNER_CORE);state.innerCore.ideasBank ||= [];state.innerCore.ideasBank.unshift({id:'idea-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),text:value,status:'Идея'});save();renderInnerCore();document.getElementById('innerIdeaInput')?.focus()});
  ideasHost.querySelectorAll('[data-idea-delete]').forEach(button=>button.addEventListener('click',()=>{state.innerCore.ideasBank=(state.innerCore.ideasBank||[]).filter(x=>x.id!==button.dataset.ideaDelete);save();renderInnerCore()}));
  ideasHost.querySelectorAll('[data-idea-status]').forEach(select=>select.addEventListener('change',()=>{const idea=state.innerCore.ideasBank.find(x=>x.id===select.dataset.ideaStatus);if(!idea)return;idea.status=select.value;save();renderInnerCore()}));
 }
}
function activateInnerTab(id){
 if(!['code','energy','ideas'].includes(id))return;
 document.querySelectorAll('#innerTabs [data-inner-tab]').forEach(button=>{const active=button.dataset.innerTab===id;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active))});
 document.querySelectorAll('#page-inner .inner-panel').forEach(panel=>{const active=panel.id==='inner-panel-'+id;panel.classList.toggle('active',active);panel.hidden=!active});
}

function renderAll(){renderOverview();renderMap();renderEvents();renderTransactions();renderNotes();renderWishes();renderJournal();renderStats();renderArchive();renderGenealogy();renderInnerCore()}
function openModal(type,branchId,sphereId){activeModal={type,branchId,sphereId};document.getElementById('modalForm').reset();document.getElementById('modalTitle').textContent=({branch:'Новое направление',task:'Новая задача',event:'Новое событие',transaction:'Новая финансовая запись'}[type]);const dateInput=document.getElementById('modalDate');const dateLabel=document.getElementById('modalDateWrap').querySelector('label');dateInput.type=type==='transaction'?'number':'date';dateInput.placeholder=type==='transaction'?'Сумма в рублях':'';dateLabel.textContent=type==='transaction'?'Сумма в рублях': 'Дата';document.getElementById('modalDateWrap').style.display=['branch','event','transaction'].includes(type)?'grid':'none';if(type==='branch')dateLabel.textContent='Дедлайн цели (необязательно)';const sphereWrap=document.getElementById('modalSphereWrap'),sphereSelect=document.getElementById('modalSphere');if(sphereWrap&&sphereSelect){sphereSelect.innerHTML=LIFE_AREAS.map(a=>'<option value="'+a.id+'">'+a.name+'</option>').join('');sphereWrap.hidden=type!=='branch';sphereWrap.style.display=type==='branch'?'grid':'none';if(sphereId)sphereSelect.value=sphereId;}document.getElementById('modal').classList.add('show')}
function closeModal(){document.getElementById('modal').classList.remove('show');activeModal=null}
document.getElementById('modalCancel').onclick=closeModal;document.getElementById('modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
document.getElementById('modalForm').onsubmit=e=>{e.preventDefault();if(!activeModal)return;const title=document.getElementById('modalName').value.trim(),detail=document.getElementById('modalDetail').value.trim(),date=document.getElementById('modalDate').value;const m=activeModal;
if(m.type==='branch'){const colors=['#ff4d8d','#a855f7','#f59e0b','#10b981','#3b82f6','#ec4899','#8b5cf6','#f97316'];const branch={id:'b'+Date.now(),n:String(state.branches.length+1).padStart(2,'0'),title,createdAt:Date.now(),deadline:date||null,color:colors[state.branches.length%colors.length],x:600,y:100+state.branches.length*125,items:makeGoalItems(title),sphere:m.sphereId||document.getElementById('modalSphere')?.value||'growth'};state.branches.push(branch)}
if(m.type==='task'){const b=state.branches.find(x=>x.id===m.branchId);if(b)b.items.push({title,note:detail,done:false,subtasks:[]})}
if(m.type==='event')state.events.push({title,detail,date});
if(m.type==='transaction')state.transactions.push({title,kind:detail||'Расход',amount:Number(date)||0,date:new Date().toLocaleDateString('ru-RU')});
save();closeModal();renderAll()};
document.getElementById('addEvent').onclick=()=>{goto('calendar');document.getElementById('eventTitle').focus()};
document.getElementById('calendarEventForm').onsubmit=e=>{
 e.preventDefault();
 const title=document.getElementById('eventTitle').value.trim(),detail=document.getElementById('eventDetail').value.trim(),start=document.getElementById('eventStart').value,end=document.getElementById('eventEnd').value,target=document.getElementById('eventTarget').value;
 if(!title||!start||!end){toast('Заполни название, начало и окончание события');return}
 if(new Date(end)<new Date(start)){toast('Окончание не может быть раньше начала');return}
 state.events.push({id:'ev'+Date.now(),title,detail,start,end,date:start,target:'local',createdAt:Date.now()});
 document.getElementById('calendarEventForm').reset();save();renderEvents();toast(target==='both'?'Событие сохранено в LIFE SPACE. Синхронизация Google пока не настроена.':'Событие сохранено');
};
for(const id of ['googleConnect','saveGoogleClient','googleRefresh']){const button=document.getElementById(id);if(button){button.disabled=true;button.title='Синхронизация Google Calendar пока не подключена';}}
const googleStatus=document.getElementById('googleStatus');if(googleStatus)googleStatus.textContent='Доступен локальный календарь';

document.getElementById('addTransaction').onclick=()=>{goto('finance');document.getElementById('financeAmount').focus()};
document.getElementById('financeType').onchange=financeOptions;
document.getElementById('financeYear').onchange=()=>{state.uiSettings ||= {};state.uiSettings.financeYear=document.getElementById('financeYear').value;save();renderFinance()};document.getElementById('financeMonth').onchange=()=>{state.uiSettings ||= {};state.uiSettings.financeMonth=document.getElementById('financeMonth').value;save();renderFinance()};

document.getElementById('financeForm').onsubmit=async e=>{
 e.preventDefault();
 const amount=Number(document.getElementById('financeAmount').value),date=document.getElementById('financeDate').value;
 if(!(amount>0)||!date)return;
 const currency=document.getElementById('financeTransactionCurrency').value;
 if(transactionRateForDate!==date){await refreshOperationDateRate(false)}
 const rate=currencyRate(currency);
 if(transactionRateForDate!==date||!rate){toast('Нет подтверждённого курса ЦБ на дату операции. Операция не сохранена.');return}
 state.transactions.push({id:'tx'+Date.now(),type:document.getElementById('financeType').value,category:document.getElementById('financeCategory').value,amount,currency,rateToRub:rate,rateDate:transactionRateDate?new Date(transactionRateDate).toLocaleDateString('ru-RU'):'',date,comment:document.getElementById('financeComment').value.trim()});document.getElementById('financeForm').reset();document.getElementById('financeDate').value=new Date().toISOString().slice(0,10);document.getElementById('financeTransactionCurrency').value='RUB';lastTransactionCurrency='RUB';transactionRateForDate='';updateTransactionRateInfo();refreshOperationDateRate(false);document.getElementById('financeYear').value=date.slice(0,4);document.getElementById('financeMonth').value=date.slice(5,7);financeOptions();save();renderFinance();toast('Операция добавлена')};
document.getElementById('financeExport').onclick=()=>{const rows=[['Дата','Тип','Категория','Сумма','Валюта','Курс ЦБ (₽ за единицу)','Сумма в RUB','Дата курса','Комментарий'],...(state.transactions||[]).map(t=>[t.date,t.type==='income'?'Доход':'Расход',t.category,t.amount,t.currency||'RUB',t.rateToRub||1,rubValue(t),t.rateDate||'',t.comment||''])];const csv='\\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='milana-finance.csv';a.click();URL.revokeObjectURL(u)};
document.getElementById('saveNote').onclick=()=>{const text=document.getElementById('noteInput').value.trim();if(text){state.notes.unshift({text,date:new Date().toLocaleString('ru-RU')});document.getElementById('noteInput').value='';document.getElementById('noteInput').dataset.voiceBase='';save();renderNotes();toast('Заметка сохранена')}};

/* Voice notebook speech-to-text */
let speechRecognition=null,isListening=false;
const voiceBtn=document.getElementById('voiceToggle'),voiceInput=document.getElementById('noteInput');
function setVoiceUI(on,msg){isListening=on;voiceBtn.textContent=on?'■ Остановить диктовку':'● Начать диктовку';document.getElementById('voiceOrb').classList.toggle('listening',on);document.getElementById('voiceState').textContent=on?'Слушаю тебя…':(msg||'Готова записывать');}
voiceBtn.onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('В этом браузере нет распознавания речи. Попробуй Chrome.');return}if(isListening){speechRecognition?.stop();setVoiceUI(false,'Диктовка остановлена');return}speechRecognition=new SR();speechRecognition.lang='ru-RU';speechRecognition.continuous=true;speechRecognition.interimResults=true;let finalText='';speechRecognition.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t+' ';else interim+=t}voiceInput.value=(voiceInput.dataset.voiceBase||'')+finalText+interim};speechRecognition.onerror=e=>{setVoiceUI(false,'Не удалось распознать речь');document.getElementById('voiceHint').textContent='Проверь разрешение на микрофон и настройки браузера: '+e.error};speechRecognition.onend=()=>{voiceInput.dataset.voiceBase=voiceInput.value.trim()?voiceInput.value.trim()+' ':'';setVoiceUI(false,'Диктовка завершена')};voiceInput.dataset.voiceBase=voiceInput.value.trim()?voiceInput.value.trim()+' ':'';try{speechRecognition.start();setVoiceUI(true)}catch(e){setVoiceUI(false,'Не удалось запустить микрофон')}};
document.getElementById('clearNote').onclick=()=>{voiceInput.value='';voiceInput.dataset.voiceBase='';};

document.body.addEventListener('click',e=>{const trigger=e.target.closest('[data-open-wish]');if(trigger){e.preventDefault();e.stopPropagation();openWishPlan(Number(trigger.dataset.openWish))}});
document.body.addEventListener('click',e=>{const trigger=e.target.closest('[data-open-event]');if(trigger){e.preventDefault();e.stopPropagation();openEventDetail(Number(trigger.dataset.openEvent))}});
document.getElementById('closeEventDetail').onclick=closeEventDetail;document.getElementById('closeEventDetailBottom').onclick=closeEventDetail;document.getElementById('eventDetailModal').addEventListener('click',e=>{if(e.target.id==='eventDetailModal')closeEventDetail()});
document.getElementById('closeWishPlan').onclick=closeWishPlan;
document.getElementById('closeWishPlanBottom').onclick=closeWishPlan;
document.getElementById('wishPlanModal').addEventListener('click',e=>{if(e.target.id==='wishPlanModal')closeWishPlan()});
document.getElementById('wishPlanAddForm').onsubmit=e=>{e.preventDefault();const input=document.getElementById('wishPlanStepInput');addWishPlanStep(input.value);input.value='';input.focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('wishPlanModal').classList.contains('show'))closeWishPlan();if(e.key==='Escape'&&document.getElementById('eventDetailModal').classList.contains('show'))closeEventDetail()});
document.getElementById('addWish').onclick=()=>{const v=document.getElementById('wishInput').value.trim();if(v){state.wishes.push(v);state.wishPlans||={};state.wishPlans[v]=wishStarterSteps(v).map(text=>({text,done:false}));document.getElementById('wishInput').value='';save();renderWishes();renderOverview()}};
document.getElementById('saveJournal').onclick=()=>{const textValue=document.getElementById('journalInput').value.trim();if(!textValue){toast('Добавь пару слов о своём состоянии');return}state.journal.unshift({mood:document.getElementById('moodInput').value,energy:Number(document.getElementById('energyInput').value),text:textValue,date:new Date().toLocaleDateString('ru-RU'),createdAt:Date.now(),wheelScores:{...(state.wheelScores||{})}});document.getElementById('journalInput').value='';save();renderJournal();toast('Запись сохранена')};
document.getElementById('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='milana-life-space-backup.json';a.click();URL.revokeObjectURL(u)};
document.getElementById('importBtn').onclick=()=>document.getElementById('fileInput').click();
document.getElementById('fileInput').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  const parsed=JSON.parse(await file.text());
  const imported=normalizeState(parsed);
  if(!imported){toast('Файл не похож на резервную копию LIFE SPACE');return}
  state=imported;
  save();renderAll();renderAboutFields();
  toast('Резервная копия импортирована');
 }catch(err){console.error('LIFE SPACE import error',err);toast('Не удалось прочитать резервную копию')}
 finally{e.target.value=''}
};
renderAll();
if(state.lifeNavigator?.city){const cityField=document.getElementById('lifeWeatherCity');if(cityField)cityField.value=state.lifeNavigator.city;loadLifeWeather();}if(state.uiSettings?.financePrivacy)document.getElementById("page-finance").classList.add("privacy-on");document.getElementById("toggleFinancePrivacy").textContent=state.uiSettings?.financePrivacy?"Показать суммы":"Скрыть суммы";
/* About dossier tabs and persistent personal notes */
function activateAboutTab(id){
 const button=document.querySelector('#aboutTabs [data-about="'+id+'"]');
 const panel=document.getElementById('about-'+id);
 if(!button||!panel)return;
 document.querySelectorAll('#aboutTabs [data-about]').forEach(x=>{const active=x===button;x.classList.toggle('active',active);x.setAttribute('aria-selected',String(active));});
 document.querySelectorAll('#page-about .about-panel').forEach(x=>x.classList.toggle('active',x===panel));
 viewState.aboutTab=id;
 if(id==='genealogy')renderGenealogy();
 try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
}
document.getElementById('aboutTabs')?.addEventListener('click',e=>{
 const button=e.target.closest('button[data-about]');
 if(!button)return;
 e.preventDefault();e.stopPropagation();
 activateAboutTab(button.dataset.about);
});
document.getElementById('aboutTabs')?.addEventListener('keydown',e=>{
 const button=e.target.closest('button[data-about]');
 if(button&&(e.key==='Enter'||e.key===' ')){e.preventDefault();activateAboutTab(button.dataset.about)}
});
const ABOUT_PROFILE_DEFAULTS={
 characterCore:"В работе мне близки организация процессов, самостоятельное решение задач, обучение людей и создание понятных инструкций. Я предпочитаю не просто выполнять задачу, а разобраться в системе и улучшить её.",
 characterDrains:"Пока не заполнено: личные триггеры и ситуации, которые меня истощают, ещё не описаны.",
 characterRestores:"Пока не заполнено: способы восстановления нужно уточнить по моим собственным наблюдениям.",
 styleLikes:"Мне близка эстетика премиального минимализма в дизайне: тёплая палитра, аккуратная композиция, выразительная типографика. Это подтверждённое предпочтение в визуальных проектах, не вывод о моём личном гардеробе.",
 styleDislikes:"Личные предпочтения в одежде и внешнем образе пока не описаны.",
 styleColors:"В рабочих визуальных проектах предпочитаю молочный #F8EFE8, светлый #FFFAF6, пудровый #D9AAA3, тёплый коричневый #795652 и мягкий шалфейный #A8B5A0. Это палитра проекта, а не определённый цветотип.",
 partnerMust:"Пока не заполнено: конкретные качества партнёра и ожидания от отношений ты ещё не формулировала.",
 partnerNo:"Пока не заполнено: личные границы и неприемлемые для тебя ситуации нужно уточнить.",
 relationshipFeel:"Пока не заполнено: не буду придумывать желаемую модель отношений.",
 relationshipGive:"Пока не заполнено: нужно твоё описание.",
 relationshipLife:"Пока не заполнено: нужно твоё описание.",
 valuesCore:"Самостоятельность и возможность обеспечивать себя; профессиональное развитие; финансовая устойчивость; свобода перемещения; собственное пространство и дом; возможность путешествовать и работать удалённо.",
 valuesBoundaries:"Не хочу строить планы на неподтверждённых обещаниях или зависеть от одного источника дохода. Остальные личные границы нужно дополнить твоими словами.",
 valuesLife:"Жить во Владивостоке в тёплый сезон и иметь возможность проводить 4–5 зимних месяцев во Вьетнаме; работать удалённо, развивать своё дело, иметь собственный дом и финансовую самостоятельность.",
 homeSpace:"Свой дом во Владивостоке. Важны личное пространство, порядок и возможность спокойно работать и заниматься своими проектами.",
 lifeRhythm:"Желаемый ритм: удалённая работа, возможность путешествовать; зимовать во Вьетнаме около 4–5 месяцев, лето проводить во Владивостоке.",
 lifeSupports:"Профессиональный опыт в кондитерском деле и фотографии; навыки Photoshop, Canva и Figma; интерес к цифровым инструментам и возможность развивать удалённые услуги.",
 lifeChanges:"Перейти к стабильному удалённому доходу, укрепить финансовую опору, развить направление дизайна карточек маркетплейсов и постепенно организовать жизнь с сезонными поездками.",
 interestsExplore:"Развитие в дизайне карточек маркетплейсов, визуальном контенте, AI-инструментах, автоматизации дизайна, фотографии и ретуши; также интересны психология, саморазвитие, красота и уход за собой.",
 learningNow:"Практика создания карточек товаров и инфографики для маркетплейсов; работа с Photoshop, Canva, Figma и AI-инструментами.",
 learningNext:"Углубить навыки коммерческого дизайна для маркетплейсов, сборки портфолио, работы с клиентами и автоматизации повторяющихся процессов.",
 visionYear:"Развить удалённую работу с русскоязычными клиентами, собрать портфолио по дизайну карточек маркетплейсов, выйти на стабильный доход и подготовить возможность зимовать во Вьетнаме.",
 visionThree:"Собственный дом во Владивостоке, устойчивая удалённая работа или своя небольшая дизайн-студия, финансовая самостоятельность и возможность регулярно жить часть года во Вьетнаме.",
 visionKeep:"Опыт и мастерство, интерес к творчеству и визуальной работе, способность организовывать процессы, учиться и осваивать новые инструменты.",
 visionLife:"Свободно распоряжаться временем и местом проживания, иметь своё пространство, любимую работу, финансовую опору и возможность путешествовать."
};
function renderAboutFields(){
 state.about ||= {};
 let changed=false;
 document.querySelectorAll('[data-about-field]').forEach(el=>{
  const key=el.dataset.aboutField;
  if((state.about[key]===undefined||state.about[key]==='')&&ABOUT_PROFILE_DEFAULTS[key]){state.about[key]=ABOUT_PROFILE_DEFAULTS[key];changed=true}
  el.value=state.about[key]||'';
  const commitAboutValue=()=>{state.about||={};state.about[key]=el.value;save()};
  let aboutSaveTimer=null;
  el.addEventListener('input',()=>{
   state.about||={};state.about[key]=el.value;
   clearTimeout(aboutSaveTimer);
   aboutSaveTimer=setTimeout(commitAboutValue,350);
  });
  el.addEventListener('change',()=>{clearTimeout(aboutSaveTimer);commitAboutValue()});
 });
 if(changed)save();
}
renderAboutFields();
if(viewState.aboutTab)activateAboutTab(viewState.aboutTab);
document.getElementById('financeYear').value=state.uiSettings?.financeYear||String(new Date().getFullYear());document.getElementById('financeMonth').value=state.uiSettings?.financeMonth||String(new Date().getMonth()+1).padStart(2,'0');document.getElementById('financeDate').value=new Date().toISOString().slice(0,10);financeOptions();renderFinance();if(state.uiSettings?.financePrivacy){document.getElementById('page-finance').classList.add('privacy-on');document.getElementById('toggleFinancePrivacy').textContent='Показать суммы'}document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;document.getElementById('financeBaseCurrency').textContent='Итоги в '+financeDisplayCurrency;document.getElementById('savingsCurrencyLabel').textContent=financeDisplayCurrency;lastTransactionCurrency=document.getElementById('financeTransactionCurrency').value;loadCBRRates().then(()=>refreshOperationDateRate(false));
/* Restore the last open section, its scroll position and inner settings after the UI is ready. */
if(viewState.aboutTab){const aboutBtn=document.querySelector('[data-about="'+viewState.aboutTab+'"]');if(aboutBtn)aboutBtn.click()}
const rememberedPage=document.getElementById('page-'+viewState.page)?viewState.page:(viewState.page==='genealogy'?'about':'overview');document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+rememberedPage));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===rememberedPage));document.getElementById('crumb').textContent='LIFE SPACE / '+({overview:'ОБЗОР',map:'MIND MAP',calendar:'КАЛЕНДАРЬ',finance:'ФИНАНСЫ',notes:'ЗАМЕТКИ',wishes:'ЖЕЛАНИЯ',journal:'ДНЕВНИК',stats:'СТАТИСТИКА',archive:'АРХИВ',about:'ОБО МНЕ',genealogy:'РОДОСЛОВНАЯ'}[rememberedPage]||rememberedPage).toUpperCase();if(rememberedPage==='map')drawMap();if(viewState.financeDisplayCurrency&&cbrRates[viewState.financeDisplayCurrency]){financeDisplayCurrency=viewState.financeDisplayCurrency;document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;renderFinance()}requestAnimationFrame(()=>restoreScrollForPage(rememberedPage));
