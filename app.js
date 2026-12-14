/* Priority quadrant labels are initialized before any early save/render can call renderSmartFocus. */
const LIFE_NAV_QUADRANTS=[['important-urgent','Важно и срочно'],['important-not-urgent','Важно, но не срочно'],['not-important-urgent','Срочно, но не важно'],['not-important-not-urgent','Не важно и не срочно']];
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

/* WINDOW HEADER CLICK: return the window's own scroll areas to the top. */
document.addEventListener('click',function(event){
 const header=event.target.closest('.section-modal-header,.card-title,.journal-section-head,.page-head,.life-area-head,.life-area-goal-top,.mind-map-intro,.window-header,.panel-header,[data-scroll-top-header]');
 if(!header)return;
 const control=event.target.closest('button,a,input,select,textarea,[role="button"]');
 if(control&&control!==header)return;
 const smooth={top:0,behavior:'smooth'};
 // Modal headers control the sibling content area, not the backdrop.
 if(header.matches('.section-modal-header')){
  const content=header.parentElement?.querySelector(':scope > .section-modal-content');
  if(content){content.scrollTo(smooth);return;}
 }
 // Reset independently scrolling content inside the window/card whose header was clicked.
 const scope=header.closest('.card,.life-area-card,.life-area-goal,.section-modal-dialog,.modal,.panel,.window')||header.parentElement;
 let resetInner=false;
 if(scope){
  const scrollables=scope.querySelectorAll('*');
  scrollables.forEach(el=>{
   const style=getComputedStyle(el);
   if(/auto|scroll|overlay/.test(style.overflowY)&&el.scrollHeight>el.clientHeight+2){
    el.scrollTo(smooth);resetInner=true;
   }
  });
 }
 // If the window has no internal scroll area, return its nearest scrollable parent to top.
 if(!resetInner){
  let parent=header.parentElement;
  while(parent&&parent!==document.body){
   const style=getComputedStyle(parent);
   if(/auto|scroll|overlay/.test(style.overflowY)&&parent.scrollHeight>parent.clientHeight+2){
    parent.scrollTo(smooth);return;
   }
   parent=parent.parentElement;
  }
 }
},true);

const KEY='milana_life_space_v2';
const RECOVERY_KEY='milana_life_space_recovery_v1';
const branches=[];

const FINANCE_EXPENSE_CATEGORIES=['Жильё','Продукты','Транспорт','Здоровье','Уход за собой','Питомцы','Дом и быт','Связь, подписки и банковские услуги','Обучение и развитие','Путешествия и переезд','Подарки','Налоги','Автомобиль: обслуживание и ремонт','Крупная покупка: автомобиль','Техника и оборудование','Работа и бизнес','Реклама и продвижение','Хобби и развлечения','Благотворительность','Кафе и рестораны','Услуги и помощь','Одежда и украшения','Документы и страховка','Документы и путешествия','Штрафы, кражи и потери','Не распределено — сверка','Другое'];
const FINANCE_INCOME_CATEGORIES=['Зарплата','Подработка и премии','Фриланс и услуги','Доход от бизнеса','Проценты банка и кешбэк','Продажа вещей','Поддержка семьи','Подарки и помощь','Другие поступления','Другое'];



const DEFAULT_GENEALOGY = {
 me:{name:"Я",role:"Владелица профиля"},parents:[],paternal:[],maternal:[],unconfirmed:[],lazarevBranch:[],
 dna:{ukrainian:null,armenian:null,haplogroup:"",populationsTested:0,regions:{ukrainian:[],armenian:[]},matches:[],healthRisks:[],healthNote:""}
};

const DEFAULT_INNER_CORE={
 code:[],centralThought:"",drains:[],restores:[],ideasBank:[]
};

const DEFAULT_RELATIONSHIPS={
 idealPartner:[],myNeeds:[],boundaries:{red:[],yellow:[],green:[]},myRules:[],sexuality:"",pastArchive:[]
};

const DEFAULT_HEALTH={
 vitamins:[],microbiota:{foods:[],probiotics:[]},medicalArchive:[],
 ipppChecklist:[
  'ВИЧ 1/2 Ag/Ab — комбинированный тест',
  'Гепатит B — HBsAg, anti-HBc, anti-HBs',
  'Гепатит C — anti-HCV (при положительном результате HCV RNA)',
  'Сифилис — серологический тест (RPR/RMP + подтверждающий)',
  'Хламидии — NAAT/ПЦР по показанным локусам',
  'Гонорея — NAAT/ПЦР по показанным локусам',
  'Mycoplasma genitalium — при симптомах/показаниях',
  'Trichomonas vaginalis — по симптомам/риску'
 ],ipppDone:[],practices:[]
};

const DEFAULT_PROJECTS={
 active:[],inDevelopment:[],onHold:[],completed:[],
 statuses:["Идея","В работе","В разработке","Запущен","Приостановлен","Отложено","Завершён"],
 spheres:{career:"Карьера и дело",business:"Бизнес и деньги",creativity:"Творчество",health:"Здоровье",lifestyle:"Образ жизни"}
};

const initial={genealogyVersion:2,genealogy:structuredClone(DEFAULT_GENEALOGY),innerCore:structuredClone(DEFAULT_INNER_CORE),relationships:structuredClone(DEFAULT_RELATIONSHIPS),health:structuredClone(DEFAULT_HEALTH),projects:structuredClone(DEFAULT_PROJECTS),branches:[],events:[],notes:[],wishes:[],journal:[],transactions:[],shoppingList:[],financeConfig:{openingBalance:0},done:[]};
let state=load(),activeModal=null,pendingShoppingPurchaseId=null,scale=Number(state.uiSettings?.mapScale)||.72,tx=Number(state.uiSettings?.mapX)||0,ty=Number(state.uiSettings?.mapY)||0;
let cbrRates={RUB:1},cbrRateDate="",financeDisplayCurrency=state.financeConfig?.displayCurrency||"RUB",lastTransactionCurrency="RUB";

state.shoppingList=Array.isArray(state.shoppingList)?state.shoppingList:[];state.financeConfig ||= {openingBalance:0};state=migrateLifeFinanceData(state);state.financeConfig ||= {openingBalance:0};state.financeConfig.savingsPots ||= [];state.financeConfig.savingsMoves ||= [];
/* Standard savings pots: add missing names without overwriting existing balances or custom pots. */
const DEFAULT_SAVINGS_POTS=['Накопительный под %','На цель','Наличные','Сберегательный','Банк Грузии','Крипта','Озон карта','Авито кошелёк'];
let defaultSavingsPotsAdded=false;
DEFAULT_SAVINGS_POTS.forEach((name,index)=>{
 const exists=state.financeConfig.savingsPots.some(p=>String(p.name||'').trim().toLocaleLowerCase('ru-RU')===name.toLocaleLowerCase('ru-RU'));
 if(!exists){state.financeConfig.savingsPots.push({id:'pot-default-'+(index+1),name,balance:0});defaultSavingsPotsAdded=true;}
});
if(defaultSavingsPotsAdded){
 const savingsSnapshot=JSON.stringify(state);
 setLocalStorageSafely(KEY,savingsSnapshot);
 setLocalStorageSafely(RECOVERY_KEY,savingsSnapshot);
 setLocalStorageSafely('milana_life_space_finance_v1',JSON.stringify({savedAt:Date.now(),financeConfig:state.financeConfig||{},transactions:state.transactions||[]}));
}
const VEHICLE_MONTH_FIX_BACKUP_KEY='milana_life_space_vehicle_month_fix_backup_20261202';
function repairVehiclePurchaseMonth(){
 const legacy=state.financeConfig?.legacy2026;
 const legacyTargets=(Array.isArray(legacy?.expenses)?legacy.expenses:[]).filter(item=>
  /машин|автомобил/i.test(String(item.category||''))&&
  Number(item.total)===570000&&Array.isArray(item.months)&&item.months.length===12&&
  Number(item.months[11])===570000&&Number(item.months[1])===0
 );
 const transactionTargets=(Array.isArray(state.transactions)?state.transactions:[]).filter(item=>
  String(item.date||'').startsWith('2026-12-')&&
  /машин|автомобил/i.test(String(item.category||''))&&
  Number(item.amount)===570000&&Number(item.rateToRub||1)===1&&
  String(item.currency||'RUB').toUpperCase()==='RUB'&&
  item.type!=='income'&&item.kind!=='Доход'
 );
 if(!legacyTargets.length&&!transactionTargets.length)return false;
 try{
  if(!localStorage.getItem(VEHICLE_MONTH_FIX_BACKUP_KEY)){
   setLocalStorageSafely(VEHICLE_MONTH_FIX_BACKUP_KEY,JSON.stringify({
    savedAt:Date.now(),financeConfig:structuredClone(state.financeConfig||{}),
    transactions:structuredClone(state.transactions||[])
   }));
  }
 }catch(error){
  console.warn('Vehicle month correction skipped: finance backup could not be saved',error);
  return false;
 }
 legacyTargets.forEach(item=>{item.months[11]=0;item.months[1]=570000;});
 transactionTargets.forEach(item=>{
  item.date='2026-02-01';
  item.datePrecision='month';
  item.fundingSource='Остаток предыдущего года (2025)';
  const note='Покупка автомобиля — февраль 2026; день месяца не уточнён. Источник средств: остаток 2025.';
  item.comment=item.comment?String(item.comment)+' · '+note:note;
 });
 state.financeConfig.vehiclePurchaseMonthFixVersion=1;
 return true;
}
const vehiclePurchaseMonthFixed=repairVehiclePurchaseMonth();

function financeCategoryKey(value){return String(value||'').toLocaleLowerCase('ru-RU').replace(/ё/g,'е').replace(/[^a-zа-я0-9]/gi,'')}
function financeCleanLabel(value){return String(value||'').replace(/[\u200B-\u200D\uFEFF]/g,'').trim().replace(/\s+/g,' ').replace(/^[\s·,;:—-]+|[\s·,;:—-]+$/g,'')}
function normalizeFinanceCategoryLabel(value,kind){
 const raw=financeCleanLabel(value),key=financeCategoryKey(raw);
 if(!raw)return 'Другое';
 const expenseMap={
  'телефонподписки':'Связь, подписки и банковские услуги','телефонподпискикартыбанка':'Связь, подписки и банковские услуги',
  'связьиподписки':'Связь, подписки и банковские услуги','банковскиекомиссии':'Связь, подписки и банковские услуги','картыбанка':'Связь, подписки и банковские услуги',
  'жилье':'Жильё','аренда':'Жильё','коммуналка':'Жильё',
  'проездпогороду':'Транспорт','проездпогороду бензин':'Транспорт','проездпогороду бензин':'Транспорт','проездпогороду бензин':'Транспорт',
  'проездпогородубензин':'Транспорт','проездвобщтранспорте':'Транспорт','бензин':'Транспорт',
  'кот':'Питомцы','котзверюшки':'Питомцы','кошкиедагоршок':'Питомцы','животные':'Питомцы','питомцы':'Питомцы',
  'еда':'Продукты','продукты':'Продукты','продуктыпитания':'Продукты',
  'уходзалицомителом':'Уход за собой','уходзалицомителомиволосами':'Уход за собой','уходзалицомителомиволосами':'Уход за собой',
  'каферестораны':'Кафе и рестораны','кафе':'Кафе и рестораны',
  'здоровьеаптекадоктор':'Здоровье','аптека':'Здоровье','медицина':'Здоровье','лекарства':'Здоровье',
  'длядомахимия':'Дом и быт','длядомахимияинтерьер':'Дом и быт','домахимияинтерьер':'Дом и быт','домашняяхимия':'Дом и быт',
  'реклама':'Реклама и продвижение','рекламаипродвижение':'Реклама и продвижение',
  'рекламазарплатамотивация':'Работа и бизнес','рабочиерасходы':'Работа и бизнес',
  'машина':'Крупная покупка: автомобиль','автомобиль':'Крупная покупка: автомобиль','покупкаавтомобиля':'Крупная покупка: автомобиль',
  'машинаобслуживаниеремонт':'Автомобиль: обслуживание и ремонт','автомобильобслуживаниеремонт':'Автомобиль: обслуживание и ремонт','ремонтмашины':'Автомобиль: обслуживание и ремонт',
  'техника':'Техника и оборудование','фототаварыдляработы':'Техника и оборудование','фототоварыдляработы':'Техника и оборудование',
  'хоббитутвсе':'Хобби и развлечения','развлечения':'Хобби и развлечения',
  'путешествия':'Путешествия и переезд','путешествие':'Путешествия и переезд','путшествие':'Путешествия и переезд','переезд':'Путешествия и переезд','путешествиепереездпоездка':'Путешествия и переезд','путшествиепереездпоездка':'Путешествия и переезд',
  'документыстраховка':'Документы и страховка','документыпутешествие':'Документы и путешествия','визаподготовкакпутешествию':'Документы и путешествия',
  'подарки':'Подарки','одежда':'Одежда и украшения','одеждаукрашения':'Одежда и украшения',
  'штрафкражапотеря':'Штрафы, кражи и потери','штрафы':'Штрафы, кражи и потери',
  'несстыковка':'Не распределено — сверка','несостыковка':'Не распределено — сверка','нестыковка':'Не распределено — сверка',
  'налоги':'Налоги','благотворительность':'Благотворительность',
  'услугипомогайки':'Услуги и помощь','услуги':'Услуги и помощь',
  'обучениеразвлечения':'Обучение и развлечения','обучениеразвличения':'Обучение и развлечения','обучение':'Обучение и развитие',
  'дляработы':'Работа и бизнес','длядома':'Дом и быт'
 };
 const incomeMap={
  'зп':'Зарплата','зарп':'Зарплата','зарплата':'Зарплата','оклад':'Зарплата',
  'подработкапремия':'Подработка и премии','подработкапремиячайотпуск':'Подработка и премии','подработка':'Подработка и премии','премия':'Подработка и премии',
  'процентыбанка':'Проценты банка и кешбэк','процентыбанкабаллыкэшбек':'Проценты банка и кешбэк','процентыбанкабаллыкешбек':'Проценты банка и кешбэк','проценты':'Проценты банка и кешбэк','кешбек':'Проценты банка и кешбэк','кэшбэк':'Проценты банка и кешбэк',
  'продаланенужное':'Продажа вещей','продажавещей':'Продажа вещей',
  'семья':'Поддержка семьи','поддержкасемьи':'Поддержка семьи','помощьсемьи':'Поддержка семьи',
  'подарки':'Подарки и помощь','отдрузей':'Подарки и помощь','подаркиипомощь':'Подарки и помощь',
  'фриланс':'Фриланс и услуги','фриланспампадуфотографмастерклассы':'Фриланс и услуги','фоторетушьреставрация':'Фриланс и услуги',
  'иппампаду':'Доход от бизнеса','стартап':'Доход от бизнеса','доходотбизнеса':'Доход от бизнеса',
  'шмель':'Другие поступления','антон':'Другие поступления','другиепоступления':'Другие поступления','прочиепоступления':'Другие поступления'
 };
 const map=kind==='income'?incomeMap:expenseMap;
 if(map[key])return map[key];
 if(kind==='income'&&/(фриланс|фото|ретуш|реставр|мастеркласс)/.test(key))return 'Фриланс и услуги';
 if(kind==='income'&&/(ип|стартап|бизнес)/.test(key))return 'Доход от бизнеса';
 if(kind==='income'&&/(подработ|прем|чай|отпуск)/.test(key))return 'Подработка и премии';
 if(kind!=='income'&&/(машин|автомобил)/.test(key))return 'Автомобиль: обслуживание и ремонт';
 return raw.charAt(0).toLocaleUpperCase('ru-RU')+raw.slice(1);
}
function normalizeFinanceCategoryList(list,kind){
 const source=Array.isArray(list)?list:(kind==='income'?FINANCE_INCOME_CATEGORIES:FINANCE_EXPENSE_CATEGORIES),out=[];
 source.forEach(value=>{const label=normalizeFinanceCategoryLabel(value,kind);if(label&&!out.some(item=>item.toLowerCase()===label.toLowerCase()))out.push(label)});
 return out.length?out:(kind==='income'?FINANCE_INCOME_CATEGORIES:FINANCE_EXPENSE_CATEGORIES).slice();
}
function normalizeLegacyFinanceRows(rows,kind){
 if(!Array.isArray(rows))return rows;
 const groups=new Map();
 rows.forEach(item=>{
  if(!item||typeof item!=='object')return;
  const original=String(item.category||'Другое'),category=normalizeFinanceCategoryLabel(original,kind),source=kind==='income'&&category==='Другие поступления'?(item.sourceLabel||original):'',key=category+'|'+source;
  if(!groups.has(key))groups.set(key,{...item,category,total:0,months:Array(12).fill(0),...(source?{sourceLabel:source}:{})});
  const target=groups.get(key);target.total+=Number(item.total)||0;
  if(Array.isArray(item.months))item.months.slice(0,12).forEach((value,index)=>target.months[index]+=(Number(value)||0));
 });
 return [...groups.values()];
}
function migrateLifeFinanceData(x){
 if(Number(x.lifeFinanceCleanupVersion||0)>=3)return x;
 const backupKey='milana_life_space_finance_backup_20261203_v3';
 const priorBackupKey='milana_life_space_categories_wheel_backup_20261203_v2';
 let prior=null;
 try{const raw=localStorage.getItem(priorBackupKey);if(raw)prior=JSON.parse(raw)}catch(error){console.warn('Prior finance backup could not be read',error)}
 try{
  if(!localStorage.getItem(backupKey)){
   const cfg=x.financeConfig||{};
   localStorage.setItem(backupKey,JSON.stringify({
    savedAt:Date.now(),expenseCategories:structuredClone(cfg.expenseCategories||[]),incomeCategories:structuredClone(cfg.incomeCategories||[]),
    legacy2026:structuredClone(cfg.legacy2026||null),
    transactions:(x.transactions||[]).map(t=>({id:t.id,category:t.category,categoryOriginal:t.categoryOriginal,incomeSource:t.incomeSource,type:t.type,kind:t.kind}))
   }));
  }
 }catch(error){console.warn('LIFE SPACE finance cleanup v3 skipped: backup could not be saved',error);return x}
 const cfg=x.financeConfig&&typeof x.financeConfig==='object'?x.financeConfig:(x.financeConfig={});
 const originalCfg=prior&&prior.legacy2026&&typeof prior.legacy2026==='object'?prior.legacy2026:cfg.legacy2026;
 cfg.expenseCategories=normalizeFinanceCategoryList(prior&&Array.isArray(prior.expenseCategories)?prior.expenseCategories:cfg.expenseCategories,'expense');
 cfg.incomeCategories=normalizeFinanceCategoryList(prior&&Array.isArray(prior.incomeCategories)?prior.incomeCategories:cfg.incomeCategories,'income');
 (x.transactions||[]).forEach(item=>{
  if(!item||typeof item!=='object')return;
  const kind=(item.type==='income'||item.kind==='Доход')?'income':'expense';
  const original=String(item.categoryOriginal||item.category||'Другое');
  const normalized=normalizeFinanceCategoryLabel(original,kind);
  if(normalized!==String(item.category||'')){item.categoryOriginal ||= original;item.category=normalized}
  if(kind==='income'&&normalized==='Другие поступления')item.incomeSource ||= original;
 });
 if(originalCfg&&typeof originalCfg==='object'){
  cfg.legacy2026=structuredClone(originalCfg);
  cfg.legacy2026.expenses=normalizeLegacyFinanceRows(cfg.legacy2026.expenses,'expense');
  cfg.legacy2026.income=normalizeLegacyFinanceRows(cfg.legacy2026.income,'income');
 }else if(cfg.legacy2026&&typeof cfg.legacy2026==='object'){
  cfg.legacy2026.expenses=normalizeLegacyFinanceRows(cfg.legacy2026.expenses,'expense');
  cfg.legacy2026.income=normalizeLegacyFinanceRows(cfg.legacy2026.income,'income');
 }
 x.lifeFinanceCleanupVersion=3;
 try{localStorage.setItem(KEY,JSON.stringify(x))}catch(error){console.warn('LIFE SPACE finance cleanup v3 changed in-memory data; backup remains available',error)}
 return x;
}

function normalizeState(x){
 if(!x||!Array.isArray(x.branches))return null;
 if(Number(x.genealogyVersion || 0) < 2){x.genealogy=structuredClone(DEFAULT_GENEALOGY);x.genealogyVersion=2;}else{x.genealogy=x.genealogy&&typeof x.genealogy==='object'?x.genealogy:structuredClone(DEFAULT_GENEALOGY);}
 x.genealogy.personDetails=x.genealogy.personDetails&&typeof x.genealogy.personDetails==='object'?x.genealogy.personDetails:{};
 x.innerCore=x.innerCore&&typeof x.innerCore==='object'?x.innerCore:structuredClone(DEFAULT_INNER_CORE);
 x.innerCore.code=Array.isArray(x.innerCore.code)?x.innerCore.code:structuredClone(DEFAULT_INNER_CORE.code);
 x.innerCore.drains=Array.isArray(x.innerCore.drains)?x.innerCore.drains:structuredClone(DEFAULT_INNER_CORE.drains);
 x.innerCore.restores=Array.isArray(x.innerCore.restores)?x.innerCore.restores:structuredClone(DEFAULT_INNER_CORE.restores);
 x.innerCore.centralThought=typeof x.innerCore.centralThought==='string'?x.innerCore.centralThought:DEFAULT_INNER_CORE.centralThought;
 x.innerCore.ideasBank=Array.isArray(x.innerCore.ideasBank)?x.innerCore.ideasBank.map((idea,i)=>typeof idea==='string'?{id:'idea-'+i+'-'+Date.now(),text:idea,status:'Идея'}:{id:idea.id||'idea-'+i+'-'+Date.now(),text:String(idea.text||''),status:['Идея','Проект','Отложено','Превращена в проект'].includes(idea.status)?idea.status:'Идея'}):[];

 x.relationships=x.relationships&&typeof x.relationships==='object'?x.relationships:structuredClone(DEFAULT_RELATIONSHIPS);
 x.relationships={...structuredClone(DEFAULT_RELATIONSHIPS),...x.relationships};
 x.relationships.idealPartner=Array.isArray(x.relationships.idealPartner)?x.relationships.idealPartner:structuredClone(DEFAULT_RELATIONSHIPS.idealPartner);
 x.relationships.myNeeds=Array.isArray(x.relationships.myNeeds)?x.relationships.myNeeds:structuredClone(DEFAULT_RELATIONSHIPS.myNeeds);
 x.relationships.boundaries={...structuredClone(DEFAULT_RELATIONSHIPS.boundaries),...(x.relationships.boundaries&&typeof x.relationships.boundaries==='object'?x.relationships.boundaries:{})};
 for(const key of ['red','yellow','green'])x.relationships.boundaries[key]=Array.isArray(x.relationships.boundaries[key])?x.relationships.boundaries[key]:structuredClone(DEFAULT_RELATIONSHIPS.boundaries[key]);
 x.relationships.myRules=Array.isArray(x.relationships.myRules)?x.relationships.myRules:structuredClone(DEFAULT_RELATIONSHIPS.myRules);
 x.relationships.sexuality=typeof x.relationships.sexuality==='string'?x.relationships.sexuality:DEFAULT_RELATIONSHIPS.sexuality;
 x.relationships.pastArchive=Array.isArray(x.relationships.pastArchive)?x.relationships.pastArchive.filter(item=>item&&typeof item==='object').map((item,i)=>({id:String(item.id||('rel-'+i+'-'+Date.now())),date:String(item.date||''),event:String(item.event||''),conclusion:String(item.conclusion||''),createdAt:Number(item.createdAt)||Date.now()})):[];

 x.health=x.health&&typeof x.health==='object'?x.health:structuredClone(DEFAULT_HEALTH);
 x.health={...structuredClone(DEFAULT_HEALTH),...x.health};
 x.health.vitamins=Array.isArray(x.health.vitamins)?x.health.vitamins.filter(item=>item&&typeof item==='object').map(item=>({name:String(item.name||''),note:String(item.note||'')})):structuredClone(DEFAULT_HEALTH.vitamins);
 x.health.microbiota=x.health.microbiota&&typeof x.health.microbiota==='object'?x.health.microbiota:structuredClone(DEFAULT_HEALTH.microbiota);
 x.health.microbiota={...structuredClone(DEFAULT_HEALTH.microbiota),...x.health.microbiota};
 x.health.microbiota.foods=Array.isArray(x.health.microbiota.foods)?x.health.microbiota.foods.map(String):structuredClone(DEFAULT_HEALTH.microbiota.foods);
 x.health.microbiota.probiotics=Array.isArray(x.health.microbiota.probiotics)?x.health.microbiota.probiotics.filter(item=>item&&typeof item==='object').map(item=>({strain:String(item.strain||''),effect:String(item.effect||'')})):structuredClone(DEFAULT_HEALTH.microbiota.probiotics);
 x.health.medicalArchive=Array.isArray(x.health.medicalArchive)?x.health.medicalArchive.filter(item=>item&&typeof item==='object').map((item,i)=>({id:String(item.id||('med-'+i+'-'+Date.now())),type:String(item.type||'Запись'),items:Array.isArray(item.items)?item.items.map(String):[],date:String(item.date||'Не указана'),note:String(item.note||'')})):structuredClone(DEFAULT_HEALTH.medicalArchive);
 x.health.ipppChecklist=Array.isArray(x.health.ipppChecklist)&&x.health.ipppChecklist.length?x.health.ipppChecklist.map(String):structuredClone(DEFAULT_HEALTH.ipppChecklist);
 x.health.ipppDone=Array.isArray(x.health.ipppDone)?x.health.ipppDone.map(String).filter(value=>x.health.ipppChecklist.includes(value)):[];
 x.health.practices=Array.isArray(x.health.practices)?x.health.practices.filter(item=>item&&typeof item==='object').map(item=>({name:String(item.name||''),description:String(item.description||''),type:String(item.type||'Практика')})):structuredClone(DEFAULT_HEALTH.practices);
 x.projects=x.projects&&typeof x.projects==='object'?x.projects:structuredClone(DEFAULT_PROJECTS);
 x.projects={...structuredClone(DEFAULT_PROJECTS),...x.projects};
 const normalizeProjectList=(list,fallback)=>Array.isArray(list)?list.filter(item=>item&&typeof item==='object').map(item=>({
  ...item,id:String(item.id||('project-'+Date.now()+'-'+Math.random().toString(36).slice(2,7))),
  name:String(item.name||'Без названия'),status:String(item.status||'Идея'),sphere:String(item.sphere||'career'),
  niche:String(item.niche||''),platforms:Array.isArray(item.platforms)?item.platforms.map(String):[],
  targetIncome:item.targetIncome==null?'':String(item.targetIncome),nextStep:String(item.nextStep||''),
  goalLink:String(item.goalLink||''),goalId:String(item.goalId||''),startDate:String(item.startDate||''),
  notes:String(item.notes||''),season:String(item.season||'')
 })):structuredClone(fallback);
 x.projects.active=normalizeProjectList(x.projects.active,DEFAULT_PROJECTS.active);
 x.projects.inDevelopment=normalizeProjectList(x.projects.inDevelopment,DEFAULT_PROJECTS.inDevelopment);
 x.projects.onHold=normalizeProjectList(x.projects.onHold,DEFAULT_PROJECTS.onHold);
 x.projects.completed=normalizeProjectList(x.projects.completed,DEFAULT_PROJECTS.completed);
 x.projects.statuses=Array.isArray(x.projects.statuses)?x.projects.statuses.map(String):structuredClone(DEFAULT_PROJECTS.statuses);
 x.projects.spheres=x.projects.spheres&&typeof x.projects.spheres==='object'?{...DEFAULT_PROJECTS.spheres,...x.projects.spheres}:structuredClone(DEFAULT_PROJECTS.spheres);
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
 x.financeConfig=x.financeConfig&&typeof x.financeConfig==='object'?x.financeConfig:{openingBalance:0};
 x.financeConfig.savingsPots=Array.isArray(x.financeConfig.savingsPots)?x.financeConfig.savingsPots:[];
 x.financeConfig.savingsMoves=Array.isArray(x.financeConfig.savingsMoves)?x.financeConfig.savingsMoves:[];
 return migrateLifeWheelSpheres(migrateLifeFinanceData(x));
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
   try{
    const backupKey='milana_life_space_categories_wheel_backup_20261203',existing=JSON.parse(localStorage.getItem(backupKey)||'null');
    if(!existing||(!Array.isArray(existing.transactions)||!existing.transactions.length)&&Array.isArray(financeBackup.transactions)&&financeBackup.transactions.length){
     localStorage.setItem(backupKey,JSON.stringify({savedAt:Date.now(),financeConfig:structuredClone(financeBackup.financeConfig||{}),transactions:(financeBackup.transactions||[]).map(t=>({id:t.id,category:t.category,type:t.type,kind:t.kind,sourceLabel:t.sourceLabel,comment:t.comment})),wheelScores:structuredClone(best.wheelScores||{}),wheelHistory:structuredClone(best.wheelHistory||[]),wishSphereMap:structuredClone(best.wishSphereMap||{}),branches:(best.branches||[]).map(b=>({id:b.id,sphere:b.sphere}))}));
    }
   }catch(backupError){console.warn('LIFE SPACE finance backup could not be refreshed',backupError)}
   if(financeBackup.financeConfig)best.financeConfig=financeBackup.financeConfig;
   if(Array.isArray(financeBackup.transactions))best.transactions=financeBackup.transactions;
   best._savedAt=Number(financeBackup.savedAt||Date.now());
   best.lifeFinanceCleanupVersion=0;
   best=normalizeState(best);
  }
 }catch(e){}
 const result=best||normalizeState(structuredClone(initial));
 // Global Goals are a live view of the canonical quadrant. Never restore or
 // reclassify tasks from the old mirror: it may contain a corrupted distribution.
 return result;
}
function ensureTaskIds(){
 let changed=false;
 const makeId=prefix=>prefix+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 if(Array.isArray(state.quickTasks)){
  state.quickTasks.forEach((task,index)=>{
   if(typeof task==='string'){state.quickTasks[index]={title:task,done:false,priority:'normal'};task=state.quickTasks[index];changed=true}
   if(!task||typeof task!=='object')return;
   if(!task.id){task.id=makeId('quick');changed=true}
   if(typeof task.title!=='string')task.title=String(task.title||'Без названия');
   task.done=!!task.done;
   if(task.globalGoal===true||task.dashboardSection==='globalGoals'){task.globalGoal=false;task.dashboardSection='';changed=true}
   if(!['urgent','important','normal'].includes(task.priority))task.priority='normal';
  });
 }
 (state.branches||[]).forEach(branch=>{
  if(!branch||typeof branch!=='object')return;
  if(!branch.id){branch.id=makeId('goal');changed=true}
  if(!Array.isArray(branch.items))branch.items=[];
  branch.items.forEach((task,index)=>{
   if(typeof task==='string'){branch.items[index]={title:task,done:false,subtasks:[]};task=branch.items[index];changed=true}
   if(!task||typeof task!=='object')return;
   if(!task.id){task.id=makeId('task');changed=true}
   if(!Array.isArray(task.subtasks))task.subtasks=[];
   task.subtasks.forEach((sub,subIndex)=>{
    if(typeof sub==='string'){task.subtasks[subIndex]={title:sub,done:false};sub=task.subtasks[subIndex];changed=true}
    if(sub&&typeof sub==='object'&&!sub.id){sub.id=makeId('subtask');changed=true}
   });
  });
 });
 Object.values(state.projects||{}).filter(Array.isArray).flat().forEach(project=>{
  if(!project||typeof project!=='object')return;
  if(!project.id){project.id=makeId('project');changed=true}
  const next=String(project.nextStep||'').trim();
  if(!next){if(project.nextStepId){project.nextStepId='';project.nextStepIdFor='';changed=true}return}
  if(!project.nextStepId||project.nextStepIdFor!==next){
   const hadPrevious=!!project.nextStepId;
   project.nextStepId=makeId('project-step');project.nextStepIdFor=next;
   if(hadPrevious&&project.nextStepDoneFor!==next)project.nextStepDone=false;
   if(project.nextStepDone&&!project.nextStepDoneFor)project.nextStepDoneFor=next;
   changed=true;
  }
 });
 return changed;
}

function taskPriorityLabel(priority){
 return priority==='urgent'?'Срочно':priority==='important'?'Важно':'Обычный';
}
function save(){
 ensureTaskIds();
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
  try{localStorage.removeItem('milana_life_space_global_goals_v1')}catch(goalBackupError){console.warn('Old Global Goals mirror could not be cleared',goalBackupError)}
  try{setLocalStorageSafely('milana_life_space_finance_v1',JSON.stringify({savedAt:state._savedAt,financeConfig:state.financeConfig||{},transactions:state.transactions||[]}))}catch(financeBackupError){console.warn('LIFE SPACE finance backup unavailable',financeBackupError)}
  const status=document.getElementById('saveStatus');if(status)status.textContent='Сохранено на устройстве';
 }catch(storageError){
  const status=document.getElementById('saveStatus');if(status)status.textContent='Ошибка сохранения — экспортируй резервную копию';
  if(!(storageError&&(storageError.name==='QuotaExceededError'||storageError.name==='NS_ERROR_DOM_QUOTA_REACHED'||storageError.code===22||storageError.code===1014)))toast('Не удалось записать данные в браузер. Не закрывай страницу: экспортируй резервную копию.');
  console.error('LIFE SPACE storage error',storageError);return false;
 }
 try{renderOverview();renderStats();renderArchive();renderTasks();renderLifeWheelHistory();if(document.getElementById('financeIncome'))renderFinance()}catch(renderError){console.error('LIFE SPACE render after save',renderError);toast('Данные записаны, но один из блоков не обновился. Перезагрузи страницу.')}
 return true;
}
function toast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800)}

function handleQuickCapture(text,type){
 const value=String(text||'').trim();
 if(!value)return false;
 if(type==='expense'){
  goto('finance');
  requestAnimationFrame(()=>{
   const commentInput=document.getElementById('financeComment');
   if(commentInput){commentInput.value=value;commentInput.focus()}
   toast('Добавь сумму и сохрани расход');
  });
  return true;
 }
 const now=Date.now(),date=localISODate();
 let collection,item;
 if(type==='task'){
  state.quickTasks ||= [];
  collection=state.quickTasks;
  item={id:'qt'+now,title:value,done:false,createdAt:now,dueDate:date,priority:'normal'};
 }else if(type==='idea'){
  state.notes ||= [];
  collection=state.notes;
  item={id:'in'+now,text:value,type:'idea',date,createdAt:now};
 }else if(type==='event'){
  state.events ||= [];
  collection=state.events;
  const current=new Date(),time=String(current.getHours()).padStart(2,'0')+':'+String(current.getMinutes()).padStart(2,'0');
  item={id:'ev'+now,title:value,detail:'',date,start:date+'T'+time};
 }else{
  toast('Неизвестный тип быстрого добавления');
  return false;
 }
 collection.push(item);
 if(!save()){collection.pop();return false}
 toast('Сохранено: '+value);
 renderAll();
 return true;
}
function localISODate(date=new Date()){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function allItems(){return state.branches.flatMap(b=>b.items.map((it,i)=>({...it,branch:b,idx:i})))}
function pct(b){return b.items.length?Math.round(b.items.filter(i=>i.done).length/b.items.length*100):0}
const ONE_PAGE_MODE=true;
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
function updateMobileHeaderCollapse(){const header=document.querySelector('.topbar');if(!header)return;const mobile=window.matchMedia('(max-width:720px)').matches;const y=window.scrollY||document.documentElement.scrollTop||0;header.classList.toggle('is-scrolled-compact',mobile&&y>110)}
window.addEventListener('scroll',()=>{updateMobileHeaderCollapse();if(restoringView)return;clearTimeout(viewSaveTimer);viewSaveTimer=setTimeout(persistView,140)},{passive:true});
window.addEventListener('resize',updateMobileHeaderCollapse,{passive:true});
requestAnimationFrame(updateMobileHeaderCollapse);
/* Save the current application state before the page is hidden or closed. */
window.addEventListener('pagehide',()=>{try{save()}catch(error){console.error('LIFE SPACE final save failed',error)}persistView()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{save()}catch(error){console.error('LIFE SPACE background save failed',error)}persistView()}});
let sectionModalPage=null,sectionModalPlaceholder=null,sectionModalPortals=[],sectionModalScrollY=0,sectionModalPageDisplay='',sectionModalPageVisibility='',sectionModalPageDisplayPriority='',sectionModalPageVisibilityPriority='',sectionModalPageWasActive=false;
function portalFinanceHeaderControls(){
 const page=sectionModalPage;
 const actions=document.querySelector('.section-modal-header-actions');
 if(!page||page.id!=='page-finance'||!actions)return;
 const home=actions.querySelector('#sectionModalHome');
 const pageHead=page.querySelector(':scope > .page-head');
 const financeActions=pageHead?.querySelector(':scope > .form-row');
 const controls=page.querySelector('#financeTopControls');
 for(const node of [financeActions,controls]){
  if(!node||node.parentElement===actions)continue;
  const placeholder=document.createComment('finance header control placeholder');
  node.parentNode.insertBefore(placeholder,node);
  if(node===controls)node.classList.add('finance-header-portal');
  if(node===financeActions){
   node.classList.add('finance-header-actions-portal');
   node.id='financeHeaderActionsPortal';
  }
  actions.insertBefore(node,home||null);
  sectionModalPortals.push({node,placeholder});
 }
}
function portalSectionModalOverlays(content){
 for(const id of ['modal','wishPlanModal']){
  const node=document.getElementById(id);
  if(!node||node.parentElement===content)continue;
  const placeholder=document.createComment('section modal overlay placeholder');
  node.parentNode.insertBefore(placeholder,node);
  content.appendChild(node);
  sectionModalPortals.push({node,placeholder});
 }
}
function restoreSectionModalPortals(){
 for(const item of [...sectionModalPortals].reverse()){
  if(item.placeholder.parentNode)item.placeholder.parentNode.insertBefore(item.node,item.placeholder);
  item.placeholder.remove();
  if(item.node.id==='financeTopControls')item.node.classList.remove('finance-header-portal');
  if(item.node.classList.contains('finance-header-actions-portal')){
   item.node.classList.remove('finance-header-actions-portal');
   item.node.removeAttribute('id');
  }
 }
 sectionModalPortals=[];
}
function restoreSectionModalPage(){
 const content=document.getElementById('sectionModalContent');
 restoreSectionModalPortals();
 if(sectionModalPage&&sectionModalPlaceholder?.parentNode){
  sectionModalPage.classList.remove('section-modal-page');
  sectionModalPlaceholder.parentNode.insertBefore(sectionModalPage,sectionModalPlaceholder);
  sectionModalPlaceholder.remove();
 }
 if(sectionModalPage){if(sectionModalPageDisplay)sectionModalPage.style.setProperty('display',sectionModalPageDisplay,sectionModalPageDisplayPriority);else sectionModalPage.style.removeProperty('display');if(sectionModalPageVisibility)sectionModalPage.style.setProperty('visibility',sectionModalPageVisibility,sectionModalPageVisibilityPriority);else sectionModalPage.style.removeProperty('visibility');if(!sectionModalPageWasActive)sectionModalPage.classList.remove('active')}
 sectionModalPage=null;sectionModalPlaceholder=null;sectionModalPageDisplay='';sectionModalPageVisibility='';sectionModalPageDisplayPriority='';sectionModalPageVisibilityPriority='';sectionModalPageWasActive=false;
 if(content)content.replaceChildren();
}
function closeSectionModal(){
 const dialog=document.getElementById('sectionModal');
 if(dialog?.open)dialog.close();
 restoreSectionModalPage();
 document.body.classList.remove('section-modal-open');
 window.scrollTo(0,sectionModalScrollY);
}
function openSectionModal(p,target){
 const dialog=document.getElementById('sectionModal');
 const content=document.getElementById('sectionModalContent');
 const title=document.getElementById('sectionModalTitle');
 if(!dialog||!content||!target)return;
 const profileDialog=document.getElementById('headerProfileDialog');
 if(profileDialog?.open)profileDialog.close();
 if(dialog.open)closeSectionModal();else restoreSectionModalPage();
 sectionModalScrollY=window.scrollY||document.documentElement.scrollTop||0;
 sectionModalPage=target;
 sectionModalPageDisplay=target.style.getPropertyValue('display');sectionModalPageVisibility=target.style.getPropertyValue('visibility');sectionModalPageDisplayPriority=target.style.getPropertyPriority('display');sectionModalPageVisibilityPriority=target.style.getPropertyPriority('visibility');sectionModalPageWasActive=target.classList.contains('active');
 sectionModalPlaceholder=document.createComment('section modal placeholder');
 target.parentNode.insertBefore(sectionModalPlaceholder,target);
 target.classList.add('section-modal-page','active');
 target.style.setProperty('display','block','important');target.style.setProperty('visibility','visible','important');target.style.setProperty('opacity','1','important');
 content.appendChild(target);
 if(p==='finance')portalFinanceHeaderControls();
 portalSectionModalOverlays(content);
 const labels={map:'Цели и колесо жизни',inner:'Внутренняя опора',projects:'Проекты',tasks:'Задачи',calendar:'Календарь',finance:'Финансы',notes:'Идеи и заметки',wishes:'Желания',journal:'Дневник',stats:'Статистика',archive:'Архив',about:'Обо мне',relationships:'Отношения',health:'Состояние',genealogy:'Родословная'};
 title.textContent=labels[p]||'Раздел';
 document.body.classList.add('section-modal-open');
 dialog.showModal();
 content.scrollTop=0;
}
document.getElementById('sectionModal')?.addEventListener('cancel',event=>{event.preventDefault();closeSectionModal()});
document.getElementById('sectionModal')?.addEventListener('close',()=>{
 if(document.body.classList.contains('section-modal-open')){
  restoreSectionModalPage();
  document.body.classList.remove('section-modal-open');
  window.scrollTo(0,sectionModalScrollY);
 }
});
function goto(p){
 if(ONE_PAGE_MODE){
  if(p==='overview'){closeSectionModal();viewState.page='overview';try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}return}
  const target=document.getElementById('page-'+p);
  if(!target){toast('Раздел пока недоступен');return}
  if(p==='tasks')renderTasks();
  if(p==='calendar')renderEvents();
  if(p==='archive')renderArchive();
  if(p==='map'){drawMap();activateMapTab('mindmap')}
  if(p==='about')renderGenealogy();
  if(p==='relationships')renderRelationships();
  if(p==='health')renderHealth();
  if(p==='projects')renderProjects();
  if(p==='inner')renderInnerCore();
  openSectionModal(p,target);
  if(p==='journal')renderJournal();
  viewState.page='overview';
  try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
  return;
 }
 if(['projects','relationships','health','inner'].includes(p)){goto('about');activateAboutTab(p);return}
 persistView();
 document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+p));
 document.querySelectorAll('.nav button').forEach(x=>{const active=x.dataset.page===p;x.classList.toggle('active',active);if(active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
 document.getElementById('crumb').textContent='НАВИГАТОР ЖИЗНИ / '+({overview:'ОБЗОР',tasks:'ЗАДАЧИ',map:'ЦЕЛИ И БАЛАНС',calendar:'КАЛЕНДАРЬ',finance:'ФИНАНСЫ',notes:'ЗАМЕТКИ',wishes:'ЖЕЛАНИЯ',journal:'ДНЕВНИК',stats:'СТАТИСТИКА',archive:'АРХИВ',about:'ОБО МНЕ',relationships:'ОТНОШЕНИЯ',health:'ЗДОРОВЬЕ',projects:'ПРОЕКТЫ',inner:'ВНУТРЕННЯЯ ОПОРА',genealogy:'РОДОСЛОВНАЯ И ДНК'}[p]||p).toUpperCase();
 viewState.page=p;
 if(p==='tasks')renderTasks();if(p==='calendar')renderEvents();if(p==='archive')renderArchive();if(p==='map'){drawMap();activateMapTab('mindmap')}if(p==='journal')requestAnimationFrame(()=>renderJournal());if(p==='about')renderGenealogy();if(p==='relationships')renderRelationships();if(p==='health')renderHealth();if(p==='projects')renderProjects();if(p==='inner')renderInnerCore();
 try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
 restoreScrollForPage(p);
}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>goto(b.dataset.page));
document.getElementById('sectionModalClose')?.addEventListener('click',closeSectionModal);
document.getElementById('sectionModal')?.addEventListener('click',event=>{if(event.target===event.currentTarget)closeSectionModal()});
document.getElementById('sectionModalHome')?.addEventListener('click',()=>goto('overview'));
const overviewHome=document.getElementById('page-overview');
const overviewEvents=overviewHome?.querySelector('.overview-week-card');
const overviewFocus=overviewHome?.querySelector('#smartFocusBlock');
// Keep the dashboard's authored order: Focus day, Current tasks, Shopping, Upcoming events.
const aboutHead=document.querySelector('#page-about .page-head');
if(aboutHead){
 const dataActions=document.createElement('div');dataActions.className='about-data-actions';dataActions.setAttribute('aria-label','Управление данными');
 ['exportBtn','importBtn'].forEach(id=>{const button=document.getElementById(id);if(button){button.classList.remove('legacy-data-action');button.classList.add('profile-data-action');dataActions.appendChild(button)}});
 aboutHead.appendChild(dataActions);
}
document.querySelectorAll('[data-map-tab-open]').forEach(button=>button.addEventListener('click',()=>setTimeout(()=>activateMapTab(button.dataset.mapTabOpen),0)));


document.getElementById('innerTabs')?.addEventListener('click',e=>{const button=e.target.closest('[data-inner-tab]');if(button)activateInnerTab(button.dataset.innerTab)});
document.getElementById('genealogyTabs')?.addEventListener('click',e=>{const button=e.target.closest('[data-genealogy-tab]');if(button)activateGenealogyTab(button.dataset.genealogyTab)});
document.getElementById('genealogyFamilyContent')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-person-save]');
 if(!button)return;
 const card=button.closest('[data-person-id]');
 if(!card)return;
 const personId=card.dataset.personId;
 const values={};
 card.querySelectorAll('[data-person-field]').forEach(field=>{values[field.dataset.personField]=field.value.trim()});
 state.genealogy ||= structuredClone(DEFAULT_GENEALOGY);
 state.genealogy.personDetails ||= {};
 state.genealogy.personDetails[personId]={fullName:values.fullName||'',relationship:values.relationship||'',birthDate:values.birthDate||'',deathDate:values.deathDate||'',years:values.years||'',birthplace:values.birthplace||'',profession:values.profession||'',education:values.education||'',source:values.source||'',notes:values.notes||''};
 if(save())toast('Информация о родственнике сохранена');
});
function toggleGenealogyHealthDetails(){genealogyHealthRevealed=!genealogyHealthRevealed;renderGenealogy()}
document.getElementById('genealogyHealthReveal')?.addEventListener('click',toggleGenealogyHealthDetails);
document.querySelector('.genealogy-health-head h2')?.addEventListener('click',toggleGenealogyHealthDetails);
document.querySelector('.genealogy-health-head h2')?.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleGenealogyHealthDetails()}});
document.querySelector('.genealogy-health-head .eyebrow')?.addEventListener('click',toggleGenealogyHealthDetails);
function openQuickNoteDialog(){const dialog=document.getElementById('headerNotesDialog');if(!dialog)return;if(!dialog.open)dialog.showModal();requestAnimationFrame(()=>document.getElementById('headerQuickNoteText')?.focus())}
document.getElementById('aboutQuickNotesGuideToggle')?.addEventListener('click',()=>{
 const button=document.getElementById('aboutQuickNotesGuideToggle'),panel=document.getElementById('aboutQuickNotesGuide');
 if(!button||!panel)return;
 const open=panel.hidden;panel.hidden=!open;button.setAttribute('aria-expanded',String(open));
 button.textContent=open?'Скрыть путь быстрых записей':'Где мои быстрые записи?';
 if(open)panel.scrollIntoView({behavior:'smooth',block:'start'});
});
document.getElementById('quickAdd')?.addEventListener('click',openQuickNoteDialog);
document.getElementById('smartQuickTaskForm')?.addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('smartQuickTaskInput'),title=input?.value.trim();if(!title)return;state.quickTasks ||= [];state.quickTasks.push({id:'qt'+Date.now(),title,done:false,isPinned:false,createdAt:Date.now(),dueDate:localISODate(),priority:'important'});input.value='';save();renderSmartFocus()});
document.getElementById('lifeQuickTaskForm')?.addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('lifeQuickTaskInput'),title=input?.value.trim();if(!title)return;state.quickTasks ||= [];state.quickTasks.push({id:'qt'+Date.now(),title,done:false,createdAt:Date.now()});input.value='';save();renderLifeNavigator();});
document.getElementById('lifeZodiac')?.addEventListener('change',e=>{state.lifeNavigator ||= {};state.lifeNavigator.zodiac=e.target.value;save();updateLifeHoroscope()});
document.getElementById('lifeWeatherForm')?.addEventListener('submit',async event=>{
 event.preventDefault();
 const input=document.getElementById('lifeWeatherCity'),button=document.getElementById('lifeWeatherRefresh'),city=input?.value.trim();
 if(!city)return;
 if(button)button.disabled=true;
 try{
  await resolveLifeWeatherCity(city);
  await loadLifeWeather();
  renderDailyContext();
  toast('Город сохранён');
 }catch(error){toast(error.message||'Не удалось обновить погоду')}
 finally{if(button)button.disabled=false}
});
document.getElementById('addMainGoal')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openModal('branch')});
document.getElementById('homeLogo')?.addEventListener('click',()=>{goto('overview');window.scrollTo({top:0,behavior:'smooth'})});document.querySelectorAll('[data-goto]').forEach(b=>{b.onclick=e=>{const interactive=e.target.closest('button,input,a,label,select,textarea');if(interactive&&interactive!==b)return;if(b.tagName==='A')e.preventDefault();if(b.dataset.goto==='finance'&&window.PlansBoardFinance?.open){e.stopPropagation();window.PlansBoardFinance.open();return}goto(b.dataset.goto)};if(b.classList.contains('dashboard-link'))b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(b.dataset.goto==='finance'&&window.PlansBoardFinance?.open)window.PlansBoardFinance.open();else goto(b.dataset.goto)}}});
/* Карточка «Финансы» открывает исходную табличную модель PlansBoardFinance. */
document.addEventListener('click',event=>{
 const financeLink=event.target.closest('.dashboard-finance-summary[data-goto="finance"]');
 if(!financeLink)return;
 if(event.target.closest('button,input,a,label,select,textarea'))return;
 event.preventDefault();
 event.stopImmediatePropagation();
 if(window.PlansBoardFinance?.open)window.PlansBoardFinance.open();
 else goto('finance');
},true);
const GOAL_PLANS={
travel:[
['Определить маршрут и даты',['Выбрать порядок стран и города','Сверить сезон, погоду и визовые условия','Составить календарь поездки']],
['Рассчитать бюджет поездки',['Оценить перелёты и переезды','Посчитать жильё, питание и связь','Заложить страховку и резерв']],
['Подготовить документы',['Проверить срок действия паспорта','Проверить правила въезда каждой страны','Оформить страховку и сохранить копии документов']],
['Забронировать транспорт и жильё',['Сравнить билеты и багаж','Выбрать безопасные районы проживания','Проверить условия отмены бронирований']],
['Собрать вещи и подготовиться к выезду',['Подготовить банковские карты и наличные','Настроить связь, карты и офлайн-доступ','Собрать аптечку и проверить багаж']]
],
work:[
['Определить услуги и позиционирование',['Выбрать категории товаров для портфолио','Сформировать 2–3 пакета услуг и цены','Описать преимущества опыта в своей профессиональной области']],
['Создать портфолио из 5 кейсов',['Подготовить исходные фото и материалы','Сделать главные и дополнительные слайды','Показать задачу, решение и результат каждого кейса']],
['Подготовить рабочие шаблоны',['Собрать сетки и типографику','Создать шаблоны в Canva или Figma','Проверить адаптацию под Ozon и Wildberries']],
['Оформить профили и поиск клиентов',['Заполнить профили на подходящих площадках','Подготовить короткое коммерческое предложение','Составить список потенциальных клиентов']],
['Запустить продажи и улучшать процесс',['Отправлять 5–10 целевых откликов в неделю','Собирать обратную связь и отзывы','Отслеживать доход, время и прибыльность заказов']]
],
logistics:[
['Собрать информацию по активам и вещам',['Составить список автомобиля, мотоцикла и вещей','Собрать документы, фото и сведения о состоянии','Определить ответственных и сроки']],
['Организовать продажу автомобиля в Москве',['Согласовать с Сергеем состояние и документы','Определить рыночную цену и способ продажи','Оформить сделку и передачу денег']],
['Организовать продажу мотоцикла в другом городе',['Проверить документы и состояние','Согласовать цену и показ','Оформить сделку и передачу']],
['Спланировать перевозку вещей',['Составить опись и объём груза','Сравнить перевозчиков и стоимость','Согласовать адрес, дату и приёмку']],
['Определить личный транспорт',['Сформировать бюджет на автомобиль и электровелосипед','Сравнить варианты и расходы на содержание','Покупать после расчёта бюджета']]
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
  return '<section class="goal-preview-item"><div class="goal-preview-top"><button type="button" class="goal-preview-name" data-goal-open="'+esc(b.id)+'">'+esc(goalDisplayTitle(b.title||'Новая цель'))+'</button><button type="button" class="goal-preview-toggle" data-goal-preview-toggle="'+esc(b.id)+'" aria-expanded="false">⌄</button></div><div class="goal-preview-meta">'+done+' из '+total+' шагов · '+pct+'%</div><span class="goal-preview-progress"><i style="width:'+pct+'%"></i></span><div class="goal-preview-tasks" data-goal-preview-tasks="'+esc(b.id)+'" hidden>'+(tasks||'<p class="muted small">Для этой цели пока нет шагов.</p>')+'</div></section>';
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
 if(goalsHost)goalsHost.innerHTML=branches.length?branches.slice(0,6).map(b=>{const n=(b.items||[]).length,d=(b.items||[]).filter(x=>x.done).length,p=n?Math.round(d/n*100):0;return '<button type="button" class="life-nav-goal" data-life-goal="'+esc(b.id)+'"><b>'+esc(goalDisplayTitle(b.title||'Цель'))+'</b><small>'+p+'% · '+d+'/'+n+'</small></button>'}).join(''):'<div class="life-nav-empty">Добавь цели в разделе «Колесо жизни».</div>';
 if(goalsHost)goalsHost.querySelectorAll('[data-life-goal]').forEach(el=>el.addEventListener('click',()=>goto('map')));
 const eventsHost=document.getElementById('lifeNavEvents'),start=new Date(now.getFullYear(),now.getMonth(),now.getDate()),end=new Date(start);end.setDate(end.getDate()+7);
 const upcoming=(state.events||[]).map((e,i)=>({e,i,date:smartItemDate(e.start||e.date||'')})).filter(x=>x.date&&x.date>=start&&x.date<end).sort((a,b)=>a.date-b.date);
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
async function resolveLifeWeatherCity(city){
 const query=String(city||'').trim();
 if(!query)throw new Error('Укажи город');
 const url='https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(query)+'&count=1&language=ru&format=json';
 const response=await fetch(url);
 if(!response.ok)throw new Error('Не удалось найти город');
 const result=(await response.json()).results?.[0];
 if(!result)throw new Error('Город не найден. Проверь написание.');
 state.lifeNavigator ||= {};
 state.lifeNavigator.city=result.name;
 state.lifeNavigator.country=result.country||'';
 state.lifeNavigator.latitude=Number(result.latitude);
 state.lifeNavigator.longitude=Number(result.longitude);
 state.lifeNavigator.timezone=result.timezone||'auto';
 if(!Number.isFinite(state.lifeNavigator.latitude)||!Number.isFinite(state.lifeNavigator.longitude))throw new Error('Для города не найдены координаты');
 if(!save())throw new Error('Не удалось сохранить город');
 return state.lifeNavigator;
}
async function loadLifeWeather(){
 const temp=document.getElementById('smartWeatherTemp'),desc=document.getElementById('smartWeatherPressure'),icon=document.getElementById('smartWeatherIcon'),status=document.getElementById('lifeWeatherStatus');
 const location=state.lifeNavigator||{};
 if(!Number.isFinite(Number(location.latitude))||!Number.isFinite(Number(location.longitude))){
  if(temp)temp.textContent='Город не выбран';
  if(desc)desc.textContent='Укажи город ниже';
  if(icon)icon.textContent='🌤️';
  if(status)status.textContent='Погода не настроена';
  return;
 }
 try{
  if(temp)temp.textContent='Загружаем погоду…';
  const params=new URLSearchParams({latitude:String(location.latitude),longitude:String(location.longitude),current:'temperature_2m,weather_code,pressure_msl',timezone:'auto'});
  const response=await fetch('https://api.open-meteo.com/v1/forecast?'+params.toString());
  if(!response.ok)throw new Error('Погода временно недоступна');
  const current=(await response.json()).current,code=Number(current.weather_code);
  const labels=code===0?'Ясно':code<=3?'Облачность':code<=48?'Туман':code<=67?'Дождь':code<=77?'Снег':code<=82?'Ливень':code<=86?'Снегопад':'Гроза';
  const symbols=code===0?'☀️':code<=3?'⛅':code<=48?'🌫️':code<=67?'🌧️':code<=77?'❄️':code<=82?'🌦️':code<=86?'🌨️':'⛈️';
  const place=[location.city,location.country].filter(Boolean).join(', ');
  if(temp)temp.textContent=Math.round(current.temperature_2m)+'°C · '+labels;
  if(desc)desc.textContent=place+' · '+Math.round(current.pressure_msl)+' гПа';
  if(icon)icon.textContent=symbols;if(status)status.textContent='Текущая погода · Open-Meteo';
 }catch(error){
  if(temp)temp.textContent='Погода недоступна';
  if(desc)desc.textContent=[location.city,location.country].filter(Boolean).join(', ')+' · ошибка загрузки';
  if(icon)icon.textContent='☁️';if(status)status.textContent='Проверь подключение к интернету.';
  console.warn('Life Space weather unavailable:',error);
 }
}



// ==========================================
// SMART DAILY CONTEXT
// ==========================================

let dailyContextWeatherPromise = null;
let dailyContextKpPromise = null;
let dailyContextWeatherFetchedAt = 0;
let dailyContextKpFetchedAt = 0;
let dailyContextRenderId = 0;
const DAILY_CONTEXT_WEATHER_TTL = 30 * 60 * 1000;
const DAILY_CONTEXT_KP_TTL = 10 * 60 * 1000;

function dailyContextLocalParts(date = new Date()) {
 const parts = new Intl.DateTimeFormat('en-CA', {
  timeZone: state.lifeNavigator?.timezone || 'UTC',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', hourCycle: 'h23'
 }).formatToParts(date);
 const value = Object.fromEntries(parts.map(part => [part.type, part.value]));
 return {
  date: `${value.year}-${value.month}-${value.day}`,
  hour: value.hour
 };
}

function dailyContextNumber(value) {
 if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) return null;
 const number = Number(value);
 return Number.isFinite(number) ? number : null;
}

async function getDailyContextWeather() {
 if (dailyContextWeatherPromise && dailyContextWeatherFetchedAt && Date.now() - dailyContextWeatherFetchedAt < DAILY_CONTEXT_WEATHER_TTL) return dailyContextWeatherPromise;

 dailyContextWeatherPromise = (async () => {
  try {
   const location=state.lifeNavigator||{};
   if(!Number.isFinite(Number(location.latitude))||!Number.isFinite(Number(location.longitude)))return null;
   const params=new URLSearchParams({latitude:String(location.latitude),longitude:String(location.longitude),hourly:'pressure_msl,wind_speed_10m,relative_humidity_2m,cloud_cover',daily:'sunrise,sunset',forecast_days:'2',past_days:'1',wind_speed_unit:'ms',timezone:location.timezone||'Asia/Vladivostok'});
   const url='https://api.open-meteo.com/v1/forecast?'+params.toString();
   const response = await fetch(url);
   if (!response.ok) throw new Error(`Open-Meteo HTTP ${response.status}`);
   const data = await response.json();
   if (!Array.isArray(data.hourly?.time) || !data.hourly.time.length || !Array.isArray(data.daily?.time)) {
    throw new Error('Open-Meteo returned incomplete weather data');
   }
   dailyContextWeatherFetchedAt = Date.now();
   return data;
  } catch (error) {
   console.warn('Daily context weather unavailable:', error);
   // Не кэшируем ошибку: следующий renderDailyContext сможет повторить запрос.
   dailyContextWeatherPromise = null;
   return state.weather?.hourly?.time && state.weather?.daily?.time ? state.weather : null;
  }
 })();

 return dailyContextWeatherPromise;
}

async function getDailyContextKp() {
 if (dailyContextKpPromise && (!dailyContextKpFetchedAt || Date.now() - dailyContextKpFetchedAt < DAILY_CONTEXT_KP_TTL)) return dailyContextKpPromise;

 dailyContextKpPromise = (async () => {
  try {
   const response = await fetch('https://api.swpc.noaa.gov/json/planetary_k_index_1m.json');
   if (!response.ok) throw new Error(`NOAA HTTP ${response.status}`);
   const data = await response.json();
   if (!Array.isArray(data)) {
    dailyContextKpPromise = null;
    return null;
   }

   const entries = data.map(item => ({
    time: item?.time_tag || item?.time_tag_utc || '',
    value: dailyContextNumber(item?.kp_index ?? item?.estimated_kp ?? item?.kp)
   })).filter(item => item.value !== null && item.value >= 0 && item.value <= 9);

   if (!entries.length) {
    dailyContextKpPromise = null;
    return null;
   }
   entries.sort((a, b) => String(a.time).localeCompare(String(b.time)));
   dailyContextKpFetchedAt = Date.now();
   return entries[entries.length - 1].value;
  } catch (error) {
   console.warn('Daily context geomagnetic data unavailable:', error);
   // Не кэшируем ошибку: следующий renderDailyContext сможет повторить запрос.
   dailyContextKpPromise = null;
   return null;
  }
 })();

 return dailyContextKpPromise;
}

function getDailyContextDaylight(sunrise, sunset) {
 const toMinutes = value => {
  const match = String(value || '').match(/T(\d{2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
 };
 const start = toMinutes(sunrise);
 const end = toMinutes(sunset);
 if (start === null || end === null || end <= start) return null;
 return (end - start) / 60;
}

function hasDailyContextMoodSignal() {
 const entries = Array.isArray(state.journal) ? [...state.journal] : [];
 const difficultMoods = new Set(['тревожно', 'устала', 'грустно']);
 const latest = entries
  .filter(entry => entry && typeof entry.mood === 'string' && entry.mood.trim())
  .sort((a, b) => {
   const dateA = dailyContextNumber(a.createdAt ?? a.timestamp) ?? 0;
   const dateB = dailyContextNumber(b.createdAt ?? b.timestamp) ?? 0;
   return dateB - dateA;
  })
  .slice(0, 3);

 return latest.length === 3 && latest.every(entry =>
  difficultMoods.has(entry.mood.trim().toLocaleLowerCase('ru-RU'))
 );
}

async function renderDailyContext() {
 const signalsHost = document.getElementById('dailyContextSignals');
 const astroHost = document.getElementById('dailyContextAstroContent');
 if (!signalsHost || !astroHost) return;

 const renderId = ++dailyContextRenderId;
 const dailyDate=document.getElementById('dailyContextDate');
 if(dailyDate){const zone=state.lifeNavigator?.timezone||'Asia/Vladivostok';dailyDate.textContent='На '+new Intl.DateTimeFormat('ru-RU',{timeZone:zone,weekday:'long',day:'numeric',month:'long'}).format(new Date());}
 const signals = [];
 let weatherDataAvailable = false,currentCloudCover=null,currentPressureValue=null;

 // E · Дневник: три последние записи с тяжёлыми эмоциональными отметками.
 if (hasDailyContextMoodSignal()) {
  signals.push({
   priority: 1, icon: '📝', title: 'Последние дни тяжёлые',
   text: 'В последних трёх записях ты отметила тревогу или усталость. Это не слабость, а повод бережнее распределить нагрузку.',
   action: 'Одно дело в день, остальное — в список, не в план.'
  });
 }

 // Погода и геомагнитные данные загружаются параллельно.
 const [weather, kp] = await Promise.all([
  getDailyContextWeather(),
  getDailyContextKp()
 ]);
 if (renderId !== dailyContextRenderId) return;

 if (weather?.hourly) {
  const hourly = weather.hourly;
  const times = Array.isArray(hourly.time) ? hourly.time : [];
  const local = dailyContextLocalParts();
  const targetTime = new Date(`${local.date}T${local.hour}:00:00`).getTime();
  let currentIndex = -1;
  let smallestDistance = Infinity;

  // Выбираем ближайший час к текущему местному времени.
  times.forEach((time, index) => {
   if (!String(time).startsWith(local.date + 'T')) return;
   const timeValue = new Date(time).getTime();
   if (!Number.isFinite(timeValue)) return;
   const distance = Math.abs(timeValue - targetTime);
   if (distance < smallestDistance) {
    smallestDistance = distance;
    currentIndex = index;
   }
  });

  if (currentIndex >= 0 && smallestDistance <= 90 * 60 * 1000) {
   // A · Изменение давления относительно значения 24 часа назад.
   const pressures = Array.isArray(hourly.pressure_msl) ? hourly.pressure_msl : [];
   const currentPressure = dailyContextNumber(pressures[currentIndex]);
   const previousPressure = dailyContextNumber(pressures[currentIndex - 24]);
   currentPressureValue=currentPressure;
   if(currentPressure!==null&&currentPressure<1000)signals.push({priority:2,tone:'risk',icon:'🌡',title:'Очень низкое атмосферное давление',text:`Сейчас около ${currentPressure.toFixed(0)} гПа. Это погодное значение, а не медицинский прогноз.`,action:'Проверь прогноз и оставь запас времени; при личной чувствительности делай паузы.'});
   else if(currentPressure!==null&&currentPressure<1010)signals.push({priority:2,tone:'neutral',icon:'🌡',title:'Пониженное атмосферное давление',text:`Сейчас около ${currentPressure.toFixed(0)} гПа. Само значение не предсказывает состояние.`,action:'Ориентируйся на фактическое самочувствие и обычный режим.'});
   else if(currentPressure!==null&&currentPressure<=1025)signals.push({priority:2,tone:'ok',icon:'🌡',title:'Атмосферное давление в обычном диапазоне',text:`Сейчас около ${currentPressure.toFixed(0)} гПа; это погодный показатель, не медицинская оценка.`,action:'Сохраняй обычный план и ориентируйся на реальные обстоятельства.'});
   else if(currentPressure!==null)signals.push({priority:2,tone:'neutral',icon:'🌡',title:'Повышенное атмосферное давление',text:`Сейчас около ${currentPressure.toFixed(0)} гПа. Одно число не определяет самочувствие.`,action:'Проверь прогноз и ориентируйся на фактическое состояние.'});

   if (currentPressure !== null && previousPressure !== null) {
    const pressureChange = Math.abs(currentPressure - previousPressure);
    if (pressureChange >= 8) {
     signals.push({
      priority: 2, tone:'risk', icon: '🌡', title: 'Заметное изменение давления за сутки',
      text: `Разница между текущим значением и значением около 24 часов назад — ${pressureChange.toFixed(1)} гПа. Это погодное изменение, не диагноз и не доказательство причины симптомов.`,
      action: 'Если замечаешь личную реакцию, добавь паузы и не ставь необязательные сложные дела вплотную.'
     });
    }
   }

   // B · Ветер.
   const windValues = Array.isArray(hourly.wind_speed_10m) ? hourly.wind_speed_10m : [];
   const wind = dailyContextNumber(windValues[currentIndex]);
   if (wind !== null && wind >= 15) {
    signals.push({
     priority: 4, icon: '💨', title: 'Сильный ветер',
     text: `Ветер ${wind.toFixed(1)} м/с.`,
     action: 'Для прогулки выбери более защищённый от ветра маршрут; вечером можно устроить спокойный отдых.'
    });
   }

   // D · Высокая влажность и облачность.
   const humidityValues = Array.isArray(hourly.relative_humidity_2m) ? hourly.relative_humidity_2m : [];
   const cloudValues = Array.isArray(hourly.cloud_cover) ? hourly.cloud_cover : [];
   const humidity = dailyContextNumber(humidityValues[currentIndex]);
   const cloudCover = dailyContextNumber(cloudValues[currentIndex]);
   currentCloudCover=cloudCover;
   if ([currentPressure, wind, humidity, cloudCover].some(value => value !== null)) weatherDataAvailable = true;
   if (humidity !== null && cloudCover !== null && humidity > 85 && cloudCover >= 75) {
    signals.push({
     priority: 6, icon: '🌧', title: 'Высокая влажность и пасмурно',
     text: 'Высокая влажность и серое небо могут субъективно сопровождаться вялостью.',
     action: 'Небольшое движение в течение дня и тёплый душ вечером могут помочь переключиться.'
    });
   }
  }

  // C · Световой день.
  const daily = weather.daily || {};
  const dailyTimes = Array.isArray(daily.time) ? daily.time : [];
  const sunriseIndex = dailyTimes.indexOf(local.date);
  if (sunriseIndex >= 0) {
   const daylight = getDailyContextDaylight(
    daily.sunrise?.[sunriseIndex],
    daily.sunset?.[sunriseIndex]
   );
   if (daylight !== null) weatherDataAvailable = true;
   if (daylight !== null && daylight < 9) {
    signals.push({
     priority: 5, icon: '🌅', title: 'Короткий световой день',
     text: `Световой день ${daylight.toFixed(1)} ч.`,
     action: 'Если есть возможность, проведи 15–20 минут на дневном свету в первой половине дня.'
    });
   }
  }
 }

 // F · Геомагнитный индекс NOAA. Не является медицинским показателем.
 if (kp !== null && kp >= 4) {
  signals.push({
   priority: 3, icon: '🌍', title: 'Геомагнитная активность',
   text: `Геомагнитный индекс Kp: ${kp}. Надёжная связь этого показателя с самочувствием не установлена.`,
   action: 'Ориентируйся на своё самочувствие и придерживайся привычного режима сна.'
  });
 }

 // Приоритет: E > A > F > B > C > D. Не более трёх сигналов.
 signals.sort((a, b) => a.priority - b.priority);
 const visibleSignals = signals.slice(0, 3);

 if (!visibleSignals.length) {
  const sourcesUnavailable = !weather && kp === null;
  const weatherUnavailable = !weather && kp !== null;
  const weatherIncomplete = !!weather && !weatherDataAvailable;
  const unavailable = sourcesUnavailable || weatherUnavailable || weatherIncomplete;
  const heading = sourcesUnavailable ? 'Данные временно недоступны' : weatherUnavailable ? 'Погодные данные недоступны' : weatherIncomplete ? 'Погодные данные неполные' : 'Особых сигналов нет';
  const message = sourcesUnavailable ? 'Не удалось получить погодные и геомагнитные данные. Проверь подключение к интернету.' : weatherUnavailable ? 'Геомагнитные данные получены, но погодные сигналы проверить не удалось.' : weatherIncomplete ? 'Сервис погоды ответил, но не вернул актуальные значения для проверки сигналов.' : 'Сегодня можно ориентироваться на свои планы и собственное самочувствие.';
  signalsHost.innerHTML = `
   <div class="daily-context-signal">
    <div class="daily-context-signal-icon" aria-hidden="true">${unavailable ? '☁️' : '☀️'}</div>
    <div class="daily-context-signal-content">
     <b>${heading}</b>
     <div class="muted">${message}</div>
    </div>
   </div>`;
 } else {
  signalsHost.innerHTML = visibleSignals.map(signal => `
   <article class="daily-context-signal ${esc(signal.tone||'neutral')}">
    <div class="daily-context-signal-icon" aria-hidden="true">${signal.icon}</div>
    <div class="daily-context-signal-content">
     <b>${esc(signal.title)}</b>
     <div class="muted">${esc(signal.text)}</div>
     <div class="daily-context-signal-action">${esc(signal.action)}</div>
    </div>
   </article>`).join('');
 }

 // Локальные дата, день недели и месяц берутся из выбранного города.
 const zone=state.lifeNavigator?.timezone||'Asia/Vladivostok';
 const calendarParts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'short',month:'2-digit'}).formatToParts(new Date()).map(part=>[part.type,part.value]));
 const weekdayIndex={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[calendarParts.weekday]??new Date().getDay();
 const monthIndex=Number(calendarParts.month)-1,weekdayNames=['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
 const weekdayName=weekdayNames[weekdayIndex],moon=lifeMoonInfo(new Date());
 const phaseAdvice=moon.name==='Полнолуние'
  ?{tone:'neutral',title:'Полнолуние · проверь реакцию',text:'Фаза Луны не предсказывает эмоции. Если чувствуешь сильное возбуждение или раздражение, сделай паузу, а не объясняй состояние Луной.',action:'Отложи эмоциональный ответ на 10 минут и проверь, что известно точно.'}
  :moon.name==='Убывающая Луна'||moon.name==='Последняя четверть'||moon.name==='Старая Луна'
   ?{tone:'ok',title:'Убывающая Луна · завершение',text:'Используй фазу как условный маркер завершения, а не как причину событий.',action:'Закрой один небольшой хвост или убери его в конкретный список.'}
   :moon.name==='Новолуние'
    ?{tone:'neutral',title:'Новолуние · обновление планов',text:'Фаза не задаёт результат, но может стать удобной датой для пересмотра намерений.',action:'Запиши одну цель и следующий выполнимый шаг.'}
    :{tone:'ok',title:'Растущая Луна · небольшой старт',text:'Не прогноз, а напоминание начать с малого независимо от лунной фазы.',action:'Выдели 10–15 минут на первый шаг важного дела.'};
 const weekdayAdvice=[
  {tone:'neutral',title:weekdayName+' · восстановление и настройка',text:'Проверь календарь и оставь место для отдыха; воскресенье не обязано быть продуктивным.',action:'Выбери один подготовительный шаг на неделю и время для восстановления.'},
  {tone:'neutral',title:weekdayName+' · начать спокойно',text:'Не пытайся закрыть всё сразу: сначала оцени реальные сроки и доступное время.',action:'Назначь одну главную задачу и добавь 15 минут запаса.'},
  {tone:'ok',title:weekdayName+' · фокус-блок',text:'Удобный повод выделить время на сложную задачу, без обещания особой продуктивности.',action:'Поставь один 25–45-минутный блок и убери отвлекающие уведомления.'},
  {tone:'neutral',title:weekdayName+' · сверка курса',text:'Середина недели — точка проверить, что продвигается и что стало неактуальным.',action:'Перенеси или сократи одну задачу, которая не помещается в реальное время.'},
  {tone:'ok',title:weekdayName+' · довести до результата',text:'Сосредоточься на завершении важного, а не на добавлении новых обязательств.',action:'Закрой один конкретный этап и запиши следующий шаг.'},
  {tone:'neutral',title:weekdayName+' · бережное завершение',text:'Оцени усталость по факту; не делай выводов только по календарю.',action:'Заверши одно дело, подготовь короткий план на следующую неделю и убери лишнее.'},
  {tone:'ok',title:weekdayName+' · личное время',text:'Оставь место для отдыха, хобби и бытовых дел без перегруза расписания.',action:'Выбери одно приятное занятие и одну небольшую бытовую задачу.'}
 ][weekdayIndex];
 const winter=[11,0,1].includes(monthIndex),cloudyWinter=winter&&currentCloudCover!==null&&currentCloudCover>=75;
 const advice=[phaseAdvice,weekdayAdvice];
 if(currentPressureValue!==null){
  if(currentPressureValue<1000)advice.unshift({tone:'risk',title:'Очень низкое атмосферное давление · '+Math.round(currentPressureValue)+' гПа',text:'Это погодное значение, не медицинский показатель и не прогноз симптомов. Проверь местный прогноз и условия на улице.',action:'Если замечаешь личную реакцию, оставь запас времени, делай паузы и не планируй необязательную нагрузку вплотную.'});
  else if(currentPressureValue<1010)advice.unshift({tone:'neutral',title:'Пониженное атмосферное давление · '+Math.round(currentPressureValue)+' гПа',text:'Показатель ниже 1010 гПа сам по себе не означает опасность и не позволяет предсказать самочувствие.',action:'Ориентируйся на реальные симптомы; при их отсутствии сохраняй обычный план.'});
  else if(currentPressureValue<=1025)advice.unshift({tone:'ok',title:'Атмосферное давление · '+Math.round(currentPressureValue)+' гПа',text:'В выбранном ориентировочном диапазоне; это не медицинская оценка.',action:'Сохраняй обычный режим и принимай решения по фактическим обстоятельствам.'});
  else advice.unshift({tone:'neutral',title:'Повышенное атмосферное давление · '+Math.round(currentPressureValue)+' гПа',text:'Погодный показатель выше условного диапазона; он не определяет состояние организма.',action:'Проверь прогноз и ориентируйся на самочувствие, а не на одно число.'});
 }
 if(cloudyWinter)advice.unshift({tone:'risk',title:'Зима и высокая облачность · '+Math.round(currentCloudCover)+'%',text:'В зимние месяцы плотная облачность сокращает доступный дневной свет. Это не диагноз и не объяснение эмоций, но полезный фактор планирования.',action:'По возможности выйди на улицу на 15–20 минут в светлое время, открой шторы утром и отметь настроение в дневнике.'});
 advice.push({tone:'neutral',title:'Профиль · «Эмоции возможны — опирайся на факты»',text:'Эмоция — сигнал о состоянии, но не доказательство того, что произошло или что произойдёт.',action:'Назови чувство → отдели наблюдаемый факт от предположения → проверь источник → выбери действие после паузы.'});
 astroHost.innerHTML=advice.map(item=>`<article class="daily-context-signal daily-context-advice ${esc(item.tone)}"><div class="daily-context-signal-content"><b>${esc(item.title)}</b><div class="muted">${esc(item.text)}</div><div class="daily-context-signal-action">${esc(item.action)}</div></div></article>`).join('')+`<p class="muted small">Фаза Луны и день недели используются только как условные ориентиры. Давление и облачность — погодные данные, а не медицинский прогноз. При отсутствии актуальных данных рекомендации по ним не формируются.</p>`;
}


// Life Navigator opens in a dedicated modal; it no longer expands inside Focus day.
function openLifeNavigatorDialog(){
 const dialog=document.getElementById('lifeNavigatorDialog');
 if(!dialog)return;
 renderLifeNavigator();
 if(typeof dialog.showModal==='function'&&!dialog.open)dialog.showModal();
 else dialog.setAttribute('open','');
 requestAnimationFrame(()=>{positionVoiceButtons();dialog.querySelector('.life-navigator')?.scrollTo({top:0,behavior:'auto'})});
}
document.getElementById('lifeNavigatorOpen')?.addEventListener('click',openLifeNavigatorDialog);
document.getElementById('lifeNavigatorDashboardOpen')?.addEventListener('click',openLifeNavigatorDialog);
document.getElementById('lifeNavigatorTitle')?.addEventListener('click',()=>{
 const sections=[...document.querySelectorAll('#lifeNavigator .life-navigator-section')];
 const open=sections.some(section=>!section.open);
 sections.forEach(section=>{section.open=open});
});
document.getElementById('lifeNavigatorClose')?.addEventListener('click',()=>{
 const dialog=document.getElementById('lifeNavigatorDialog');if(dialog?.open)dialog.close();
});
document.getElementById('lifeNavigatorDialog')?.addEventListener('click',event=>{if(event.target===event.currentTarget)event.currentTarget.close()});
document.getElementById('lifeNavigatorDialog')?.addEventListener('close',()=>requestAnimationFrame(positionVoiceButtons));

// Daily context popup attached to the moon phase in the profile header.
document.getElementById('dailyContextOpen')?.addEventListener('click',event=>{
 const dialog=document.getElementById('dailyContextDialog');
 if(!dialog)return;
 if(typeof dialog.showModal==='function'&&!dialog.open)dialog.showModal();
 else dialog.setAttribute('open','');
 const placeDialog=()=>{
  const anchor=document.getElementById('dailyContextOpen')?.getBoundingClientRect();
  if(!anchor)return;
  const width=Math.min(760,window.innerWidth-28);
  const left=Math.max(14,Math.min(anchor.left,window.innerWidth-width-14));
  dialog.style.width=width+'px';dialog.style.left=left+'px';dialog.style.top='14px';
  const height=dialog.getBoundingClientRect().height;
  let top=anchor.bottom+8;
  if(top+height>window.innerHeight-14)top=Math.max(14,anchor.top-height-8);
  dialog.style.top=Math.max(14,Math.min(top,window.innerHeight-height-14))+'px';
 };
 placeDialog();
 renderDailyContext().then(()=>requestAnimationFrame(placeDialog));
});
document.getElementById('dailyContextClose')?.addEventListener('click',()=>{
 const dialog=document.getElementById('dailyContextDialog');
 if(dialog?.open&&typeof dialog.close==='function')dialog.close();
 else dialog?.removeAttribute('open');
});
document.getElementById('dailyContextDialog')?.addEventListener('click',event=>{
 if(event.target===event.currentTarget&&typeof event.currentTarget.close==='function')event.currentTarget.close();
});

function localDateKey(date){const d=new Date(date);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function smartItemDate(value){if(!value)return null;if(value instanceof Date)return Number.isNaN(value.getTime())?null:value;const raw=String(value).trim();const dateOnly=raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);const d=dateOnly?new Date(Number(dateOnly[1]),Number(dateOnly[2])-1,Number(dateOnly[3])):new Date(raw);return Number.isNaN(d.getTime())?null:d}
let smartWeatherRequested=false;
async function loadOperationalWeather(){
 const temp=document.getElementById('smartWeatherTemp'),desc=document.getElementById('smartWeatherPressure'),icon=document.getElementById('smartWeatherIcon'),status=document.getElementById('lifeWeatherStatus');
 try{
  const geoResponse=await fetch('https://geocoding-api.open-meteo.com/v1/search?name=Vladivostok&count=5&language=ru&format=json');
  if(!geoResponse.ok)throw new Error('Open-Meteo geocoding HTTP '+geoResponse.status);
  const geo=await geoResponse.json(),place=(geo.results||[]).find(item=>item.country_code==='RU')||(geo.results||[])[0];
  if(!place)throw new Error('Город Владивосток не найден');
  const params=new URLSearchParams({latitude:String(place.latitude),longitude:String(place.longitude),current:'temperature_2m,weather_code,pressure_msl',timezone:'Asia/Vladivostok'});
  const response=await fetch('https://api.open-meteo.com/v1/forecast?'+params.toString());
  if(!response.ok)throw new Error('Open-Meteo HTTP '+response.status);
  const current=(await response.json()).current,code=Number(current.weather_code);
  const labels=code===0?'Ясно':code<=3?'Облачно':code<=48?'Туман':code<=67?'Дождь':code<=77?'Снег':code<=82?'Ливень':code<=86?'Снегопад':'Гроза';
  const symbols=code===0?'☀️':code<=3?'⛅':code<=48?'🌫️':code<=67?'🌧️':code<=77?'❄️':code<=82?'🌦️':code<=86?'🌨️':'⛈️';
  if(temp)temp.textContent=Math.round(current.temperature_2m)+'°C · '+labels;
  if(desc)desc.textContent='Влдк · '+Math.round(current.pressure_msl)+' гПа';
  if(icon)icon.textContent=symbols;if(status)status.textContent='Текущая погода · Open-Meteo';
 }catch(error){
  if(temp)temp.textContent='Погода н/д';
  if(desc)desc.textContent='Влдк · давление н/д';
  if(icon)icon.textContent='☁️';if(status)status.textContent='Погодные данные недоступны';
  console.warn('Operational dashboard weather unavailable:',error);
 }
}
async function renderOperationalKp(){
 const value=document.getElementById('smartKpValue'),label=document.getElementById('smartKpLabel');
 if(value)value.textContent='…';
 const kp=await getDailyContextKp();
 if(value)value.textContent=kp===null?'н/д':'Kp '+Number(kp).toFixed(1);
 if(label)label.textContent=kp===null?'Нет данных NOAA':kp<5?'Спокойно':kp<6?'Повышенная активность':kp<7?'Слабая буря':kp<8?'Умеренная буря':'Сильная буря';
}
function initLifeDragSort(container,selector,keyOf,onOrder){
 if(!container)return;
 let dragged=null;
 container.querySelectorAll(selector).forEach(row=>{
  row.draggable=true;
  row.addEventListener('dragstart',event=>{
   if(event.target.closest('input,button,textarea,select')&&!event.target.closest('[data-task-drag-handle]')){event.preventDefault();return}
   dragged=row;row.classList.add('is-dragging');
   event.dataTransfer.effectAllowed='move';
   try{event.dataTransfer.setData('text/plain',keyOf(row))}catch(_){}
  });
  row.addEventListener('dragover',event=>{
   if(!dragged||dragged===row)return;
   event.preventDefault();event.dataTransfer.dropEffect='move';
   const rect=row.getBoundingClientRect();
   const after=event.clientY>rect.top+rect.height/2;
   container.insertBefore(dragged,after?row.nextSibling:row);
  });
  row.addEventListener('drop',event=>{event.preventDefault();if(dragged)onOrder(Array.from(container.querySelectorAll(selector)).map(keyOf))});
  row.addEventListener('dragend',()=>{
   dragged?.classList.remove('is-dragging');dragged=null;
   container.querySelectorAll('.is-dragging').forEach(el=>el.classList.remove('is-dragging'));
  });
 });
}
if(!window.__overviewAllTasksBound){window.__overviewAllTasksBound=true;document.addEventListener('click',event=>{if(!event.target.closest('[data-open-all-tasks]'))return;taskHubSelectedRef='';taskHubFilter='active';goto('tasks');renderTasks();});}
if(!window.__overviewTaskPlusBound){window.__overviewTaskPlusBound=true;document.addEventListener('click',event=>{const button=event.target.closest('[data-open-task-create]');if(!button)return;taskHubSelectedRef='';taskHubFilter='active';goto('tasks');renderTasks();requestAnimationFrame(()=>{const input=document.getElementById('taskHubInput');input?.focus();input?.scrollIntoView({behavior:'smooth',block:'center'});});});}
if(!window.__focusDayAllTasksPopupBound){window.__focusDayAllTasksPopupBound=true;
 const dialog=document.getElementById('focusDayAllTasksDialog'),opener=document.getElementById('focusDayAllTasksOpen');
 opener?.addEventListener('click',()=>{if(dialog&&!dialog.open)dialog.showModal();requestAnimationFrame(()=>document.getElementById('smartFocusList')?.focus({preventScroll:true}))});
 document.getElementById('focusDayAllTasksClose')?.addEventListener('click',()=>dialog?.close());
 dialog?.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog?.addEventListener('close',()=>opener?.focus({preventScroll:true}));
 dialog?.querySelector('[data-goto="tasks"]')?.addEventListener('click',()=>dialog.close());
}
if(!window.__smartFocusAddTaskBound){window.__smartFocusAddTaskBound=true;document.addEventListener('click',event=>{
 const button=event.target.closest('#smartFocusAddTask,#focusDayAddTask,#globalGoalsAddTask');if(!button)return;
 document.getElementById('focusDayAllTasksDialog')?.close();
 const origin=button.id==='globalGoalsAddTask'?'globalGoals':'focusDay';
 openModal('quickTask',null,null,origin);
 requestAnimationFrame(()=>document.getElementById('modalName')?.focus());
});}
// «Текущие задачи»: кнопка «＋» больше не записывает пустую строку в хранилище.
// Черновая строка существует только в памяти; в состояние попадает лишь непустая задача.
let currentTaskDraft=false;
function commitCurrentTaskDraft(value){
 const text=String(value||'').trim();currentTaskDraft=false;
 if(text){
  state.operationalDashboard ||= {foci:[]};
  if(!Array.isArray(state.operationalDashboard.foci))state.operationalDashboard.foci=[];
  if(!Array.isArray(state.operationalDashboard.fociIds))state.operationalDashboard.fociIds=[];
  state.operationalDashboard.foci.push(text);
  state.operationalDashboard.fociIds.push('of'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8));
  save();
 }
 renderOperationalFoci();
}
if(!window.__operationalFocusJumpBound){window.__operationalFocusJumpBound=true;document.addEventListener('click',event=>{
 const button=event.target.closest('#operationalFocusJump,#operationalFocusAdd');if(!button)return;
 if(button.id==='operationalFocusAdd'){const details=document.getElementById('focusDayManualDetails');if(details)details.open=true}
 currentTaskDraft=true;renderOperationalFoci();
 const host=document.getElementById('operationalFociList');host?.scrollTo({top:host.scrollHeight,behavior:'smooth'});
 requestAnimationFrame(()=>host?.querySelector('[data-current-task-draft] input')?.focus({preventScroll:true}));
});}
function renderOperationalFoci(){
 const host=document.getElementById('operationalFociList');if(!host)return;
 state.operationalDashboard ||= {foci:[]};
 if(!Array.isArray(state.operationalDashboard.foci))state.operationalDashboard.foci=[];
 const foci=state.operationalDashboard.foci;
 if(!Array.isArray(state.operationalDashboard.fociIds))state.operationalDashboard.fociIds=[];
 const focusIds=state.operationalDashboard.fociIds;
 while(focusIds.length<foci.length)focusIds.push('of'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8));
 if(focusIds.length>foci.length)focusIds.splice(foci.length);
 // Пустые записи остаются в хранилище нетронутыми, но не отображаются.
 const visibleIndexes=foci.map((value,index)=>String(value||'').trim()?index:-1).filter(index=>index>=0);
 const draftRow=currentTaskDraft?'<div class="operational-focus-row row-item" data-current-task-draft><input type="text" maxlength="160" value="" aria-label="Новая текущая задача" placeholder="Новая задача"><button type="button" data-current-task-draft-cancel aria-label="Отменить" title="Отменить">×</button></div>':'';
 host.innerHTML='<div class="focus-day-manual-list">'+visibleIndexes.map(index=>'<div class="operational-focus-row row-item" data-operational-focus-sort="'+index+'" data-operational-focus-id="'+focusIds[index]+'"><input type="text" maxlength="160" value="'+esc(foci[index])+'" data-operational-focus-id="'+focusIds[index]+'" aria-label="Текущая задача '+(index+1)+'"><button type="button" data-operational-focus-remove-id="'+focusIds[index]+'" aria-label="Удалить задачу" title="Удалить">×</button></div>').join('')+draftRow+'</div>';
 const draft=host.querySelector('[data-current-task-draft]');
 if(draft){
  const input=draft.querySelector('input');let done=false;
  const finish=value=>{if(done)return;done=true;commitCurrentTaskDraft(value)};
  input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();finish(input.value)}else if(event.key==='Escape'){event.preventDefault();finish('')}});
  input.addEventListener('blur',()=>setTimeout(()=>finish(input.value),120));
  draft.querySelector('[data-current-task-draft-cancel]').addEventListener('mousedown',event=>{event.preventDefault();finish('')});
 }
 initLifeDragSort(host.querySelector('.focus-day-manual-list'),'[data-operational-focus-sort]',row=>row.dataset.operationalFocusSort,order=>{
  const current=state.operationalDashboard.foci.slice(),ids=state.operationalDashboard.fociIds.slice();
  const shown=order.map(Number),hidden=current.map((_,index)=>index).filter(index=>!shown.includes(index));
  const full=shown.concat(hidden);
  state.operationalDashboard.foci=full.map(index=>current[index]);state.operationalDashboard.fociIds=full.map(index=>ids[index]);save();renderOperationalFoci()});
 host.querySelectorAll('[data-operational-focus-sort] input[data-operational-focus-id]').forEach(input=>input.addEventListener('change',()=>{const id=input.dataset.operationalFocusId,index=state.operationalDashboard.fociIds.indexOf(id);if(index<0)return;state.operationalDashboard.foci[index]=input.value.trim();save();}));
 host.querySelectorAll('[data-operational-focus-remove-id]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();const id=button.dataset.operationalFocusRemoveId,index=state.operationalDashboard.fociIds.indexOf(id);if(index<0)return;state.operationalDashboard.foci.splice(index,1);state.operationalDashboard.fociIds.splice(index,1);save();renderOperationalFoci();}));
}
function focusActionStore(row){
 if(!row)return null;
 if(row.source==='project'){row.project.nextStepActions=Array.isArray(row.project.nextStepActions)?row.project.nextStepActions:[];return row.project.nextStepActions}
 row.task.actions=Array.isArray(row.task.actions)?row.task.actions:[];return row.task.actions;
}
function focusActionStepStore(action){
 action.steps=Array.isArray(action.steps)?action.steps:[];return action.steps;
}
function closeFocusActionDialog(){document.getElementById('focusActionDialog')?.remove();document.removeEventListener('keydown',focusActionDialogKey)}
function focusActionDialogKey(event){if(event.key==='Escape')closeFocusActionDialog()}
function openFocusActionDialog(ref){
 const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===ref);
 if(!row){toast('Задача не найдена');return}
 closeFocusActionDialog();
 const overlay=document.createElement('div');overlay.id='focusActionDialog';overlay.className='focus-action-overlay';
 overlay.innerHTML='<div class="focus-action-dialog" role="dialog" aria-modal="true" aria-labelledby="focusActionTitle"><button type="button" class="focus-action-close" aria-label="Закрыть">×</button><section class="focus-action-main"><small class="focus-action-kicker">ЦЕЛЬ</small><h2 id="focusActionTitle"></h2><form class="focus-action-add"><input name="action" maxlength="160" placeholder="Новое действие" aria-label="Новое действие" required><button type="submit" aria-label="Добавить действие">＋</button></form><div class="focus-action-list" role="list"></div><details class="focus-action-extra"><summary>Дополнительно</summary><div class="focus-action-extra-content"></div></details></section><section class="focus-action-steps" hidden><button type="button" class="focus-action-back">← Действия</button><small class="focus-action-kicker">ПОРЯДОК ВЫПОЛНЕНИЯ</small><h3 class="focus-action-step-title"></h3><form class="focus-action-step-add"><input name="step" maxlength="180" placeholder="Следующий шаг" aria-label="Следующий шаг" required><button type="submit" aria-label="Добавить шаг">＋</button></form><ol class="focus-action-step-list"></ol><details class="focus-action-extra focus-action-step-extra"><summary>Дополнительно</summary><div class="focus-action-extra-content"></div></details></section></div>';
 document.body.appendChild(overlay);
 const dialog=overlay.querySelector('.focus-action-dialog'),main=overlay.querySelector('.focus-action-main'),stepsPanel=overlay.querySelector('.focus-action-steps');
 overlay.querySelector('#focusActionTitle').textContent=row.title;
 const actionList=overlay.querySelector('.focus-action-list'),extra=overlay.querySelector('.focus-action-extra-content');
 const taskNote=String(row.task?.note||row.task?.description||row.project?.notes||'').trim();
 extra.textContent=taskNote||'Дополнительной информации нет.';
 const actions=focusActionStore(row);let selectedActionId=null;
 const makeId=prefix=>prefix+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
 const renderActions=()=>{
  actionList.innerHTML=actions.length?actions.map((action,index)=>'<button type="button" class="focus-action-item" data-focus-action="'+esc(action.id)+'"><span class="focus-action-number">'+(index+1)+'</span><span class="focus-action-item-title">'+esc(action.title||'Действие')+'</span><span class="focus-action-chevron">›</span></button>').join(''):'<p class="focus-action-empty">Добавь первое действие</p>';
 };
 const renderSteps=()=>{
  const action=actions.find(item=>item.id===selectedActionId);if(!action)return;
  const list=focusActionStepStore(action),listHost=stepsPanel.querySelector('.focus-action-step-list');
  stepsPanel.querySelector('.focus-action-step-title').textContent=action.title||'Действие';
  listHost.innerHTML=list.length?list.map((step,index)=>{const item=typeof step==='string'?{text:step,done:false}:step;return '<li class="'+(item.done?'done':'')+'"><label><input type="checkbox" data-focus-step-check="'+index+'" '+(item.done?'checked':'')+'><span>'+esc(item.text||item.title||'Шаг')+'</span></label><div class="focus-action-step-controls"><button type="button" data-focus-step-up="'+index+'" aria-label="Переместить вверх" '+(index===0?'disabled':'')+'>↑</button><button type="button" data-focus-step-down="'+index+'" aria-label="Переместить вниз" '+(index===list.length-1?'disabled':'')+'>↓</button><button type="button" data-focus-step-delete="'+index+'" aria-label="Удалить шаг">×</button></div></li>'}).join(''):'<li class="focus-action-empty-step">Добавь первый шаг</li>';
  const detail=String(action.note||action.description||'').trim();stepsPanel.querySelector('.focus-action-step-extra .focus-action-extra-content').textContent=detail||'Дополнительной информации нет.';
 };
 const openAction=actionId=>{selectedActionId=actionId;renderSteps();dialog.classList.add('has-action');stepsPanel.hidden=false;stepsPanel.querySelector('.focus-action-step-add input').focus()};
 const saveRow=()=>{if(!save())return false;return true};
 overlay.querySelector('.focus-action-close').addEventListener('click',closeFocusActionDialog);
 overlay.addEventListener('click',event=>{if(event.target===overlay)closeFocusActionDialog()});
 overlay.querySelector('.focus-action-back').addEventListener('click',()=>{dialog.classList.remove('has-action');stepsPanel.hidden=true;selectedActionId=null;});
 overlay.querySelector('.focus-action-add').addEventListener('submit',event=>{
  event.preventDefault();const input=event.currentTarget.elements.action,title=input.value.trim();if(!title)return;
  actions.push({id:makeId('action'),title,steps:[]});if(saveRow()){input.value='';renderActions();}else actions.pop();
 });
 actionList.addEventListener('click',event=>{const button=event.target.closest('[data-focus-action]');if(button)openAction(button.dataset.focusAction)});
 overlay.querySelector('.focus-action-step-add').addEventListener('submit',event=>{
  event.preventDefault();const input=event.currentTarget.elements.step,text=input.value.trim(),action=actions.find(item=>item.id===selectedActionId);if(!text||!action)return;
  const list=focusActionStepStore(action);list.push({id:makeId('step'),text,done:false});if(saveRow()){input.value='';renderSteps()}else list.pop();
 });
 stepsPanel.addEventListener('change',event=>{
  const checkbox=event.target.closest('[data-focus-step-check]');if(!checkbox)return;
  const action=actions.find(item=>item.id===selectedActionId),list=action&&focusActionStepStore(action),index=Number(checkbox.dataset.focusStepCheck);if(!list||!list[index])return;
  if(typeof list[index]==='string')list[index]={text:list[index],done:checkbox.checked};else list[index].done=checkbox.checked;
  if(saveRow())renderSteps();
 });
 stepsPanel.addEventListener('click',event=>{
  const up=event.target.closest('[data-focus-step-up]'),down=event.target.closest('[data-focus-step-down]'),del=event.target.closest('[data-focus-step-delete]');
  if(!up&&!down&&!del)return;
  const action=actions.find(item=>item.id===selectedActionId),list=action&&focusActionStepStore(action);if(!list)return;
  const index=Number((up||down||del).dataset.focusStepUp??(up||down||del).dataset.focusStepDown??(up||down||del).dataset.focusStepDelete);
  if(del)list.splice(index,1);else{const next=index+(up?-1:1);if(next<0||next>=list.length)return;[list[index],list[next]]=[list[next],list[index]]}
  if(saveRow())renderSteps();
 });
 renderActions();document.addEventListener('keydown',focusActionDialogKey);
 overlay.querySelector('.focus-action-add input').focus();
}
function renderSmartFocus(){
 if(!smartWeatherRequested){smartWeatherRequested=true;loadOperationalWeather()}
 const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const dateEl=document.getElementById('smartTodayDate');
 if(dateEl)dateEl.textContent=new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Vladivostok',weekday:'long',day:'numeric',month:'long'}).format(now);
 const moon=lifeMoonInfo(now),moonIcon=document.getElementById('smartMoonIcon'),moonPhase=document.getElementById('smartMoonPhase');
 if(moonIcon)moonIcon.textContent=moon.icon;
 if(moonPhase)moonPhase.textContent=moon.name;
 const todayKey=localDateKey(today);
 const todayEvents=(state.events||[]).map((event,index)=>({event,index,date:smartItemDate(event.start||event.date)})).filter(row=>row.date&&localDateKey(row.date)===todayKey).sort((a,b)=>a.date-b.date);
 const eventHost=document.getElementById('smartTodayEvent');
 if(eventHost)eventHost.innerHTML=todayEvents.length?todayEvents.map(({event})=>{
  const raw=String(event.start||event.date||''),time=raw.length>=16&&(raw[10]==='T'||raw[10]===' ')?raw.slice(11,16):'';
  const relation=taskRelationLabel(event);
  return '<span class="smart-event-label">СЕГОДНЯ</span> <b>'+esc(event.title||'Событие')+'</b><small>'+(time||'В течение дня')+'</small>'+(relation?'<small class="smart-event-link">Связано: '+esc(relation)+'</small>':'');
 }).join('<span class="smart-event-separator"> · </span>'):'Событий на сегодня нет';
 const todayDate=localISODate(today),horizonDate=localISODate(new Date(today.getTime()+7*86400000));
 const priorityRank={urgent:0,important:1,normal:2},reasonRank={overdue:0,today:1,urgent:2,pinned:3,soon:4,project:5,important:6};
 // Focus Day is an operational view: exclude archived goals and completed/on-hold projects.
 // Archived records remain stored and accessible in their own sections; this only filters the dashboard.
 const allRows=collectTaskHubItems({includeArchived:false});
 // A Global Goal (any source: quick task, goal step, subtask, project step) belongs only to its own dashboard block.
  // It is never shown in Focus Day, even if it was once placed in manualFocusRefs. The task itself is not touched.
 const items=allRows.filter(row=>!row.task.done&&lifeNavQuadrantForRow(row)!=='important-not-urgent').map(row=>{
  const due=String(row.dueDate||'').slice(0,10),pinned=row.source==='project'?!!row.project?.nextStepPinned:!!row.task.isPinned;
  const overdue=!!due&&due<todayDate,todayDue=due===todayDate,soon=!!due&&due>todayDate&&due<=horizonDate;
  const urgent=row.priority==='urgent',important=row.priority==='important',isProject=row.source==='project';
  let reasonCode,reason,rank;
  if(overdue){reasonCode='overdue';reason='Просрочено'}
  else if(todayDue){reasonCode='today';reason='Срок сегодня'}
  else if(urgent){reasonCode='urgent';reason='Срочный приоритет'}
  else if(pinned){reasonCode='pinned';reason='Закреплено'}
  else if(soon){reasonCode='soon';reason='Ближайший срок'}
  else if(isProject){reasonCode='project';reason='Следующий шаг проекта'}
  else if(important){reasonCode='important';reason='Важная задача'}
  else{reasonCode='other';reason='В общем списке'}
  rank=reasonRank[reasonCode]??7;
  const priorityText=row.priority==='urgent'?'срочно':row.priority==='important'?'важно':'';
  const badge=reason+(priorityText&&!['urgent','important'].includes(reasonCode)?' · '+priorityText:'');
  return {...row,reasonCode,reason,rank,pinned,badge};
 }).filter(Boolean).sort((a,b)=>{if(!!a.pinned!==!!b.pinned)return a.pinned?-1:1;const order=state.operationalDashboard?.focusOrder||[],ai=order.indexOf(a.taskRef),bi=order.indexOf(b.taskRef);if(ai>=0||bi>=0){if(ai<0)return 1;if(bi<0)return -1;return ai-bi}return a.rank-b.rank||(priorityRank[a.priority]??2)-(priorityRank[b.priority]??2)||String(a.dueDate||'9999-12-31').localeCompare(String(b.dueDate||'9999-12-31'))});
 const visible=items;
 state.operationalDashboard ||= {};
 state.operationalDashboard.manualFocusRefs=Array.isArray(state.operationalDashboard.manualFocusRefs)?state.operationalDashboard.manualFocusRefs:[];
 state.operationalDashboard.excludedUrgentRefs=Array.isArray(state.operationalDashboard.excludedUrgentRefs)?state.operationalDashboard.excludedUrgentRefs:[];
 const manualFocusRefs=state.operationalDashboard.manualFocusRefs;
 const excludedUrgentRefs=state.operationalDashboard.excludedUrgentRefs;
 const explicitQuadrant=row=>row.source==='project'?row.project?.nextStepNavigatorQuadrant:row.task?.navigatorQuadrant;
  // Автоматически (по приоритету/сроку) в фокус попадают только задачи с собственным приоритетом; подзадачи наследуют приоритет родителя и в фокус сами не переносятся.
  const focusRows=items.filter(row=>!excludedUrgentRefs.includes(row.taskRef)&&(manualFocusRefs.includes(row.taskRef)||(['important-urgent','not-important-urgent'].includes(lifeNavQuadrantForRow(row))&&(row.source!=='subtask'||explicitQuadrant(row)))));
 // Keep an explicit user-selected quadrant; assign the Focus Day default only when no valid quadrant is stored.
 focusRows.forEach(row=>{const current=row.source==='project'?row.project?.nextStepNavigatorQuadrant:row.task?.navigatorQuadrant;if(!LIFE_NAV_QUADRANTS.some(q=>q[0]===current)){if(row.source==='project')row.project.nextStepNavigatorQuadrant='not-important-not-urgent';else row.task.navigatorQuadrant='not-important-not-urgent';}});
 const setRowQuadrant=(ref,quadrant)=>{const item=collectTaskHubItems({includeArchived:true}).find(entry=>entry.taskRef===ref);if(!item)return;if(item.source==='project')item.project.nextStepNavigatorQuadrant=quadrant;else item.task.navigatorQuadrant=quadrant;};
 const completed=allRows.filter(row=>row.task.done).sort((a,b)=>Number(b.task.completedAt||b.task.doneAt||0)-Number(a.task.completedAt||a.task.doneAt||0));
 const host=document.getElementById('smartFocusList');if(!host)return;
 const focusHost=document.getElementById('focusDayTaskList');
 const renderRow=(row,index,archived=false,prefix='')=>{
  const token=prefix+(archived?'c':'a')+index,urgentClass=!archived&&['overdue','today','urgent'].includes(row.reasonCode)?' urgent':'',pinClass=!archived&&row.pinned?' pinned':'';
  const note=String(row.task?.note||row.task?.description||row.project?.notes||'').trim();
  const details=[row.context,row.badge||'',note].filter((value,i,array)=>value&&array.indexOf(value)===i);
  const due=row.dueDate?formatTaskDueDate(row.dueDate):'Без срока';
  const priority=row.priority==='urgent'?'Срочно':row.priority==='important'?'Важно':'Обычный приоритет';
  const ref=esc(row.taskRef);
  const linkedEvents=(state.events||[]).map((event,eventIndex)=>({event,eventIndex})).filter(({event})=>event.relatedTaskRef===row.taskRef||event.relatedTaskArchivedRef===row.taskRef);
  const eventMarkup=linkedEvents.length?linkedEvents.map(({event,eventIndex})=>{
   const value=event.start||event.date||'',date=smartItemDate(value),allDay=event.allDay||!String(value).includes('T');
   const label=date?date.toLocaleDateString('ru-RU',{day:'numeric',month:'short'})+(allDay?'':' · '+date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})):'Дата не указана';
   return '<button type="button" class="smart-focus-related-event" data-smart-open-event="'+eventIndex+'"><b>'+esc(event.title||'Событие')+'</b><small>'+esc(label)+'</small></button>';
  }).join(''):'<p class="smart-focus-empty-note">Пока нет связанных событий.</p>';
  const sourceSteps=row.source==='project'?(row.project?.nextStepSteps||[]):(row.task?.steps||row.task?.implementationSteps||[]);
  const normalizedSteps=Array.isArray(sourceSteps)?sourceSteps:[];
  const stepsMarkup=normalizedSteps.map((step,stepIndex)=>{
   const item=typeof step==='string'?{text:step,done:false}:step||{},text=String(item.text||item.title||'').trim();
   if(!text)return '';
   return '<div class="smart-focus-implementation-step"><label><input type="checkbox" data-smart-step-done-ref="'+ref+'" data-smart-step-index="'+stepIndex+'" '+(item.done?'checked':'')+'><span class="'+(item.done?'is-done':'')+'">'+esc(text)+'</span></label><button type="button" data-smart-step-remove-ref="'+ref+'" data-smart-step-index="'+stepIndex+'" aria-label="Удалить шаг">×</button></div>';
  }).join('');
  return '<article class="smart-focus-item row-item'+urgentClass+pinClass+(archived?' smart-focus-completed':'')+'" data-task-ref="'+ref+'"><input type="checkbox" data-smart-done-ref="'+ref+'" '+(archived?'checked':'')+' aria-label="'+(archived?'Вернуть задачу в активные':'Отметить выполненной')+'"><button type="button" class="smart-focus-pin'+(row.pinned?' is-pinned':'')+'" data-smart-pin-ref="'+ref+'" aria-label="'+(row.pinned?'Снять приоритет':'Отметить приоритетной')+'" aria-pressed="'+(row.pinned?'true':'false')+'" title="'+(row.pinned?'Приоритетная задача':'Отметить приоритетной')+'"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5 14.6 8.8 20.5 9.7 16.25 13.85 17.25 19.7 12 16.9 6.75 19.7 7.75 13.85 3.5 9.7 9.4 8.8 12 3.5Z"/></svg></button><div class="smart-focus-task-copy"><button type="button" class="smart-focus-title" data-smart-details-ref="'+ref+'" aria-expanded="false" aria-controls="smartFocusDetail-'+token+'">'+esc(row.title)+'</button><div class="smart-focus-detail" id="smartFocusDetail-'+token+'" hidden><p>'+details.map(value=>esc(value)).join('<br>')+'</p><small>'+esc(due+' · '+priority)+'</small><section class="smart-focus-detail-section"><b>Связанные события</b><div class="smart-focus-related-events">'+eventMarkup+'</div></section><section class="smart-focus-detail-section"><b>Шаги по реализации</b><div class="smart-focus-implementation-list">'+(stepsMarkup||'<p class="smart-focus-empty-note">Добавь первый шаг, чтобы разбить задачу на действия.</p>')+'</div><form class="smart-focus-step-form" data-smart-step-form-ref="'+ref+'"><input type="text" data-smart-step-input placeholder="Добавить шаг…" aria-label="Добавить шаг по реализации"><button type="submit">＋</button></form></section></div></div></article>';
 };
 let taskOpenTimer=null;
 const queueTaskOpen=(ref,clickCount=1)=>{if(taskOpenTimer)clearTimeout(taskOpenTimer);if(clickCount>1){taskOpenTimer=null;return}taskOpenTimer=setTimeout(()=>{taskOpenTimer=null;openFocusActionDialog(ref)},260)};
 const moveTaskBetweenLists=(ref,toFocus)=>{
  state.operationalDashboard ||= {};
  const manual=state.operationalDashboard.manualFocusRefs=Array.isArray(state.operationalDashboard.manualFocusRefs)?state.operationalDashboard.manualFocusRefs:[];
  const excluded=state.operationalDashboard.excludedUrgentRefs=Array.isArray(state.operationalDashboard.excludedUrgentRefs)?state.operationalDashboard.excludedUrgentRefs:[];
  if(toFocus){if(!manual.includes(ref))manual.push(ref);state.operationalDashboard.excludedUrgentRefs=excluded.filter(item=>item!==ref);toast('Задача добавлена в фокус дня')}
  else{state.operationalDashboard.manualFocusRefs=manual.filter(item=>item!==ref);if(!excluded.includes(ref))excluded.push(ref);toast('Задача убрана из фокуса дня; приоритет сохранён')}
  save();renderSmartFocus();
 };
 const renderTaskList=(target,prefix='',rows=visible,isFocusDay=false,showArchive=true)=>{
  if(!target)return;
  target.dataset.focusDropzone=isFocusDay?'true':'false';
  target.innerHTML=(rows.length?rows.map((row,index)=>renderRow(row,index,false,prefix)).join(''):'<div class="smart-focus-empty">'+(isFocusDay?'Перетащи сюда задачи из общего списка':'В фокус пока нечего выносить.')+'</div>')+
   ''+
   (showArchive&&completed.length&&!isFocusDay?'<details class="smart-focus-archive"><summary>Выполненные · '+completed.length+'</summary><div class="smart-focus-archive-list">'+completed.map((row,index)=>renderRow(row,index,true,prefix)).join('')+'</div></details>':'');
  target.querySelectorAll('[data-smart-done-ref]').forEach(el=>el.addEventListener('change',()=>{
   const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===el.dataset.smartDoneRef);if(!row)return;
   if(row.source==='project'&&row.project){row.project.nextStepDone=el.checked;row.project.nextStepDoneFor=String(row.project.nextStep||'')}
   else row.task.done=el.checked;
   save();renderSmartFocus();renderTasks();
  }));

  target.querySelectorAll('[data-smart-details-ref]').forEach(button=>button.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();queueTaskOpen(button.dataset.smartDetailsRef,event.detail||1);
  }));
  target.querySelectorAll('[data-smart-pin-ref]').forEach(button=>button.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();
   const ref=button.dataset.smartPinRef,item=collectTaskHubItems({includeArchived:true}).find(entry=>entry.taskRef===ref);if(!item)return;
   const pinned=item.source==='project'?!!item.project.nextStepPinned:!!item.task.isPinned;
   if(item.source==='project'){item.project.nextStepPinned=!pinned;item.project.nextStepNavigatorQuadrant=pinned?'not-important-not-urgent':'important-urgent';}
   else{item.task.isPinned=!pinned;item.task.navigatorQuadrant=pinned?'not-important-not-urgent':'important-urgent';}
   const order=state.operationalDashboard.focusOrder=Array.isArray(state.operationalDashboard.focusOrder)?state.operationalDashboard.focusOrder:[];
   state.operationalDashboard.focusOrder=order.filter(value=>value!==ref);
   if(!pinned)state.operationalDashboard.focusOrder.unshift(ref);
   // Star changes priority only: it must never remove an item from Focus Day.
   state.operationalDashboard.excludedUrgentRefs=(state.operationalDashboard.excludedUrgentRefs||[]).filter(value=>value!==ref);
   save();renderSmartFocus();
  }));
  target.querySelectorAll('.smart-focus-item').forEach(row=>{
   row.addEventListener('click',event=>{
    if(event.target.closest('input,button,select,textarea,a,[data-smart-step-form-ref]'))return;
    const ref=row.dataset.taskRef;if(ref)queueTaskOpen(ref,event.detail||1);
   });
   row.addEventListener('dblclick',event=>{
    if(row.classList.contains('smart-focus-completed')||event.target.closest('input,select,textarea,[data-smart-step-form-ref]'))return;
    event.preventDefault();event.stopPropagation();
    if(taskOpenTimer)clearTimeout(taskOpenTimer);taskOpenTimer=null;
    moveTaskBetweenLists(row.dataset.taskRef,!isFocusDay);
   });
  });
  const getStepRow=ref=>collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===ref);
  const getStepStore=row=>{
   if(!row)return null;
   if(row.source==='project'){row.project.nextStepSteps=Array.isArray(row.project.nextStepSteps)?row.project.nextStepSteps:[];return row.project.nextStepSteps}
   row.task.steps=Array.isArray(row.task.steps)?row.task.steps:[];return row.task.steps;
  };
  const rerenderKeepDetail=ref=>{
   renderSmartFocus();
   requestAnimationFrame(()=>{
    const button=[...target.querySelectorAll('[data-smart-details-ref]')].find(item=>item.dataset.smartDetailsRef===ref);
    if(button&&button.getAttribute('aria-expanded')!=='true')button.click();
   });
  };
  target.querySelectorAll('[data-smart-step-form-ref]').forEach(form=>form.addEventListener('submit',event=>{
   event.preventDefault();const ref=form.dataset.smartStepFormRef,input=form.querySelector('[data-smart-step-input]'),text=String(input?.value||'').trim();if(!text)return;
   const row=getStepRow(ref),steps=getStepStore(row);if(!steps)return;
   steps.push({id:'step-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),text,done:false});
   if(save())rerenderKeepDetail(ref);
  }));
  target.querySelectorAll('[data-smart-step-done-ref]').forEach(control=>control.addEventListener('change',()=>{
   const row=getStepRow(control.dataset.smartStepDoneRef),steps=getStepStore(row),index=Number(control.dataset.smartStepIndex);if(!steps||!steps[index])return;
   if(typeof steps[index]==='string')steps[index]={text:steps[index],done:control.checked};else steps[index].done=control.checked;
   if(save())rerenderKeepDetail(control.dataset.smartStepDoneRef);
  }));
  target.querySelectorAll('[data-smart-step-remove-ref]').forEach(button=>button.addEventListener('click',()=>{
   const ref=button.dataset.smartStepRemoveRef,row=getStepRow(ref),steps=getStepStore(row),index=Number(button.dataset.smartStepIndex);if(!steps||!Number.isInteger(index))return;
   steps.splice(index,1);if(save())rerenderKeepDetail(ref);
  }));
  target.querySelectorAll('[data-smart-open-event]').forEach(button=>button.addEventListener('click',()=>{
   const index=Number(button.dataset.smartOpenEvent);if(Number.isInteger(index)&&state.events?.[index])openEventDetail(index);
  }));
  initLifeDragSort(target,'.smart-focus-item:not(.smart-focus-completed)',row=>row.dataset.taskRef,order=>{state.operationalDashboard ||= {};state.operationalDashboard.focusOrder=order;save();renderSmartFocus()});
 };
 if(!window.__taskQuadrantContextBound){
  window.__taskQuadrantContextBound=true;
  const menu=document.createElement('div');
  menu.id='taskQuadrantContextMenu';
  menu.className='task-quadrant-context-menu';
  menu.hidden=true;
  menu.setAttribute('role','menu');
  menu.innerHTML='<div class="task-quadrant-context-title">Переместить в сектор</div>'+LIFE_NAV_QUADRANTS.map(([key,label])=>'<button type="button" role="menuitem" data-task-quadrant-choice="'+key+'">'+esc(label)+'</button>').join('');
  document.body.appendChild(menu);
  let contextTaskRef='';
  const hideMenu=()=>{menu.hidden=true;contextTaskRef='';menu.dataset.taskRef='';};
  document.addEventListener('contextmenu',event=>{
   const row=event.target.closest?.('.smart-focus-item[data-task-ref],.life-nav-task[data-task-ref]');
   if(!row)return;
   event.preventDefault();
   contextTaskRef=row.dataset.taskRef;
   menu.dataset.taskRef=contextTaskRef;
   // A native dialog lives in the browser's top layer; place its context menu there too.
   const activeDialog=row.closest('dialog[open]');
   (activeDialog||document.body).appendChild(menu);
   menu.hidden=false;
   const width=menu.offsetWidth||220,height=menu.offsetHeight||220;
   menu.style.left=Math.max(8,Math.min(event.clientX,window.innerWidth-width-8))+'px';
   menu.style.top=Math.max(8,Math.min(event.clientY,window.innerHeight-height-8))+'px';
  });
  menu.addEventListener('click',event=>{
   const choice=event.target.closest('[data-task-quadrant-choice]');
   const ref=menu.dataset.taskRef||contextTaskRef;
   if(!choice||!ref)return;
   const quadrant=choice.dataset.taskQuadrantChoice;
   const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===ref);
   if(!row)return hideMenu();
   const priority=quadrant==='important-urgent'?'urgent':quadrant==='important-not-urgent'?'important':quadrant==='not-important-urgent'?'urgent':'normal';
   const pinned=quadrant==='important-urgent';
   if(row.source==='project'){
    row.project.nextStepNavigatorQuadrant=quadrant;
    row.project.nextStepPriority=priority;
    row.project.nextStepPinned=pinned;
   }else{
    row.task.navigatorQuadrant=quadrant;
    row.task.priority=priority;
    row.task.isPinned=pinned;
   }
   state.operationalDashboard ||= {};
   const manual=state.operationalDashboard.manualFocusRefs=Array.isArray(state.operationalDashboard.manualFocusRefs)?state.operationalDashboard.manualFocusRefs:[];
   const excluded=state.operationalDashboard.excludedUrgentRefs=Array.isArray(state.operationalDashboard.excludedUrgentRefs)?state.operationalDashboard.excludedUrgentRefs:[];
   state.operationalDashboard.manualFocusRefs=manual.filter(item=>item!==ref);
   state.operationalDashboard.excludedUrgentRefs=excluded.filter(item=>item!==ref);
   hideMenu();
   if(save()){renderSmartFocus();renderTasks();renderLifeNavigator();}
  });
  document.addEventListener('click',event=>{if(!menu.contains(event.target))hideMenu();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')hideMenu();});
 }
 const focusRefs=new Set(focusRows.map(row=>row.taskRef));
 const generalRows=items.filter(row=>!focusRefs.has(row.taskRef));
 // Keep the four priority groups visible even if a single task has incomplete metadata.
 state.operationalDashboard ||= {};
 const quadrantOrder=state.operationalDashboard.quadrantOrder=state.operationalDashboard.quadrantOrder&&typeof state.operationalDashboard.quadrantOrder==='object'?state.operationalDashboard.quadrantOrder:{};
 const quadrantRows=LIFE_NAV_QUADRANTS.map(([key,label])=>{
  const order=Array.isArray(quadrantOrder[key])?quadrantOrder[key]:[];
  const rows=generalRows.filter(row=>lifeNavQuadrantForRow(row)===key);
  rows.sort((a,b)=>{const ai=order.indexOf(a.taskRef),bi=order.indexOf(b.taskRef);return (ai<0?Number.MAX_SAFE_INTEGER:ai)-(bi<0?Number.MAX_SAFE_INTEGER:bi)});
  return {key,label,rows};
 });
 host.innerHTML='<div class="smart-focus-quadrant-groups">'+quadrantRows.map(({key,label,rows})=>'<details class="smart-focus-quadrant" data-smart-quadrant="'+key+'"><summary><span>'+esc(label)+'</span><b>'+rows.length+'</b><button type="button" class="smart-focus-quadrant-add" data-smart-quadrant-add="'+key+'" aria-label="Добавить задачу: '+esc(label)+'" title="Добавить задачу">＋</button><span class="smart-focus-quadrant-chevron" aria-hidden="true">⌄</span></summary><div class="smart-focus-quadrant-list smart-focus-list" data-smart-quadrant-list="'+key+'"></div></details>').join('')+'</div>';
 host.querySelectorAll('[data-smart-quadrant-add]').forEach(button=>button.addEventListener('click',event=>{
  event.preventDefault();event.stopPropagation();
  const quadrant=button.dataset.smartQuadrantAdd,label=LIFE_NAV_QUADRANTS.find(item=>item[0]===quadrant)?.[1]||'категорию';
  const title=window.prompt('Новая задача · '+label);if(!title||!title.trim())return;
  state.quickTasks ||= [];
  const task={id:'qt'+Date.now(),title:title.trim(),done:false,isPinned:quadrant==='important-urgent',dashboardSection:'focusDay',createdAt:Date.now(),dueDate:'',priority:quadrant==='important-urgent'||quadrant==='important-not-urgent'?'important':quadrant==='not-important-urgent'?'urgent':'normal',navigatorQuadrant:quadrant};
  state.quickTasks.push(task);
  if(!save()){state.quickTasks.pop();return;}
  renderSmartFocus();
 }));
 quadrantRows.forEach(({key,rows})=>{
  const target=host.querySelector('[data-smart-quadrant-list="'+key+'"]');
  renderTaskList(target,'q'+key,rows,false,false);
  initLifeDragSort(target,'.smart-focus-item[data-task-ref]',row=>row.dataset.taskRef,order=>{
   state.operationalDashboard.quadrantOrder ||= {};
   state.operationalDashboard.quadrantOrder[key]=order;
   save();renderSmartFocus();
  });
 });
 renderTaskList(focusHost,'f',focusRows,true);
 const generalCount=document.getElementById('focusDayAllTasksCount'),dialogCount=document.getElementById('focusDayAllTasksDialogCount');if(generalCount||dialogCount){const n=generalRows.length,label=n%10===1&&n%100!==11?n+' задача':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?n+' задачи':n+' задач';if(generalCount)generalCount.textContent=label+' · открыть';if(dialogCount)dialogCount.textContent=label+' вне фокуса дня'}
 if(!window.__focusDayCrossDragBound){
  window.__focusDayCrossDragBound=true;
  let activeDragRef='';
  let activeDragSource='';
  document.addEventListener('dragstart',event=>{
   const handle=event.target.closest?.('[data-task-drag-handle]');
   const row=handle?.closest('.smart-focus-item[data-task-ref]');
   if(!row)return;
   activeDragRef=row.dataset.taskRef;
   activeDragSource=row.closest('#focusDayTaskList')?'focus':'all';
   row.classList.add('is-cross-dragging');
   try{event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',activeDragRef);event.dataTransfer.setDragImage(row,Math.min(24,row.offsetWidth/4),Math.min(18,row.offsetHeight/2))}catch(_){}
  });
  document.addEventListener('dragover',event=>{
   const zone=event.target.closest('#smartFocusList,#focusDayTaskList');
   if(!zone||!activeDragRef)return;
   const destination=zone.id==='focusDayTaskList'?'focus':'all';
   if(destination===activeDragSource)return;
   event.preventDefault();
   if(event.dataTransfer)event.dataTransfer.dropEffect='move';
   zone.classList.add('is-drag-over');
  });
  document.addEventListener('dragleave',event=>{
   const zone=event.target.closest('#smartFocusList,#focusDayTaskList');
   if(zone&&!zone.contains(event.relatedTarget))zone.classList.remove('is-drag-over');
  });
  document.addEventListener('drop',event=>{
   const zone=event.target.closest('#smartFocusList,#focusDayTaskList');
   if(!zone||!activeDragRef)return;
   const destination=zone.id==='focusDayTaskList'?'focus':'all';
   if(destination===activeDragSource)return;
   event.preventDefault();event.stopPropagation();
   state.operationalDashboard ||= {};
   state.operationalDashboard.manualFocusRefs=Array.isArray(state.operationalDashboard.manualFocusRefs)?state.operationalDashboard.manualFocusRefs:[];
   state.operationalDashboard.excludedUrgentRefs=Array.isArray(state.operationalDashboard.excludedUrgentRefs)?state.operationalDashboard.excludedUrgentRefs:[];
   const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===activeDragRef);
   if(destination==='focus'){
    if(row&&!state.operationalDashboard.manualFocusRefs.includes(activeDragRef))state.operationalDashboard.manualFocusRefs.push(activeDragRef);
    state.operationalDashboard.excludedUrgentRefs=state.operationalDashboard.excludedUrgentRefs.filter(ref=>ref!==activeDragRef);
    toast('Задача добавлена в фокус дня');
   }else{
    state.operationalDashboard.manualFocusRefs=state.operationalDashboard.manualFocusRefs.filter(ref=>ref!==activeDragRef);
    if(row&&!state.operationalDashboard.excludedUrgentRefs.includes(activeDragRef))state.operationalDashboard.excludedUrgentRefs.push(activeDragRef);
    toast('Задача убрана из фокуса дня');
   }
   zone.classList.remove('is-drag-over');
   activeDragRef='';activeDragSource='';
   save();renderSmartFocus();
  });
  document.addEventListener('dragend',()=>{
   document.querySelectorAll('.is-cross-dragging,.is-drag-over').forEach(el=>el.classList.remove('is-cross-dragging','is-drag-over'));
   activeDragRef='';activeDragSource='';
  });
 }
 const caption=document.getElementById('smartFocusCaption');
 if(caption)caption.textContent=visible.length?'Нажми на задачу — подробности. '+visible.length+' задач':'Нет задач в фокусе';
}
function renderOnboardingStart(){
 const panel=document.getElementById('onboardingStart');if(!panel)return;
 const hasData=(state.branches||[]).length||(state.quickTasks||[]).length||(state.events||[]).length||(state.notes||[]).length||(state.wishes||[]).length||(state.journal||[]).length||(state.transactions||[]).length||(state.health?.vitamins||[]).length||(state.health?.medicalArchive||[]).length||(state.health?.practices||[]).length||(state.health?.microbiota?.foods||[]).length||(state.health?.microbiota?.probiotics||[]).length||Object.values(state.about||{}).some(value=>String(value||'').trim())||['active','inDevelopment','onHold','completed'].some(key=>(state.projects?.[key]||[]).length>0);
 panel.hidden=!!hasData;
 panel.querySelectorAll('[data-onboarding-go]').forEach(button=>button.onclick=()=>{
  const destination=button.dataset.onboardingGo;goto(destination);
  requestAnimationFrame(()=>{
   if(destination==='map')openModal('branch');
   else if(destination==='tasks')document.getElementById('taskHubInput')?.focus();
   else if(destination==='calendar')document.getElementById('eventTitle')?.focus();
  });
 });
}


const LIFE_NAV_QUESTIONS=['Что снизит градус напряжения?','Что сделать, чтобы стало лучше?','Что тебя порадует?','Какие незаконченные дела сейчас есть?','Какие решения нужно принять?','Какие решения уже приняты? Какие критерии и причины определили выбор?'];
let lifeNavQuestion=-1,lifeNavQuadrant='';
function lifeNavEnsure(){state.lifeNavigator||={};state.lifeNavigator.answers||={};state.lifeNavigator.answerTypes||={};state.lifeNavigator.history||=[];state.quickTasks||=[]}
function lifeNavType(t){return({reflection:'Размышление',task:'Задача',wish:'Желание',decision:'Решение',need:'Потребность'})[t]||'Размышление'}
function lifeNavQuadrantForRow(row){
 // Global Goals are a view of the same canonical Important-but-not-urgent quadrant.
 // Keep this stable even if an older task lost its explicit quadrant or priority.
 const task=row.task||{};
 const explicit=row.task?.navigatorQuadrant||row.project?.nextStepNavigatorQuadrant||'';
 if(LIFE_NAV_QUADRANTS.some(q=>q[0]===explicit))return explicit;
 const today=localISODate(),due=String(row.dueDate||'').slice(0,10),urgent=row.priority==='urgent'||!!due&&due<=today,important=row.priority==='important'||row.priority==='urgent';
 if(important&&urgent)return 'important-urgent';
 if(important)return 'important-not-urgent';
 if(urgent)return 'not-important-urgent';
 return 'not-important-not-urgent';
}
function lifeNavHistoryRecord(i,answer,type,taskRefs){
 lifeNavEnsure();
 let entry=state.lifeNavigator.history.findLast?.(e=>e.questionIndex===i&&e.answer===answer&&e.type===type);
 if(!entry){entry={id:'nav-'+Date.now().toString(36),questionIndex:i,question:LIFE_NAV_QUESTIONS[i],answer,type,typeLabel:lifeNavType(type),createdAt:Date.now(),taskRefs:[]};state.lifeNavigator.history.push(entry)}
 entry.taskRefs=[...new Set([...(entry.taskRefs||[]),...(taskRefs||[])])];
 return entry;
}
function renderLifeNavigator(){
 const root=document.getElementById('lifeNavigator');if(!root)return;lifeNavEnsure();
 // Do not automatically reclassify tasks on opening the matrix; quadrant changes are user-controlled.
 // Priority Matrix dialog now displays the same live task distribution as the Common Tasks window.

 const allRows=collectTaskHubItems(),activeRows=allRows.filter(r=>!r.task.done);
 state.operationalDashboard ||= {};
 const quadrantOrder=state.operationalDashboard.quadrantOrder=state.operationalDashboard.quadrantOrder&&typeof state.operationalDashboard.quadrantOrder==='object'?state.operationalDashboard.quadrantOrder:{};
 const quadrantMarkup=LIFE_NAV_QUADRANTS.map(q=>{
  const order=Array.isArray(quadrantOrder[q[0]])?quadrantOrder[q[0]]:[];
  const rows=activeRows.filter(r=>lifeNavQuadrantForRow(r)===q[0]).sort((a,b)=>{const ai=order.indexOf(a.taskRef),bi=order.indexOf(b.taskRef);return (ai<0?Number.MAX_SAFE_INTEGER:ai)-(bi<0?Number.MAX_SAFE_INTEGER:bi)});
  const open=lifeNavQuadrant===q[0];
  const label=q[0]==='important-not-urgent'?'Важно, но не срочно <small>(глобальные цели)</small>':esc(q[1]);
  return '<section class="life-nav-quadrant"><button class="life-nav-quadrant-toggle" type="button" data-nav-quadrant="'+q[0]+'" aria-expanded="'+open+'"><span>'+label+'</span><b>'+rows.length+'</b></button>'+(open?'<div class="life-nav-quadrant-tasks" data-life-nav-quadrant-list="'+q[0]+'">'+(rows.length?rows.map(r=>'<div class="life-nav-task" data-task-ref="'+esc(r.taskRef)+'"><label><input type="checkbox" data-nav-done="'+esc(r.taskRef)+'" '+(r.task.done?'checked':'')+'><span>'+esc(r.title)+'</span></label><button type="button" data-nav-open-task="'+esc(r.taskRef)+'" aria-label="Открыть задачу">↗</button></div>').join(''):'<p class="muted small">Задач пока нет.</p>')+'</div>':'')+'</section>';
 }).join('');
 const quadrantHost=document.getElementById('lifeNavigatorQuadrants'),priorityHost=document.getElementById('dashboardPriorityQuadrants'),dialogQuadrantHost=document.getElementById('lifeNavigatorDialogQuadrants');
 if(quadrantHost)quadrantHost.innerHTML=quadrantMarkup;
 if(priorityHost)priorityHost.innerHTML=quadrantMarkup;
 if(dialogQuadrantHost)dialogQuadrantHost.innerHTML=quadrantMarkup;
 [quadrantHost,priorityHost,dialogQuadrantHost].filter(Boolean).forEach(host=>{
  host.querySelectorAll('[data-life-nav-quadrant-list]').forEach(list=>{
   const key=list.dataset.lifeNavQuadrantList;
   initLifeDragSort(list,'.life-nav-task[data-task-ref]',row=>row.dataset.taskRef,order=>{
    state.operationalDashboard ||= {};
    state.operationalDashboard.quadrantOrder ||= {};
    state.operationalDashboard.quadrantOrder[key]=order;
    save();renderLifeNavigator();renderSmartFocus();
   });
  });
 });
 const questionHost=document.getElementById('lifeNavigatorQuestions');
 const host=document.getElementById('lifeNavigatorAnswer');
 if(!questionHost||!host)return;
 // Keep the answer editor attached to the selected question, not after the entire list.
 if(host.parentElement===questionHost)questionHost.removeChild(host);
 questionHost.innerHTML=LIFE_NAV_QUESTIONS.map((q,i)=>'<div class="life-nav-question-item" data-nav-question-wrap="'+i+'"><button type="button" class="life-nav-question '+(lifeNavQuestion===i?'active':'')+'" data-nav-question="'+i+'" aria-expanded="'+(lifeNavQuestion===i)+'">'+esc(q)+'<span>'+(lifeNavQuestion===i?'−':'＋')+'</span></button></div>').join('');
 const activeQuestion=lifeNavQuestion>=0?questionHost.querySelector('[data-nav-question-wrap="'+lifeNavQuestion+'"]'):null;
 if(activeQuestion)activeQuestion.appendChild(host);else questionHost.appendChild(host);
 if(lifeNavQuestion<0){host.hidden=true;host.innerHTML=''}else{
  const i=lifeNavQuestion,type=state.lifeNavigator.answerTypes[i]||'reflection',txt=state.lifeNavigator.answers[i]||'';
  host.hidden=false;
  host.innerHTML=(i<2?'<p class="life-nav-hint">'+(i===0?'Подсказка: выбери действие на 5–15 минут, которое поможет снизить напряжение.':'Подсказка: выбери одно конкретное улучшение, которое реально сделать сегодня.')+'</p>':'')+
  '<form id="lifeNavigatorAnswerForm" data-nav-answer="'+i+'"><label class="life-nav-answer-label" for="lifeNavigatorText">Твой ответ</label><textarea id="lifeNavigatorText" name="answer" rows="3" maxlength="5000" placeholder="Запиши своими словами…">'+esc(txt)+'</textarea><div class="life-nav-answer-actions"><label>Тип записи<select name="entryType"><option value="reflection">Размышление</option><option value="task">Задача</option><option value="wish">Желание</option><option value="decision">Решение</option><option value="need">Потребность</option></select></label><button class="btn primary" type="submit">Сохранить ответ</button></div><div class="life-nav-task-create" '+(type==='task'?'':'hidden')+'><label>Квадрант<select name="quadrant">'+LIFE_NAV_QUADRANTS.map(q=>'<option value="'+q[0]+'">'+q[1]+'</option>').join('')+'</select></label><button type="button" class="btn" data-nav-create>Создать задачи</button><small>Если дел несколько, напиши каждую с новой строки или через точку с запятой.</small></div></form>';
  host.querySelector('[name="entryType"]').value=type;
 }
 const answerForm=host.querySelector('#lifeNavigatorAnswerForm');
 if(answerForm){
  answerForm.addEventListener('submit',e=>{e.preventDefault();lifeNavSave(answerForm)});
  answerForm.addEventListener('input',e=>{if(e.target.matches('textarea[name="answer"]')){const i=answerForm.dataset.navAnswer;state.lifeNavigator.answers[i]=e.target.value;state.lifeNavigator.answerTypes[i]=answerForm.elements.entryType.value}});
  answerForm.addEventListener('change',e=>{const type=e.target.closest('[name="entryType"]');if(type){const box=answerForm.querySelector('.life-nav-task-create');if(box)box.hidden=type.value!=='task';const i=answerForm.dataset.navAnswer;state.lifeNavigator.answerTypes[i]=type.value}});
  const createButton=answerForm.querySelector('[data-nav-create]');if(createButton)createButton.onclick=e=>{e.preventDefault();lifeNavCreate(answerForm)};
 }
 const history=state.lifeNavigator.history.slice().sort((a,b)=>{const ay=new Date(Number(a.createdAt)||Date.now()).getFullYear(),by=new Date(Number(b.createdAt)||Date.now()).getFullYear(),current=new Date().getFullYear();const ar=ay===current?0:1,br=by===current?0:1;return ar-br||by-ay||Number(b.createdAt||0)-Number(a.createdAt||0)}),count=document.getElementById('lifeNavigatorHistoryCount'),historyHost=document.getElementById('lifeNavigatorHistory');
 if(count)count.textContent=history.length?'· '+history.length:'';
 if(historyHost){const currentYear=new Date().getFullYear(),years=[...new Set(history.map(entry=>new Date(Number(entry.createdAt)||Date.now()).getFullYear()))].sort((a,b)=>a===currentYear?-1:b===currentYear?1:b-a);historyHost.innerHTML=history.length?years.map(year=>'<section class="life-nav-history-year"><h4>'+year+'</h4>'+history.filter(entry=>new Date(Number(entry.createdAt)||Date.now()).getFullYear()===year).map(entry=>'<article class="life-nav-history-entry"><small>'+esc(new Date(Number(entry.createdAt)||Date.now()).toLocaleString('ru-RU',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}))+' · '+esc(entry.question||'Ответ')+' · '+esc(entry.typeLabel||lifeNavType(entry.type))+'</small><p>'+esc(entry.answer)+'</p>'+(entry.taskRefs||[]).map(ref=>'<button type="button" class="life-nav-history-link" data-nav-open-task="'+esc(ref)+'">Открыть связанную задачу ↗</button>').join('')+'</article>').join('')+'</section>').join(''):'<p class="muted small">Сохранённые ответы появятся здесь.</p>'}
}
function lifeNavSave(form){
 lifeNavEnsure();const i=+form.dataset.navAnswer,answer=form.elements.answer.value.trim(),type=form.elements.entryType.value;
 if(!answer){toast('Сначала запиши ответ');return}
 if(type==='task'){lifeNavCreate(form);return}
 state.lifeNavigator.answers[i]=answer;state.lifeNavigator.answerTypes[i]=type;
 lifeNavHistoryRecord(i,answer,type,[]);
 if(save()){lifeNavQuestion=-1;document.querySelector('#lifeNavigator details:not(.life-navigator-history)')?.removeAttribute('open');renderLifeNavigator();toast('Ответ сохранён')}
}
function lifeNavCreate(form){
 lifeNavEnsure();const i=+form.dataset.navAnswer,answer=form.elements.answer.value.trim(),quadrant=form.elements.quadrant.value;
 if(!answer){toast('Сначала запиши ответ');return}
 const titles=[...new Set(answer.split(/\n|;/).map(s=>s.trim().replace(/^[-•*]\s*/,'')).filter(Boolean))];
 if(!titles.length){toast('Не нашла текста для задач');return}
 const entry=lifeNavHistoryRecord(i,answer,'task',[]),added=[],refs=[];
 titles.forEach(title=>{
  let task=state.quickTasks.find(t=>!t.done&&String(t.title||'').trim().toLocaleLowerCase('ru')===title.toLocaleLowerCase('ru'));
  if(task){task.navigatorQuadrant||=quadrant;task.navigatorEntryId||=entry.id}
  else{
   task={id:'navtask-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),title,done:false,priority:'normal',createdAt:Date.now(),navigatorQuadrant:quadrant,navigatorEntryId:entry.id};
   state.quickTasks.push(task);added.push(task);
  }
  refs.push('quick:'+task.id);
 });
 entry.taskRefs=[...new Set([...(entry.taskRefs||[]),...refs])];
 state.lifeNavigator.answers[i]=answer;state.lifeNavigator.answerTypes[i]='task';
 if(!save()){state.quickTasks=state.quickTasks.filter(t=>!added.includes(t));return}
 lifeNavQuestion=-1;lifeNavQuadrant=quadrant;document.querySelector('#lifeNavigator details:not(.life-navigator-history)')?.removeAttribute('open');renderLifeNavigator();renderTasks();renderSmartFocus();toast(added.length+' новых задач добавлено; совпадающие связаны с ответом');
}
function bindLifeNavigator(){
 if(!document.getElementById('lifeNavigator'))return;
 document.addEventListener('click',e=>{
  const q=e.target.closest('[data-nav-quadrant]');
  if(q&&q.closest('.task-hub-priority-matrix')){
   lifeNavQuadrant=q.dataset.navQuadrant;renderLifeNavigator();return;
  }
  if(q&&q.closest('#dashboardPriorityQuadrants')){
   lifeNavQuadrant=q.dataset.navQuadrant;
   openLifeNavigatorAccordion();return;
  }
  if(q&&q.closest('#lifeNavigator')){lifeNavQuadrant=q.dataset.navQuadrant;renderLifeNavigator();return}
  const question=e.target.closest('[data-nav-question]');
  if(question&&question.closest('#lifeNavigator')){lifeNavQuestion=lifeNavQuestion===+question.dataset.navQuestion?-1:+question.dataset.navQuestion;renderLifeNavigator();return}
  const open=e.target.closest('[data-nav-open-task]');
  if(open&&(open.closest('#lifeNavigator')||open.closest('.dashboard-priority-quadrants')||open.closest('.task-hub-priority-matrix')))openTaskByRef(open.dataset.navOpenTask);
 });
 document.addEventListener('change',e=>{
  const done=e.target.closest('[data-nav-done]');
  if(done&&(done.closest('#lifeNavigator')||done.closest('.dashboard-priority-quadrants')||done.closest('.task-hub-priority-matrix'))){
   const row=collectTaskHubItems({includeArchived:true}).find(r=>r.taskRef===done.dataset.navDone);
   if(row){row.task.done=done.checked;if(save()){renderLifeNavigator();renderTasks();renderSmartFocus()}}
  }
 });
}

function renderLifeNavigatorSummary(){
 const taskCount=document.getElementById('lifeNavTaskCount'),eventCount=document.getElementById('lifeNavEventCount'),goalCount=document.getElementById('lifeNavGoalCount');
 if(!taskCount&&!eventCount&&!goalCount)return;
 const activeTasks=collectTaskHubItems().filter(row=>!row.task.done).length;
 const today=new Date(),start=new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime();
 const upcoming=(state.events||[]).filter(event=>{
  const date=smartItemDate(event.allDay?(event.date||event.start):(event.start||event.date));if(!date)return false;
  const day=new Date(date.getFullYear(),date.getMonth(),date.getDate()).getTime();
  const offset=Math.round((day-start)/86400000);return offset>=0&&offset<=6;
 }).length;
 const activeGoals=(state.branches||[]).filter(branch=>!branch.archived&&!lifeBranchCompleted(branch)).length;
 if(taskCount)taskCount.textContent=String(activeTasks);
 if(eventCount)eventCount.textContent=String(upcoming);
 if(goalCount)goalCount.textContent=String(activeGoals);
}

function renderWeekAgenda(){
 const host=document.getElementById('overviewWeekList');if(!host)return;
 const rows=collectTaskHubItems({includeArchived:true}).filter(row=>!row.task?.done&&lifeNavQuadrantForRow(row)==='important-not-urgent');
 if(!rows.length){host.innerHTML='<div class="overview-week-empty">Глобальные цели пока не добавлены.<br><small>Добавляй сюда задачи, которые важны для долгосрочного развития и не требуют срочного выполнения.</small></div>';return}
 host.innerHTML=rows.map(row=>'<article class="overview-week-item global-goal-row row-item" data-global-goal="'+esc(row.taskRef)+'" role="button" tabindex="0" aria-label="Открыть глобальную цель: '+esc(row.title)+'"><span class="global-goal-dot" aria-hidden="true">◇</span><span class="overview-week-title">'+esc(row.title)+'</span><span class="global-goal-open" aria-hidden="true">↗</span></article>').join('');
 host.querySelectorAll('.global-goal-row').forEach(row=>{
  const open=()=>openTaskByRef(row.dataset.globalGoal);
  row.addEventListener('click',open);
  row.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open()}});
 });
}

function renderTodayEvents(){
 const host=document.getElementById('dashboardTodayEvents');if(!host)return;
 const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const dayKey=date=>localISODate(date);
 const dayOffset=date=>Math.round((new Date(date.getFullYear(),date.getMonth(),date.getDate()).getTime()-today.getTime())/86400000);
 const dayLabel=offset=>offset===0?'Сегодня':offset===1?'Завтра':'Послезавтра';
 const rows=(state.events||[]).map((event,index)=>{
  if(!event)return null;
  const raw=String(event.allDay?(event.date||event.start):(event.start||event.date)||'').trim();
  if(!raw)return null;
  const date=smartItemDate(raw);if(!date)return null;
  const offset=dayOffset(date);if(offset<0||offset>2)return null;
  const allDay=!!event.allDay||!raw.includes('T');
  return {event,index,date,offset,allDay,time:allDay?'Весь день':raw.slice(11,16),stamp:date.getTime()};
 }).filter(Boolean).sort((a,b)=>a.offset-b.offset||(a.allDay===b.allDay?a.stamp-b.stamp:(a.allDay?-1:1)));
 if(!rows.length){host.innerHTML='<div class="dashboard-today-empty">В ближайшие 3 дня событий нет.</div>';return}
 host.innerHTML=rows.map(row=>{
  const detail=String(row.event.location||row.event.detail||row.event.description||row.event.notes||'').trim();
  const dateLabel=row.offset===0?dayLabel(row.offset):dayLabel(row.offset)+' · '+new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short'}).format(row.date);
  return '<article class="overview-week-item dashboard-today-event" data-today-event="'+row.index+'" role="button" tabindex="0" aria-label="Изменить событие: '+esc(row.event.title||'Событие')+'"><div class="overview-week-date"><b>'+esc(dateLabel)+'</b><small>'+esc(row.time)+'</small></div><div class="overview-week-copy"><span class="overview-week-title">'+esc(row.event.title||'Событие')+'</span>'+(detail?'<div class="overview-week-event-details"><small>'+esc(detail)+'</small></div>':'')+'</div></article>';
 }).join('');
 host.querySelectorAll('.dashboard-today-event').forEach(row=>{
  const edit=()=>openEventDetail(Number(row.dataset.todayEvent));
  row.addEventListener('click',edit);
  row.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();edit()}});
 });
}

function renderDashboardSummary(){
 const now=new Date(),monthKey=localISODate(now).slice(0,7),yearKey=String(now.getFullYear());
 const transactions=(state.transactions||[]).filter(item=>!isInternalSavingsTransfer(item));
 const monthTransactions=transactions.filter(item=>String(item.date||'').slice(0,7)===monthKey);
 const isIncome=item=>item.type==='income'||item.kind==='Доход';
 const income=monthTransactions.filter(isIncome).reduce((sum,item)=>sum+rubValue(item),0);
 const expense=monthTransactions.filter(item=>!isIncome(item)).reduce((sum,item)=>sum+rubValue(item),0);
 const annual=transactions.filter(item=>String(item.date||'').startsWith(yearKey+'-'));
 const baseline=financeYearBaseline(yearKey);
 const net=annual.reduce((sum,item)=>sum+(isIncome(item)?1:-1)*rubValue(item),0);
 const savingsTotal=(state.financeConfig?.savingsPots||[]).reduce((sum,pot)=>sum+Number(pot.balance||0),0);
 const sourceBalanceThroughNovember2026=149479.99; // authoritative closing balance from the uploaded 2026 workbook through November
 const balance=yearKey==='2026'&&monthKey==='2026-12'?sourceBalanceThroughNovember2026+income-expense:Number(baseline.openingBalance||0)+Number(baseline.income||0)-Number(baseline.expense||0)+net-savingsTotal;
 const expenseNode=document.getElementById('dashboardExpense'),incomeNode=document.getElementById('dashboardIncome'),balanceNode=document.getElementById('dashboardBalance');
 if(expenseNode)expenseNode.textContent=money(expense);
 if(incomeNode)incomeNode.textContent=money(income);
 if(balanceNode)balanceNode.textContent=money(balance);
 if(document.getElementById('dashboardLifeWheel')&&!document.getElementById('aboutLifeWheelPanel')?.hidden)renderLifeMapWheel('', 'dashboardLifeWheel');
 const ideasHost=document.getElementById('dashboardIdeasPreview');
 if(ideasHost){
  const ideas=(state.notes||[]).filter(item=>item&&(!item.type||item.type==='idea')).slice().reverse().slice(0,3);
  ideasHost.innerHTML=ideas.length?ideas.map(item=>'<div class="dashboard-idea-item">'+esc(String(item.text||'').slice(0,150))+'</div>').join(''):'<div class="dashboard-empty">Сохраняй идеи здесь — они появятся в этом списке.</div>';
 }
}
function inferShoppingCategory(name){
 const value=String(name||'').toLocaleLowerCase('ru-RU'),rules=[
  [/\b(корм|наполнитель|кошк|кот[а-я]*|собак|питомц|ветеринар)/i,'Питомцы'],
  [/(молок|хлеб|яйц|круп|рис|греч|макарон|мяс|рыб|овощ|фрукт|сыр|масл|йогурт|творог|кофе|чай|продукт|вода пить)/i,'Продукты'],
  [/(шампун|крем|космет|тушь|сыворотк|маск[аи] для лиц|уход за волос)/i,'Уход за собой'],
  [/(аптек|лекарств|таблет|витамин|медицин|пластыр)/i,'Здоровье'],
  [/(порошок|средство для убор|моющ|губк|салфетк|туалетн бума|бумажн полот|пакет для мусор|домашн хим)/i,'Дом и быт'],
  [/(футболк|джинс|плать|обув|куртк|носк|бель[её])/i,'Одежда и украшения'],
  [/(наушник|зарядк|кабел|мыш[ьи]|клавиатур|ламп[ауы]|техник|аккумулятор)/i,'Техника и оборудование'],
  [/(билет|чемодан|путешеств|отел|виза)/i,'Путешествия и переезд'],
  [/(проезд|бензин|такси|парковк)/i,'Транспорт'],
  [/(подарок|открытк)/i,'Подарки']
 ];
 const found=rules.find(([pattern])=>pattern.test(value));if(!found)return '';
 const categories=financeExpenseCategories();return categories.includes(found[1])?found[1]:categories.find(category=>financeCategoryKey(category)===financeCategoryKey(found[1]))||'';
}
function renderShoppingList(){
 const host=document.getElementById('shoppingListItems');if(!host)return;
 state.shoppingList=Array.isArray(state.shoppingList)?state.shoppingList:[];
 const items=state.shoppingList;
 host.innerHTML=items.length?items.map(item=>'<div class="shopping-list-row row-item" data-shopping-item="'+esc(item.id)+'"><label class="shopping-list-check"><input type="checkbox" data-shopping-purchased="'+esc(item.id)+'" aria-label="Куплено: '+esc(item.name)+'"><span class="shopping-list-name">'+esc(item.name)+'</span></label><div class="shopping-list-meta">'+(Number(item.price)>0?'<b>'+money(Number(item.price))+'</b>':'')+(item.category?'<small>'+esc(item.category)+'</small>':'')+'</div><button type="button" class="shopping-list-remove" data-shopping-remove="'+esc(item.id)+'" aria-label="Удалить из списка" title="Удалить">×</button></div>').join(''):'<div class="shopping-list-empty">Список пока пуст</div>';
 const summary=document.getElementById('shoppingListSummary');if(summary)summary.textContent=items.length?items.length+' '+(items.length===1?'покупка':items.length<5?'покупки':'покупок'):'Покупки';
}
// Переносим диалог из скрываемой страницы «Финансы» в общий слой документа.
const shoppingFinanceDialog=document.getElementById('financeOperationDialog');
if(shoppingFinanceDialog&&shoppingFinanceDialog.parentElement!==document.body)document.body.appendChild(shoppingFinanceDialog);

function openShoppingPurchase(itemId){
 const item=(state.shoppingList||[]).find(entry=>String(entry.id)===String(itemId));
 if(!item){toast('Не удалось найти покупку.');renderShoppingList();return}
 const form=document.getElementById('financeForm');
 const dialog=document.getElementById('financeOperationDialog');
 if(!form||!dialog){toast('Форма расходов не найдена.');return}
 try{
  pendingShoppingPurchaseId=item.id;
  form.reset();
  document.getElementById('financeType').value='expense';
  financeOptions();
  document.getElementById('financeAmount').value=Number(item.price)>0?String(item.price):'';
  document.getElementById('financeTransactionCurrency').value='RUB';
  const date=localISODate();
  document.getElementById('financeDate').value=date;
  document.getElementById('financeComment').value=item.name;
  const select=document.getElementById('financeCategory');
  const category=item.category||inferShoppingCategory(item.name)||'Другое';
  const matching=[...select.options].find(option=>financeCategoryKey(option.value)===financeCategoryKey(category));
  select.value=matching?.value||[...select.options].find(option=>option.value==='Другое')?.value||select.options[0]?.value||'';
  lastTransactionCurrency='RUB';
  transactionRateDate=date;
  transactionRateForDate=date;
  updateTransactionRateInfo();
  document.getElementById('financeOperationDialogTitle').textContent='Записать покупку в расходы';
  if(!dialog.isConnected)document.body.appendChild(dialog);
  if(!dialog.open)dialog.showModal();
  requestAnimationFrame(()=>document.getElementById('financeAmount')?.focus());
 }catch(error){
  console.error('Ошибка открытия формы расхода по покупке:',error);
  pendingShoppingPurchaseId=null;
  renderShoppingList();
  toast('Не удалось открыть форму расходов. Покупка осталась в списке.');
 }
}
document.getElementById('shoppingListCopy')?.addEventListener('click',async()=>{
 const items=Array.isArray(state.shoppingList)?state.shoppingList:[];
 if(!items.length){toast('Список покупок пуст');return}
 const lines=['🛒 СПИСОК ПОКУПОК',''];
 items.forEach(item=>{
  const name=String(item.name||'').trim();if(!name)return;
  lines.push('▫️ '+name);
 });
 const text=lines.join('\n');
 try{
  if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(text);
  else{const area=document.createElement('textarea');area.value=text;area.setAttribute('readonly','');area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();const copied=document.execCommand('copy');area.remove();if(!copied)throw new Error('copy failed')}
  toast('Список покупок скопирован');
 }catch(error){console.error('Не удалось скопировать список покупок:',error);toast('Не удалось скопировать список')}
});
document.getElementById('shoppingListAddToggle')?.addEventListener('click',()=>{
 const form=document.getElementById('shoppingListForm');if(!form)return;
 const name=form.querySelector('#shoppingListName'),price=form.querySelector('#shoppingListPrice');
 const open=form.classList.contains('is-collapsed');
 form.classList.toggle('is-collapsed',!open);form.classList.toggle('is-editing',open);
 if(name)name.disabled=!open;if(price)price.disabled=!open;
 document.getElementById('shoppingListAddToggle').setAttribute('aria-expanded',open?'true':'false');
 if(open)name?.focus();
});
document.getElementById('shoppingListForm')?.addEventListener('submit',event=>{
 event.preventDefault();
 const name=document.getElementById('shoppingListName')?.value.trim();if(!name)return;
 const priceValue=document.getElementById('shoppingListPrice')?.value,price=priceValue===''?null:Number(priceValue);
 if(price!==null&&(!(price>=0)||!Number.isFinite(price))){toast('Проверь цену покупки');return}
 state.shoppingList ||= [];
 state.shoppingList.push({id:'buy-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,price,category:inferShoppingCategory(name),createdAt:Date.now()});
 if(!save())return;
 document.getElementById('shoppingListAddToggle')?.setAttribute('aria-expanded','false');event.currentTarget.reset();event.currentTarget.classList.remove('is-editing');event.currentTarget.classList.add('is-collapsed');const nameInput=event.currentTarget.querySelector('#shoppingListName');const priceInput=event.currentTarget.querySelector('#shoppingListPrice');if(nameInput)nameInput.disabled=true;if(priceInput)priceInput.disabled=true;renderShoppingList();
});
document.addEventListener('change',event=>{
 const target=event.target;
 if(!(target instanceof Element))return;
 const checkbox=target.closest('#shoppingListItems [data-shopping-purchased]');
 if(!checkbox||!checkbox.checked)return;
 openShoppingPurchase(checkbox.dataset.shoppingPurchased);
},true);
document.getElementById('shoppingListItems')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-shopping-remove]');if(!button)return;
 state.shoppingList=state.shoppingList.filter(item=>item.id!==button.dataset.shoppingRemove);save();renderShoppingList();
});
document.getElementById('financeOperationDialog')?.addEventListener('close',()=>{
 document.getElementById('financeOperationDialogTitle').textContent='Добавить операцию';
 if(pendingShoppingPurchaseId){pendingShoppingPurchaseId=null;renderShoppingList()}
});

function renderOverview(){
 renderSmartFocus();
 renderOperationalFoci();
 renderShoppingList();
 renderDashboardSummary();
 renderWeekAgenda();
 renderTodayEvents();
 renderLifeNavigatorSummary();
 renderLifeNavigator();
 renderOnboardingStart();
 renderLifeOverviewDashboard();
 renderGoalsPreviewEarly();
 if(document.getElementById('overviewLifeWheel')){renderLifeMapWheel('', 'overviewLifeWheel');const bs=(state.branches||[]).filter(b=>!b.archived),total=bs.reduce((n,b)=>n+b.items.length,0),done=bs.reduce((n,b)=>n+b.items.filter(i=>i.done).length,0),pct=total?Math.round(done/total*100):0;const t=document.getElementById('overviewWheelTasks'),a=document.getElementById('overviewWheelActive'),bar=document.getElementById('overviewWheelProgress'),label=document.getElementById('overviewWheelProgressLabel');if(t)t.textContent=done+'/'+total;if(a)a.textContent=bs.length;if(bar)bar.style.width=pct+'%';if(label)label.textContent='Общий прогресс целей — '+pct+'%';}const overviewWheelSliderHost=document.getElementById('overviewWheelSliders');if(overviewWheelSliderHost){overviewWheelSliderHost.innerHTML=LIFE_AREAS.map(area=>{const score=Math.max(1,Math.min(10,Number(state.wheelScores?.[area.id]??5)));return '<div class="overview-wheel-slider"><label for="overview-wheel-score-'+esc(area.id)+'">'+esc(area.name)+'</label><input id="overview-wheel-score-'+esc(area.id)+'" type="range" min="1" max="10" step="1" value="'+score+'" data-overview-wheel-score="'+esc(area.id)+'" aria-label="Оценка сферы '+esc(area.name)+'"><output>'+score+'</output></div>'}).join('');overviewWheelSliderHost.querySelectorAll('[data-overview-wheel-score]').forEach(input=>input.addEventListener('input',()=>{setLifeAreaScore(input.dataset.overviewWheelScore,input.value,false);const output=input.parentElement.querySelector('output');if(output)output.textContent=input.value;renderLifeMapWheel('', 'overviewLifeWheel')}));}const all=allItems(),doneAll=all.filter(x=>x.done).length,overall=all.length?Math.round(doneAll/all.length*100):0;const pctEl=document.getElementById('overallPct'),barEl=document.getElementById('overallBar'),countEl=document.getElementById('taskCount'),doneEl=document.getElementById('doneCount');if(pctEl)pctEl.textContent=overall+'%';if(barEl)barEl.style.width=overall+'%';if(countEl)countEl.textContent=all.length+' задач';if(doneEl)doneEl.textContent=doneAll+' выполнено';const ob=document.getElementById('overviewBalance');if(ob){const fy=String(new Date().getFullYear()),baseline=financeYearBaseline(fy),txs=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(fy+'-')),net=txs.reduce((sum,t)=>sum+((t.type==='income'||t.kind==='Доход')?1:-1)*rubValue(t),0),base=baseline.openingBalance+baseline.income-baseline.expense,saved=(state.financeConfig?.savingsPots||[]).reduce((sum,p)=>sum+Number(p.balance||0),0);ob.textContent=money(base+net-saved)}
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
   <span class="goal-heading-main"><button type="button" class="goal-title-link" data-goto="map" title="Открыть Mind Map"><span class="goal-title">${esc(cleanGoalTitle(branch.title))}</span></button><span class="goal-meta">${done} из ${units} шагов · ${progress}%</span><span class="goal-progress"><i style="width:${progress}%"></i></span></span>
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
  return '<section class="goal-preview-item"><div class="goal-preview-top"><button type="button" class="goal-preview-name" data-goal-open="'+esc(branch.id)+'">'+esc(goalDisplayTitle(branch.title))+'</button><button type="button" class="goal-preview-toggle" data-goal-preview-toggle="'+esc(branch.id)+'" aria-expanded="false" aria-label="Показать шаги">⌄</button></div><div class="goal-preview-meta">'+done+' из '+units+' шагов · '+pct+'%</div><span class="goal-preview-progress"><i style="width:'+pct+'%"></i></span><div class="goal-preview-tasks" data-goal-preview-tasks="'+esc(branch.id)+'" hidden>'+taskMarkup+'</div></section>';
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
function setGoalArchived(goalId,archived){
 const branch=state.branches.find(b=>b.id===goalId);if(!branch)return false;
 const previous=!!branch.archived;branch.archived=!!archived;
 if(!save()){branch.archived=previous;renderOverview();renderMap();return false}
 renderOverview();renderMap();return true;
}
document.querySelectorAll('[data-goal-archive]').forEach(btn=>btn.onclick=()=>setGoalArchived(btn.dataset.goalArchive,true));
document.querySelectorAll('[data-goal-restore]').forEach(btn=>btn.onclick=()=>setGoalArchived(btn.dataset.goalRestore,false));
function deleteGoalWithConfirmation(goalId){
 const branch=state.branches.find(b=>b.id===goalId);if(!branch)return false;
 const goalTitle=cleanGoalTitle(branch.title),sphere=LIFE_AREAS.find(area=>area.id===areaForBranch(branch))?.name||'';
 const goalTaskRows=collectTaskHubItems({includeArchived:true}).filter(row=>row.branchId===branch.id&&(row.source==='branch'||row.source==='subtask'));
 const taskRefs=new Set(goalTaskRows.map(row=>row.taskRef));
 const linkedEvents=(state.events||[]).filter(event=>event.relatedGoalId===branch.id||taskRefs.has(event.relatedTaskRef||event.taskRef)).length;
 const linkedProjects=['active','inDevelopment','onHold','completed'].flatMap(group=>state.projects?.[group]||[]).filter(project=>project.goalId===branch.id).length;
 const impact=(linkedEvents?'\nСобытий с этой целью или её задачами: '+linkedEvents+'. Они останутся, связи будут сохранены как архивные.':'')+(linkedProjects?'\nПроектов, связанных с целью: '+linkedProjects+'. Проекты останутся без активной привязки, с сохранённым названием цели.':'');
 if(!confirm('Удалить цель «'+branch.title+'» вместе со всеми задачами и подзадачами? Это действие нельзя отменить.'+impact))return false;
 const snapshot={branches:structuredClone(state.branches||[]),events:structuredClone(state.events||[]),projects:structuredClone(state.projects||{})};
 (state.events||[]).forEach(event=>{
  const taskRef=event.relatedTaskRef||event.taskRef||'';
  if(taskRefs.has(taskRef)){
   const row=goalTaskRows.find(item=>item.taskRef===taskRef);
   if(row)archiveEventTaskRelation(event,row);
  }
  if(event.relatedGoalId===branch.id){
   event.relatedGoalArchived=true;event.relatedGoalArchivedId=branch.id;
   event.relatedGoalTitle=goalTitle;event.relatedGoalContext=sphere;
   event.relatedGoalId=null;
  }
 });
 ['active','inDevelopment','onHold','completed'].forEach(group=>(state.projects?.[group]||[]).forEach(project=>{
  if(project.goalId!==branch.id)return;
  project.relatedGoalArchived=true;project.relatedGoalArchivedId=branch.id;
  project.relatedGoalTitle=goalTitle;project.relatedGoalContext=sphere;
  project.goalLink=goalTitle;project.goalId=null;
 }));
 state.branches=state.branches.filter(item=>item.id!==branch.id);
 if(!save()){
  state.branches=snapshot.branches;state.events=snapshot.events;state.projects=snapshot.projects;
  renderOverview();renderMap();renderTasks();renderProjects();return false;
 }
 renderOverview();renderMap();renderTasks();renderProjects();renderEvents();return true;
}
document.querySelectorAll('[data-goal-delete]').forEach(btn=>btn.onclick=()=>deleteGoalWithConfirmation(btn.dataset.goalDelete));
window.lifeSpaceActions ||= {};
window.lifeSpaceActions.deleteGoal=deleteGoalWithConfirmation;
window.lifeSpaceActions.setGoalArchived=setGoalArchived;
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
function migrateLifeWheelSpheres(x){
 if(!x||Number(x.lifeWheelSpheresVersion||0)>=2)return x;
 const backupKey='milana_life_space_wheel_spheres_backup_v2';
 try{
  if(!localStorage.getItem(backupKey)){
   localStorage.setItem(backupKey,JSON.stringify({
    savedAt:Date.now(),wheelScores:structuredClone(x.wheelScores||{}),wheelHistory:structuredClone(x.wheelHistory||[]),
    wishSphereMap:structuredClone(x.wishSphereMap||{}),branches:(x.branches||[]).map(branch=>({id:branch.id,title:branch.title,sphere:branch.sphere}))
   }));
  }
 }catch(error){console.warn('Life wheel migration backup unavailable; migration skipped',error);return x}
 const scores=x.wheelScores&&typeof x.wheelScores==='object'?x.wheelScores:{};
 const validScore=value=>Number.isFinite(Number(value))&&Number(value)>=1&&Number(value)<=10?Number(value):null;
 const relation=validScore(scores.relations),pets=validScore(scores.pets),home=validScore(scores.home);
 const familyValues=[validScore(scores.family),relation,pets,home].filter(value=>value!==null);
 const familyScore=familyValues.length?familyValues.reduce((sum,value)=>sum+value,0)/familyValues.length:5;
 x.wheelScores={
  finance:validScore(scores.finance)??5,health:validScore(scores.health)??5,career:validScore(scores.career??scores.growth??scores.spirit)??5,
  partner:validScore(scores.partner??relation)??5,family:familyScore,friends:validScore(scores.friends??relation)??5,
  personal_time:validScore(scores.personal_time??scores.rest??scores.leisure)??5,
  contribution:validScore(scores.contribution)??5
 };
 const mapLegacySphere=(sphere,branch)=>{
  if(['growth','spirit'].includes(sphere))return 'career';
  if(['rest','leisure'].includes(sphere))return 'personal_time';
  if(sphere==='relations')return classifyLifeSphereGoal(branch);
  if(['pets','home','family'].includes(sphere))return 'family';
  if(sphere==='partner'||sphere==='friends')return sphere;
  return sphere;
 };
 (x.branches||[]).forEach(branch=>{branch.sphere=mapLegacySphere(String(branch.sphere||''),branch)});
 x.wishSphereMap=x.wishSphereMap&&typeof x.wishSphereMap==='object'?x.wishSphereMap:{};
 Object.keys(x.wishSphereMap).forEach(wish=>{
  const sphere=x.wishSphereMap[wish];
  if(sphere==='relations')x.wishSphereMap[wish]=classifyWishArea(wish);
  else if(['pets','home','family'].includes(sphere))x.wishSphereMap[wish]='family';
  else if(['growth','spirit'].includes(sphere))x.wishSphereMap[wish]='career';
  else if(['rest','leisure'].includes(sphere))x.wishSphereMap[wish]='personal_time';
 });
 const convertScores=source=>{
  const old=source&&typeof source==='object'?source:{},rel=validScore(old.relations),pet=validScore(old.pets),house=validScore(old.home),f=[validScore(old.family),rel,pet,house].filter(value=>value!==null);
  return {finance:validScore(old.finance)??5,health:validScore(old.health)??5,career:validScore(old.career??old.growth??old.spirit)??5,
   partner:validScore(old.partner??rel)??5,family:f.length?f.reduce((sum,value)=>sum+value,0)/f.length:5,friends:validScore(old.friends??rel)??5,
   personal_time:validScore(old.personal_time??old.rest??old.leisure)??5,contribution:validScore(old.contribution)??5};
 };
 x.wheelHistory=Array.isArray(x.wheelHistory)?x.wheelHistory.map(row=>({...row,manualScores:convertScores(row.manualScores||row.scores),scores:convertScores(row.scores||row.manualScores)})):[];
 if(x.uiSettings?.selectedLifeArea==='relations')x.uiSettings.selectedLifeArea='friends';
 else if(['pets','home'].includes(x.uiSettings?.selectedLifeArea))x.uiSettings.selectedLifeArea='family';
 x.lifeWheelSpheresVersion=2;
 return x;
}

const LIFE_AREAS=[
{id:'finance',name:'Финансы и безопасность',short:'Финансы',color:'#b9c5dc',description:'Доход, бюджет, сбережения, долги, инвестиции, финансовая подушка и ощущение защищённости.'},
{id:'health',name:'Здоровье и тело',short:'Здоровье',color:'#b8cdb2',description:'Самочувствие, питание, спорт, сон и профилактика.'},
{id:'career',name:'Карьера и развитие',short:'Карьера',color:'#e9dca0',description:'Работа, рост, вовлечённость, коллектив и перспективы.'},
{id:'partner',name:'Партнёр, отношения',short:'Партнёр',color:'#e8c99e',description:'Качество и близость в паре, время вдвоём, доверие, честность, общие планы и ценности, забота и решение конфликтов именно с партнёром.'},
{id:'family',name:'Семья, в том числе питомцы',short:'Семья',color:'#e4b7b2',description:'Близость, поддержка, совместное время, обязанности и решение конфликтов в семье; уход, здоровье и внимание питомцам.'},
{id:'friends',name:'Друзья и окружение',short:'Друзья',color:'#b9dce0',description:'Надёжные связи, регулярное общение, доверие и влияние окружения.'},
{id:'personal_time',name:'Личное время и хобби (только для себя)',short:'Личное время',color:'#e6bfd3',description:'Только для себя: увлечения, восстановление, отключение от задач, творчество без обязательств, природа, поездки и личные ритуалы.'},
{id:'contribution',name:'Призвание / вклад в мир',short:'Призвание',color:'#c9b9d8',description:'Смысл деятельности, реализация талантов, помощь другим, след в сообществе, волонтёрство, наставничество, клубы и общение в социуме.'}
];
const DEFAULT_AREA_BY_BRANCH={travel:'personal_time',work:'career',logistics:'family',space:'family',wellbeing:'health',finance:'finance',pets:'family',volunteer:'contribution'};
function classifyLifeSphereGoal(branch){
 const text=[branch?.title,...(branch?.items||[]).flatMap(item=>[item?.title,...(item?.subtasks||[]).map(sub=>typeof sub==='string'?sub:sub?.title)])].filter(Boolean).join(' ').toLocaleLowerCase('ru-RU');
 if(/партн|романтич|любов|свидан|в паре|пара|вдво|близость с|доверие с партн|отношени.*мужчин|отношени.*женщин/.test(text))return 'partner';
 if(/питом|кот|кошк|собак|животн|ветерин|семь|родител|мам|пап|родствен|дет|домашн|быт|квартир|жиль|ремонт дома/.test(text))return 'family';
 if(/друз|подруг|окружен|социальн|общени|знакомств|клуб по интерес/.test(text))return 'friends';
 return 'friends';
}
function areaForBranch(branch){
 const sphere=String(branch?.sphere||'');
 if(['growth','spirit'].includes(sphere))return 'career';
 if(['rest','leisure'].includes(sphere))return 'personal_time';
 if(sphere==='relations')return classifyLifeSphereGoal(branch);
 if(['pets','home','family'].includes(sphere))return 'family';
 if(sphere==='partner'||sphere==='friends')return sphere;
 return LIFE_AREAS.some(a=>a.id===sphere)?sphere:(DEFAULT_AREA_BY_BRANCH[branch.id]||'career');
}
function lifeBranchCompleted(branch){return !!branch&&Array.isArray(branch.items)&&branch.items.length>0&&branch.items.every(item=>item.done&&(item.subtasks||[]).every(sub=>sub.done))}

function classifyWishArea(wish){
 const t=String(wish||'').toLocaleLowerCase('ru-RU');
 if(/партн|романтич|любов|свидан|в паре|пара|вдво|доверие и честност|доверие с партн|близость с/.test(t))return 'partner';
 if(/питом|кот|кошк|собак|животн|ветерин|семь|родител|мам|пап|родствен|дет|дом|квартир|жиль|ремонт/.test(t))return 'family';
 if(/друз|подруг|окружен|социальн|общени|знакомств|клуб по интерес/.test(t))return 'friends';
 if(/здоров|спорт|сон|питани|врач|самочувств|трениров/.test(t))return 'health';
 if(/деньг|финанс|доход|накоп|бюджет|ипотек|зарплат|свобод|безопасност/.test(t))return 'finance';
 if(/волонт|благотвор|помощ|вклад|сообществ|эколог|добровол|наставнич|призван/.test(t))return 'contribution';
 if(/работ|карьер|студи|дизайн|клиент|заказ|маркетплейс|ozon|wildberries|портфолио|бизнес|кондитер|обуч|курс|навык|развити|книг|язык|психолог|образован/.test(t))return 'career';
 if(/поезд|путеше|вьетнам|камбодж|таиланд|отдых|отпуск|билет|зимовк|хобби|творче|увлечен|личное время|природ|кофе/.test(t))return 'personal_time';
 return 'friends';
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
 const manualScores=Object.fromEntries(LIFE_AREAS.map(a=>[a.id,Math.max(1,Math.min(10,Number(state.wheelScores?.[a.id]??5)))]));
 const last=state.wheelHistory[state.wheelHistory.length-1],dateLabel=date.toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'});
 if(last&&last.date===dateKey){last.scores=scores;last.manualScores=manualScores;last.updatedAt=Date.now();last.dateLabel=dateLabel}
 else state.wheelHistory.push({date:dateKey,dateLabel,updatedAt:Date.now(),scores,manualScores});
 if(state.wheelHistory.length>180)state.wheelHistory=state.wheelHistory.slice(-180);
}
function setLifeAreaScore(id,value,refreshAreaCards=true){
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
  const range=row.querySelector('[data-sphere-score]');if(range)range.value=String(score);
  row.querySelectorAll('[data-sphere-pick]').forEach(button=>{
   const active=Number(button.dataset.score)===score;
   button.classList.toggle('active',active);
   button.setAttribute('aria-pressed',String(active));
  });
  const hint=row.querySelector('.sphere-hint');
  if(hint)hint.textContent=score<=3?'Сфера требует внимания':score<=6?'Есть пространство для улучшений':score<=8?'В целом устраивает':'Сейчас это твоя сильная сторона';
 }
 if(refreshAreaCards)renderMap();
 else renderLifeMapWheel(id);
 renderOverview();
}

function renderLifeOverviewDashboard(){
 const total=document.getElementById('lifeOverviewTotals'),cards=document.getElementById('overviewSphereCards');if(!total||!cards)return;
 const all=state.branches||[],activeTasks=collectTaskHubItems().filter(row=>!row.task.done).length;
 const active=all.filter(b=>!b.archived&&!lifeBranchCompleted(b)).length,wishes=(state.wishes||[]).length,archived=all.filter(b=>b.archived||lifeBranchCompleted(b)).length;
 total.innerHTML=[['Активные цели',active],['Активные задачи',activeTasks],['Желания',wishes],['В архиве',archived]].map(([l,v])=>'<div class="life-overview-total"><b>'+v+'</b><span>'+l+'</span></div>').join('');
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
   all.filter(b=>areaForBranch(b)===a.id&&!b.archived&&!lifeBranchCompleted(b)).forEach(b=>entries.push({sphere:a.name,type:'ЦЕЛЬ',title:cleanGoalTitle(b.title),area:a.id}));
   (state.wishes||[]).filter(w=>wishAreaFor(w)===a.id).forEach(w=>entries.push({sphere:a.name,type:'ЖЕЛАНИЕ',title:w,area:a.id}));
  });
  feed.innerHTML='<div class="life-overview-feed-title"><b>Цели и желания по всем сферам</b><span>'+entries.length+' записей</span></div>'+(entries.length?entries.map(e=>'<button type="button" class="life-overview-feed-item" data-feed-area="'+e.area+'"><span class="life-overview-feed-type">'+e.type+'</span><span class="life-overview-feed-name">'+esc(e.title)+'</span><small>'+e.sphere+'</small></button>').join(''):'<p class="muted small">Пока нет целей и желаний. Добавь их в подходящей сфере.</p>');
  feed.querySelectorAll('[data-feed-area]').forEach(b=>b.onclick=()=>{goto('map');setTimeout(()=>document.getElementById('life-area-'+b.dataset.feedArea)?.scrollIntoView({behavior:'smooth',block:'start'}),80)});
 }
}
function renderLifeWheelHistory(){
 const host=document.getElementById('lifeWheelHistory');if(!host)return;
 const rows=(state.wheelHistory||[]).slice(-12).reverse();
 host.innerHTML=rows.length?'<div class="life-history-table"><div class="life-history-header"><span>Дата</span>'+LIFE_AREAS.map(a=>'<span>'+a.short+'</span>').join('')+'</div>'+rows.map(r=>'<div class="life-history-row"><time>'+esc(r.dateLabel||r.date||'')+'</time>'+LIFE_AREAS.map(a=>'<b>'+Number(r.manualScores?.[a.id]??r.scores?.[a.id]??5).toFixed(0)+'</b>').join('')+'</div>').join('')+'</div>':'<p class="muted small">Пока нет сохранённых измерений. Измени оценку хотя бы одной сферы — первая запись появится здесь.</p>';
}

function lifeDiaryScore(){
 const recent=(state.journal||[]).filter(j=>j.createdAt&&Date.now()-Number(j.createdAt)<=30*86400000).slice(0,10);
 if(!recent.length)return null;
 const moodScore=m=>({ 'Радостно':9,'Воодушевлённо':9,'Спокойно':7,'По-разному':5,'Устала':4,'Тревожно':3,'Грустно':3 }[m]||5);
 const scores=recent.map(j=>(moodScore(j.mood)+Math.max(1,Math.min(10,Number(j.energy)||5)))/2);
 return scores.reduce((a,b)=>a+b,0)/scores.length;
}
function financeYearBaseline(year){
 const target=String(year),config=state.financeConfig||{},yearly=config.yearlyBalances||{};
 const years=new Set([
  ...Object.keys(yearly).filter(value=>/^\d{4}$/.test(value)&&Number(value)<=Number(target)),
  ...(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&/^\d{4}-/.test(String(t.date||''))&&Number(String(t.date).slice(0,4))<=Number(target)).map(t=>String(t.date).slice(0,4))
 ]);
 let carry=Number(config.openingBalance||0);
 for(const currentYear of [...years].sort((a,b)=>Number(a)-Number(b))){
  const workbook=currentYear==='2026'?config.workbook2026:null;
  const entry=workbook?{openingBalance:Number(workbook.opening),income:Number(workbook.incomeTotal)-Number(workbook.decemberIncome||0),expense:Number(workbook.expenseTotal)-Number(workbook.decemberExpense||0)}:(yearly[currentYear]||{}),items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(currentYear+'-'));
  const opening=Number(entry.openingBalance??carry),income=Number(entry.income??entry.baseIncome??0)+items.filter(t=>t.type==='income'||t.kind==='Доход').reduce((sum,t)=>sum+rubValue(t),0),expense=Number(entry.expense??entry.baseExpense??0)+items.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((sum,t)=>sum+rubValue(t),0);
  carry=opening+income-expense;
  if(currentYear===target)return {income:Number(entry.income??entry.baseIncome??0),expense:Number(entry.expense??entry.baseExpense??0),openingBalance:opening};
 }
 return {income:0,expense:0,openingBalance:carry};
}
function financeHistoryFromState(){
 const config=state.financeConfig||{},yearly=config.yearlyBalances||{};
 const years=new Set([
  ...(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&/^\d{4}-/.test(String(t.date||''))).map(t=>String(t.date).slice(0,4)),
  ...Object.keys(yearly).filter(year=>/^\d{4}$/.test(year))
 ]);
 const ordered=[...years].sort((a,b)=>Number(a)-Number(b));
 let carry=Number(config.openingBalance||0);
 return ordered.map(year=>{
  const entry=yearly[year]||{},items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'));
  const opening=Number(entry.openingBalance??carry);
  const income=Number(entry.income??entry.baseIncome??0)+items.filter(t=>t.type==='income'||t.kind==='Доход').reduce((sum,t)=>sum+rubValue(t),0);
  const expense=Number(entry.expense??entry.baseExpense??0)+items.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((sum,t)=>sum+rubValue(t),0);
  const closing=opening+income-expense;carry=closing;
  return {year:Number(year),opening,income,expense,closing};
 });
}

function lifeFinanceScore(){
 const year=String(new Date().getFullYear()),txs=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'));
 const baseline=financeYearBaseline(year),baseIncome=baseline.income,baseExpense=baseline.expense;
 const income=baseIncome+txs.filter(t=>t.type==='income'||t.kind==='Доход').reduce((n,t)=>n+rubValue(t),0);
 const expense=baseExpense+txs.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((n,t)=>n+rubValue(t),0);
 const balance=income-expense-(state.financeConfig?.savingsPots||[]).reduce((n,p)=>n+Number(p.balance||0),0);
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
 const cx=280,cy=280,R=190,inner=34,calculated=computedLifeScores(),areas=LIFE_AREAS.map(area=>({...area,score:Math.max(1,Math.min(10,Number(state.wheelScores?.[area.id]??5)))})),angles=areas.map((_,i)=>-Math.PI/2+i*Math.PI/4),pt=(r,a)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r];
 const arcPath=(r1,r2,a1,a2)=>{const p1=pt(r2,a1),p2=pt(r2,a2),p3=pt(r1,a2),p4=pt(r1,a1);return `M ${p1[0]} ${p1[1]} A ${r2} ${r2} 0 0 1 ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]} A ${r1} ${r1} 0 0 0 ${p4[0]} ${p4[1]} Z`};
 let h='';
 if(targetId==='overviewLifeWheel'){
  const step=Math.PI/4,half=step/2;
  areas.forEach((area,i)=>{
   const a=angles[i]-half,b=angles[i]+half,filled=inner+(R-inner)*area.score/10;
   h+=`<path class="overview-wheel-sector" data-life-sector="${area.id}" tabindex="0" role="button" aria-label="Открыть сферу: ${area.name}" d="${arcPath(inner,R,a,b)}" fill="${area.color}" fill-opacity=".24" stroke="#fffaf6" stroke-width="2.5"><title>${area.name}: ${area.score}/10 — открыть сферу</title></path>`;
   // Filled score polygon is drawn once after the sector grid to visually connect all values.
   const label=pt(R+32,angles[i]);
   h+=`<text x="${label[0]}" y="${label[1]}" text-anchor="middle" dominant-baseline="middle" class="overview-wheel-label" pointer-events="none">${area.short}</text>`;
   const score=pt(filled+12,angles[i]);
   h+=`<text x="${score[0]}" y="${score[1]}" text-anchor="middle" dominant-baseline="middle" class="overview-wheel-score" pointer-events="none">${area.score}</text>`;
  });
  for(let n=1;n<=10;n++){const r=inner+(R-inner)*n/10;h+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#9f827a" stroke-opacity=".22" stroke-width="1" pointer-events="none"/>`;}
  angles.forEach(a=>{const p1=pt(inner,a-Math.PI/8),p2=pt(R,a-Math.PI/8);h+=`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#9f827a" stroke-opacity=".28" stroke-width="1" pointer-events="none"/>`});
  const scorePoints=areas.map((area,i)=>pt(inner+(R-inner)*area.score/10,angles[i]));
  h+=`<polygon class="overview-wheel-score-shape" points="${scorePoints.map(p=>p.join(',')).join(' ')}" fill="#c58e8c" fill-opacity=".36" stroke="#ae7778" stroke-width="3" stroke-linejoin="round" pointer-events="none"/>`;
  scorePoints.forEach((p,i)=>h+=`<circle cx="${p[0]}" cy="${p[1]}" r="5.5" fill="${areas[i].color}" stroke="#fffaf6" stroke-width="2" pointer-events="none"/>`);
  h+=`<circle cx="${cx}" cy="${cy}" r="${inner-2}" fill="#fffaf6" stroke="#d9bdb5" stroke-width="1.5" data-life-wheel-center role="button" tabindex="0" aria-label="Открыть все сферы жизни" style="cursor:pointer"/><text x="${cx}" y="${cy+5}" text-anchor="middle" class="wheel-center" data-life-wheel-center role="button" tabindex="0" aria-label="Открыть все сферы жизни" pointer-events="all" style="cursor:pointer">Я</text>`;
  svg.setAttribute('viewBox','0 0 560 560');svg.setAttribute('preserveAspectRatio','xMidYMid meet');svg.setAttribute('aria-label','Колесо жизненного баланса. Нажми на сектор, чтобы открыть соответствующую сферу.');
 }else if(targetId==='dashboardLifeWheel'||targetId==='lifeNavigatorScoreChartSvg'){
  const left=42,top=18,bottom=208,plotH=bottom-top,slot=62.5,barW=34;
  const labels=areas.map(area=>area.short.split(' '));
  for(let n=0;n<=10;n+=2){const y=bottom-plotH*n/10;h+=`<line x1="${left}" y1="${y}" x2="552" y2="${y}" stroke="#bba59c" stroke-opacity="${n===0?'.65':'.24'}" stroke-width="${n===0?1.3:1}" />`;h+=`<text x="30" y="${y+4}" text-anchor="end" font-size="12" fill="#a88b83">${n}</text>`;}
  areas.forEach((area,i)=>{const x=left+slot*i+12,barH=plotH*area.score/10,y=bottom-barH,label=labels[i]||[area.short];h+=`<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="6" fill="${area.color}" stroke="#fffaf6" stroke-width="1.5"><title>${area.name}: ${area.score.toFixed(1)}/10</title></rect>`;h+=`<text x="${x+barW/2}" y="${Math.max(top+12,y-7)}" text-anchor="middle" font-size="12" font-weight="650" fill="#795652">${area.score.toFixed(1).replace('.',',')}</text>`;h+=`<text x="${x+barW/2}" y="226" text-anchor="middle" font-size="10.5" fill="#795652">${label.map((line,j)=>`<tspan x="${x+barW/2}" dy="${j===0?0:12}">${line}</tspan>`).join('')}</text>`;});
  svg.setAttribute('viewBox','0 0 560 250');svg.setAttribute('preserveAspectRatio','xMidYMid meet');svg.setAttribute('aria-label','Столбчатый график оценок сфер жизни от 1 до 10');
 }else{
  areas.forEach((area,i)=>{const a=angles[i],p1=pt(R,a-Math.PI/8),p2=pt(R,a+Math.PI/8);h+=`<path data-life-sector="${area.id}" class="${selected===area.id?'selected':''}" d="M ${cx} ${cy} L ${p1[0]} ${p1[1]} A ${R} ${R} 0 0 1 ${p2[0]} ${p2[1]} Z" fill="${area.color}" fill-opacity=".26" stroke="#fffaf6" stroke-width="2"><title>${area.name}: ${area.score.toFixed(1)}/10</title></path>`;});
  for(let n=1;n<=10;n++)h+=`<circle cx="${cx}" cy="${cy}" r="${R*n/10}" fill="none" stroke="#bfa9a1" stroke-opacity="${n===10?'.72':'.28'}" stroke-width="${n===10?1.5:'.8'}" pointer-events="none"/>`;
  angles.forEach(a=>{const p=pt(R,a);h+=`<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#bfa9a1" stroke-opacity=".35" pointer-events="none"/>`});
  const poly=areas.map((a,i)=>pt(R*a.score/10,angles[i]));
  h+=`<polygon points="${poly.map(p=>p.join(',')).join(' ')}" fill="#c58e8c" fill-opacity=".34" stroke="#ae7778" stroke-width="2.6" stroke-linejoin="round" pointer-events="none"/>`;
  poly.forEach((p,i)=>h+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${areas[i].color}" stroke="#fffaf6" stroke-width="2" pointer-events="none"/>`);
  areas.forEach((a,i)=>{const p=pt(R+48,angles[i]);h+=`<text x="${p[0]}" y="${p[1]}" text-anchor="middle" dominant-baseline="middle" class="life-map-wheel-label">${a.short}</text><text x="${p[0]}" y="${p[1]+15}" text-anchor="middle" class="life-map-wheel-score">${a.score.toFixed(1)}</text>`});
  h+=`<circle cx="${cx}" cy="${cy}" r="26" fill="#fffaf6" stroke="#d9bdb5" stroke-width="1.5" pointer-events="none"/><text x="${cx}" y="${cy+5}" text-anchor="middle" class="wheel-center" pointer-events="none">Я</text>`;
 }
 svg.innerHTML=h;
 const avg=areas.reduce((n,a)=>n+a.score,0)/areas.length;
 const average=document.getElementById('lifeMapAverage');if(average)average.textContent=avg.toFixed(1).replace('.',',')+'/10';
 const label=document.getElementById('lifeMapAverageLabel');if(label)label.textContent='Оценка сфер выставляется вручную';
 const overviewAverage=document.getElementById('overviewWheelAverage');if(overviewAverage)overviewAverage.textContent=avg.toFixed(1).replace('.',',')+'/10';
 const details=document.getElementById('overviewWheelDetails');
 if(details){const diary=lifeDiaryScore(),fin=lifeFinanceScore();details.innerHTML=`<div class="overview-wheel-stat"><b>${calculated.reduce((n,a)=>n+a.goal.done,0)}/${calculated.reduce((n,a)=>n+a.goal.total,0)}</b><span>задач выполнено</span></div><div class="overview-wheel-stat"><b>${state.branches.filter(b=>!b.archived).length}</b><span>активных целей</span></div><div class="overview-wheel-stat"><b>${diary===null?'Нет записей':diary.toFixed(1).replace('.',',')+'/10'}</b><span>самочувствие · дневник</span></div><div class="overview-wheel-stat"><b>${fin===null?'Нет данных':fin.toFixed(1).replace('.',',')+'/10'}</b><span>финансовая устойчивость</span></div><small>Личные оценки выставляются вручную. Задачи, дневник и финансы используются только в отдельных показателях.</small><button type="button" class="btn" data-goto="map">Открыть все сферы и цели</button>`;}
}
function closeLifeAreaPopup(){
 const popup=document.getElementById('lifeAreaPopup');if(!popup)return;
 if(popup._cleanup)popup._cleanup();popup.remove();state.uiSettings ||= {};state.uiSettings.selectedLifeArea='';save();renderMap();
}
function openLifeAreaPopup(area){
 if(!area)return;
 const existing=document.getElementById('lifeAreaPopup');if(existing)closeLifeAreaPopup();
 state.uiSettings ||= {};state.uiSettings.selectedLifeArea=area;save();
 goto('map');activateMapTab('wheel');renderMap();
 const card=document.getElementById('life-area-'+area);if(!card)return;
 const popup=document.createElement('div');popup.id='lifeAreaPopup';popup.className='life-area-popup';popup.dataset.area=area;
 popup.innerHTML='<div class="life-area-popup-backdrop" data-life-popup-close></div><section class="life-area-popup-dialog" role="dialog" aria-modal="true" aria-label="Сфера жизни"><header class="life-area-popup-header"><span>СФЕРА ЖИЗНИ</span><button type="button" class="life-area-popup-close" data-life-popup-close aria-label="Закрыть">×</button></header><div class="life-area-popup-content"></div></section>';
 document.body.appendChild(popup);card.classList.remove('collapsed');card.classList.add('expanded');popup.querySelector('.life-area-popup-content').appendChild(card);
 popup.querySelectorAll('[data-life-popup-close]').forEach(el=>el.addEventListener('click',closeLifeAreaPopup));
 popup.querySelector('.life-area-popup-dialog').addEventListener('click',e=>e.stopPropagation());
 const escapeHandler=e=>{if(e.key==='Escape')closeLifeAreaPopup();};document.addEventListener('keydown',escapeHandler);popup._cleanup=()=>document.removeEventListener('keydown',escapeHandler);
 popup.querySelector('.life-area-popup-close').focus();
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
  const score=Math.max(1,Math.min(10,Number(state.wheelScores?.[area.id]??5)));
  const wishes=(state.wishes||[]).map((w,i)=>({w,i})).filter(x=>wishAreaFor(x.w)===area.id);
  const history=(state.wheelHistory||[]).filter(x=>x.manualScores&&x.manualScores[area.id]!=null).slice(-6);
  const goalsMarkup=active.map(branch=>{
   const done=(branch.items||[]).reduce((n,it)=>n+(it.done?1:0)+(it.subtasks||[]).filter(x=>x.done).length,0);
   const count=(branch.items||[]).reduce((n,it)=>n+1+(it.subtasks||[]).length,0),pct=count?Math.round(done/count*100):0;
   const open=state.uiSettings.expandedLifeGoals.includes(branch.id);
   const tasks=(branch.items||[]).map((item,i)=>'<label class="'+(item.done?'done':'')+'"><input type="checkbox" data-life-task="'+esc(branch.id)+':'+i+'" '+(item.done?'checked':'')+'><span>'+esc(item.title)+'</span></label>'+(item.subtasks||[]).map((sub,si)=>'<label class="'+(sub.done?'done':'')+'" style="padding-left:18px"><input type="checkbox" data-life-subtask="'+esc(branch.id)+':'+i+':'+si+'" '+(sub.done?'checked':'')+'><span>'+esc(typeof sub==='string'?sub:sub.title||'Подзадача')+'</span></label>').join('')).join('');
   return '<article class="life-area-goal" data-goal-id="'+esc(branch.id)+'"><div class="life-area-goal-top"><b>'+esc(goalDisplayTitle(branch.title))+'</b><button type="button" class="goal-chevron-button '+(open?'expanded':'')+'" data-life-goal-toggle="'+esc(branch.id)+'" aria-expanded="'+String(open)+'" aria-label="Показать задачи">⌄</button></div><div class="life-area-meta">'+done+' из '+count+' шагов · '+pct+'%</div><div class="life-area-goal-progress"><i style="width:'+pct+'%"></i></div><div class="life-area-goal-tasks" data-life-goal-tasks="'+esc(branch.id)+'" '+(open?'':'hidden')+'>'+tasks+'<div class="life-goal-actions"><button type="button" data-life-goal-archive="'+esc(branch.id)+'">В архив</button><button type="button" data-life-goal-add-task="'+esc(branch.id)+'">＋ Задача</button></div></div></article>';
  }).join('')||'<div class="life-area-empty">Активных целей пока нет</div>';
  const archivedTaskRows=allAreaGoals.flatMap(b=>(b.items||[]).flatMap(it=>[...(it.done?['<div class="life-archive-row"><span>✓ '+esc(it.title)+' <small>· '+esc(goalDisplayTitle(b.title))+'</small></span></div>']:[]),...(it.subtasks||[]).filter(sub=>sub.done).map(sub=>'<div class="life-archive-row"><span>✓ '+esc(sub.title||'Подзадача')+' <small>· '+esc(it.title)+'</small></span></div>')])).join('');
  const archiveMarkup=(archived.map(b=>'<div class="life-archive-row"><span>'+esc(goalDisplayTitle(b.title))+'</span><button type="button" data-life-goal-restore="'+esc(b.id)+'">Вернуть</button></div>').join('')+archivedTaskRows)||'<p class="muted small">Завершённых или архивных целей пока нет.</p>';
  const wishMarkup=wishes.map(x=>'<div class="life-wish-row"><button type="button" data-life-open-wish="'+x.i+'">♡ '+esc(x.w)+'</button><select data-life-wish-area="'+x.i+'" aria-label="Сфера желания">'+areas.map(a=>'<option value="'+a.id+'" '+(wishAreaFor(x.w)===a.id?'selected':'')+'>'+a.name+'</option>').join('')+'</select><button type="button" class="life-wish-remove" data-life-wish-remove="'+x.i+'" aria-label="Удалить желание">×</button></div>').join('')||'<p class="muted small">Желаний в этой сфере пока нет.</p>';
  const historyMarkup=history.length?history.map(h=>'<div><time>'+esc(h.dateLabel||h.date||'')+'</time><b>'+Number(h.manualScores[area.id]).toFixed(0)+'/10</b></div>').join(''):'<p class="muted small">История оценок появится после изменения оценки.</p>';
  return '<section class="life-area-card '+(selected===area.id?'expanded':'collapsed')+'" id="life-area-'+area.id+'" style="--area-color:'+area.color+'"><div class="life-area-head" data-life-area-select="'+area.id+'" role="button" tabindex="0" aria-expanded="'+String(selected===area.id)+'"><span class="life-area-dot" style="background:'+area.color+'"></span><span class="life-area-head-main"><h3>'+area.name+'</h3><span class="life-area-description">'+area.description+'</span><span class="life-area-meta">'+active.length+' активных целей · '+completed+'/'+total+' шагов выполнено</span></span><span class="life-area-score">'+score.toFixed(1)+'/10</span></div><div class="life-area-goals">'+goalsMarkup+'</div><div class="life-area-create"><button type="button" data-life-add="'+area.id+'">＋ Добавить цель в эту сферу</button></div><section class="life-area-inner"><h4>Желания · '+wishes.length+'</h4>'+wishMarkup+'<form class="life-add-wish" data-life-wish-form="'+area.id+'"><input name="wish" maxlength="160" placeholder="Добавить желание в эту сферу…" required><button type="submit">＋ Добавить</button></form></section><details class="life-area-inner life-area-archive"><summary>Архив и завершённые цели <span>'+archived.length+'</span></summary>'+archiveMarkup+'</details><details class="life-area-inner life-area-statistics"><summary>Статистика и история сферы</summary><div class="life-area-stats"><span><b>'+active.length+'</b> активных целей</span><span><b>'+wishes.length+'</b> желаний</span><span><b>'+completed+'</b> выполнено шагов</span><span><b>'+score.toFixed(1)+'/10</b> текущая оценка</span></div><div class="life-score-history">'+historyMarkup+'</div></details></section>';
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
 host.querySelectorAll('[data-life-area-select]').forEach(el=>{const select=()=>{const id=el.dataset.lifeAreaSelect;state.uiSettings.selectedLifeArea=state.uiSettings.selectedLifeArea===id?'':id;save();renderMap();requestAnimationFrame(()=>{const card=document.getElementById('life-area-'+id);if(card&&state.uiSettings.selectedLifeArea===id)card.scrollIntoView({behavior:'smooth',block:'center'});});};el.onclick=select;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}}});
 const lifePopup=document.getElementById('lifeAreaPopup');if(lifePopup){const popupArea=lifePopup.dataset.area,updatedCard=host.querySelector('#life-area-'+CSS.escape(popupArea));if(updatedCard){updatedCard.classList.remove('collapsed');updatedCard.classList.add('expanded');lifePopup.querySelector('.life-area-popup-content')?.replaceChildren(updatedCard);}}
 if(!window.__overviewLifeWheelNavigationBound){window.__overviewLifeWheelNavigationBound=true;
 const openLifeMap=()=>{state.uiSettings ||= {};state.uiSettings.selectedLifeArea='';save();goto('map');activateMapTab('wheel');renderMap();};
 document.addEventListener('click',event=>{const center=event.target.closest('#overviewLifeWheel [data-life-wheel-center]');if(center){event.preventDefault();openLifeMap();return;}const sector=event.target.closest('#overviewLifeWheel [data-life-sector]');if(sector){event.preventDefault();openLifeAreaPopup(sector.dataset.lifeSector);}});
 document.addEventListener('keydown',event=>{const target=event.target.closest&&event.target.closest('#overviewLifeWheel [data-life-wheel-center],#overviewLifeWheel [data-life-sector]');if(!target||(event.key!=='Enter'&&event.key!==' '))return;event.preventDefault();target.dispatchEvent(new MouseEvent('click',{bubbles:true}));});
}
const wheel=document.getElementById('lifeMapWheel');if(wheel)wheel.onclick=e=>{const sector=e.target.closest('[data-life-sector]');if(!sector)return;const area=sector.dataset.lifeSector,point=wheel.createSVGPoint();point.x=e.clientX;point.y=e.clientY;const local=point.matrixTransform(wheel.getScreenCTM().inverse()),radius=Math.hypot(local.x-280,local.y-280);setLifeAreaScore(area,Math.max(1,Math.min(10,Math.round(radius/174*10))),false)};
 document.getElementById('addBranch').onclick=()=>openModal('branch');
 renderMindMap();
}

function renderMindMap(){
 const host=document.getElementById('mindMapBranches');if(!host)return;
 state.uiSettings ||= {};
 state.uiSettings.expandedMindGoals=Array.isArray(state.uiSettings.expandedMindGoals)?state.uiSettings.expandedMindGoals:[];
 const branches=(state.branches||[]).filter(branch=>!branch.archived);
 const activeCount=branches.filter(branch=>!lifeBranchCompleted(branch)).length;
 const count=document.getElementById('mindMapCount');if(count)count.textContent=activeCount+' активных '+(activeCount===1?'цель':activeCount>=2&&activeCount<=4?'цели':'целей');
 host.innerHTML=LIFE_AREAS.map(area=>{
  const goals=branches.filter(branch=>areaForBranch(branch)===area.id);
  const cards=goals.map(branch=>{
   const open=state.uiSettings.expandedMindGoals.includes(branch.id);
   const items=branch.items||[];
   const total=items.reduce((n,item)=>n+1+(item.subtasks||[]).length,0);
   const done=items.reduce((n,item)=>n+(item.done?1:0)+(item.subtasks||[]).filter(sub=>sub.done).length,0);
   const percent=total?Math.round(done/total*100):0,completed=lifeBranchCompleted(branch);
   const tasks=items.map((item,index)=>{
    const subs=(item.subtasks||[]).map((sub,subIndex)=>{
     const subTitle=typeof sub==='string'?sub:(sub.title||'Подзадача');
     return '<label class="mind-map-subtask '+(sub.done?'done':'')+'"><input type="checkbox" data-mind-subtask="'+esc(branch.id)+':'+index+':'+subIndex+'" '+(sub.done?'checked':'')+'><span>'+esc(subTitle)+'</span></label>';
    }).join('');
    return '<div class="mind-map-task-group"><label class="mind-map-task '+(item.done?'done':'')+'"><input type="checkbox" data-mind-task="'+esc(branch.id)+':'+index+'" '+(item.done?'checked':'')+'><span>'+esc(item.title||'Новый этап')+'</span></label>'+subs+'</div>';
   }).join('');
   return '<article class="mind-goal-card '+(completed?'is-complete':'')+'" style="--goal-color:'+esc(area.color)+'"><button type="button" class="mind-goal-head" data-mind-toggle="'+esc(branch.id)+'" aria-expanded="'+String(open)+'"><span class="mind-goal-copy"><b>'+esc(branch.title||'Цель')+'</b><small>'+esc(area.name)+' · '+done+'/'+total+' шагов'+(completed?' · Завершена':'')+'</small></span><span class="mind-goal-percent">'+percent+'%</span><span class="mind-goal-chevron">'+(open?'−':'+')+'</span></button><div class="mind-goal-progress"><i style="width:'+percent+'%"></i></div><div class="mind-goal-details" '+(open?'':'hidden')+'>'+ (tasks||'<p class="muted small">Пока нет этапов у этой цели.</p>') +'<button type="button" class="mind-add-task" data-mind-add-task="'+esc(branch.id)+'">＋ Добавить задачу</button></div></article>';
  }).join('');
  return '<section class="mind-area" style="--area-color:'+area.color+'"><header class="mind-area-head"><span class="mind-area-dot"></span><div><b>'+esc(area.name)+'</b><small>'+goals.length+' '+(goals.length===1?'цель':goals.length>=2&&goals.length<=4?'цели':'целей')+'</small></div><button type="button" class="mind-area-add" data-mind-add-goal="'+area.id+'">＋ Цель</button></header><div class="mind-area-goals">'+(cards||'<p class="mind-area-empty">Пока нет целей в этой сфере.</p>')+'</div></section>';
 }).join('');
 host.querySelectorAll('[data-mind-toggle]').forEach(button=>button.onclick=()=>{
  const id=button.dataset.mindToggle,list=state.uiSettings.expandedMindGoals;
  state.uiSettings.expandedMindGoals=list.includes(id)?list.filter(value=>value!==id):[...list,id];
  save();renderMindMap();
 });
 host.querySelectorAll('[data-mind-add-goal]').forEach(button=>button.onclick=()=>openModal('branch',null,button.dataset.mindAddGoal));
 host.querySelectorAll('[data-mind-add-task]').forEach(button=>button.onclick=()=>openModal('task',button.dataset.mindAddTask));
 host.querySelectorAll('[data-mind-task]').forEach(input=>input.onchange=()=>{
  const [id,index]=input.dataset.mindTask.split(':'),branch=state.branches.find(item=>item.id===id),task=branch?.items?.[Number(index)];
  if(!task)return;task.done=input.checked;if(save()){renderMindMap();renderTasks();renderSmartFocus();renderLifeMapWheel(state.uiSettings.selectedLifeArea||'')}
 });
 host.querySelectorAll('[data-mind-subtask]').forEach(input=>input.onchange=()=>{
  const [id,index,subIndex]=input.dataset.mindSubtask.split(':'),branch=state.branches.find(item=>item.id===id),task=branch?.items?.[Number(index)];
  if(!task||task.subtasks?.[Number(subIndex)]===undefined)return;
  const sub=task.subtasks[Number(subIndex)];
  if(typeof sub==='string')task.subtasks[Number(subIndex)]={title:sub,done:input.checked};else sub.done=input.checked;
  if(save()){renderMindMap();renderTasks();renderSmartFocus();renderLifeMapWheel(state.uiSettings.selectedLifeArea||'')}
 });
}
function activateMapTab(id,shouldSave=false){
 const selected=id==='mindmap'?'mindmap':'wheel';
 document.querySelectorAll('[data-map-tab]').forEach(button=>{
  const active=button.dataset.mapTab===selected;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));
 });
 const wheel=document.getElementById('wheelPanel'),mind=document.getElementById('mindMapPanel');
 if(wheel)wheel.hidden=selected!=='wheel';if(mind)mind.hidden=selected!=='mindmap';
 state.uiSettings ||= {};state.uiSettings.mapTab=selected;
 if(selected==='mindmap')renderMindMap();
 if(shouldSave)save();
}
document.querySelectorAll('[data-map-tab]').forEach(button=>button.addEventListener('click',()=>activateMapTab(button.dataset.mapTab,true)));

function setAboutLifeWheelOpen(open,scrollToPanel=true){
 const panel=document.getElementById('aboutLifeWheelPanel');
 const toggle=document.getElementById('aboutLifeWheelToggle');
 if(!panel||!toggle)return;
 panel.hidden=!open;
 toggle.setAttribute('aria-expanded',String(open));
 toggle.textContent=open?'Свернуть колесо ↑':'Открыть колесо ↗';
 if(open){
  renderLifeMapWheel(null,'dashboardLifeWheel');
  if(scrollToPanel)requestAnimationFrame(()=>panel.scrollIntoView({behavior:'smooth',block:'start'}));
 }
}
document.getElementById('aboutLifeWheelToggle')?.addEventListener('click',()=>{
 const panel=document.getElementById('aboutLifeWheelPanel');
 setAboutLifeWheelOpen(!!panel?.hidden);
});

function drawMap(){renderMap()}
function renderEvents(){
 renderEventTaskOptions();
 const host=document.getElementById('eventsList'),count=document.getElementById('calendarCount'),events=Array.isArray(state.events)?state.events:[];
 if(count)count.textContent=events.length+' '+(events.length===1?'событие':events.length>=2&&events.length<=4?'события':'событий');
 if(!host)return;
 if(!events.length){host.innerHTML='<div class="empty-state muted">Пока нет событий. Добавь первое событие выше.</div>';return}
 const rows=events.map((event,index)=>({event,index,stamp:smartItemDate(event.start||event.date||'')?.getTime()||0})).sort((a,b)=>(a.stamp||Infinity)-(b.stamp||Infinity));
 host.innerHTML=rows.map(({event,index})=>{
  const dateValue=event.start||event.date||'',date=smartItemDate(dateValue),allDay=event.allDay||!String(dateValue).includes('T');
  const dateLabel=date?esc(date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})+(allDay?' · весь день':' · '+date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}))):'Дата не указана';
  const endDate=event.end?smartItemDate(event.end):null,endLabel=endDate&&!allDay?' — '+esc(endDate.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})):'';
  const detail=event.detail||event.description||event.notes||'',relation=taskRelationLabel(event);
  return '<article class="calendar-event-row"><button type="button" class="calendar-event-open" data-open-event="'+index+'"><span class="calendar-event-date">'+dateLabel+endLabel+'</span><b>'+esc(event.title||'Событие')+'</b>'+(detail?'<small>'+esc(detail)+'</small>':'')+(relation?'<small class="calendar-event-link">Связано: '+esc(relation)+'</small>':'')+'</button><button type="button" class="delete calendar-event-delete" data-delete-event="'+index+'" aria-label="Удалить событие">×</button></article>';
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
function transactionDateLabel(t){if(t.datePrecision==='month'&&/^\d{4}-\d{2}-\d{2}$/.test(String(t.date||''))){const parts=String(t.date).split('-').map(Number);return new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric'}).format(new Date(parts[0],parts[1]-1,1))}return String(t.date||'')}
async function loadCBRRates(force=false){try{const cached=JSON.parse(localStorage.getItem('milanaCbrRates')||'null');if(!force&&cached&&Date.now()-cached.savedAt<6*60*60*1000){cbrRates=cached.rates;cbrRateDate=cached.date;updateRateUI();return}const res=await fetch('https://www.cbr-xml-daily.ru/daily_json.js',{cache:'no-store'});if(!res.ok)throw new Error('HTTP '+res.status);const data=await res.json(),rates={RUB:1};Object.entries(data.Valute||{}).forEach(([code,v])=>{rates[code]=Number(v.Value)/Number(v.Nominal)});cbrRates=rates;cbrRateDate=data.Date||data.Timestamp||'';setLocalStorageSafely('milanaCbrRates',JSON.stringify({rates,date:cbrRateDate,savedAt:Date.now()}));updateRateUI()}catch(e){let cached=null;try{cached=JSON.parse(localStorage.getItem('milanaCbrRates')||'null')}catch(cacheError){console.warn('LIFE SPACE currency cache is corrupted',cacheError)}if(cached?.rates&&typeof cached.rates==='object'){cbrRates=cached.rates;cbrRateDate=cached.date||'';updateRateUI('Нет связи — показан последний сохранённый курс')}else{document.getElementById('cbrRateInfo').textContent='Не удалось загрузить курсы. Проверь интернет и попробуй ещё раз.';document.getElementById('cbrRateDate').textContent='Нет данных'}}}
function updateRateUI(message=''){const d=cbrRateDate?new Date(cbrRateDate).toLocaleDateString('ru-RU'):'дата неизвестна';document.getElementById('cbrRateDate').textContent='Курс на '+d;const rateCodes=['USD','EUR','CNY','GEL'];const rateLine=rateCodes.filter(code=>Number(cbrRates[code])>0).map(code=>code+' '+Number(cbrRates[code]).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})).join('  ·  ');document.getElementById('cbrRateInfo').textContent=(message?message+' · ':'')+'RUB 1,00  ·  '+rateLine+'  ·  курс в ₽ за 1 единицу';const tx=document.getElementById('financeTransactionCurrency'),keep=tx.value;tx.innerHTML=Object.keys(cbrRates).sort().map(c=>'<option value="'+c+'">'+c+'</option>').join('');tx.value=cbrRates[keep]?keep:'RUB';updateTransactionRateInfo();document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;renderFinance()}
let transactionRateDate='',transactionRateForDate='';
function isoDateForRate(d){return d||localISODate()}
function cbrArchiveUrl(date){const [y,m,day]=date.split('-');return 'https://www.cbr-xml-daily.ru/archive/'+y+'/'+m+'/'+day+'/daily_json.js'}
async function fetchRatesForOperationDate(date){
 const target=isoDateForRate(date),cacheKey='milanaCbrRates_'+target;
 try{const cached=JSON.parse(localStorage.getItem(cacheKey)||'null');if(cached?.rates&&cached?.date)return cached}catch(e){}
 // Архив зеркала содержит ежедневные публикации Банка России. В выходные и праздники берём последний опубликованный курс, действовавший на дату операции.
 for(let back=0;back<=7;back++){
  const d=new Date(target+'T12:00:00');d.setDate(d.getDate()-back);
  const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  try{
   const url=back===0&&target===localISODate()?'https://www.cbr-xml-daily.ru/daily_json.js':cbrArchiveUrl(iso);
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
 const date=document.getElementById('financeDate').value||localISODate();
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
 const next=e.target.value,field=document.getElementById('financeAmount'),amount=Number(field.value),date=document.getElementById('financeDate').value||localISODate(),previous=lastTransactionCurrency;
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

function populateFinanceYearOptions(selectedYear){
 const select=document.getElementById('financeYear');if(!select)return;
 const current=new Date().getFullYear(),years=new Set();
 for(let year=current-5;year<=current+1;year++)years.add(String(year));
 (state.transactions||[]).forEach(t=>{const year=String(t.date||'').slice(0,4);if(/^\d{4}$/.test(year))years.add(year)});
 Object.keys(state.financeConfig?.yearlyBalances||{}).forEach(year=>{if(/^\d{4}$/.test(year))years.add(year)});
 const selected=String(selectedYear||state.uiSettings?.financeYear||current);if(/^\d{4}$/.test(selected))years.add(selected);
 select.innerHTML=[...years].sort((a,b)=>Number(b)-Number(a)).map(year=>'<option value="'+year+'">'+year+'</option>').join('');
 select.value=years.has(selected)?selected:String(current);
}
function renderFinanceTopControls(){
 const root=document.getElementById('financeTopControls');if(!root)return;
 const currencySelect=document.getElementById('financeDisplayCurrency'),yearSelect=document.getElementById('financeYear'),monthSelect=document.getElementById('financeMonth');
 const symbols={RUB:'₽',USD:'$',EUR:'€',CNY:'¥',VND:'₫',THB:'฿',GEL:'₾',GBP:'£'};
 const makeDropdown=function(select,hostId,kind){
  const host=document.getElementById(hostId);if(!host||!select)return;
  const active=select.value,option=select.selectedOptions[0];
  const value=kind==='currency'?(symbols[active]||active)+' '+active:(option?option.textContent.trim():active);
  const title=kind==='currency'?'Выбрать валюту':kind==='year'?'Выбрать год':'Выбрать месяц';
  let options='';
  Array.from(select.options).forEach(function(item){
   const label=kind==='currency'?(symbols[item.value]||item.value)+' '+item.value:item.textContent.trim();
   options+='<button type="button" class="finance-dropdown-option'+(item.value===active?' active':'')+'" role="option" aria-selected="'+(item.value===active)+'" data-finance-control="'+kind+'" data-value="'+esc(item.value)+'">'+esc(label)+'</button>';
  });
  host.innerHTML='<div class="finance-dropdown" data-finance-dropdown="'+kind+'"><button type="button" class="finance-dropdown-trigger" data-finance-dropdown-trigger="'+kind+'" aria-haspopup="listbox" aria-expanded="false" title="'+title+'"><span class="finance-dropdown-current">'+esc(value)+'</span><span class="finance-dropdown-chevron" aria-hidden="true">⌄</span></button><div class="finance-dropdown-menu" role="listbox" aria-label="'+title+'" hidden>'+options+'</div></div>';
 };
 makeDropdown(currencySelect,'financeCurrencyButtons','currency');
 makeDropdown(yearSelect,'financeYearButtons','year');
 makeDropdown(monthSelect,'financeMonthButtons','month');
 const date=document.getElementById('financeTopRateDate');if(date)date.textContent=cbrRateDate?'Курс на '+cbrRateDate:'Курс не загружен';
}
document.getElementById('financeTopControls')&&document.getElementById('financeTopControls').addEventListener('click',function(event){
 const trigger=event.target.closest('[data-finance-dropdown-trigger]');
 if(trigger){
  const dropdown=trigger.closest('.finance-dropdown'),menu=dropdown&&dropdown.querySelector('.finance-dropdown-menu'),open=menu&&!menu.hidden;
  document.querySelectorAll('#financeTopControls .finance-dropdown-menu').forEach(function(item){item.hidden=true;const t=item.closest('.finance-dropdown')&&item.closest('.finance-dropdown').querySelector('[data-finance-dropdown-trigger]');if(t)t.setAttribute('aria-expanded','false')});
  if(menu&&!open){menu.hidden=false;trigger.setAttribute('aria-expanded','true')}
  return;
 }
 const button=event.target.closest('button[data-finance-control]');if(!button)return;
 const kind=button.dataset.financeControl,id=kind==='currency'?'financeDisplayCurrency':kind==='year'?'financeYear':'financeMonth',select=document.getElementById(id);
 if(!select)return;
 if(select.value===button.dataset.value){
  document.querySelectorAll('#financeTopControls .finance-dropdown-menu').forEach(function(menu){menu.hidden=true;const t=menu.closest('.finance-dropdown')&&menu.closest('.finance-dropdown').querySelector('[data-finance-dropdown-trigger]');if(t)t.setAttribute('aria-expanded','false')});
  return;
 }
 select.value=button.dataset.value;select.dispatchEvent(new Event('change',{bubbles:true}));
});
document.addEventListener('click',function(event){
 if(event.target.closest('#financeTopControls'))return;
 document.querySelectorAll('#financeTopControls .finance-dropdown-menu').forEach(function(menu){menu.hidden=true;const t=menu.closest('.finance-dropdown')&&menu.closest('.finance-dropdown').querySelector('[data-finance-dropdown-trigger]');if(t)t.setAttribute('aria-expanded','false')});
});
function financePeriod(){return {year:document.getElementById('financeYear').value,month:document.getElementById('financeMonth').value}}
function financeExpenseCategories(){return state.financeConfig.expenseCategories||FINANCE_EXPENSE_CATEGORIES}function financeIncomeCategories(){return state.financeConfig.incomeCategories||FINANCE_INCOME_CATEGORIES}
function financeCategoryIcon(name){const value=String(name||'').toLowerCase();const rules=[[/продукт|еда|кафе|ресторан/,'🥑'],[/жиль|жкх|дом и быт/,'⌂'],[/транспорт|автомоб|бензин/,'🚗'],[/здоров|аптек|медиц/,'♡'],[/питом|кош|собак/,'🐾'],[/одежд|украшен|уход за собой/,'✿'],[/образован|обучен|развит/,'✎'],[/путешеств|переезд|документ/,'✈'],[/подар|помощ|поддерж/,'♧'],[/работ|бизнес|фриланс|зарплат|доход/,'▤'],[/связь|подпис|банк/,'⌁'],[/техник|оборудован/,'▣'],[/развлеч|хобби/,'✦'],[/налог|штраф|потер/,'◇']];for(const [pattern,icon] of rules)if(pattern.test(value))return icon;return '•'}
function financeOptions(){const type=document.getElementById('financeType').value,arr=type==='income'?financeIncomeCategories():financeExpenseCategories(),sel=document.getElementById('financeCategory'),prev=sel.value;sel.innerHTML=arr.map(x=>`<option value="${esc(x)}">${financeCategoryIcon(x)}　${esc(x)}</option>`).join('');if(arr.includes(prev))sel.value=prev}
/* FINANCE SOURCE HISTORY — imported privately into this browser's local state */
function financeSourceRub(value){return new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:2}).format(Number(value)||0)}
function bindFinanceAnnualRows(host){
 host.querySelectorAll('[data-finance-annual-toggle]').forEach(row=>{
  const toggle=()=>{
   const detail=row.nextElementSibling;if(!detail||!detail.classList.contains('finance-annual-detail'))return;
   const open=!detail.hidden;row.setAttribute('aria-expanded',String(!open));detail.hidden=open;
   const yearButton=row.querySelector('[data-finance-year-toggle]');if(yearButton)yearButton.setAttribute('aria-expanded',String(!open));
   const chevron=row.querySelector('.finance-year-chevron');if(chevron)chevron.textContent=open?'›':'⌄';
  };
  const yearButton=row.querySelector('[data-finance-year-toggle]');
  if(yearButton)yearButton.addEventListener('click',event=>{event.stopPropagation();toggle()});
  row.addEventListener('click',event=>{if(event.target.closest('[data-finance-year-toggle]'))return;toggle()});
  row.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggle()}});
 });
}
function renderFinanceSourceHistory(){
 const host=document.getElementById('financeHistory');if(!host)return;
 const source=state.financeConfig?.sourceHistory;
 if(!source||!Array.isArray(source.years)||!Array.isArray(source.expense)||!Array.isArray(source.income)||!source.summary){
  const yearly=state.financeConfig?.yearlyBalances||{},years=new Set([...Object.keys(yearly).filter(year=>/^\d{4}$/.test(year)),...(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&/^\d{4}-/.test(String(t.date||''))).map(t=>String(t.date).slice(0,4)),...(state.financeConfig?.legacy2026||state.financeConfig?.workbook2026?['2026']:[]),String(new Date().getFullYear()),String(document.getElementById('financeYear')?.value||new Date().getFullYear())]);
  const ordered=[...years].sort((a,b)=>Number(b)-Number(a));
  const rows=ordered.map(year=>{
   const baseline=financeYearBaseline(year),items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-')),income=baseline.income+items.filter(t=>t.type==='income'||t.kind==='Доход').reduce((sum,t)=>sum+rubValue(t),0),expense=baseline.expense+items.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((sum,t)=>sum+rubValue(t),0),closing=baseline.openingBalance+income-expense;
   return '<tr class="finance-annual-row" data-finance-annual-toggle tabindex="0" role="button" aria-expanded="false"><th scope="row"><button type="button" class="finance-year-label finance-year-toggle" data-finance-year-toggle aria-expanded="false">'+esc(year)+'<span class="finance-year-chevron">›</span></button></th><td><div class="finance-year-flow"><span>Доходы <b>'+money(income)+'</b></span><span>Расходы <b>'+money(expense)+'</b></span></div></td><td><b>'+money(closing)+'</b></td></tr><tr class="finance-annual-detail" hidden><td colspan="3">'+renderAnnualDetail({year:Number(year)})+'</td></tr>';
  }).join('');
  host.innerHTML='<div class="finance-year-table-wrap"><table class="data-table finance-annual-summary"><thead><tr><th>Год</th><th>Доходы / расходы</th><th>Остаток</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="muted small finance-source-empty">Для восстановления помесячной истории Excel нажми «Импортировать историю» и выбери JSON из исходного файла.</p>';
  bindFinanceAnnualRows(host);return;
 }
 const years=source.years,monthlyByYear=source.monthlyByYear||{};
 const isCapitalPurchase=item=>['машина','автомобиль','покупка автомобиля'].includes(String(item?.category||'').trim().toLocaleLowerCase('ru-RU'));
 const capitalAnnual=(yearIndex)=>(source.expense||[]).filter(isCapitalPurchase).reduce((sum,item)=>sum+Number(item.values?.[yearIndex]||0),0);
 const capitalMonthly=(data)=>(data.expense||[]).filter(isCapitalPurchase).reduce((months,item)=>months.map((value,index)=>value+Number(item.values?.[index]||0)),Array((data.months||[]).length).fill(0));
 const fmt=value=>Number(value)===0?'—':financeSourceRub(value),fmtMonth=value=>Number(value)===0?'':financeSourceRub(value);
 const noteRow=(id,note,colspan)=>'<tr class="finance-source-note-row" data-source-note="'+id+'" hidden><td colspan="'+colspan+'"><div class="finance-source-note">'+(note?esc(note).replace(/\n/g,'<br>'):'В исходной таблице комментария или уточнения к этой категории нет.')+'</div></td></tr>';
 const annualMonths=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
 const categoryRows=(kind,items,yearIndex,monthly=false,emptyMonths=false)=>{
  const prefix=kind==='Расходы'?'expense':'income',labels=monthly?(monthlyByYear[years[yearIndex]]?.months||[]):annualMonths,emptyCount=emptyMonths?12:0,columns=monthly?labels.length:emptyCount;
  return '<tr class="finance-source-group"><th colspan="'+(columns+2)+'">'+kind+'</th></tr>'+items.map((item,index)=>{
   const id=prefix+'-'+years[yearIndex]+'-'+index,values=item.values||[],amount=monthly?item.total:values[yearIndex];
   const cells=monthly?labels.map((_,monthIndex)=>'<td><button type="button" class="finance-workbook-edit-value" data-source-edit-value="'+prefix+'" data-source-year-index="'+yearIndex+'" data-source-row="'+(prefix==='expense'?(monthly?monthlyByYear[years[yearIndex]].expense:source.expense):(monthly?monthlyByYear[years[yearIndex]].income:source.income)).indexOf(item)+'" data-source-month="'+monthIndex+'">'+fmtMonth(values[monthIndex]||0)+'</button></td>').join(''):emptyMonths?annualMonths.map(()=>'<td></td>').join(''):'';
   return '<tr class="finance-source-category" data-source-cat="'+id+'"><th scope="row"><button type="button" class="finance-source-category-button" aria-expanded="false" data-source-toggle="'+id+'">'+esc(item.category)+'<span class="finance-source-chevron">›</span></button><button type="button" class="finance-workbook-edit-category" data-source-edit-category="'+prefix+'" data-source-year-index="'+yearIndex+'" data-source-monthly="'+(monthly?'1':'0')+'" data-source-row="'+(prefix==='expense'?(monthly?monthlyByYear[years[yearIndex]].expense:source.expense):(monthly?monthlyByYear[years[yearIndex]].income:source.income)).indexOf(item)+'">✎</button></th>'+(monthly||emptyMonths?cells:'')+'<td class="finance-source-value">'+(monthly?fmt(amount||0):'<button type="button" class="finance-workbook-edit-value" data-source-edit-value="'+prefix+'" data-source-year-index="'+yearIndex+'" data-source-row="'+(prefix==='expense'?source.expense:source.income).indexOf(item)+'" data-source-month="annual">'+fmt(amount||0)+'</button>')+'</td></tr>'+noteRow(id,item.note||'',columns+2);
  }).join('');
 };
 const annualTable=(yearIndex,kind,items)=>{
  const expenses=kind==='Расходы',capital=(source.expense||[]).filter(isCapitalPurchase),ordinary=expenses?items.filter(item=>!isCapitalPurchase(item)):items,total=Number(source.summary[expenses?'expense':'income'][yearIndex]||0)-(expenses?capitalAnnual(yearIndex):0),blankMonths=annualMonths.map(()=>'<td></td>').join('');
  return '<div class="finance-year-table-wrap"><div class="finance-workbook-actions"><button type="button" class="btn" data-source-add-category="'+(expenses?'expense':'income')+'" data-source-year-index="'+yearIndex+'">＋ Добавить '+(expenses?'расход':'доход')+'</button></div><table class="data-table finance-source-history finance-source-annual"><thead><tr><th>Категория</th>'+annualMonths.map(month=>'<th>'+month+'</th>').join('')+'<th>Итого за '+years[yearIndex]+'</th></tr></thead><tbody>'+categoryRows(kind,ordinary,yearIndex,false,true)+'<tr class="finance-source-total '+(expenses?'expense-total':'income-total')+'"><th>Итого '+kind.toLowerCase()+'</th>'+blankMonths+'<td><b>'+financeSourceRub(total)+'</b></td></tr>'+(expenses&&capital.length?capitalRows(capital,yearIndex,false,null,true):'')+'</tbody></table></div>';
 };
 const capitalRows=(items,yearIndex,monthly,data,emptyMonths=false)=>{
  if(!items.length)return '';
  const months=data?.months||[],span=monthly?months.length+2:emptyMonths?14:2,rows=items.map((item,index)=>{
   const id='capital-'+years[yearIndex]+'-'+index,values=item.values||[],amount=monthly?values.reduce((sum,value)=>sum+Number(value||0),0):Number(values[yearIndex]||0),cells=monthly?months.map((_,monthIndex)=>'<td>'+fmtMonth(values[monthIndex]||0)+'</td>').join(''):emptyMonths?annualMonths.map(()=>'<td></td>').join(''):'';
   return '<tr class="finance-source-category finance-source-capital" data-source-cat="'+id+'"><th scope="row"><button type="button" class="finance-source-category-button" aria-expanded="false" data-source-toggle="'+id+'">'+esc(item.category)+'<span class="finance-source-chevron">›</span></button></th>'+cells+'<td class="finance-source-value">'+fmt(amount)+'</td></tr>'+noteRow(id,item.note||'',span);
  }).join(''),total=items.reduce((sum,item)=>sum+(monthly?(item.values||[]).reduce((a,v)=>a+Number(v||0),0):Number(item.values?.[yearIndex]||0)),0),blankCells=emptyMonths?annualMonths.map(()=>'<td></td>').join(''):'';
  return '<tr class="finance-source-group finance-source-capital-group"><th colspan="'+span+'">Крупные покупки из накоплений</th></tr>'+rows+'<tr class="finance-source-total capital-total"><th>Использовано из накоплений</th>'+(monthly?months.map((_,monthIndex)=>'<td>'+fmtMonth(items.reduce((sum,item)=>sum+Number(item.values?.[monthIndex]||0),0))+'</td>').join(''):blankCells)+'<td><b>'+financeSourceRub(total)+'</b></td></tr>';
 };
 const monthlyTable=(yearIndex,data)=> {
  const header='<thead><tr><th>Категория</th>'+(data.months||[]).map(label=>'<th>'+esc(label)+'</th>').join('')+'<th>Итого</th></tr></thead>';
  const totalRow=(label,values,total,cls)=>'<tr class="finance-source-total '+cls+'"><th>'+label+'</th>'+(data.months||[]).map((_,i)=>'<td>'+fmtMonth(values?.[i]||0)+'</td>').join('')+'<td><b>'+financeSourceRub(total||0)+'</b></td></tr>';
  const capital=(data.expense||[]).filter(isCapitalPurchase),ordinaryExpense=(data.expense||[]).filter(item=>!isCapitalPurchase(item)),capitalMonths=capitalMonthly(data),adjustedExpenseTotals=(data.expenseTotals||[]).map((value,index)=>Number(value||0)-capitalMonths[index]),adjustedExpenseTotal=Number(data.expenseTotal||0)-capitalMonths.reduce((a,b)=>a+b,0),adjustedBalance=(data.monthlyBalance||[]).map((value,index)=>Number(value||0)+capitalMonths[index]),body=categoryRows('Расходы',ordinaryExpense,yearIndex,true)+totalRow('Итого расходов',adjustedExpenseTotals,adjustedExpenseTotal,'expense-total')+capitalRows(capital,yearIndex,true,data)+categoryRows('Доходы',data.income||[],yearIndex,true)+totalRow('Итого доходов',data.incomeTotals,data.incomeTotal,'income-total')+totalRow('Остаток месяца без крупных покупок',adjustedBalance,adjustedBalance.reduce((a,b)=>a+(Number(b)||0),0),'closing-total');
  return '<div class="finance-year-table-wrap"><div class="finance-workbook-actions"><button type="button" class="btn" data-source-add-category="expense" data-source-year-index="'+yearIndex+'">＋ Добавить расход</button><button type="button" class="btn" data-source-add-category="income" data-source-year-index="'+yearIndex+'">＋ Добавить доход</button></div><table class="data-table finance-source-history finance-source-monthly">'+header+'<tbody>'+body+'</tbody></table></div>';
 };
 const needsMonthly2025=!monthlyByYear['2025'];
 const rows=[...years].map((year,yearIndex)=>({year,yearIndex})).sort((a,b)=>Number(b.year)-Number(a.year)).map(({year,yearIndex})=>{
  const detail=monthlyByYear[String(year)],income=detail?.incomeTotal??Number(source.summary.income[yearIndex]||0),capital=detail?capitalMonthly(detail).reduce((a,b)=>a+b,0):capitalAnnual(yearIndex),expense=(detail?.expenseTotal??Number(source.summary.expense[yearIndex]||0))-capital,opening=Number(source.summary.opening[yearIndex]||0),closing=Number(source.summary.closing[yearIndex]??(opening+income-expense));
  const contents=detail?monthlyTable(yearIndex,detail):annualTable(yearIndex,'Расходы',source.expense)+annualTable(yearIndex,'Доходы',source.income)+'<div class="finance-year-balance"><span>Остаток на начало года</span><b>'+financeSourceRub(opening)+'</b><span>Остаток на конец года</span><b>'+financeSourceRub(closing)+'</b></div>';
  return '<tr class="finance-annual-row" data-finance-annual-toggle tabindex="0" role="button" aria-expanded="false"><th scope="row"><button type="button" class="finance-year-label finance-year-toggle" data-finance-year-toggle aria-expanded="false">'+esc(year)+'<span class="finance-year-chevron">›</span></button></th><td><div class="finance-year-flow"><span>Доходы <b>'+financeSourceRub(income)+'</b></span><span>Расходы <b>'+financeSourceRub(expense)+'</b></span></div></td><td><b>'+financeSourceRub(closing)+'</b></td></tr><tr class="finance-annual-detail" hidden><td colspan="3">'+contents+'</td></tr>';
 }).join('');
 const extraYears=new Set([...Object.keys(state.financeConfig?.yearlyBalances||{}),...(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&/^\d{4}-/.test(String(t.date||''))).map(t=>String(t.date).slice(0,4)),...(state.financeConfig?.legacy2026||state.financeConfig?.workbook2026?['2026']:[]),String(new Date().getFullYear())]);
 const extras=[...extraYears].filter(year=>!years.map(String).includes(String(year))).sort((a,b)=>Number(b)-Number(a)).map(year=>{
  const baseline=financeYearBaseline(year),items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-')),income=baseline.income+items.filter(t=>t.type==='income'||t.kind==='Доход').reduce((sum,t)=>sum+rubValue(t),0),expense=baseline.expense+items.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((sum,t)=>sum+rubValue(t),0),closing=baseline.openingBalance+income-expense;
  return '<tr class="finance-annual-row" data-finance-annual-toggle tabindex="0" role="button" aria-expanded="false"><th scope="row"><button type="button" class="finance-year-label finance-year-toggle" data-finance-year-toggle aria-expanded="false">'+esc(year)+'<span class="finance-year-chevron">›</span></button></th><td><div class="finance-year-flow"><span>Доходы <b>'+money(income)+'</b></span><span>Расходы <b>'+money(expense)+'</b></span></div></td><td><b>'+money(closing)+'</b></td></tr><tr class="finance-annual-detail" hidden><td colspan="3">'+renderAnnualDetail({year:Number(year)})+'</td></tr>';
 }).join('');
 host.innerHTML=(needsMonthly2025?'<div class="finance-source-update-notice">Для помесячной таблицы 2025 года импортируй обновлённый JSON из исходного Excel.</div>':'')+'<div class="finance-year-table-wrap"><table class="data-table finance-annual-summary"><thead><tr><th>Год</th><th>Доходы / расходы</th><th>Остаток</th></tr></thead><tbody>'+extras+rows+'</tbody></table></div>';
 bindFinanceAnnualRows(host);
 host.querySelectorAll('[data-finance-add-category]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.financeAddCategory,items=kind==='expense'?state.financeConfig.workbook2026.expenses:state.financeConfig.workbook2026.income,name=prompt(kind==='expense'?'Название новой статьи расхода':'Название нового источника дохода');
  if(name===null)return;const value=name.trim();if(!value){toast('Название не может быть пустым');return}
  items.push({category:value,months:Array(12).fill(0),total:0});if(!save())return;renderFinanceSourceHistory();
 }));
 host.querySelectorAll('[data-finance-edit-category]').forEach(button=>button.addEventListener('click',()=>{
  const items=button.dataset.financeEditCategory==='expense'?state.financeConfig.workbook2026.expenses:state.financeConfig.workbook2026.income,item=items[Number(button.dataset.financeRow)];if(!item)return;
  const name=prompt('Изменить название статьи',item.category);if(name===null)return;const value=name.trim();if(!value)return;item.category=value;if(!save())return;renderFinanceSourceHistory();
 }));
 host.querySelectorAll('[data-finance-edit-value]').forEach(button=>button.addEventListener('click',()=>{
  const items=button.dataset.financeEditValue==='expense'?state.financeConfig.workbook2026.expenses:state.financeConfig.workbook2026.income,item=items[Number(button.dataset.financeRow)],month=Number(button.dataset.financeMonth);if(!item)return;
  const value=prompt('Сумма за '+['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][month],String(item.months[month]||0));if(value===null)return;const amount=Number(value.replace(',','.'));if(!Number.isFinite(amount)||amount<0){toast('Укажи корректную сумму');return}
  item.months[month]=amount;item.total=item.months.reduce((sum,n)=>sum+Number(n||0),0);const key=button.dataset.financeEditValue==='expense'?'expenseTotal':'incomeTotal';state.financeConfig.workbook2026[key]=(state.financeConfig.workbook2026[button.dataset.financeEditValue==='expense'?'expenses':'income']).reduce((sum,row)=>sum+Number(row.total||0),0);
  const decKey=button.dataset.financeEditValue==='expense'?'decemberExpense':'decemberIncome';state.financeConfig.workbook2026[decKey]=(state.financeConfig.workbook2026[button.dataset.financeEditValue==='expense'?'expenses':'income']).reduce((sum,row)=>sum+Number(row.months[11]||0),0);
  if(!save())return;renderFinance();renderFinanceSourceHistory();
 }));
 host.querySelectorAll('[data-source-edit-category]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.sourceEditCategory,yearIndex=Number(button.dataset.sourceYearIndex),year=String(years[yearIndex]),rowIndex=Number(button.dataset.sourceRow),monthly=button.dataset.sourceMonthly==='1',items=monthly?(kind==='expense'?monthlyByYear[year]?.expense:monthlyByYear[year]?.income):(kind==='expense'?source.expense:source.income),item=items?.[rowIndex];if(!item)return;
  const oldName=item.category,name=prompt('Изменить название категории',oldName);if(name===null)return;const value=name.trim();if(!value)return;item.category=value;
  if(monthly){(kind==='expense'?source.expense:source.income).forEach(row=>{if(financeCategoryKey(row.category)===financeCategoryKey(oldName))row.category=value});}else Object.values(monthlyByYear).forEach(data=>(kind==='expense'?data.expense:data.income||[]).forEach(row=>{if(financeCategoryKey(row.category)===financeCategoryKey(oldName))row.category=value}));
  if(!save())return;renderFinanceSourceHistory();renderFinance();
 }));
 host.querySelectorAll('[data-source-edit-value]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.sourceEditValue,yearIndex=Number(button.dataset.sourceYearIndex),rowIndex=Number(button.dataset.sourceRow),year=String(years[yearIndex]),isMonthly=button.dataset.sourceMonth!=='annual',month=Number(button.dataset.sourceMonth),items=isMonthly?(kind==='expense'?monthlyByYear[year]?.expense:monthlyByYear[year]?.income):(kind==='expense'?source.expense:source.income),item=items?.[rowIndex];if(!item)return;
  const values=item.values||(item.values=[]),label=isMonthly?(monthlyByYear[year]?.months?.[month]||'месяц'):'итог за '+year,initial=isMonthly?values[month]:values[yearIndex],raw=prompt('Сумма · '+label,String(initial??0));if(raw===null)return;const amount=Number(raw.replace(',','.'));if(!Number.isFinite(amount)||amount<0){toast('Укажи корректную сумму');return}
  if(isMonthly)values[month]=amount;else values[yearIndex]=amount;
  item.total=values.reduce((sum,value)=>sum+Number(value||0),0);
  if(isMonthly){const data=monthlyByYear[year],rows=kind==='expense'?data.expense:data.income,totalKey=kind==='expense'?'expenseTotal':'incomeTotal',totalsKey=kind==='expense'?'expenseTotals':'incomeTotals';data[totalKey]=rows.reduce((sum,row)=>sum+(row.values||[]).reduce((a,v)=>a+Number(v||0),0),0);data[totalsKey]=(data.months||[]).map((_,idx)=>rows.reduce((sum,row)=>sum+Number(row.values?.[idx]||0),0));const annualRows=kind==='expense'?source.expense:source.income;annualRows.forEach(annual=>{const monthlyRow=rows.find(row=>financeCategoryKey(row.category)===financeCategoryKey(annual.category));if(monthlyRow)annual.values[yearIndex]=(monthlyRow.values||[]).reduce((sum,value)=>sum+Number(value||0),0)});source.summary[kind][yearIndex]=data[totalKey];source.summary.closing[yearIndex]=Number(source.summary.opening[yearIndex]||0)+Number(source.summary.income[yearIndex]||0)-Number(source.summary.expense[yearIndex]||0);}
  else {source.summary[kind][yearIndex]=(kind==='expense'?source.expense:source.income).reduce((sum,row)=>sum+Number(row.values?.[yearIndex]||0),0);source.summary.closing[yearIndex]=Number(source.summary.opening[yearIndex]||0)+Number(source.summary.income[yearIndex]||0)-Number(source.summary.expense[yearIndex]||0);}
  if(!save())return;renderFinanceSourceHistory();renderFinance();
 }));
 host.querySelectorAll('[data-source-add-category]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.sourceAddCategory,name=prompt(kind==='expense'?'Название новой статьи расхода':'Название нового источника дохода');if(name===null)return;const category=name.trim();if(!category)return;
  const items=kind==='expense'?source.expense:source.income;if(items.some(row=>financeCategoryKey(row.category)===financeCategoryKey(category))){toast('Такая категория уже существует');return}
  items.push({category,values:Array(years.length).fill(0),note:''});
  Object.values(monthlyByYear).forEach(data=>{const target=kind==='expense'?data.expense:data.income;target.push({category,values:Array((data.months||[]).length).fill(0),total:0});});
  if(!save())return;renderFinanceSourceHistory();renderFinance();
 }));
 host.querySelectorAll('[data-source-toggle]').forEach(button=>button.addEventListener('click',()=>{
  const id=button.dataset.sourceToggle,row=host.querySelector('[data-source-note="'+id+'"]'),open=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!open));if(row)row.hidden=open;button.querySelector('.finance-source-chevron').textContent=open?'›':'⌄';
 }));
}
async function importFinanceSourceHistory(file){
 const raw=await file.text(),source=JSON.parse(raw);
 if(source?.type==='LIFE_SPACE_FINANCE_WORKBOOK_2026_V1'){
  const validRows=rows=>Array.isArray(rows)&&rows.every(row=>typeof row.category==='string'&&Array.isArray(row.months)&&row.months.length===12&&row.months.every(value=>Number.isFinite(Number(value)))&&Number.isFinite(Number(row.total)));
  const valid=Number.isFinite(Number(source.opening))&&Number.isFinite(Number(source.incomeTotal))&&Number.isFinite(Number(source.expenseTotal))&&Number.isFinite(Number(source.decemberIncome))&&Number.isFinite(Number(source.decemberExpense))&&validRows(source.expenses)&&validRows(source.income);
  if(!valid)throw new Error('Файл истории 2026 не прошёл проверку структуры');
  const previous=structuredClone(state.financeConfig||{});state.financeConfig ||= {};state.financeConfig.workbook2026=source;
  if(!save()){state.financeConfig=previous;throw new Error('Не удалось сохранить историю Excel в браузере')}
  renderFinance();renderFinanceSourceHistory();renderSavings();toast('История 2026 загружена из Excel');return;
 }
 const validYears=Array.isArray(source.years)&&source.years.length>0&&source.years.every((year,index)=>Number.isInteger(Number(year))&&Number(year)>=2021&&(!index||Number(year)>Number(source.years[index-1])));
 const yearCount=Array.isArray(source.years)?source.years.length:0;
 const validRows=items=>Array.isArray(items)&&items.every(item=>typeof item.category==='string'&&Array.isArray(item.values)&&item.values.length===yearCount&&item.values.every(value=>value===null||Number.isFinite(Number(value))));
 const validSummary=source.summary&&['opening','income','expense','closing'].every(key=>Array.isArray(source.summary[key])&&source.summary[key].length===yearCount&&source.summary[key].every(value=>value===null||Number.isFinite(Number(value))));
 const validMonthly=!source.monthlyByYear||Object.entries(source.monthlyByYear).every(([year,data])=>/^\d{4}$/.test(year)&&Array.isArray(data.months)&&Array.isArray(data.expense)&&Array.isArray(data.income)&&[...data.expense,...data.income].every(item=>typeof item.category==='string'&&Array.isArray(item.values)&&item.values.length===data.months.length&&item.values.every(value=>value===null||Number.isFinite(Number(value)))));
 if(!validYears||!validRows(source.expense)||!validRows(source.income)||!validSummary||!validMonthly)throw new Error('Файл должен содержать годовую историю с 2021 года: строки и итоги должны совпадать по числу лет, а помесячные строки — по числу месяцев.');
 state.financeConfig ||= {};
 state.financeConfig.sourceHistory=source;
 if(!save())throw new Error('Не удалось сохранить историю в браузере');
 renderFinanceSourceHistory();
 toast('История финансов импортирована в этот браузер');
}
document.getElementById('financeHistoryImportBtn')?.addEventListener('click',()=>document.getElementById('financeHistoryImportFile')?.click());
document.getElementById('financeHistoryImportFile')?.addEventListener('change',async event=>{
 const file=event.target.files?.[0];if(!file)return;
 try{await importFinanceSourceHistory(file)}catch(error){console.error(error);toast(error.message||'Не удалось импортировать файл')}
 event.target.value='';
});

function renderAnnualDetail(summary){
 const year=String(summary.year),legacy=state.financeConfig?.workbook2026||state.financeConfig?.legacy2026;
 if(year==='2026'&&legacy&&Array.isArray(legacy.expenses)&&Array.isArray(legacy.income)){
  const months=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
  const renderGroup=(type,items)=>{
   const kind=type==='Расход'?'expense':'income';
   return '<tr class="finance-source-group"><th colspan="14">'+(type==='Расход'?'Расходы':'Доходы')+'</th></tr>'+items.map((item,index)=>'<tr><td><button type="button" class="finance-workbook-edit-category" data-finance-edit-category="'+kind+'" data-finance-row="'+index+'">'+esc(item.category)+' ✎</button></td>'+item.months.map((value,monthIndex)=>'<td><button type="button" class="finance-workbook-edit-value" data-finance-edit-value="'+kind+'" data-finance-row="'+index+'" data-finance-month="'+monthIndex+'">'+(Number(value)?money(value):'')+'</button></td>').join('')+'<td><b>'+money(item.total)+'</b></td></tr>').join('');
  };
  return '<div class="finance-detail-box"><div class="finance-workbook-actions"><button type="button" class="btn" data-finance-add-category="expense">＋ Добавить расход</button><button type="button" class="btn" data-finance-add-category="income">＋ Добавить доход</button></div><div style="overflow:auto"><table class="data-table finance-source-history finance-source-monthly"><thead><tr><th>Тип / категория</th>'+months.map(month=>'<th>'+month+'</th>').join('')+'<th>Итого</th></tr></thead><tbody>'+renderGroup('Расход',legacy.expenses)+renderGroup('Доход',legacy.income)+'</tbody></table></div></div>';
 }
 const items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'));
 const groups=new Map();
 items.forEach(item=>{
  const income=item.type==='income'||item.kind==='Доход',type=income?'Доход':'Расход',category=String(item.category||'Без категории'),key=type+'|'+category;
  if(!groups.has(key))groups.set(key,{type,category,total:0,months:Array(12).fill(0)});
  const group=groups.get(key),value=rubValue(item),month=Math.max(0,Math.min(11,Number(String(item.date||'').slice(5,7))-1));
  group.total+=value;group.months[month]+=value;
 });
 const rows=[...groups.values()].sort((a,b)=>a.type.localeCompare(b.type,'ru')||b.total-a.total);
 const monthNames=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
 if(!rows.length)return '<div class="finance-detail-box"><b>Годовой итог '+year+'</b><span class="muted small">Нет операций за год.</span></div>';
 return '<div class="finance-detail-box"><b>Детализация '+year+' по операциям</b><div style="overflow:auto"><table><thead><tr><th>Тип</th><th>Категория</th><th>За год</th></tr></thead><tbody>'+rows.map(row=>'<tr><td>'+row.type+'</td><td>'+esc(row.category)+'</td><td>'+money(row.total)+'</td></tr>').join('')+'</tbody></table></div><details class="finance-monthly-details"><summary>Помесячная разбивка</summary><div style="overflow:auto"><table><thead><tr><th>Категория</th>'+monthNames.map(month=>'<th>'+month+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><td>'+esc(row.category)+'</td>'+row.months.map(value=>'<td>'+(value?money(value):'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details></div>';
}
function ensureSavingsPotDetailDialog(){
 let dialog=document.getElementById('savingsPotDetailDialog');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='savingsPotDetailDialog';dialog.className='savings-pot-detail-dialog';
  dialog.setAttribute('aria-labelledby','savingsPotDetailTitle');
  dialog.innerHTML='<section class="savings-pot-detail-card"><button type="button" class="savings-pot-detail-close" aria-label="Закрыть">×</button><div class="eyebrow">НАКОПЛЕНИЯ</div><h2 id="savingsPotDetailTitle"></h2><div class="savings-pot-detail-amount" id="savingsPotDetailAmount"></div></section>';
  document.body.appendChild(dialog);
  dialog.querySelector('.savings-pot-detail-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 }
 if(dialog.parentElement!==document.body)document.body.appendChild(dialog);
 return dialog;
}
function openSavingsPotDetail(potId){
 const pot=(state.financeConfig?.savingsPots||[]).find(item=>String(item.id)===String(potId));
 if(!pot)return;
 const dialog=ensureSavingsPotDetailDialog();
 dialog.querySelector('#savingsPotDetailTitle').textContent=pot.name;
 dialog.querySelector('#savingsPotDetailAmount').textContent=money(pot.balance||0);
 if(!dialog.open)dialog.showModal();
}
document.getElementById('savingsPots')?.addEventListener('click',event=>{
 if(event.target.closest('[data-savings-delete]'))return;
 const card=event.target.closest('[data-savings-open]');if(card)openSavingsPotDetail(card.dataset.savingsOpen);
});
document.getElementById('savingsPots')?.addEventListener('keydown',event=>{
 const card=event.target.closest('[data-savings-open]');if(!card||!['Enter',' '].includes(event.key))return;
 event.preventDefault();openSavingsPotDetail(card.dataset.savingsOpen);
});
function renderSavings(){
 const pots=state.financeConfig.savingsPots||[],sel=document.getElementById('savingsPotSelect'),keep=sel.value;
 sel.innerHTML=pots.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('');if(pots.some(p=>p.id===keep))sel.value=keep;
 const savedTotal=pots.reduce((sum,p)=>sum+Number(p.balance||0),0),savingsTotalNode=document.getElementById('financeSavingsTotal');if(savingsTotalNode)savingsTotalNode.textContent=money(savedTotal);
 document.getElementById('savingsPots').innerHTML=pots.map(p=>'<article class="card finance-savings-pot" data-savings-open="'+esc(p.id)+'" role="button" tabindex="0" aria-label="Открыть копилку '+esc(p.name)+'"><div class="card-title"><h3>'+esc(p.name)+'</h3><button class="finance-delete" data-savings-delete="'+esc(p.id)+'" title="Удалить копилку" aria-label="Удалить копилку">×</button></div><div class="big-number finance-money">'+money(p.balance||0)+'</div></article>').join('');
 document.querySelectorAll('[data-savings-delete]').forEach(b=>b.onclick=()=>{const p=state.financeConfig.savingsPots.find(x=>x.id===b.dataset.savingsDelete);if(!p)return;if(Number(p.balance||0)>0){toast('Сначала верни деньги из копилки');return}if(confirm('Удалить копилку «'+p.name+'»?')){state.financeConfig.savingsPots=state.financeConfig.savingsPots.filter(x=>x.id!==p.id);save();renderSavings()}});
 const moves=state.financeConfig.savingsMoves||[],history=document.getElementById('savingsHistory');
 history.innerHTML='<details class="finance-savings-action finance-savings-history-details"><summary>История перемещений · '+moves.length+'</summary><div class="finance-savings-history-list">'+(moves.length?moves.slice().reverse().slice(0,12).map(m=>'<div class="metric-row"><span>'+esc(m.date)+' · '+esc(m.potName)+' · '+(m.action==='deposit'?'Отложено':'Возвращено')+'</span><b>'+money(m.rubAmount)+'</b></div>').join(''):'<p class="muted small">Пока нет перемещений.</p>')+'</div></details>';
 const year=String(document.getElementById('financeYear').value),baseline=financeYearBaseline(year),opening=baseline.openingBalance,baseIncome=baseline.income,baseExpense=baseline.expense,yearOps=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-')),allFunds=opening+baseIncome-baseExpense+yearOps.reduce((sum,t)=>sum+((t.type==='income'||t.kind==='Доход')?1:-1)*rubValue(t),0),saved=pots.reduce((sum,p)=>sum+Number(p.balance||0),0),free=allFunds-saved;
 document.getElementById('savingsTotalSummary').innerHTML='<details class="finance-savings-action finance-savings-total-details"><summary><span>Все средства</span><strong>'+money(allFunds)+'</strong></summary><div class="savings-total-lines"><div><span>Свободный остаток</span><b>'+money(free)+'</b></div><div><span>Во всех копилках</span><b>'+money(saved)+'</b></div></div></details>';
}
document.getElementById('financeAddPotQuick')?.addEventListener('click',()=>{const name=prompt('Название новой копилки');if(name===null)return;const value=name.trim();if(!value)return;state.financeConfig.savingsPots.push({id:'pot'+Date.now(),name:value,balance:0});if(save()){renderFinance();toast('Копилка создана')}});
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
 const opening=baseline.openingBalance,savingsTotal=(state.financeConfig?.savingsPots||[]).reduce((sum,p)=>sum+Number(p.balance||0),0),balanceYear=String(new Date().getFullYear()),balanceBaseline=financeYearBaseline(balanceYear),balanceOps=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(balanceYear+'-')),totalBalance=balanceBaseline.openingBalance+balanceBaseline.income-balanceBaseline.expense+balanceOps.reduce((sum,t)=>sum+((t.type==='income'||t.kind==='Доход')?1:-1)*rubValue(t),0),freeBalance=totalBalance-savingsTotal;
 if(document.getElementById('financeOpening'))document.getElementById('financeOpening').textContent=money(opening);document.getElementById('financeIncome').textContent=money(income);document.getElementById('financeExpense').textContent=money(expense);document.getElementById('financeTotalBalance').textContent=money(totalBalance);document.getElementById('financeBalance').textContent=money(freeBalance);
 document.getElementById('monthIncome').textContent=money(income);document.getElementById('monthExpense').textContent=money(expense);document.getElementById('monthNet').textContent=money(income-expense);
 document.getElementById('financePeriodLabel').textContent=document.getElementById('financeMonth').selectedOptions[0].text+' '+year;
 document.getElementById('financeMonthHint').textContent=`За весь ${year} год внесено: доходы ${money(yearIncome)}, расходы ${money(yearExpense)}.`;
 const max=Math.max(income,expense,1);document.getElementById('financeExpenseBar').style.width=Math.min(100,expense/max*100)+'%';
 const catTotals={},incomeCatTotals={};items.filter(t=>t.type!=='income'&&t.kind!=='Доход').forEach(t=>catTotals[t.category]=(catTotals[t.category]||0)+rubValue(t));items.filter(t=>t.type==='income'||t.kind==='Доход').forEach(t=>incomeCatTotals[t.category]=(incomeCatTotals[t.category]||0)+rubValue(t));
 const catRoot=document.getElementById('financeCategoryTotals'),catRows=Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);catRoot.innerHTML=catRows.length?catRows.map(([c,v])=>`<div class="finance-cat-row"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join(''):'<span class="muted small">В этом месяце пока нет расходов.</span>';
 const incRoot=document.getElementById('financeIncomeCategoryTotals'),incRows=Object.entries(incomeCatTotals).sort((a,b)=>b[1]-a[1]);incRoot.innerHTML=incRows.length?incRows.map(([c,v])=>`<div class="finance-cat-row"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join(''):'<span class="muted small">В этом месяце пока нет доходов.</span>';
 document.getElementById('financeOperationCount').textContent=items.length+' записей';
 document.getElementById('financeOperations').innerHTML=items.length?items.map(t=>'<tr class="finance-expandable" data-operation-toggle="'+esc(t.id)+'" tabindex="0" role="button" aria-expanded="false"><td>'+esc(transactionDateLabel(t))+'</td><td class="'+(t.type==='income'?'finance-type-income':'finance-type-expense')+'">'+(t.type==='income'?'Доход':'Расход')+'</td><td><button class="finance-expand-toggle" type="button"><span class="chevron">›</span>'+esc(t.category||t.title)+' <span class="finance-row-hint">Подробнее</span></button></td><td>'+(t.comment?'Комментарий':'Открыть детали')+'</td><td><b>'+transactionMoney(t)+'</b><small>≈ '+money(rubValue(t))+'</small></td><td><button class="finance-delete" data-finance-delete="'+esc(t.id)+'" title="Удалить операцию">×</button></td></tr><tr class="finance-detail-row" data-operation-detail="'+esc(t.id)+'" hidden><td colspan="6"><div class="finance-detail-box"><b>Комментарий к операции</b><p>'+esc(t.comment||'Комментарий не добавлен.')+'</p><p>Категория: '+esc(t.category||t.title||'—')+' · Валюта: '+esc(t.currency||'RUB')+' · Курс зафиксирован: '+esc(t.rateDate||'не указан')+'</p>'+(t.fundingSource?'<p>Источник средств: '+esc(t.fundingSource)+'</p>':'')+'<p>Сумма в валюте операции: '+transactionMoney(t)+' · Эквивалент: '+money(rubValue(t))+'</p></div></td></tr>').join(''):'<tr><td colspan="6" class="muted">Операций за выбранный месяц пока нет.</td></tr>';
document.querySelectorAll('[data-operation-toggle]').forEach(row=>{const toggle=()=>{const id=row.dataset.operationToggle,detail=document.querySelector('[data-operation-detail="'+CSS.escape(id)+'"]'),open=row.getAttribute('aria-expanded')==='true';row.setAttribute('aria-expanded',String(!open));detail.hidden=open;row.querySelector('.finance-row-hint').textContent=open?'Подробнее':'Скрыть'};row.addEventListener('click',e=>{if(e.target.closest('[data-finance-delete]'))return;toggle()});row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
document.querySelectorAll('[data-finance-delete]').forEach(b=>b.onclick=()=>{if(confirm('Удалить эту финансовую операцию?')){const previous=state.transactions;state.transactions=previous.filter(t=>t.id!==b.dataset.financeDelete);if(!save()){state.transactions=previous;return}renderFinance()}});
 renderFinanceTopControls();
 renderFinanceSourceHistory();
 renderSavings();
 renderEditableCategories();
 renderDashboardSummary();
}

function renderNotes(){const labels={'business-idea':'Бизнес-идея','wheel-note':'Колесо жизни'};document.getElementById('notesList').innerHTML=state.notes.map((n,i)=>{const label=labels[n.type]||(n.type==='idea'?'Идея':'Заметка'),sphere=n.sphereName?' · '+n.sphereName:'';return `<div class="list-row"><span>${esc(n.text)}<small>${esc(label+sphere+' · '+(n.date||''))}</small></span><button class="delete" data-note="${i}" aria-label="Удалить заметку">×</button></div>`}).join('');document.querySelectorAll('[data-note]').forEach(x=>x.onclick=()=>{state.notes.splice(+x.dataset.note,1);save();renderNotes()});renderDashboardSummary()}
let activeEventTaskRef='',activeEventTrigger=null,editingEventIndex=null;
function openEventDetail(index){
 const event=state.events?.[index];if(!event)return;
 activeEventTrigger=document.querySelector('[data-open-event="'+index+'"]');
 const modal=document.getElementById('eventDetailModal');
 if(modal.parentElement!==document.body)document.body.appendChild(modal);
 document.getElementById('eventDetailTitle').textContent=event.title||'Событие';
 const startValue=event.start||event.date||event.startDate||'',endValue=event.end||event.endDate||'';
 const startDate=smartItemDate(startValue),endDate=smartItemDate(endValue),allDay=!!event.allDay||!String(startValue).includes('T');
 const dateOptions={weekday:'long',day:'numeric',month:'long',year:'numeric'};
 let dateLabel='Дата не указана';
 if(startDate){
  dateLabel=startDate.toLocaleDateString('ru-RU',dateOptions);
  if(allDay)dateLabel+=' · весь день';
  else dateLabel+=' · '+startDate.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
  if(endDate){
   const sameDay=startDate.getFullYear()===endDate.getFullYear()&&startDate.getMonth()===endDate.getMonth()&&startDate.getDate()===endDate.getDate();
   if(sameDay&&!allDay)dateLabel+=' — '+endDate.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
   else dateLabel+=' — '+endDate.toLocaleDateString('ru-RU',dateOptions)+(allDay?'':' · '+endDate.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}));
  }
 }
 document.getElementById('eventDetailDate').textContent='Когда: '+dateLabel;
 document.getElementById('eventDetailDescription').textContent=event.detail||event.description||event.notes||'Подробности не добавлены.';
 const extra=[];if(event.location)extra.push('Место: '+event.location);if(event.reminder)extra.push('Напоминание: '+event.reminder);if(event.target)extra.push('Календарь: '+event.target);
 document.getElementById('eventDetailExtra').textContent=extra.join(' · ');
 const relation=taskRelationForRef(event.relatedTaskRef||''),relationText=taskRelationLabel(event),relationHost=document.getElementById('eventDetailRelation');
 if(relationHost)relationHost.textContent=relationText?'Связь: '+relationText:'';
 activeEventTaskRef=relation?.row&&!event.relatedTaskArchived?event.relatedTaskRef:'';
 const openButton=document.getElementById('eventDetailOpenTask');if(openButton)openButton.hidden=!activeEventTaskRef;
 const editButton=document.getElementById('eventDetailEdit');if(editButton)editButton.dataset.eventIndex=String(index);
 if(!modal.open)modal.showModal();document.body.style.overflow='hidden';
 document.getElementById('closeEventDetail')?.focus();
}
function closeEventDetail(){const modal=document.getElementById('eventDetailModal');if(modal?.open)modal.close();document.body.style.overflow='';const trigger=activeEventTrigger;activeEventTrigger=null;if(trigger?.isConnected)trigger.focus();}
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
function renderJournal(){
 state.journal=Array.isArray(state.journal)?state.journal:[];
 const dateHost=document.getElementById('journalToday'),listHost=document.getElementById('journalList');
 const d=new Date();if(dateHost)dateHost.textContent=d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
 if(listHost)listHost.innerHTML=state.journal.length?state.journal.slice().reverse().map(j=>`<article class="journal-entry"><div class="journal-entry-top"><b>${esc(j.mood||'Запись')}</b><time>${esc(j.date||'')}</time></div><div class="journal-entry-meta">${j.energy?'Энергия: '+esc(j.energy)+'/10':''}</div><p>${esc(j.text||'')}</p></article>`).join(''):'<div class="journal-empty">Пока нет записей. Напиши первую.</div>';
 try{renderWheel()}catch(error){console.error('LIFE SPACE journal wheel render failed',error)}
 try{renderLifeWheelHistory()}catch(error){console.error('LIFE SPACE journal history render failed',error)}
 try{renderDashboardSummary()}catch(error){console.error('LIFE SPACE journal summary render failed',error)}
}
function renderStats(){const total=allItems().length;document.getElementById('statTotal').textContent=total+' задач';document.getElementById('branchStats').innerHTML=state.branches.map(b=>`<div class="metric-row"><span>${esc(b.title)}</span><b>${pct(b)}%</b></div><div class="progress"><i style="width:${pct(b)}%;background:${b.color}"></i></div>`).join('<div style="height:12px"></div>')}
function renderArchive(){
 const goalHost=document.getElementById('archiveGoalsList'),taskHost=document.getElementById('archiveList');
 const goals=(state.branches||[]).filter(branch=>branch.archived||lifeBranchCompleted(branch));
 if(goalHost){
  goalHost.innerHTML=goals.length?goals.map(branch=>{
   const total=(branch.items||[]).reduce((n,item)=>n+1+(item.subtasks||[]).length,0);
   const done=(branch.items||[]).reduce((n,item)=>n+(item.done?1:0)+(item.subtasks||[]).filter(sub=>sub.done).length,0);
   return '<article class="archive-goal-row"><div class="archive-goal-copy"><b>'+esc(goalDisplayTitle(branch.title))+'</b><small>'+(branch.archived?'Перенесена в архив':'Завершена')+' · '+done+' из '+total+' шагов</small></div><div class="archive-goal-actions">'+(branch.archived?'<button type="button" class="btn" data-archive-restore-goal="'+esc(branch.id)+'">Вернуть в активные</button>':'<button type="button" class="btn" data-archive-open-goal="'+esc(branch.id)+'">Открыть карту</button>')+'</div></article>';
  }).join(''):'Пока нет архивированных или завершённых целей.';
  goalHost.querySelectorAll('[data-archive-restore-goal]').forEach(button=>button.onclick=()=>{
   const branch=state.branches.find(item=>item.id===button.dataset.archiveRestoreGoal);if(!branch)return;
   branch.archived=false;save();renderMap();renderOverview();renderArchive();toast('Цель возвращена в активные');
  });
  goalHost.querySelectorAll('[data-archive-open-goal]').forEach(button=>button.onclick=()=>goto('map'));
 }
 const completedSteps=[];
 (state.branches||[]).forEach(branch=>(branch.items||[]).forEach(item=>{
  if(item.done)completedSteps.push({title:item.title||'Задача',context:goalDisplayTitle(branch.title||'Цель')});
  (item.subtasks||[]).forEach(sub=>{if(sub&&typeof sub==='object'&&sub.done)completedSteps.push({title:sub.title||'Подзадача',context:goalDisplayTitle(branch.title||'Цель')+' · '+(item.title||'Задача')})});
 }));
 if(taskHost)taskHost.innerHTML=completedSteps.length?completedSteps.map(item=>'<div class="list-row"><span><b>'+esc(item.title)+'</b><small>'+esc(item.context)+'</small></span><span class="pill">Выполнено</span></div>').join(''):'Здесь появятся отмеченные выполненными задачи и подзадачи.';
}
let genealogyHealthRevealed=false;
function genealogyConfidenceBadge(confidence){
 const badges={confirmed:'<span class="badge badge-confirmed">✅ Подтверждено</span>',genotek:'<span class="badge badge-genotek">🧬 По данным ДНК</span>',unconfirmed:'<span class="badge badge-unconfirmed">⚠️ Требует проверки</span>'};
 return badges[confidence]||badges.unconfirmed;
}
function renderGenealogy(){
 const g=state.genealogy||DEFAULT_GENEALOGY,family=document.getElementById('genealogyFamilyContent');
 if(family){
  const renderPerson=(person,group,index,defaultRole)=>{
   const isString=typeof person==='string';
   const baseName=isString?person:String(person.name||'Без имени');
   const baseRole=!isString&&person.role?person.role:defaultRole;
   const rawId=!isString&&person.id?String(person.id):`${group}-${index}-${baseName}`;
   const personId=rawId.toLowerCase().replace(/[^a-zа-яё0-9]+/gi,'-').replace(/^-|-$/g,'');
   const details=g.personDetails?.[personId]||{};
   const name=String(details.fullName||baseName),role=String(details.relationship||baseRole);
   const badge=isString||group==='unconfirmed'||group==='lazarevBranch'
    ? genealogyConfidenceBadge('unconfirmed')
    : genealogyConfidenceBadge(person.confidence);
   return `<article class="card genealogy-person-card" data-person-id="${esc(personId)}">
    <details>
     <summary>
      <div class="person-head"><h3>${esc(name)}</h3>${badge}</div>
      <div class="person-role">${esc(role)}</div>
      ${!isString&&person.note?`<div class="person-role">${esc(person.note)}</div>`:''}
     </summary>
     <div class="person-details">
      <div class="field"><label>Полное имя</label><input type="text" placeholder="Фамилия, имя, отчество" data-person-field="fullName" value="${esc(details.fullName||name)}"></div>
      <div class="field"><label>Родство / роль</label><input type="text" placeholder="Кем приходится" data-person-field="relationship" value="${esc(details.relationship||role)}"></div>
      <div class="field"><label>Дата рождения</label><input type="text" placeholder="Дата или год" data-person-field="birthDate" value="${esc(details.birthDate||'')}"></div>
      <div class="field"><label>Дата смерти (если применимо)</label><input type="text" placeholder="Дата или год" data-person-field="deathDate" value="${esc(details.deathDate||'')}"></div>
      <div class="field"><label>Годы жизни</label><input type="text" placeholder="Например, 1930–2005" data-person-field="years" value="${esc(details.years||'')}"></div>
      <div class="field"><label>Место рождения</label><input type="text" placeholder="Город, область, страна" data-person-field="birthplace" value="${esc(details.birthplace||'')}"></div>
      <div class="field"><label>Профессия</label><input type="text" placeholder="Кем работал" data-person-field="profession" value="${esc(details.profession||'')}"></div>
      <div class="field"><label>Образование</label><input type="text" placeholder="Учебное заведение, специальность" data-person-field="education" value="${esc(details.education||'')}"></div>
      <div class="field"><label>Источник сведений</label><input type="text" placeholder="Документ, архив, рассказ родственника" data-person-field="source" value="${esc(details.source||'')}"></div>
      <div class="field"><label>Заметки и воспоминания</label><textarea rows="4" placeholder="Факты, истории, семейные сведения" data-person-field="notes">${esc(details.notes||'')}</textarea></div>
      <button class="btn primary" type="button" data-person-save>Сохранить информацию</button>
     </div>
    </details>
   </article>`;
  };
  const groups=[
   ['Я',g.me?[g.me]:[],true,'me','Я'],
   ['Родители',g.parents||[],false,'parents','Родственник'],
   ['Отцовская линия',g.paternal||[],false,'paternal','Родственник'],
   ['Материнская линия',g.maternal||[],false,'maternal','Родственник']
  ];
  family.innerHTML=groups.map(([title,people,isMe,group,role])=>
   `<section class="card genealogy-group ${isMe?'genealogy-me-card':''}"><h2>${esc(title)}</h2>${people.map((person,index)=>renderPerson(person,group,index,role)).join('')}</section>`
  ).join('')+
  `<section class="card genealogy-group"><h2>Требует проверки</h2>${(g.unconfirmed||[]).map((person,index)=>renderPerson(person,'unconfirmed',index,'Требуется уточнение')).join('')}</section>`+
  `<section class="card genealogy-group"><h2>Ветвь Лазаревых</h2>${(g.lazarevBranch||[]).map((person,index)=>renderPerson(person,'lazarevBranch',index,'Требуется уточнение')).join('')}</section>`;
 }
 const dna=g.dna||{},host=document.getElementById('genealogyDnaContent');
 if(host){
  const chips=arr=>(arr||[]).map(x=>'<span class="genealogy-chip">'+esc(x)+'</span>').join('');const percentLabel=value=>value===null||value===undefined||value===''?'Не заполнено':Number(value).toLocaleString('ru-RU')+'%';
  host.innerHTML='<div class="genealogy-dna-summary"><article class="card genealogy-percent-card"><span>Украинское происхождение</span><strong>'+esc(percentLabel(dna.ukrainian))+'</strong><div class="genealogy-meter"><i style="width:'+Math.max(0,Math.min(100,Number(dna.ukrainian)||0))+'%"></i></div></article><article class="card genealogy-percent-card"><span>Армянское происхождение</span><strong>'+esc(percentLabel(dna.armenian))+'</strong><div class="genealogy-meter"><i style="width:'+Math.max(0,Math.min(100,Number(dna.armenian)||0))+'%"></i></div></article><article class="card genealogy-haplo-card"><span>Материнская гаплогруппа</span><strong>'+esc(dna.haplogroup||'—')+'</strong></article></div><section class="card genealogy-group"><h2>География происхождения</h2><p class="muted small">Популяций в сравнении: '+esc(dna.populationsTested||'—')+'</p><h3>Украинские регионы</h3><div class="genealogy-chips">'+chips(dna.regions?.ukrainian)+'</div><h3>Армянские регионы</h3><div class="genealogy-chips">'+chips(dna.regions?.armenian)+'</div></section><section class="card genealogy-group"><h2>Генетические совпадения</h2>'+(dna.matches||[]).map(m=>'<div class="genealogy-match"><div><b>'+esc(m.name)+'</b><small>'+esc(m.relation)+'</small></div><span>'+esc(m.note||'')+'</span></div>').join('')+'</section>';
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
  ideasHost.innerHTML='<form class="inner-idea-form" id="innerIdeaForm"><input id="innerIdeaInput" maxlength="240" required placeholder="Записать новую идею…" aria-label="Новая идея"><button class="btn primary" type="submit">＋ Добавить</button></form><div class="inner-ideas-list">'+(ideas.length?ideas.map(idea=>'<article class="inner-idea-item" data-idea-id="'+esc(idea.id)+'"><span class="inner-idea-text">'+esc(idea.text)+'</span><span class="idea-status-badge '+(idea.status==='Превращена в проект'?'converted':idea.status==='Проект'?'project':idea.status==='Отложено'?'deferred':'idea')+'">'+esc(idea.status)+'</span>'+(idea.status==='Превращена в проект'?'<span class="idea-converted-label">Уже в проектах</span>':'<button type="button" class="btn inner-idea-project" data-idea-to-project="'+esc(idea.id)+'">🚀 Превратить в проект</button>')+'<select class="inner-idea-status" data-idea-status="'+esc(idea.id)+'" aria-label="Статус идеи"><option'+(idea.status==='Идея'?' selected':'')+'>Идея</option><option'+(idea.status==='Проект'?' selected':'')+'>Проект</option><option'+(idea.status==='Отложено'?' selected':'')+'>Отложено</option><option'+(idea.status==='Превращена в проект'?' selected':'')+'>Превращена в проект</option></select><button type="button" class="inner-idea-delete" data-idea-delete="'+esc(idea.id)+'" aria-label="Удалить идею">×</button></article>').join(''):'<p class="inner-ideas-empty">Банк пока пуст. Добавь сюда мысль, к которой захочется вернуться.</p>')+'</div>';
  const form=document.getElementById('innerIdeaForm');
  form?.addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('innerIdeaInput'),value=input?.value.trim();if(!value)return;state.innerCore ||= structuredClone(DEFAULT_INNER_CORE);state.innerCore.ideasBank ||= [];state.innerCore.ideasBank.unshift({id:'idea-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),text:value,status:'Идея'});save();renderInnerCore();document.getElementById('innerIdeaInput')?.focus()});
  ideasHost.querySelectorAll('[data-idea-delete]').forEach(button=>button.addEventListener('click',()=>{state.innerCore.ideasBank=(state.innerCore.ideasBank||[]).filter(x=>x.id!==button.dataset.ideaDelete);save();renderInnerCore()}));
  ideasHost.querySelectorAll('[data-idea-status]').forEach(select=>select.addEventListener('change',()=>{const idea=state.innerCore.ideasBank.find(x=>x.id===select.dataset.ideaStatus);if(!idea)return;idea.status=select.value;save();renderInnerCore()}));
  ideasHost.querySelectorAll('[data-idea-to-project]').forEach(button=>button.addEventListener('click',()=>openProjectFromIdea(button.dataset.ideaToProject)));
 }
}
function activateInnerTab(id){
 if(!['code','energy','ideas'].includes(id))return;
 document.querySelectorAll('#innerTabs [data-inner-tab]').forEach(button=>{const active=button.dataset.innerTab===id;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active))});
 document.querySelectorAll('#page-inner .inner-panel').forEach(panel=>{const active=panel.id==='inner-panel-'+id;panel.classList.toggle('active',active);panel.hidden=!active});
}

// ==========================================
// RELATIONSHIPS · private personal workspace
// ==========================================
let activeRelationshipTab = 'partner';
const relationshipPrivateVisibility = { sexuality: false, archive: false };

function renderRelationships() {
 const host = document.getElementById('page-relationships');
 if (!host) return;
 const data = state.relationships || (state.relationships = structuredClone(DEFAULT_RELATIONSHIPS));
 renderIpppChecklist();
 const fillList = (items, icon, className) => (Array.isArray(items) ? items : []).map(item =>
  `<li><span class="relationship-list-icon" aria-hidden="true">${icon}</span><span>${esc(item)}</span></li>`
 ).join('');
 const partner = document.getElementById('relationshipPartnerList');
 if (partner) partner.innerHTML = fillList(data.idealPartner, '✓', '');
 const needs = document.getElementById('relationshipNeedsList');
 if (needs) needs.innerHTML = fillList(data.myNeeds, '♡', '');
 const boundaries = document.getElementById('relationshipBoundaries');
 if (boundaries) {
  const groups = [
   {key:'red',title:'🔴 Красные',className:'boundary-red'},
   {key:'yellow',title:'🟡 Жёлтые',className:'boundary-yellow'},
   {key:'green',title:'🟢 Зелёные',className:'boundary-green'}
  ];
  boundaries.innerHTML = groups.map(group => `
   <article class="boundary-card ${group.className}">
    <h2>${group.title}</h2>
    <ul>${(Array.isArray(data.boundaries?.[group.key]) ? data.boundaries[group.key] : []).map(item => `<li>${esc(item)}</li>`).join('')}</ul>
   </article>`).join('');
 }
 const rules = document.getElementById('relationshipRulesList');
 if (rules) rules.innerHTML = (Array.isArray(data.myRules) ? data.myRules : []).map(item => `<li>${esc(item)}</li>`).join('');
 const sexuality = document.getElementById('relationshipSexualityContent');
 if (sexuality) sexuality.innerHTML = `<p>${esc(data.sexuality || '')}</p>`;
 const archive = document.getElementById('relationshipArchiveContent');
 if (archive) {
  const entries = Array.isArray(data.pastArchive) ? [...data.pastArchive] : [];
  entries.sort((a,b) => String(b.date || '').localeCompare(String(a.date || '')) || Number(b.createdAt || 0)-Number(a.createdAt || 0));
  archive.innerHTML = `
   <form id="relationshipArchiveForm" class="relationship-archive-form">
    <div class="field"><label for="relationshipArchiveDate">Дата</label><input id="relationshipArchiveDate" name="date" type="date" required></div>
    <div class="field"><label for="relationshipArchiveEvent">Событие</label><textarea id="relationshipArchiveEvent" name="event" maxlength="1200" rows="3" required placeholder="Что произошло? Опиши конкретные факты."></textarea></div>
    <div class="field"><label for="relationshipArchiveConclusion">Вывод</label><textarea id="relationshipArchiveConclusion" name="conclusion" maxlength="1200" rows="3" required placeholder="Что я поняла об этом опыте?"></textarea></div>
    <button class="btn primary" type="submit">＋ Сохранить запись</button>
   </form>
   <div class="relationship-archive-list">
    <h3>Мои записи <span class="pill">${entries.length}</span></h3>
    ${entries.length ? entries.map(item => `
     <article class="relationship-archive-entry">
      <time>${esc(item.date || 'Дата не указана')}</time>
      <p><b>Событие</b><br>${esc(item.event || '')}</p>
      <p><b>Вывод</b><br>${esc(item.conclusion || '')}</p>
     </article>`).join('') : '<p class="muted small">Архив пока пуст. Добавляй записи только тогда, когда захочешь осмыслить конкретный прошлый опыт.</p>'}
   </div>`;
 }
 host.querySelectorAll('[data-relationship-tab]').forEach(button => {
  const active = button.dataset.relationshipTab === activeRelationshipTab;
  button.classList.toggle('active', active);
  button.setAttribute('aria-selected', String(active));
 });
 host.querySelectorAll('.relationship-panel').forEach(panel => {
  const active = panel.id === 'relationships-panel-' + activeRelationshipTab;
  panel.classList.toggle('active', active);
  panel.hidden = !active;
 });
 applyRelationshipPrivacy();
}

function applyRelationshipPrivacy() {
 for (const key of ['sexuality','archive']) {
  const block = document.querySelector(`[data-private-block="${key}"]`);
  if (!block) continue;
  const visible = relationshipPrivateVisibility[key] === true;
  block.classList.toggle('is-revealed', visible);
  const content = block.querySelector('.private-content');
  if (content) content.classList.toggle('blurred', !visible);
  const overlay = block.querySelector('.private-overlay');
  if (overlay) overlay.hidden = visible;
  const button = block.querySelector('[data-private-toggle]');
  if (button) button.textContent = visible ? '🔓 Скрыть' : '🔒 Показать';
 }
}

function activateRelationshipTab(id) {
 if (!['partner','needs','boundaries','rules','ippp','private'].includes(id)) return;
 activeRelationshipTab = id;
 renderRelationships();
}

const relationshipsPage = document.getElementById('page-relationships');
relationshipsPage?.addEventListener('click', event => {
 const tab = event.target.closest('[data-relationship-tab]');
 if (tab) {
  event.preventDefault();
  activateRelationshipTab(tab.dataset.relationshipTab);
  return;
 }
 const toggle = event.target.closest('[data-private-toggle]');
 if (toggle) {
  event.preventDefault();
  const key = toggle.dataset.privateToggle;
  if (Object.prototype.hasOwnProperty.call(relationshipPrivateVisibility, key)) {
   relationshipPrivateVisibility[key] = !relationshipPrivateVisibility[key];
   applyRelationshipPrivacy();
  }
 }
});

relationshipsPage?.addEventListener('submit', event => {
 if (event.target.id !== 'relationshipArchiveForm') return;
 event.preventDefault();
 const form = event.target;
 const date = form.querySelector('[name="date"]')?.value || '';
 const eventText = form.querySelector('[name="event"]')?.value.trim() || '';
 const conclusion = form.querySelector('[name="conclusion"]')?.value.trim() || '';
 if (!date || !eventText || !conclusion) {
  toast('Заполни дату, событие и вывод');
  return;
 }
 state.relationships ||= structuredClone(DEFAULT_RELATIONSHIPS);
 state.relationships.pastArchive ||= [];
 state.relationships.pastArchive.push({
  id: 'relationship-' + Date.now(), date, event: eventText,
  conclusion, createdAt: Date.now()
 });
 if (save()) {
  activeRelationshipTab = 'private';
  renderRelationships();
  relationshipPrivateVisibility.archive = true;
  applyRelationshipPrivacy();
  toast('Запись добавлена в архив прошлого опыта');
 }
});

// ==========================================
// HEALTH · personal medical reference space
// ==========================================
let activeHealthTab = 'vitamins';

function renderIpppChecklist() {
 const data=state.health||(state.health=structuredClone(DEFAULT_HEALTH));
 const checklist=document.getElementById('healthIpppChecklist');
 const notes=[
  [/Mycoplasma genitalium/i,'Не относится к рутинному скринингу без симптомов; обсудить при стойких/повторных симптомах или иных показаниях.'],
  [/Trichomonas/i,'Тест назначают с учётом симптомов, факторов риска и местных рекомендаций.'],
  [/Гепатит B/i,'Для первичного скрининга часто используют тройную панель: HBsAg, anti-HBc и anti-HBs.'],
  [/Гепатит C/i,'При положительном anti-HCV нужен тест HCV RNA, чтобы проверить активную инфекцию.'],
  [/Хламиди/i,'Метод и места забора (моча/мазок, включая горло или прямую кишку) зависят от сексуальных контактов.'],
  [/Гоноре/i,'Места забора выбирают по контактам; при оральном/анальном сексе обсудить мазки из соответствующих зон.'],
  [/Сифилис/i,'Скрининговый анализ обычно требует подтверждающего теста по алгоритму лаборатории.'],
  [/ВИЧ/i,'Уточнить сроки после последнего контакта и необходимость повторного теста с учётом окна теста.']
 ];
 if(checklist)checklist.innerHTML=(data.ipppChecklist||[]).map(item=>{
  const checked=(data.ipppDone||[]).includes(item);
  const note=notes.find(([pattern])=>pattern.test(item))?.[1]||'Выбор анализа и срок обследования согласуйте с врачом.';
  return `<label class="ippp-item ${checked?'is-done':''}"><input type="checkbox" data-ippp-item="${esc(item)}" ${checked?'checked':''}><span><b>${esc(item)}</b><small>${esc(note)}</small></span></label>`;
 }).join('');
 const progress=document.getElementById('healthIpppProgress');
 if(progress)progress.textContent=`Отмечено: ${(data.ipppDone||[]).length} из ${(data.ipppChecklist||[]).length} · список для обсуждения с врачом, не универсальная обязательная панель`;
}

function renderGroupedVitamins(host) {
 const vitamins=Array.isArray(state.health?.vitamins)?state.health.vitamins:[];
 const guide=`<section class="vitamin-combinations-guide">
  <div class="health-section-head"><div class="eyebrow">СПРАВОЧНИК</div><h2>Как сочетать витамины и минералы</h2><p class="muted small">Общие ориентиры, а не персональная схема. Учитывай анализы, питание, заболевания и лекарства; совместимость конкретных препаратов проверяй с врачом или фармацевтом.</p></div>
  <div class="vitamin-guide-grid">
   <details class="card vitamin-guide-card"><summary><b>Железо + витамин C</b><span>Часто сочетают</span></summary><p>Витамин C может улучшать усвоение негемового железа. Железо лучше не принимать одновременно с кальцием; чай, кофе и молочные продукты также могут снижать его усвоение. Интервал и дозу уточни по препарату и назначению.</p></details>
   <details class="card vitamin-guide-card"><summary><b>Витамин D + кальций</b><span>Если оба нужны</span></summary><p>Витамин D участвует в обмене кальция. Не добавляй кальций автоматически: избыток может быть вреден, особенно при заболеваниях почек, камнях или повышенном кальции крови.</p></details>
   <details class="card vitamin-guide-card"><summary><b>Витамины группы B</b><span>Можно в комплексе</span></summary><p>Витамины B часто выпускают вместе. Избегай длительного приёма высоких доз B6 без назначения: избыток может повреждать нервы.</p></details>
   <details class="card vitamin-guide-card"><summary><b>A, D, E, K</b><span>Жирорастворимые</span></summary><p>Обычно принимают с пищей, содержащей жир, если так указано в инструкции. Не комбинируй несколько комплексов с одинаковыми витаминами без подсчёта суммарной дозы. Витамин K важен при приёме варфарина — не меняй его поступление без врача.</p></details>
   <details class="card vitamin-guide-card"><summary><b>Кальций, магний, цинк, железо</b><span>Минералы: проверить интервалы</span></summary><p>При больших дозах некоторые минералы могут мешать усвоению друг друга. Особенно важно разносить минералы с левотироксином, некоторыми антибиотиками и бисфосфонатами по инструкции конкретного лекарства; интервалы различаются.</p></details>
   <details class="card vitamin-guide-card"><summary><b>Цинк + медь</b><span>Баланс при длительном приёме</span></summary><p>Длительный приём высоких доз цинка может снижать усвоение меди. Не добавляй медь автоматически — обсуди длительность, дозу и необходимость анализов со специалистом.</p></details>
  </div>
  <p class="muted small vitamin-guide-warning">Не существует универсального «всё вместе можно». Запиши лекарства и добавки с дозировками и покажи врачу/фармацевту. Это особенно важно при беременности, болезнях почек/печени, антикоагулянтах и постоянной лекарственной терапии.</p>
 </section>`;
 const personal=vitamins.length?vitamins.map((item,index)=>`
  <article class="card vitamin-item-card"><div class="eyebrow">ЛИЧНАЯ ЗАПИСЬ</div><h3>${esc(item.name||'Добавка')}</h3>
   <p class="muted small">${esc(item.note||'Заметки не добавлены.')}</p><button type="button" class="btn" data-health-vitamin-delete="${index}">Удалить запись</button>
  </article>`).join(''):'<p class="muted small">Личных записей пока нет. Добавь только назначенные или выбранные после консультации добавки.</p>';
 host.innerHTML=guide+'<div class="health-section-head"><h2>Мои добавки и препараты</h2></div><div class="health-vitamins-grid">'+personal+'</div>';
}

function renderHealthPractices(host) {
 const practices=Array.isArray(state.health?.practices)?state.health.practices:[];
 host.innerHTML=practices.length?practices.map((item,index)=>{
  const name=String(item.name||'Практика'),description=String(item.description||'Описание не добавлено.');
  const isSurya=/сурья|намаскар/i.test(name),isDiet5=/диет\s*№?\s*5|стол\s*№?\s*5/i.test(name);
  const extra=isSurya?'<p class="muted small">Выполняй движения в комфортном диапазоне; при боли, головокружении или противопоказаниях остановись.</p>':isDiet5?'<p class="muted small">Диета № 5 — лечебный рацион по конкретным показаниям. Не используй его как универсальную диету для похудения; состав и длительность уточняй у врача.</p>':'';
  return `<article class="card practice-card practice-card-expandable">
   <details class="health-practice-details">
    <summary class="practice-head"><span><span class="eyebrow">${esc(item.type||'ПРАКТИКА')}</span><h3>${esc(name)}</h3></span><span class="practice-expand-icon" aria-hidden="true">⌄</span></summary>
    <div class="health-practice-detail-body"><p class="muted small">${esc(description)}</p>${extra}</div>
   </details>
   <div class="practice-card-actions"><button type="button" class="btn" data-health-practice-delete="${index}">Удалить запись</button></div>
  </article>`;
 }).join(''):'<p class="muted small">Практик пока нет. Добавь свою запись ниже — готовые медицинские схемы здесь не предлагаются.</p>';
}

function renderHealth() {
 const host = document.getElementById('page-health');
 if (!host) return;
 const data = state.health || (state.health = structuredClone(DEFAULT_HEALTH));
 const vitamins = document.getElementById('healthVitamins');
 if (vitamins) renderGroupedVitamins(vitamins);
 const foods = document.getElementById('healthFoods');
 if (foods) foods.innerHTML = (data.microbiota?.foods || []).length ? data.microbiota.foods.map((item,index) => `<div class="health-food-item"><span>${esc(item)}</span><button type="button" class="btn" data-health-food-delete="${index}">×</button></div>`).join('') : '<p class="muted small">Заметок пока нет.</p>';
 const probiotics = document.getElementById('healthProbiotics');
 if (probiotics) probiotics.innerHTML = (data.microbiota?.probiotics || []).length ? data.microbiota.probiotics.map((item,index) => `<div class="health-food-item"><span><b>${esc(item.strain)}</b><small>${esc(item.effect||'')}</small></span><button type="button" class="btn" data-health-probiotic-delete="${index}">×</button></div>`).join('') : '<p class="muted small">Записей пока нет.</p>';
 const archive = document.getElementById('healthMedicalArchive');
 if (archive) {
  const entries = Array.isArray(data.medicalArchive) ? [...data.medicalArchive] : [];
  const parseHealthDate = value => {
   const match = String(value || '').match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
   if (match) return new Date(Number(match[3]),Number(match[2])-1,Number(match[1])).getTime();
   const parsed = Date.parse(value || '');
   return Number.isFinite(parsed) ? parsed : 0;
  };
  entries.sort((a,b) => parseHealthDate(b.date)-parseHealthDate(a.date) || String(b.date || '').localeCompare(String(a.date || '')));
  archive.innerHTML = entries.length ? entries.map((item,index) => `
   <details class="medical-record" ${index===0?'open':''}>
    <summary><span class="medical-record-date">${esc(item.date || 'Дата не указана')}</span><span class="medical-record-type">${esc(item.type || 'Запись')}</span><span class="medical-record-count">${(item.items || []).length} пункт.</span></summary>
    <div class="medical-record-body"><ul>${(item.items || []).map(value => `<li>${esc(value)}</li>`).join('')}</ul>${item.note?`<p>${esc(item.note)}</p>`:''}</div>
   </details>`).join('') : '<p class="muted small">Записей пока нет.</p>';
 }
 renderIpppChecklist();
 const practices = document.getElementById('healthPractices');
 if (practices) renderHealthPractices(practices);
 host.querySelectorAll('[data-health-tab]').forEach(button => {
  const active = button.dataset.healthTab === activeHealthTab;
  button.classList.toggle('active',active);
  button.setAttribute('aria-selected',String(active));
 });
 host.querySelectorAll('.health-panel').forEach(panel => {
  const active = panel.id === 'health-panel-' + activeHealthTab;
  panel.classList.toggle('active',active);
  panel.hidden = !active;
 });
}

function activateHealthTab(id) {
 if (!['vitamins','microbiota','archive','practices','add'].includes(id)) return;
 activeHealthTab = id;
 renderHealth();
}

const healthPage = document.getElementById('page-health');
healthPage?.addEventListener('click',event=>{
 const practiceButton=event.target.closest('[data-health-practice-delete]');
 const vitaminButton=event.target.closest('[data-health-vitamin-delete]');
 const foodButton=event.target.closest('[data-health-food-delete]');
 const probioticButton=event.target.closest('[data-health-probiotic-delete]');
 if(foodButton){
  const index=Number(foodButton.dataset.healthFoodDelete);
  state.health.microbiota.foods.splice(index,1);
  if(save())renderHealth();
  return;
 }
 if(probioticButton){
  const index=Number(probioticButton.dataset.healthProbioticDelete);
  state.health.microbiota.probiotics.splice(index,1);
  if(save())renderHealth();
  return;
 }
 if(practiceButton){
  const index=Number(practiceButton.dataset.healthPracticeDelete);
  if(!Array.isArray(state.health?.practices)||!state.health.practices[index])return;
  state.health.practices.splice(index,1);
  if(save())renderHealth();
  return;
 }
 if(vitaminButton){
  const index=Number(vitaminButton.dataset.healthVitaminDelete);
  if(!Array.isArray(state.health?.vitamins)||!state.health.vitamins[index])return;
  state.health.vitamins.splice(index,1);
  if(save())renderHealth();
 }
});
healthPage?.addEventListener('submit',event=>{
 if(event.target.id!=='healthFoodForm'&&event.target.id!=='healthProbioticForm')return;
 event.preventDefault();
 const form=event.target;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 state.health.microbiota ||= {foods:[],probiotics:[]};
 if(form.id==='healthFoodForm'){
  const item=form.querySelector('[name="item"]')?.value.trim()||'';
  if(!item)return;
  state.health.microbiota.foods ||= [];state.health.microbiota.foods.push(item);
 }else{
  const strain=form.querySelector('[name="strain"]')?.value.trim()||'';
  if(!strain)return;
  state.health.microbiota.probiotics ||= [];
  state.health.microbiota.probiotics.push({strain,effect:form.querySelector('[name="effect"]')?.value.trim()||''});
 }
 if(save()){form.reset();activeHealthTab='microbiota';renderHealth();toast('Запись сохранена')}
});
healthPage?.addEventListener('submit',event=>{
 if(event.target.id!=='healthVitaminForm')return;
 event.preventDefault();
 const form=event.target,name=form.querySelector('[name="name"]')?.value.trim()||'';
 if(!name)return;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 state.health.vitamins ||= [];
 state.health.vitamins.push({name,note:form.querySelector('[name="note"]')?.value.trim()||''});
 if(save()){form.reset();activeHealthTab='vitamins';renderHealth();toast('Запись сохранена')}
});
healthPage?.addEventListener('submit',event=>{
 if(event.target.id!=='healthPracticeForm')return;
 event.preventDefault();
 const form=event.target,name=form.querySelector('[name="name"]')?.value.trim()||'';
 if(!name)return;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 state.health.practices ||= [];
 state.health.practices.push({
  name,
  type:form.querySelector('[name="type"]')?.value||'Практика',
  description:form.querySelector('[name="description"]')?.value.trim()||''
 });
 if(save()){form.reset();activeHealthTab='practices';renderHealth();toast('Практика сохранена')}
});
healthPage?.addEventListener('click',event => {
 const tab = event.target.closest('[data-health-tab]');
 if (tab) {
  event.preventDefault();
  activateHealthTab(tab.dataset.healthTab);
 }
});
function handleIpppChange(event) {
 const checkbox=event.target.closest('[data-ippp-item]');
 if(!checkbox)return;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 const item=checkbox.dataset.ipppItem;
 state.health.ipppDone ||= [];
 if(checkbox.checked){if(!state.health.ipppDone.includes(item))state.health.ipppDone.push(item)}
 else state.health.ipppDone=state.health.ipppDone.filter(value=>value!==item);
 if(save()){renderIpppChecklist()}
}
document.getElementById('page-relationships')?.addEventListener('change',handleIpppChange);
relationshipsPage?.addEventListener('change',handleIpppChange);
healthPage?.addEventListener('submit',event => {
 if (event.target.id !== 'healthRecordForm') return;
 event.preventDefault();
 const form = event.target;
 const type = form.querySelector('[name="type"]')?.value || 'Анализ';
 const name = form.querySelector('[name="name"]')?.value.trim() || '';
 const dateValue = form.querySelector('[name="date"]')?.value || '';
 const note = form.querySelector('[name="note"]')?.value.trim() || '';
 if (!name || !dateValue) {
  toast('Укажи название и дату записи');
  return;
 }
 const [year,month,day] = dateValue.split('-');
 const displayDate = `${day}.${month}.${year}`;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 state.health.medicalArchive ||= [];
 state.health.medicalArchive.push({
  id:'medical-'+Date.now(),type,items:[name],date:displayDate,note
 });
 if (save()) {
  form.reset();
  activeHealthTab='archive';
  renderHealth();
  toast('Запись добавлена в медицинский архив');
 }
});

// ==========================================
// PROJECTS · connect ideas with life goals
// ==========================================
let activeProjectsTab='active';
function projectStatusClass(s){return s==='В работе'||s==='Идея → В работе'?'working':s==='В разработке'||s==='Идея'?'developing':s==='Отложено'||s==='Приостановлен'?'paused':s==='Запущен'?'launched':s==='Завершён'?'completed':'neutral'}
function projectSphereColor(s){return ({career:'#d8bd72',business:'#87ad91',creativity:'#b99acb',health:'#9bbda7',lifestyle:'#d4a5a5'})[s]||'var(--sage)'}
function projectFind(id){for(const group of ['active','inDevelopment','onHold','completed']){const index=(state.projects?.[group]||[]).findIndex(p=>p.id===id);if(index>=0)return {group,index,project:state.projects[group][index]}}return null}
function projectMove(id,target,status){
 const found=projectFind(id);if(!found)return;
 const previous=structuredClone(state.projects);
 const item={...found.project,status};
 state.projects[found.group].splice(found.index,1);
 state.projects[target].unshift(item);
 if(!save()){state.projects=previous;return}
 renderProjects();
}
function updateProjectGoalContext(){
 const select=document.getElementById('projectGoalLink'),host=document.getElementById('projectGoalContext');if(!select||!host)return;
 const branch=(state.branches||[]).find(item=>item.id===select.value);
 if(!branch){host.textContent='Свяжи проект с целью, чтобы видеть его место в общей системе. Жизненная сфера определяется самой целью.';return}
 const area=LIFE_AREAS.find(item=>item.id===areaForBranch(branch));
 host.textContent=(area?'Жизненная сфера: '+area.name+'. ':'')+'Проект связан с целью «'+cleanGoalTitle(branch.title)+'».';
}

function renderProjects(){
 const page=document.getElementById('page-projects');if(!page)return;
 state.projects||=structuredClone(DEFAULT_PROJECTS);const data=state.projects;
 const status=document.getElementById('projectStatus');if(status){const value=status.value;status.innerHTML=data.statuses.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('');if(value)status.value=value}
 const sphere=document.getElementById('projectSphere');if(sphere){const value=sphere.value;sphere.innerHTML=Object.entries(data.spheres).map(([id,label])=>`<option value="${esc(id)}">${esc(label)}</option>`).join('');if(value)sphere.value=value}
 const goal=document.getElementById('projectGoalLink');if(goal){const value=goal.value;goal.innerHTML='<option value="">Не связывать с целью</option>'+(state.branches||[]).map(b=>`<option value="${esc(b.id)}">${esc(goalDisplayTitle(b.title))}</option>`).join('');if(value)goal.value=value}
 updateProjectGoalContext();
 const goalText=p=>{const branch=p.goalId?(state.branches||[]).find(b=>b.id===p.goalId):null;if(branch){const area=LIFE_AREAS.find(a=>a.id===areaForBranch(branch));return (area?'Жизненная сфера: '+area.name+' → ':'')+'Цель: '+goalDisplayTitle(branch.title)}if(p.relatedGoalArchived)return (p.relatedGoalContext?'Жизненная сфера: '+p.relatedGoalContext+' → ':'')+'Цель: '+(p.relatedGoalTitle||p.goalLink||'удалённая цель')+' · цель удалена';return p.goalLink?'Цель: '+p.goalLink:''};
 const active=document.getElementById('activeProjectsList');
 if(active)active.innerHTML=data.active.length?data.active.map(p=>`<article class="project-card" style="--project-sphere:${projectSphereColor(p.sphere)}" data-project-id="${esc(p.id)}">
  <div class="project-card-top"><span class="project-status-badge ${projectStatusClass(p.status)}">${esc(p.status)}</span><span class="project-sphere">Категория: ${esc(data.spheres[p.sphere]||p.sphere||'Не указана')}</span></div>
  <h3>${esc(p.name)}</h3>${p.niche?`<p class="project-niche">${esc(p.niche)}</p>`:''}${p.season?`<div class="project-meta"><span>Сезон / период</span><b>${esc(p.season)}</b></div>`:''}
  ${(p.platforms||[]).length?`<div class="project-platforms">${p.platforms.map(x=>`<span class="project-platform">${esc(x)}</span>`).join('')}</div>`:''}
  ${p.targetIncome?`<div class="project-meta"><span>Целевой доход</span><b>${esc(p.targetIncome)}</b></div>`:''}
  ${p.nextStep?`<div class="project-next-step"><small>СЛЕДУЮЩИЙ ШАГ</small><b>${esc(p.nextStep)}</b></div>`:''}
  ${goalText(p)?`<div class="project-linked-goal"><span>${esc(goalText(p))}</span>${p.goalId?`<button class="btn project-goal-link" type="button" data-project-open-goal="${esc(p.goalId)}">→ Открыть цель</button>`:''}</div>`:''}
  ${p.startDate?`<div class="project-meta"><span>Дата старта</span><b>${esc(p.startDate)}</b></div>`:''}${p.notes?`<p class="project-notes">${esc(p.notes)}</p>`:''}
  <div class="project-actions"><button class="btn" type="button" data-project-edit="${esc(p.id)}">✎ Редактировать</button><button class="btn" type="button" data-project-pause="${esc(p.id)}">⏸ Приостановить</button><button class="btn project-complete" type="button" data-project-complete="${esc(p.id)}">✓ Завершить</button></div>
 </article>`).join(''):'<div class="projects-empty">Пока нет активных проектов. Создай новый или переведи сюда проект из разработки.</div>';
 const dev=document.getElementById('developmentProjectsList');
 if(dev)dev.innerHTML=data.inDevelopment.length?data.inDevelopment.map(p=>`<article class="project-card project-card-simple" style="--project-sphere:${projectSphereColor(p.sphere)}"><div class="project-card-top"><span class="project-status-badge ${projectStatusClass(p.status)}">${esc(p.status)}</span><span class="project-sphere">Категория: ${esc(data.spheres[p.sphere]||p.sphere||'Не указана')}</span></div><h3>${esc(p.name)}</h3>${p.season?`<div class="project-meta"><span>Сезон / период</span><b>${esc(p.season)}</b></div>`:''}${p.nextStep?`<div class="project-next-step"><small>СЛЕДУЮЩИЙ ШАГ</small><b>${esc(p.nextStep)}</b></div>`:''}${goalText(p)?`<div class="project-linked-goal"><span>${esc(goalText(p))}</span>${p.goalId?`<button class="btn project-goal-link" type="button" data-project-open-goal="${esc(p.goalId)}">→ Открыть цель</button>`:''}</div>`:''}${p.notes?`<p class="project-notes">${esc(p.notes)}</p>`:''}<div class="project-actions"><button class="btn primary" type="button" data-project-promote="${esc(p.id)}">🚀 Перевести в активные</button><button class="btn" type="button" data-project-edit="${esc(p.id)}">✎ Редактировать</button></div></article>`).join(''):'<div class="projects-empty">Проектов в разработке пока нет.</div>';
 const archive=document.getElementById('archivedProjectsList');
 if(archive){const list=[...data.onHold.map(p=>({...p,_group:'onHold'})),...data.completed.map(p=>({...p,_group:'completed'}))];archive.innerHTML=list.length?list.map(p=>`<article class="project-archive-row"><div><b>${esc(p.name)}</b><span class="project-status-badge ${projectStatusClass(p.status)}">${esc(p.status)}</span>${p.season?`<small>Сезон / период: ${esc(p.season)}</small>`:''}${p.notes?`<small>${esc(p.notes)}</small>`:''}</div><div class="project-archive-actions"><button class="btn" type="button" data-project-return="${esc(p.id)}">Вернуть в работу</button><button class="btn project-delete" type="button" data-project-delete="${esc(p.id)}">Удалить</button></div></article>`).join(''):'<div class="projects-empty">Отложенных и завершённых проектов пока нет.</div>'}
 page.querySelectorAll('[data-project-tab]').forEach(b=>{const on=b.dataset.projectTab===activeProjectsTab;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on))});
 page.querySelectorAll('.projects-panel').forEach(p=>{const on=p.id==='projects-panel-'+activeProjectsTab;p.classList.toggle('active',on);p.hidden=!on});
}
function activateProjectsTab(id){if(!['active','development','archive','new'].includes(id))return;activeProjectsTab=id;renderProjects()}
function resetProjectForm(){const f=document.getElementById('projectForm');if(!f)return;f.reset();f.elements.projectId.value='';f.elements.sourceIdeaId.value='';document.getElementById('projectFormTitle').textContent='Создать проект';document.getElementById('projectFormEyebrow').textContent='НОВОЕ НАПРАВЛЕНИЕ';document.getElementById('projectSaveButton').textContent='Сохранить проект';document.querySelector('[data-project-cancel]').hidden=true}
function openProjectForm(project=null,ideaId=''){
 const f=document.getElementById('projectForm');if(!f)return;resetProjectForm();
 if(project){f.elements.projectId.value=project.id;f.elements.name.value=project.name||'';f.elements.status.value=project.status==='Идея → В работе'?'В работе':(project.status||'В работе');f.elements.sphere.value=project.sphere||'career';f.elements.niche.value=project.niche||'';f.elements.platforms.value=(project.platforms||[]).join(', ');f.elements.season.value=project.season||'';f.elements.targetIncome.value=project.targetIncome||'';f.elements.nextStep.value=project.nextStep||'';f.elements.goalId.value=project.goalId||'';f.elements.startDate.value=project.startDate||'';f.elements.notes.value=project.notes||'';document.getElementById('projectFormTitle').textContent='Редактировать проект';document.getElementById('projectFormEyebrow').textContent='ОБНОВЛЕНИЕ ПРОЕКТА';document.getElementById('projectSaveButton').textContent='Сохранить изменения';document.querySelector('[data-project-cancel]').hidden=false}
 else if(ideaId){const idea=(state.innerCore?.ideasBank||[]).find(x=>x.id===ideaId);if(idea){f.elements.name.value=idea.text;f.elements.sourceIdeaId.value=idea.id;f.elements.status.value='Идея';document.getElementById('projectFormTitle').textContent='Превратить идею в проект';document.getElementById('projectFormEyebrow').textContent='ИЗ БАНКА ИДЕЙ';document.getElementById('projectSaveButton').textContent='Создать проект из идеи'}}
 else{f.elements.status.value='В работе';f.elements.sphere.value='career'}
 updateProjectGoalContext();
 activeProjectsTab='new';goto('projects');renderProjects();
}
function openProjectFromIdea(id){openProjectForm(null,id)}
function openProjectGoal(id){goto('map');requestAnimationFrame(()=>{const el=[...document.querySelectorAll('[data-goal-id]')].find(x=>x.dataset.goalId===id);if(!el){toast('Связанная цель не найдена в Mind Map');return}el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('project-goal-highlight');window.setTimeout(()=>el.classList.remove('project-goal-highlight'),1800);const toggle=el.querySelector('[data-life-goal-toggle]');if(toggle&&toggle.getAttribute('aria-expanded')!=='true')toggle.click()})}
document.getElementById('projectGoalLink')?.addEventListener('change',updateProjectGoalContext);
const projectsPage=document.getElementById('page-projects');
projectsPage?.addEventListener('click',e=>{
 const tab=e.target.closest('[data-project-tab]');if(tab){activateProjectsTab(tab.dataset.projectTab);return}
 if(e.target.closest('[data-project-new]')){openProjectForm();return}
 const edit=e.target.closest('[data-project-edit]');if(edit){const f=projectFind(edit.dataset.projectEdit);if(f)openProjectForm(f.project);return}
 const pause=e.target.closest('[data-project-pause]');if(pause){activeProjectsTab='archive';projectMove(pause.dataset.projectPause,'onHold','Приостановлен');return}
 const complete=e.target.closest('[data-project-complete]');if(complete){activeProjectsTab='archive';projectMove(complete.dataset.projectComplete,'completed','Завершён');return}
 const promote=e.target.closest('[data-project-promote]');if(promote){activeProjectsTab='active';projectMove(promote.dataset.projectPromote,'active','В работе');return}
 const back=e.target.closest('[data-project-return]');if(back){activeProjectsTab='active';projectMove(back.dataset.projectReturn,'active','В работе');return}
 const del=e.target.closest('[data-project-delete]');if(del){
  const f=projectFind(del.dataset.projectDelete);
  if(!f)return;
  const linkedEvents=(state.events||[]).filter(event=>event.relatedProjectId===f.project.id);
  const nextStep=f.project.nextStep&&!f.project.nextStepDone?'\nСледующий шаг «'+f.project.nextStep+'» исчезнет из общего списка задач.':'';
  const eventNotice=linkedEvents.length?'\nСвязанных событий в календаре: '+linkedEvents.length+'. События останутся в календаре.':'';
  if(!confirm('Удалить проект «'+f.project.name+'» без возможности восстановления?'+nextStep+eventNotice))return;
  if(f){
   const previous=structuredClone(state.projects);
   state.projects[f.group].splice(f.index,1);
   if(!save()){state.projects=previous;return}
   renderProjects();
  }
  return;
 }
 const goal=e.target.closest('[data-project-open-goal]');if(goal){openProjectGoal(goal.dataset.projectOpenGoal);return}
 if(e.target.closest('[data-project-cancel]')){resetProjectForm();activeProjectsTab='active';renderProjects()}
});
projectsPage?.addEventListener('submit',e=>{
 if(e.target.id!=='projectForm')return;e.preventDefault();const f=e.target,name=f.elements.name.value.trim();if(!name){toast('Укажи название проекта');return}
 const previousProjects=structuredClone(state.projects);
 const previousIdeas=state.innerCore?structuredClone(state.innerCore.ideasBank||[]):null;
 const oldId=f.elements.projectId.value,sourceIdeaId=f.elements.sourceIdeaId.value,status=f.elements.status.value,goalId=f.elements.goalId.value||'',branch=(state.branches||[]).find(x=>x.id===goalId);
 const oldProject=oldId?projectFind(oldId)?.project:null;const item={id:oldId||'project-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,status,sphere:f.elements.sphere.value,niche:f.elements.niche.value.trim(),platforms:f.elements.platforms.value.split(',').map(x=>x.trim()).filter(Boolean),season:f.elements.season.value.trim(),targetIncome:f.elements.targetIncome.value.trim()||null,nextStep:f.elements.nextStep.value.trim(),goalLink:branch?goalDisplayTitle(branch.title):(oldProject?.relatedGoalArchived?oldProject.goalLink||oldProject.relatedGoalTitle||'':''),goalId:goalId||null,relatedGoalArchived:!!(!branch&&oldProject?.relatedGoalArchived),relatedGoalArchivedId:branch?null:(oldProject?.relatedGoalArchivedId||null),relatedGoalTitle:branch?null:(oldProject?.relatedGoalArchived?oldProject.relatedGoalTitle||null:null),relatedGoalContext:branch?null:(oldProject?.relatedGoalArchived?oldProject.relatedGoalContext||null:null),startDate:f.elements.startDate.value.trim(),notes:f.elements.notes.value.trim()};
 if(oldId){const old=projectFind(oldId);if(old)state.projects[old.group].splice(old.index,1)}
 const group=['Отложено','Приостановлен'].includes(status)?'onHold':status==='Завершён'?'completed':['В разработке','Идея'].includes(status)?'inDevelopment':'active';state.projects[group].unshift(item);
 if(sourceIdeaId){const idea=(state.innerCore?.ideasBank||[]).find(x=>x.id===sourceIdeaId);if(idea)idea.status='Превращена в проект'}
 if(save()){
  resetProjectForm();activeProjectsTab=group==='inDevelopment'?'development':['onHold','completed'].includes(group)?'archive':'active';renderProjects();if(sourceIdeaId)renderInnerCore();toast(oldId?'Изменения проекта сохранены':'Проект сохранён');
 }else{
  state.projects=previousProjects;
  if(previousIdeas&&state.innerCore)state.innerCore.ideasBank=previousIdeas;
 }
});


/* Unified task hub: one view over existing quick tasks and goal tasks.
   Source records remain in their original collections to preserve compatibility. */
let taskHubFilter='active';
let taskHubSelectedRef='';
function cleanGoalTitle(value){return String(value||'Цель').trim().replace(/^\d{1,3}\s*[·.)-]\s*/,'').trim()||'Цель'}
function goalDisplayTitle(value){return cleanGoalTitle(value).replace(/^\p{Extended_Pictographic}(?:\uFE0F|\uFE0E|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*\s*/u,'').trim()||'Цель'}

function collectTaskHubItems(options={}){
 const includeArchived=!!options.includeArchived,rows=[];
 (state.quickTasks||[]).forEach((task,index)=>{
  if(!task||typeof task!=='object')return;
  rows.push({source:'quick',index,task,taskRef:'quick:'+task.id,title:task.title||'Без названия',context:'Личная задача',dueDate:task.dueDate||'',priority:task.priority||'normal'});
 });
 (state.branches||[]).filter(branch=>includeArchived||!branch.archived).forEach(branch=>{
  const area=LIFE_AREAS.find(item=>item.id===areaForBranch(branch)),goalTitle=cleanGoalTitle(branch.title),goalContext=[area?.name,'Цель: '+goalTitle].filter(Boolean).join(' · ');
  (branch.items||[]).forEach((task,index)=>{
   if(!task||typeof task!=='object')return;
   const taskTitle=task.title||'Без названия';
   rows.push({source:'branch',index,branchId:branch.id,branch,task,taskRef:'goal:'+branch.id+':'+task.id,title:taskTitle,context:goalContext,dueDate:task.dueDate||branch.deadline||'',priority:task.priority||'normal',sphereId:area?.id||''});
   (task.subtasks||[]).forEach((sub,subIndex)=>{
    const normalized=typeof sub==='string'?{title:sub,done:false}:sub;if(!normalized||typeof normalized!=='object')return;
    rows.push({source:'subtask',index,subIndex,branchId:branch.id,branch,parentTaskId:task.id,parentTaskTitle:taskTitle,task:normalized,taskRef:'subtask:'+branch.id+':'+task.id+':'+normalized.id,title:normalized.title||'Подзадача',context:goalContext+' · '+taskTitle,dueDate:normalized.dueDate||task.dueDate||branch.deadline||'',priority:normalized.priority||task.priority||'normal',sphereId:area?.id||''});
   });
  });
 });
 const groups=includeArchived?['active','inDevelopment','onHold','completed']:['active','inDevelopment'];
 groups.flatMap(key=>state.projects?.[key]||[]).forEach(project=>{
  const title=String(project.nextStep||'').trim();if(!title)return;
  const done=project.nextStepDone===true&&project.nextStepDoneFor===title,goal=(state.branches||[]).find(branch=>branch.id===project.goalId),area=goal?LIFE_AREAS.find(item=>item.id===areaForBranch(goal)):null;
  const context=[area?.name,goal?'Цель: '+cleanGoalTitle(goal.title):null,'Проект: '+(project.name||'Без названия')].filter(Boolean).join(' · ')||'Проект: '+(project.name||'Без названия');
  const task={id:project.nextStepId||('step-'+project.id),title,done,dueDate:project.nextStepDueDate||'',priority:project.nextStepPriority||'important',isPinned:!!project.nextStepPinned,navigatorQuadrant:project.nextStepNavigatorQuadrant||''};
  rows.push({source:'project',projectId:project.id,project,task,taskRef:'project:'+project.id+':'+task.id,title,context,dueDate:task.dueDate,priority:task.priority,sphereId:area?.id||'',goalId:goal?.id||'',goalTitle:goal?.title||''});
 });
 return rows;
}

function taskRelationForRef(ref){
 if(!ref)return null;
 const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===ref);if(!row)return null;
 const branch=row.branch||((row.project?.goalId)?(state.branches||[]).find(item=>item.id===row.project.goalId):null),project=row.project||null;
 const area=branch?LIFE_AREAS.find(item=>item.id===areaForBranch(branch)):null,parts=[];
 if(area)parts.push(area.name);
 if(branch)parts.push('Цель: '+goalDisplayTitle(branch.title||'Цель'));
 if(project)parts.push('Проект: '+(project.name||'Без названия'));
 if(row.parentTaskTitle)parts.push(row.parentTaskTitle);
 parts.push(row.title);
 return {row,branch,project,goal:branch,sphereName:area?.name||'',label:parts.join(' → ')};
}

function archiveEventTaskRelation(event,row){
 if(!event||!row)return;
 event.relatedTaskArchived=true;event.relatedTaskArchivedRef=row.taskRef;
 event.relatedTaskTitle=row.title||'Задача';event.relatedTaskContext=row.context||'';
 event.relatedTaskParentTitle=row.parentTaskTitle||'';
 event.relatedTaskRef=null;
 if(Object.prototype.hasOwnProperty.call(event,'taskRef'))event.taskRef=null;
 if(row.branch){event.relatedGoalTitle=cleanGoalTitle(row.branch.title);event.relatedGoalContext=row.context||'';event.relatedSphereName=LIFE_AREAS.find(area=>area.id===areaForBranch(row.branch))?.name||event.relatedSphereName||'';}
 if(row.project){event.relatedProjectId=row.project.id;event.relatedProjectTitle=row.project.name||event.relatedProjectTitle||'';}
}
function taskRelationLabel(event){
 const ref=event?.relatedTaskRef||event?.taskRef||'',relation=taskRelationForRef(ref);
 if(relation)return relation.label+(event?.relatedGoalArchived?' · цель удалена: '+[event.relatedGoalContext,event.relatedGoalTitle].filter(Boolean).join(' → '):'');
 if(event?.relatedTaskArchived){
  const context=event.relatedTaskContext||[event.relatedSphereName,event.relatedGoalTitle,event.relatedProjectTitle,event.relatedTaskParentTitle].filter(Boolean).join(' → ');
  const label=[context,event.relatedTaskTitle||'Задача'].filter(Boolean).join(' → ')+' · задача удалена';
  return event.relatedGoalArchived?label+' · цель удалена: '+[event.relatedGoalContext,event.relatedGoalTitle].filter(Boolean).join(' → '):label;
 }
 if(event?.relatedGoalArchived)return [event.relatedGoalContext,event.relatedGoalTitle].filter(Boolean).join(' → ')+' · цель удалена';
 return [event?.relatedSphereName,event?.relatedGoalTitle,event?.relatedProjectTitle,event?.relatedTaskTitle].filter(Boolean).join(' → ');
}

function deleteTaskHubItem(taskRef){
 const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===taskRef);if(!row)return false;
 const linkedRows=row.source==='branch'?collectTaskHubItems({includeArchived:true}).filter(item=>item.taskRef===taskRef||(item.source==='subtask'&&item.branchId===row.branchId&&item.parentTaskId===row.task.id)):[row];
 const linkedRefs=new Set(linkedRows.map(item=>item.taskRef));
 const linkedEvents=(state.events||[]).filter(event=>linkedRefs.has(event.relatedTaskRef||event.taskRef));
 const warning=linkedEvents.length?'\nСвязанных событий: '+linkedEvents.length+'. События останутся, связи будут показаны как архивные.':'';
 if(!confirm('Удалить задачу «'+row.title+'»?'+warning))return false;
 let removeCollection=null,removeIndex=-1,projectToClear=null,parentTask=null;
 if(row.source==='quick'){
  removeCollection=state.quickTasks||[];removeIndex=removeCollection.findIndex(item=>item?.id===row.task.id);
 }else if(row.source==='branch'){
  const branch=(state.branches||[]).find(item=>item.id===row.branchId);removeCollection=branch?.items||null;removeIndex=removeCollection?.findIndex(item=>item?.id===row.task.id)??-1;
 }else if(row.source==='subtask'){
  const branch=(state.branches||[]).find(item=>item.id===row.branchId);parentTask=branch?.items?.find(item=>item?.id===row.parentTaskId)||null;
  removeCollection=parentTask?.subtasks||null;removeIndex=removeCollection?.findIndex(item=>(typeof item==='object'?item?.id:null)===row.task.id)??-1;
 }else if(row.source==='project'){
  projectToClear=['active','inDevelopment','onHold','completed'].flatMap(group=>state.projects?.[group]||[]).find(item=>item.id===row.projectId)||null;
 }
 if(row.source!=='project'&&(!removeCollection||removeIndex<0))return false;
 if(row.source==='project'&&!projectToClear)return false;
 const snapshot={quickTasks:structuredClone(state.quickTasks||[]),branches:structuredClone(state.branches||[]),projects:structuredClone(state.projects||{}),events:structuredClone(state.events||[])};
 linkedEvents.forEach(event=>{const linkedRow=linkedRows.find(item=>item.taskRef===(event.relatedTaskRef||event.taskRef));archiveEventTaskRelation(event,linkedRow||row)});
 if(row.source==='project'){
  projectToClear.nextStep='';projectToClear.nextStepId='';projectToClear.nextStepFor='';
  projectToClear.nextStepDone=false;projectToClear.nextStepDoneFor='';
  projectToClear.nextStepDueDate='';projectToClear.nextStepPriority='';projectToClear.nextStepPinned=false;
 }else removeCollection.splice(removeIndex,1);
 if(!save()){
  state.quickTasks=snapshot.quickTasks;state.branches=snapshot.branches;state.projects=snapshot.projects;state.events=snapshot.events;
  renderTasks();renderOverview();renderMap();renderProjects();renderEvents();return false;
 }
 renderTasks();renderOverview();renderMap();renderProjects();renderEvents();toast('Задача удалена');return true;
}
function renderEventTaskOptions(selectedValue){
 const select=document.getElementById('eventRelatedTask');if(!select)return;
 const keep=selectedValue===undefined?select.value:selectedValue,rows=collectTaskHubItems().sort((a,b)=>a.context.localeCompare(b.context,'ru')||a.title.localeCompare(b.title,'ru'));
 const options=rows.map(row=>'<option value="'+esc(row.taskRef)+'">'+esc(row.context+' → '+row.title+(row.task.done?' · выполнено':''))+'</option>').join('');
 const editingEvent=editingEventIndex!==null?state.events?.[editingEventIndex]:null;
 const keepArchivedRelation=keep&&editingEvent?.relatedTaskRef===keep&&!rows.some(row=>row.taskRef===keep);
 const archivedOption=keepArchivedRelation?'<option value="'+esc(keep)+'">'+esc(taskRelationLabel(editingEvent)||editingEvent.relatedTaskTitle||'Связанная задача')+' · вне активного списка</option>':'';
 select.innerHTML='<option value="">Без привязки</option>'+options+archivedOption;
 select.value=rows.some(row=>row.taskRef===keep)||keepArchivedRelation?keep:'';
}

function openTaskByRef(ref){
 const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===ref);
 if(!row){toast('Задача больше не найдена. Проверь архив цели или проекта.');return}
 taskHubSelectedRef=ref;taskHubFilter='all';const search=document.getElementById('taskHubSearch');if(search)search.value='';goto('tasks');renderTasks();
 requestAnimationFrame(()=>{
  const target=[...document.querySelectorAll('#taskHubList .task-hub-row')].find(item=>item.dataset.taskRef===ref);
  if(!target)return;
  target.scrollIntoView({behavior:'smooth',block:'center'});target.classList.add('is-linked-target');
  window.setTimeout(()=>target.classList.remove('is-linked-target'),2400);
 });
}

function openCalendarForTask(ref){
 const row=collectTaskHubItems().find(item=>item.taskRef===ref);if(!row){toast('Задача больше не найдена');return}
 goto('calendar');renderEventTaskOptions(ref);
 const select=document.getElementById('eventRelatedTask');if(select)select.value=ref;
 document.getElementById('eventTitle')?.focus();toast('Задача связана с новым событием. Укажи дату и время.');
}

function formatTaskDueDate(value){
 if(!value)return 'Без срока';
 const date=new Date(String(value).slice(0,10)+'T00:00:00');
 if(Number.isNaN(date.getTime()))return 'Дата не указана';
 const today=new Date();today.setHours(0,0,0,0);
 const delta=Math.round((date.getTime()-today.getTime())/86400000);
 if(delta<0)return 'Просрочено · '+date.toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
 if(delta===0)return 'Сегодня';
 if(delta===1)return 'Завтра';
 return date.toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
}
function renderTasks(){
 const host=document.getElementById('taskHubList');
 if(!host)return;
 const search=(document.getElementById('taskHubSearch')?.value||'').trim().toLocaleLowerCase('ru');
 const all=collectTaskHubItems().sort((a,b)=>{
  const ad=a.dueDate||'9999-12-31',bd=b.dueDate||'9999-12-31';
  const rank={urgent:0,important:1,normal:2};
  return ad.localeCompare(bd)||(rank[a.priority]??2)-(rank[b.priority]??2)||a.title.localeCompare(b.title,'ru');
 });
 const active=all.filter(row=>!row.task.done);
 const done=all.filter(row=>row.task.done);
 const visible=all.filter(row=>{
  if(taskHubSelectedRef&&row.taskRef!==taskHubSelectedRef)return false;
  if(taskHubFilter==='active'&&row.task.done)return false;
  if(taskHubFilter==='done'&&!row.task.done)return false;
  return !search||(row.title+' '+row.context).toLocaleLowerCase('ru').includes(search);
 });
 const summary=document.getElementById('taskHubSummary');
 if(summary){if(taskHubSelectedRef){const selected=all.find(row=>row.taskRef===taskHubSelectedRef);summary.innerHTML='<span>Открыта одна задача: '+esc(selected?.title||'Задача')+'</span> <button type="button" class="task-hub-show-all" data-task-show-all>Показать все задачи</button>'}else summary.textContent=active.length+' активных · '+done.length+' выполнено'}
 document.querySelectorAll('[data-task-filter]').forEach(button=>{
  const selected=button.dataset.taskFilter===taskHubFilter;
  button.classList.toggle('active',selected);
  button.setAttribute('aria-pressed',String(selected));
 });
 if(!visible.length){
  host.innerHTML='<div class="task-hub-empty">'+(search?'Ничего не найдено. Попробуй изменить запрос.':taskHubFilter==='done'?'Здесь появятся выполненные задачи.':taskHubFilter==='all'?'Пока нет задач. Добавь первую выше или создай её внутри цели.':'Все задачи выполнены. Можно выдохнуть или добавить следующее дело.')+'</div>';
  return;
 }
 host.innerHTML=visible.map(row=>{
  const attrs='data-task-ref="'+esc(row.taskRef)+'" data-task-source="'+row.source+'"'+(row.index!==undefined?' data-task-index="'+row.index+'"':'')+(row.branchId?' data-task-branch="'+esc(row.branchId)+'"':'')+(row.projectId?' data-task-project="'+esc(row.projectId)+'"':'')+(row.subIndex!==undefined?' data-task-sub="'+row.subIndex+'"':'');
  const due=esc(formatTaskDueDate(row.dueDate)),priority=row.priority==='urgent'?'Срочно':row.priority==='important'?'Важно':'Обычный';
  const editControls='<details class="task-hub-edit"><summary>Изменить</summary><div class="task-hub-edit-fields"><label>Срок<input type="date" '+attrs+' data-task-field="dueDate" value="'+esc(row.dueDate||'')+'"></label><label>Приоритет<select '+attrs+' data-task-field="priority"><option value="normal" '+((row.priority||'normal')==='normal'?'selected':'')+'>Обычный</option><option value="important" '+(row.priority==='important'?'selected':'')+'>Важный</option><option value="urgent" '+(row.priority==='urgent'?'selected':'')+'>Срочный</option></select></label><label>Квадрант<select '+attrs+' data-task-field="navigatorQuadrant"><option value="" '+(!row.task.navigatorQuadrant?'selected':'')+'>Не распределена</option>'+LIFE_NAV_QUADRANTS.map(q=>'<option value="'+q[0]+'" '+(row.task.navigatorQuadrant===q[0]?'selected':'')+'>'+q[1]+'</option>').join('')+'</select></label></div></details>';
  const deleteControl='<button type="button" class="task-hub-plan-event task-hub-delete" data-task-delete="'+esc(row.taskRef)+'" aria-label="Удалить задачу">Удалить</button>';
  const linkedEvents=(state.events||[]).filter(event=>event.relatedTaskRef===row.taskRef||event.relatedTaskArchivedRef===row.taskRef);
  const eventDetails=linkedEvents.length?'<div class="task-hub-detail-events"><b>Связанные события</b>'+linkedEvents.map(event=>'<p>'+esc(event.title||'Событие')+' · '+esc(formatTaskDueDate(event.start||event.date||''))+'</p>').join('')+'</div>':'';
  const steps=row.source==='project'?(row.project?.nextStepSteps||[]):(row.task.steps||row.task.implementationSteps||[]);
  const stepDetails=Array.isArray(steps)&&steps.length?'<div class="task-hub-detail-steps"><b>Шаги по реализации</b><ul>'+steps.map(step=>{const item=typeof step==='string'?{text:step}:step||{};return item.text||item.title?'<li>'+esc(item.text||item.title)+'</li>':''}).join('')+'</ul></div>':'';
  const detailText=String(row.task.note||row.task.description||row.project?.notes||'').trim();
  return '<article class="task-hub-row '+(row.task.done?'is-done':'')+'" data-task-ref="'+esc(row.taskRef)+'"><label class="task-hub-check"><input type="checkbox" '+(row.task.done?'checked':'')+' '+attrs+' aria-label="Отметить задачу выполненной"></label><div class="task-hub-row-content"><button type="button" class="task-hub-title" data-task-detail-toggle aria-expanded="false">'+esc(row.title)+'</button><small class="task-hub-context">'+esc(row.context)+'</small><div class="task-hub-detail" hidden><div class="task-hub-detail-meta"><span>'+due+'</span><span>'+priority+'</span></div>'+(detailText?'<p>'+esc(detailText)+'</p>':'')+eventDetails+stepDetails+editControls+'</div></div><span class="task-hub-state">'+(row.task.done?'Готово':'К выполнению')+'</span><button type="button" class="task-hub-plan-event" data-task-plan-event="'+esc(row.taskRef)+'">＋ Событие</button>'+deleteControl+'</article>' }).join('');
}
document.getElementById('taskHubForm')?.addEventListener('submit',event=>{
 event.preventDefault();
 const input=document.getElementById('taskHubInput');
 const title=input?.value.trim();
 if(!title)return;
 state.quickTasks ||= [];
 const item={id:'qt'+Date.now(),title,done:false,isPinned:false,createdAt:Date.now(),dueDate:document.getElementById('taskHubDueDate')?.value||'',priority:document.getElementById('taskHubPriority')?.value||'normal'};
 state.quickTasks.push(item);
 if(!save()){state.quickTasks=state.quickTasks.filter(task=>task!==item);return}
 input.value='';
 const dueInput=document.getElementById('taskHubDueDate');if(dueInput)dueInput.value='';
 const priorityInput=document.getElementById('taskHubPriority');if(priorityInput)priorityInput.value='normal';
 taskHubFilter='active';
 renderTasks();
 toast('Задача добавлена');
});
document.getElementById('taskHubList')?.addEventListener('change',event=>{
 const control=event.target.closest('[data-task-source]');
 if(!control)return;
 const source=control.dataset.taskSource,index=Number(control.dataset.taskIndex),branch=state.branches?.find(item=>item.id===control.dataset.taskBranch);
 let target=null,project=null,subtask=null;
 if(source==='quick')target=state.quickTasks?.[index];
 if(source==='branch')target=branch?.items?.[index];
 if(source==='project')project=[...(state.projects?.active||[]),...(state.projects?.inDevelopment||[])].find(item=>item.id===control.dataset.taskProject);
 if(source==='subtask'){
  const parent=branch?.items?.[index],subIndex=Number(control.dataset.taskSub);
  if(parent?.subtasks?.[subIndex]!==undefined){
   if(typeof parent.subtasks[subIndex]==='string')parent.subtasks[subIndex]={title:parent.subtasks[subIndex],done:false};
   subtask=parent.subtasks[subIndex];
  }
 }
 if(control.type==='checkbox'){
  if(source==='project'&&project){project.nextStepDone=control.checked;project.nextStepDoneFor=String(project.nextStep||'')}
  else if(source==='subtask'&&subtask)subtask.done=control.checked;
  else if(target)target.done=control.checked;
 }else if(control.dataset.taskField){
  const field=control.dataset.taskField,value=control.value;
  if(source==='project'&&project){if(field==='dueDate')project.nextStepDueDate=value;if(field==='priority')project.nextStepPriority=value;if(field==='navigatorQuadrant')project.nextStepNavigatorQuadrant=value}
  else if(source==='subtask'&&subtask)subtask[field]=value;
  else if(target)target[field]=value;
 }
 if(save()){renderTasks();renderSmartFocus();renderMap();renderProjects()}
});
document.getElementById('taskHubSummary')?.addEventListener('click',event=>{if(!event.target.closest('[data-task-show-all]'))return;taskHubSelectedRef='';taskHubFilter='active';renderTasks()});
document.getElementById('taskHubList')?.addEventListener('click',event=>{
 const detailToggle=event.target.closest('[data-task-detail-toggle]');if(detailToggle){const row=detailToggle.closest('.task-hub-row'),detail=row?.querySelector('.task-hub-detail');if(detail){detail.hidden=!detail.hidden;detailToggle.setAttribute('aria-expanded',String(!detail.hidden));row.classList.toggle('is-expanded',!detail.hidden)}return}
 const remove=event.target.closest('[data-task-delete]');
 if(remove){deleteTaskHubItem(remove.dataset.taskDelete);return}
 const button=event.target.closest('[data-task-plan-event]');if(button)openCalendarForTask(button.dataset.taskPlanEvent);
});
document.getElementById('taskHubSearch')?.addEventListener('input',renderTasks);
document.querySelector('.task-hub-filters')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-task-filter]');
 if(!button||!event.currentTarget.contains(button))return;
 taskHubFilter=button.dataset.taskFilter;
 renderTasks();
});

function renderAll(){renderTasks();renderOverview();renderDailyContext();renderRelationships();renderHealth();renderProjects();renderMap();renderEvents();renderTransactions();renderNotes();renderWishes();renderJournal();renderStats();renderArchive();renderGenealogy();renderInnerCore()}
/* Focus Day creation carries its default quadrant through the existing quick-task modal. */
function openModal(type,branchId,sphereId,origin=''){if(type==='event'){resetCalendarEventForm();goto('calendar');requestAnimationFrame(()=>document.getElementById('eventTitle')?.focus());return}activeModal={type,branchId,sphereId,origin};document.getElementById('modalForm').reset();document.getElementById('modalTitle').textContent=({branch:'Новое направление',task:'Новая задача',quickTask:'Новая задача',event:'Новое событие',transaction:'Новая финансовая запись'}[type]);const dateInput=document.getElementById('modalDate');const dateLabel=document.getElementById('modalDateWrap').querySelector('label');dateInput.type=type==='transaction'?'number':'date';dateInput.placeholder=type==='transaction'?'Сумма в рублях':'';dateLabel.textContent=type==='transaction'?'Сумма в рублях': 'Дата';document.getElementById('modalDateWrap').style.display=['branch','event','transaction'].includes(type)?'grid':'none';if(type==='branch')dateLabel.textContent='Дедлайн цели (необязательно)';const sphereWrap=document.getElementById('modalSphereWrap'),sphereSelect=document.getElementById('modalSphere');if(sphereWrap&&sphereSelect){sphereSelect.innerHTML=LIFE_AREAS.map(a=>'<option value="'+a.id+'">'+a.name+'</option>').join('');sphereWrap.hidden=type!=='branch';sphereWrap.style.display=type==='branch'?'grid':'none';if(sphereId)sphereSelect.value=sphereId;}document.getElementById('modal').classList.add('show')}
function closeModal(){document.getElementById('modal').classList.remove('show');activeModal=null}
document.getElementById('modalCancel').onclick=closeModal;document.getElementById('modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
document.getElementById('modalForm').onsubmit=e=>{
 e.preventDefault();if(!activeModal)return;
 const title=document.getElementById('modalName').value.trim(),detail=document.getElementById('modalDetail').value.trim(),date=document.getElementById('modalDate').value,m=activeModal;
 if(!title){document.getElementById('modalName').focus();return}
 let addedItem=null,collection=null;
 try{
  if(m.type==='branch'){const colors=['#ff4d8d','#a855f7','#f59e0b','#10b981','#3b82f6','#ec4899','#8b5cf6','#f97316'];const branch={id:'b'+Date.now(),n:String(state.branches.length+1).padStart(2,'0'),title,createdAt:Date.now(),deadline:date||null,color:colors[state.branches.length%colors.length],x:600,y:100+state.branches.length*125,items:makeGoalItems(title),sphere:m.sphereId||document.getElementById('modalSphere')?.value||'growth'};state.branches.push(branch);addedItem=branch;collection=state.branches}
  if(m.type==='task'){const b=state.branches.find(x=>x.id===m.branchId);if(b){addedItem={title,note:detail,done:false,subtasks:[]};b.items.push(addedItem);collection=b.items}}
  if(m.type==='quickTask'){state.quickTasks ||= [];const fromFocusDay=m.origin==='focusDay',fromGlobalGoals=m.origin==='globalGoals';addedItem={id:'qt'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),title,note:detail,done:false,isPinned:!fromFocusDay&&!fromGlobalGoals,globalGoal:false,dashboardSection:fromFocusDay?'focusDay':'',createdAt:Date.now(),dueDate:'',priority:fromFocusDay?'urgent':fromGlobalGoals?'important':'normal',navigatorQuadrant:fromFocusDay?'important-urgent':fromGlobalGoals?'important-not-urgent':'',source:'dashboard'};state.quickTasks.push(addedItem);collection=state.quickTasks}
  if(m.type==='event'){addedItem={title,detail,date};state.events.push(addedItem);collection=state.events}
  if(m.type==='transaction'){addedItem={title,kind:detail||'Расход',amount:Number(date)||0,date:new Date().toLocaleDateString('ru-RU')};state.transactions.push(addedItem);collection=state.transactions}
  if(!save()){if(collection&&addedItem){const index=collection.indexOf(addedItem);if(index>=0)collection.splice(index,1)}return}
  closeModal();
  if(m.type==='quickTask'){if(m.origin==='focusDay'){renderSmartFocus();renderTasks();renderLifeNavigator()}else if(m.origin==='globalGoals'){renderWeekAgenda();renderTasks();renderLifeNavigator();renderLifeNavigatorSummary()}toast('Задача добавлена');return}
  renderAll();
 }catch(error){
  if(collection&&addedItem){const index=collection.indexOf(addedItem);if(index>=0)collection.splice(index,1)}
  console.error('LIFE SPACE task creation error',error);
  toast('Не удалось сохранить задачу. Проверь место в хранилище браузера.');
 }
};
document.getElementById('addEvent').onclick=()=>{if(editingEventIndex!==null)resetCalendarEventForm();goto('calendar');document.getElementById('eventTitle').focus()};
const eventAllDayToggle=document.getElementById('eventAllDay'),eventEndField=document.getElementById('eventEndField'),eventStartLabel=document.getElementById('eventStartLabel');
function syncCalendarAllDay(){
 const allDay=!!eventAllDayToggle?.checked,startInput=document.getElementById('eventStart'),endInput=document.getElementById('eventEnd');
 if(startInput)startInput.type=allDay?'date':'datetime-local';
 if(endInput){endInput.required=!allDay;if(allDay)endInput.value=''}
 if(eventEndField)eventEndField.hidden=allDay;
 if(eventStartLabel)eventStartLabel.textContent=allDay?'Дата':'Начало';
}
eventAllDayToggle?.addEventListener('change',syncCalendarAllDay);
syncCalendarAllDay();
function resetCalendarEventForm(){
 const form=document.getElementById('calendarEventForm');form?.reset();
 editingEventIndex=null;
 const heading=document.getElementById('eventFormHeading'),submit=document.getElementById('eventFormSubmit'),cancel=document.getElementById('eventEditCancel');
 if(heading)heading.textContent='Добавить событие';
 if(submit)submit.textContent='Сохранить событие';
 if(cancel)cancel.hidden=true;
 if(eventAllDayToggle)eventAllDayToggle.checked=false;
 syncCalendarAllDay();
 renderEventTaskOptions('');
}
function beginEventEdit(index){
 const event=state.events?.[index];if(!event)return;
 editingEventIndex=index;
 closeEventDetail();
 goto('calendar');
 const title=document.getElementById('eventTitle'),detail=document.getElementById('eventDetail'),startInput=document.getElementById('eventStart'),endInput=document.getElementById('eventEnd');
 const rawStart=String(event.start||event.date||event.startDate||''),rawEnd=String(event.end||event.endDate||'');
 const allDay=!!event.allDay||!rawStart.includes('T');
 if(title)title.value=event.title||'';
 if(detail)detail.value=event.detail||event.description||event.notes||'';
 if(eventAllDayToggle)eventAllDayToggle.checked=allDay;
 syncCalendarAllDay();
 if(startInput)startInput.value=allDay?rawStart.slice(0,10):rawStart.slice(0,16);
 if(endInput)endInput.value=allDay?'':rawEnd.slice(0,16);
 renderEventTaskOptions(event.relatedTaskRef||'');
 const heading=document.getElementById('eventFormHeading'),submit=document.getElementById('eventFormSubmit'),cancel=document.getElementById('eventEditCancel');
 if(heading)heading.textContent='Редактировать событие';
 if(submit)submit.textContent='Сохранить изменения';
 if(cancel)cancel.hidden=false;
 document.getElementById('calendarEventForm')?.scrollIntoView({behavior:'smooth',block:'start'});
 title?.focus({preventScroll:true});
}
document.getElementById('eventEditCancel')?.addEventListener('click',resetCalendarEventForm);
document.getElementById('calendarEventForm').onsubmit=e=>{
 e.preventDefault();
 const title=document.getElementById('eventTitle').value.trim(),detail=document.getElementById('eventDetail').value.trim(),start=document.getElementById('eventStart').value,end=document.getElementById('eventEnd').value,allDay=!!eventAllDayToggle?.checked;
 if(!title||!start||(!allDay&&!end)){toast(allDay?'Заполни название и дату события':'Заполни название, начало и окончание события');return}
 if(!allDay&&new Date(end)<new Date(start)){toast('Окончание не может быть раньше начала');return}
 const relatedTaskRef=document.getElementById('eventRelatedTask')?.value||'',relation=relatedTaskRef?taskRelationForRef(relatedTaskRef):null;
 const previous=editingEventIndex!==null?state.events[editingEventIndex]:null;
 const keepArchivedTaskRelation=!relation&&!relatedTaskRef&&!!previous?.relatedTaskArchived,keepPreviousRelation=(!relation&&previous?.relatedTaskRef&&previous.relatedTaskRef===relatedTaskRef)||keepArchivedTaskRelation;
 const eventItem={...(previous||{}),id:previous?.id||'ev'+Date.now(),title,detail,start:allDay?'':start,end:allDay?'':end,date:start,allDay,target:previous?.target||'local',createdAt:previous?.createdAt||Date.now(),relatedTaskRef:relatedTaskRef||(keepArchivedTaskRelation?null:''),relatedTaskArchived:!!(keepArchivedTaskRelation||(!relation&&previous?.relatedTaskArchived)),relatedTaskArchivedRef:relation?null:(keepArchivedTaskRelation?previous.relatedTaskArchivedRef:null),relatedTaskContext:relation?.row.context||(keepArchivedTaskRelation?previous.relatedTaskContext:'')||'',relatedTaskTitle:relation?.row.title||(keepPreviousRelation?previous.relatedTaskTitle:'')||'',relatedGoalId:relation?.goal?.id||(previous?.relatedGoalArchived&&!relation?null:(keepPreviousRelation?previous.relatedGoalId:''))||'',relatedGoalArchived:!!(previous?.relatedGoalArchived&&!relation),relatedGoalArchivedId:relation?.goal?null:(previous?.relatedGoalArchived?previous.relatedGoalArchivedId:null),relatedGoalContext:relation?.sphereName||(previous?.relatedGoalArchived?previous.relatedGoalContext:'')||'',relatedGoalTitle:relation?.goal?cleanGoalTitle(relation.goal.title):(keepPreviousRelation?previous.relatedGoalTitle:'')||'',relatedProjectId:relation?.project?.id||(keepPreviousRelation?previous.relatedProjectId:'')||'',relatedProjectTitle:relation?.project?.name||(keepPreviousRelation?previous.relatedProjectTitle:'')||'',relatedSphereId:relation?.goal?areaForBranch(relation.goal):(keepPreviousRelation?previous.relatedSphereId:'')||'',relatedSphereName:relation?.sphereName||(keepPreviousRelation?previous.relatedSphereName:'')||''};
 const index=editingEventIndex;
 if(index!==null&&previous)state.events[index]=eventItem;else state.events.push(eventItem);
 if(!save()){
  if(index!==null&&previous)state.events[index]=previous;else state.events=state.events.filter(item=>item!==eventItem);
  return;
 }
 resetCalendarEventForm();renderEventTaskOptions('');renderEvents();toast(index!==null?'Изменения события сохранены':'Событие сохранено');
};
for(const id of ['googleConnect','saveGoogleClient','googleRefresh']){const button=document.getElementById(id);if(button){button.disabled=true;button.title='Синхронизация Google Calendar пока не подключена';}}
const googleStatus=document.getElementById('googleStatus');if(googleStatus)googleStatus.textContent='Доступен локальный календарь';

function openFinanceOperationDialog(){
 const form=document.getElementById('financeForm'),dialog=document.getElementById('financeOperationDialog');
 if(!form||!dialog)return;
 pendingShoppingPurchaseId=null;form.reset();
 document.getElementById('financeType').value='expense';financeOptions();
 document.getElementById('financeDate').value=localISODate();
 document.getElementById('financeTransactionCurrency').value='RUB';
 document.getElementById('financeOperationDialogTitle').textContent='Новая операция';
 lastTransactionCurrency='RUB';transactionRateForDate='';updateTransactionRateInfo();
 if(!dialog.isConnected)document.body.appendChild(dialog);
 if(!dialog.open)dialog.showModal();
 requestAnimationFrame(()=>document.getElementById('financeAmount')?.focus());
}
document.getElementById('addTransaction').onclick=openFinanceOperationDialog;
document.getElementById('dashboardAddTransaction')?.addEventListener('click',openFinanceOperationDialog);
document.getElementById('financeOperationDialogClose')?.addEventListener('click',()=>document.getElementById('financeOperationDialog')?.close());
document.getElementById('financeOperationDialog')?.addEventListener('click',event=>{
 if(event.target===event.currentTarget)event.currentTarget.close();
});
document.getElementById('financeType').onchange=financeOptions;
document.getElementById('financeYear').onchange=()=>{state.uiSettings ||= {};state.uiSettings.financeYear=document.getElementById('financeYear').value;save();renderFinance()};document.getElementById('financeMonth').onchange=()=>{state.uiSettings ||= {};state.uiSettings.financeMonth=document.getElementById('financeMonth').value;save();renderFinance()};

document.getElementById('financeForm').onsubmit=async e=>{
 e.preventDefault();
 const amount=Number(document.getElementById('financeAmount').value),date=document.getElementById('financeDate').value;
 if(!(amount>0)||!date)return;
 const currency=document.getElementById('financeTransactionCurrency').value;
 let rate=0;
 if(currency==='RUB'){
  rate=1;
  transactionRateDate=date;
  transactionRateForDate=date;
 }else{
  if(transactionRateForDate!==date)await refreshOperationDateRate(false);
  rate=currencyRate(currency);
 }
 if(transactionRateForDate!==date||!rate){toast('Нет подтверждённого курса ЦБ на дату операции. Операция не сохранена.');return}
 const transaction={id:'tx'+Date.now(),type:document.getElementById('financeType').value,category:document.getElementById('financeCategory').value,amount,currency,rateToRub:rate,rateDate:transactionRateDate?new Date(transactionRateDate).toLocaleDateString('ru-RU'):'',date,comment:document.getElementById('financeComment').value.trim()};
 state.transactions.push(transaction);
 const previousShoppingList=state.shoppingList.slice();
 if(pendingShoppingPurchaseId)state.shoppingList=state.shoppingList.filter(item=>item.id!==pendingShoppingPurchaseId);
 populateFinanceYearOptions(date.slice(0,4));
 document.getElementById('financeYear').value=date.slice(0,4);
 document.getElementById('financeMonth').value=date.slice(5,7);
 if(!save()){state.transactions=state.transactions.filter(item=>item!==transaction);state.shoppingList=previousShoppingList;return}
 if(pendingShoppingPurchaseId){pendingShoppingPurchaseId=null;save();renderShoppingList()}
 document.getElementById('financeOperationDialog')?.close();
 document.getElementById('financeForm').reset();
 document.getElementById('financeDate').value=localISODate();
 document.getElementById('financeTransactionCurrency').value='RUB';
 lastTransactionCurrency='RUB';transactionRateForDate='';updateTransactionRateInfo();refreshOperationDateRate(false);financeOptions();renderFinance();toast('Операция добавлена');
};
document.getElementById('financeExport').onclick=()=>{const rows=[['Дата','Тип','Категория','Сумма','Валюта','Курс ЦБ (₽ за единицу)','Сумма в RUB','Дата курса','Комментарий'],...(state.transactions||[]).map(t=>[t.date,t.type==='income'?'Доход':'Расход',t.category,t.amount,t.currency||'RUB',t.rateToRub||1,rubValue(t),t.rateDate||'',t.comment||''])];const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='milana-finance.csv';a.click();URL.revokeObjectURL(u)};
document.getElementById('saveNote').onclick=()=>{const input=document.getElementById('noteInput'),text=input.value.trim();if(text){const note={text,date:new Date().toLocaleString('ru-RU')};state.notes.unshift(note);if(!save()){state.notes=state.notes.filter(item=>item!==note);return}input.value='';input.dataset.voiceBase='';renderNotes();toast('Заметка сохранена')}};

/* Voice notebook speech-to-text */
let speechRecognition=null,isListening=false;
const voiceBtn=document.getElementById('voiceToggle'),voiceInput=document.getElementById('noteInput');
function setVoiceUI(on,msg){isListening=on;voiceBtn.textContent=on?'■ Остановить диктовку':'● Начать диктовку';document.getElementById('voiceOrb').classList.toggle('listening',on);document.getElementById('voiceState').textContent=on?'Слушаю тебя…':(msg||'Готова записывать');}
voiceBtn.onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('В этом браузере нет распознавания речи. Попробуй Chrome.');return}if(isListening){speechRecognition?.stop();setVoiceUI(false,'Диктовка остановлена');return}speechRecognition=new SR();speechRecognition.lang='ru-RU';speechRecognition.continuous=true;speechRecognition.interimResults=true;let finalText='';speechRecognition.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t+' ';else interim+=t}voiceInput.value=(voiceInput.dataset.voiceBase||'')+finalText+interim};speechRecognition.onerror=e=>{setVoiceUI(false,'Не удалось распознать речь');document.getElementById('voiceHint').textContent='Проверь разрешение на микрофон и настройки браузера: '+e.error};speechRecognition.onend=()=>{voiceInput.dataset.voiceBase=voiceInput.value.trim()?voiceInput.value.trim()+' ':'';setVoiceUI(false,'Диктовка завершена')};voiceInput.dataset.voiceBase=voiceInput.value.trim()?voiceInput.value.trim()+' ':'';try{speechRecognition.start();setVoiceUI(true)}catch(e){setVoiceUI(false,'Не удалось запустить микрофон')}};
document.getElementById('clearNote').onclick=()=>{voiceInput.value='';voiceInput.dataset.voiceBase='';};

document.body.addEventListener('click',e=>{const trigger=e.target.closest('[data-open-wish]');if(trigger){e.preventDefault();e.stopPropagation();openWishPlan(Number(trigger.dataset.openWish))}});
document.body.addEventListener('click',e=>{const trigger=e.target.closest('[data-open-event]');if(trigger){e.preventDefault();e.stopPropagation();openEventDetail(Number(trigger.dataset.openEvent))}});
document.getElementById('closeEventDetail').onclick=closeEventDetail;document.getElementById('closeEventDetailBottom').onclick=closeEventDetail;document.getElementById('eventDetailOpenTask').onclick=()=>{const ref=activeEventTaskRef;closeEventDetail();if(ref)openTaskByRef(ref)};
document.getElementById('eventDetailEdit').onclick=()=>beginEventEdit(Number(document.getElementById('eventDetailEdit').dataset.eventIndex));document.getElementById('eventDetailModal').addEventListener('click',e=>{if(e.target.id==='eventDetailModal')closeEventDetail()});
document.getElementById('closeWishPlan').onclick=closeWishPlan;
document.getElementById('closeWishPlanBottom').onclick=closeWishPlan;
document.getElementById('wishPlanModal').addEventListener('click',e=>{if(e.target.id==='wishPlanModal')closeWishPlan()});
document.getElementById('wishPlanAddForm').onsubmit=e=>{e.preventDefault();const input=document.getElementById('wishPlanStepInput');addWishPlanStep(input.value);input.value='';input.focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('wishPlanModal').classList.contains('show'))closeWishPlan();if(e.key==='Escape'&&document.getElementById('eventDetailModal').classList.contains('show'))closeEventDetail()});
document.getElementById('addWish').onclick=()=>{const v=document.getElementById('wishInput').value.trim();if(v){state.wishes.push(v);state.wishPlans||={};state.wishPlans[v]=wishStarterSteps(v).map(text=>({text,done:false}));document.getElementById('wishInput').value='';save();renderWishes();renderOverview()}};
document.getElementById('saveJournal').onclick=()=>{const input=document.getElementById('journalInput'),textValue=input.value.trim();if(!textValue){toast('Добавь пару слов о своём состоянии');return}const entry={mood:document.getElementById('moodInput').value,energy:Number(document.getElementById('energyInput').value),text:textValue,date:new Date().toLocaleDateString('ru-RU'),createdAt:Date.now(),wheelScores:{...(state.wheelScores||{})}};state.journal.unshift(entry);if(!save()){state.journal=state.journal.filter(item=>item!==entry);return}input.value='';renderJournal();renderDailyContext();toast('Запись сохранена')};
document.getElementById('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='milana-life-space-backup.json';a.click();URL.revokeObjectURL(u)};
document.getElementById('importBtn').onclick=()=>document.getElementById('fileInput').click();
document.getElementById('fileInput').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  const parsed=JSON.parse(await file.text());
  if(parsed?.type==='LIFE_SPACE_FINANCE_MIGRATION_V1'&&parsed.financeConfig){
   const config=parsed.financeConfig,balances=config.yearlyBalances||{},legacy=config.legacy2026;
   const validRows=rows=>Array.isArray(rows)&&rows.every(row=>row&&typeof row.category==='string'&&Array.isArray(row.months)&&row.months.length===12&&row.months.every(value=>Number.isFinite(Number(value)))&&Number.isFinite(Number(row.total)));
   if(!balances||typeof balances!=='object'||Array.isArray(balances)||Object.entries(balances).some(([year,value])=>!/^\d{4}$/.test(year)||!value||!Number.isFinite(Number(value.openingBalance))||!Number.isFinite(Number(value.income))||!Number.isFinite(Number(value.expense)))||(legacy&&(!validRows(legacy.expenses)||!validRows(legacy.income)))){toast('Файл финансовой миграции повреждён или имеет неверный формат');return}
   const previous=structuredClone(state.financeConfig||{});
   state.financeConfig ||= {};
   state.financeConfig.yearlyBalances={...(state.financeConfig.yearlyBalances||{}),...balances};
   if(legacy)state.financeConfig.legacy2026=legacy;
   if(!save()){state.financeConfig=previous;toast('Не удалось сохранить финансовую историю');return}
   renderFinance();toast('Историческая финансовая сводка восстановлена. Остальные данные не изменены.');return;
  }
  const imported=normalizeState(parsed);
  if(!imported){toast('Файл не похож на резервную копию LIFE SPACE');return}
  if(!confirm('Полный импорт заменит текущие записи LIFE SPACE. Перед продолжением убедись, что у тебя есть свежая резервная копия. Продолжить?'))return;
  const previous=state;
  state=imported;
  populateFinanceYearOptions(state.uiSettings?.financeYear||String(new Date().getFullYear()));
  if(!save()){state=previous;renderAll();return}
  renderAll();renderAboutFields();
  toast('Резервная копия импортирована');
 }catch(err){console.error('LIFE SPACE import error',err);toast('Не удалось прочитать резервную копию')}
 finally{e.target.value=''}
};
if(ensureTaskIds()||vehiclePurchaseMonthFixed)save();
bindLifeNavigator();
renderAll();
if(ONE_PAGE_MODE){
 renderTasks();renderEvents();renderArchive();renderProjects();renderRelationships();renderHealth();renderInnerCore();renderGenealogy();drawMap();renderJournal();
}
activateMapTab(state.uiSettings?.mapTab||'wheel');
if(state.lifeNavigator?.city){const cityField=document.getElementById('lifeWeatherCity');if(cityField)cityField.value=state.lifeNavigator.city;if(Number.isFinite(Number(state.lifeNavigator.latitude))&&Number.isFinite(Number(state.lifeNavigator.longitude)))loadLifeWeather();else resolveLifeWeatherCity(state.lifeNavigator.city).then(loadLifeWeather).catch(error=>console.warn('Saved weather city could not be resolved:',error));}if(state.uiSettings?.financePrivacy)document.getElementById("page-finance").classList.add("privacy-on");document.getElementById("toggleFinancePrivacy").textContent=state.uiSettings?.financePrivacy?"Показать суммы":"Скрыть суммы";
/* About dossier tabs and persistent personal notes */
function embedAboutSections(){
 const host=document.getElementById('aboutExtraPanels');
 const aboutPage=document.getElementById('page-about');
 if(!host||!aboutPage)return;
 if(host.parentElement!==aboutPage)aboutPage.appendChild(host);
 ['projects','relationships','health','inner'].forEach(id=>{
  const page=document.getElementById('page-'+id);
  if(!page||page.dataset.aboutEmbedded==='true')return;
  const panel=document.createElement('div');
  panel.className='about-panel';
  panel.id='about-'+id;
  panel.hidden=true;
  page.classList.remove('page','active');
  page.classList.add('embedded-about-page');
  page.dataset.aboutEmbedded='true';
  panel.appendChild(page);
  host.appendChild(panel);
 });
}

function activateAboutTab(id){
 const button=document.querySelector('#aboutTabs [data-about="'+id+'"]');
 const panel=document.getElementById('about-'+id);
 if(!button||!panel)return false;
 document.querySelectorAll('#aboutTabs [data-about]').forEach(x=>{
  const active=x===button;
  x.classList.toggle('active',active);
  x.setAttribute('aria-selected',String(active));
  x.setAttribute('tabindex',active?'0':'-1');
 });
 if(ONE_PAGE_MODE){
  document.querySelectorAll('#page-about .about-panel').forEach(x=>{x.hidden=false;x.style.display='block';x.classList.toggle('active',x===panel)});
  panel.hidden=false;panel.style.display='block';
  viewState.aboutTab=id;
  if(id==='genealogy')renderGenealogy();
  try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
  panel.scrollIntoView({behavior:'smooth',block:'start'});
  return true;
 }
 document.querySelectorAll('#page-about .about-panel').forEach(x=>{
  const active=x===panel;
  x.classList.toggle('active',active);
  x.hidden=!active;
  x.style.display=active?'block':'none';
 });
 panel.classList.add('active');panel.hidden=false;panel.style.display='block';
 viewState.aboutTab=id;
 button.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
 if(id==='genealogy')renderGenealogy();
 try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
 return true;
}

// Daily context shortcut: open About → Genealogy and scroll to its panel.
document.addEventListener('click', event => {
 const button = event.target?.closest?.('[data-goto="about-genealogy"]');
 if (!button) return;
 event.preventDefault();
 event.stopPropagation();
 goto('about');
 activateAboutTab('genealogy');
 requestAnimationFrame(() => {
  const target = document.getElementById('about-genealogy');
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
 });
}, true);
document.getElementById('aboutTabs')?.addEventListener('click',e=>{
 const button=e.target.closest('button[data-about]');
 if(!button)return;
 e.preventDefault();e.stopPropagation();
 activateAboutTab(button.dataset.about);
});
document.querySelectorAll('#aboutTabs button[data-about]').forEach(button=>{
 button.addEventListener('click',()=>activateAboutTab(button.dataset.about));
});
document.getElementById('aboutTabs')?.addEventListener('keydown',e=>{
 const button=e.target.closest('button[data-about]');
 if(button&&(e.key==='Enter'||e.key===' ')){e.preventDefault();activateAboutTab(button.dataset.about)}
});
const ABOUT_PROFILE_DEFAULTS={};
function renderAboutFields(){
 state.about ||= {};
 let changed=false;
 document.querySelectorAll('[data-about-field]').forEach(el=>{
  const key=el.dataset.aboutField;
  if(state.about[key]===undefined&&ABOUT_PROFILE_DEFAULTS[key]){state.about[key]=ABOUT_PROFILE_DEFAULTS[key];changed=true}
  el.value=state.about[key]??'';
  const commitAboutValue=()=>{state.about||={};state.about[key]=el.value;save()};
  el.oninput=()=>{
   state.about||={};state.about[key]=el.value;
   clearTimeout(el._aboutSaveTimer);
   el._aboutSaveTimer=setTimeout(commitAboutValue,350);
  };
  el.onchange=()=>{clearTimeout(el._aboutSaveTimer);commitAboutValue()};
 });
 if(changed)save();
}
renderAboutFields();
embedAboutSections();if(viewState.aboutTab)activateAboutTab(viewState.aboutTab);
populateFinanceYearOptions(state.uiSettings?.financeYear||String(new Date().getFullYear()));document.getElementById('financeYear').value=state.uiSettings?.financeYear||String(new Date().getFullYear());document.getElementById('financeMonth').value=state.uiSettings?.financeMonth||String(new Date().getMonth()+1).padStart(2,'0');document.getElementById('financeDate').value=localISODate();financeOptions();renderFinance();if(state.uiSettings?.financePrivacy){document.getElementById('page-finance').classList.add('privacy-on');document.getElementById('toggleFinancePrivacy').textContent='Показать суммы'}document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;document.getElementById('financeBaseCurrency').textContent='Итоги в '+financeDisplayCurrency;document.getElementById('savingsCurrencyLabel').textContent=financeDisplayCurrency;lastTransactionCurrency=document.getElementById('financeTransactionCurrency').value;loadCBRRates().then(()=>refreshOperationDateRate(false));
/* Restore the last open section, its scroll position and inner settings after the UI is ready. */
if(viewState.aboutTab){const aboutBtn=document.querySelector('[data-about="'+viewState.aboutTab+'"]');if(aboutBtn)aboutBtn.click()}
const rememberedPage=['projects','relationships','health','inner'].includes(viewState.page)?'about':(document.getElementById('page-'+viewState.page)?viewState.page:(viewState.page==='genealogy'?'about':'overview'));document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+rememberedPage));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===rememberedPage));document.getElementById('crumb').textContent='LIFE SPACE / '+({overview:'ОБЗОР',map:'ЦЕЛИ И БАЛАНС',calendar:'КАЛЕНДАРЬ',finance:'ФИНАНСЫ',notes:'ЗАМЕТКИ',wishes:'ЖЕЛАНИЯ',journal:'ДНЕВНИК',stats:'СТАТИСТИКА',archive:'АРХИВ',about:'ОБО МНЕ',relationships:'ОТНОШЕНИЯ',health:'ЗДОРОВЬЕ',projects:'ПРОЕКТЫ',inner:'ВНУТРЕННЯЯ ОПОРА',genealogy:'РОДОСЛОВНАЯ И ДНК'}[rememberedPage]||rememberedPage).toUpperCase();if(rememberedPage==='map')drawMap();if(viewState.financeDisplayCurrency&&cbrRates[viewState.financeDisplayCurrency]){financeDisplayCurrency=viewState.financeDisplayCurrency;document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;renderFinance()}
/* Header quick actions use the existing LIFE SPACE data model and finance form. */
const headerNotesDialog=document.getElementById('headerNotesDialog');
const headerExpenseDialog=document.getElementById('headerExpenseDialog');
const headerProfileDialog=document.getElementById('headerProfileDialog');
const headerProfileSummary=document.getElementById('headerProfileSummary');
document.getElementById('headerProfileBtn')?.addEventListener('click',()=>{
 if(headerProfileDialog?.open)headerProfileDialog.close();
 goto('about');
});
document.getElementById('headerProfileOpenAbout')?.addEventListener('click',()=>{
 headerProfileDialog?.close();goto('about');
});

// Header shortcuts: date opens the calendar, weather icon opens the Gismeteo forecast.
document.getElementById('smartDateOpen')?.addEventListener('click',()=>goto('calendar'));
const headerWeatherDialog=document.getElementById('headerWeatherDialog');
document.getElementById('smartWeatherOpen')?.addEventListener('click',()=>{
 if(!headerWeatherDialog)return;
 headerWeatherDialog.showModal();
 loadHeaderWeatherForecast();
});
document.querySelectorAll('[data-close-weather-dialog]').forEach(button=>button.addEventListener('click',()=>headerWeatherDialog?.close()));
headerWeatherDialog?.addEventListener('click',event=>{
 if(event.target===headerWeatherDialog)headerWeatherDialog.close();
});
const HEADER_WEATHER_CODES={0:['Ясно','☀️'],1:['Преимущественно ясно','🌤️'],2:['Переменная облачность','⛅'],3:['Облачно','☁️'],45:['Туман','🌫️'],48:['Изморозь, туман','🌫️'],51:['Морось','🌦️'],53:['Морось','🌦️'],55:['Сильная морось','🌧️'],56:['Ледяная морось','🌧️'],57:['Сильная ледяная морось','🌧️'],61:['Небольшой дождь','🌧️'],63:['Дождь','🌧️'],65:['Сильный дождь','🌧️'],66:['Ледяной дождь','🌧️'],67:['Сильный ледяной дождь','🌧️'],71:['Небольшой снег','🌨️'],73:['Снег','❄️'],75:['Сильный снег','❄️'],77:['Снежные зёрна','🌨️'],80:['Кратковременный дождь','🌦️'],81:['Ливень','🌧️'],82:['Сильный ливень','⛈️'],85:['Снегопад','🌨️'],86:['Сильный снегопад','❄️'],95:['Гроза','⛈️'],96:['Гроза с градом','⛈️'],99:['Сильная гроза с градом','⛈️']};
function headerWeatherCode(code){return HEADER_WEATHER_CODES[Number(code)]||['Погодные условия','🌤️']}
async function loadHeaderWeatherForecast(){
 const week=document.getElementById('headerWeatherWeek'),temp=document.getElementById('headerWeatherCurrentTemp'),condition=document.getElementById('headerWeatherCurrentCondition'),icon=document.getElementById('headerWeatherConditionIcon'),details=document.getElementById('headerWeatherCurrentDetails'),updated=document.getElementById('headerWeatherUpdated');
 if(week)week.innerHTML='<p class="muted small">Загружаем прогноз…</p>';
 try{
  const saved=state.lifeNavigator||{};
  const weatherTitle=document.getElementById('headerWeatherTitle');
  if(weatherTitle)weatherTitle.textContent='Погода · '+(saved.city||'Владивосток');
  const lat=saved.latitude!=null&&saved.latitude!==''&&Number.isFinite(Number(saved.latitude))?Number(saved.latitude):43.1155;
  const lon=saved.longitude!=null&&saved.longitude!==''&&Number.isFinite(Number(saved.longitude))?Number(saved.longitude):131.8855;
  const tz=saved.timezone||'Asia/Vladivostok';
  const params=new URLSearchParams({latitude:String(lat),longitude:String(lon),current:'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',forecast_days:'7',timezone:tz,wind_speed_unit:'ms'});
  const response=await fetch('https://api.open-meteo.com/v1/forecast?'+params.toString());if(!response.ok)throw new Error('Погодный сервис недоступен');
  const data=await response.json(),cur=data.current,d=data.daily,[label,symbol]=headerWeatherCode(cur.weather_code);
  if(temp)temp.textContent=Math.round(cur.temperature_2m)+'°C';
  if(condition)condition.textContent=label+' · ощущается как '+Math.round(cur.apparent_temperature)+'°C';
  if(icon)icon.textContent=symbol;
  if(details)details.innerHTML='<div><small>Влажность</small><b>'+Math.round(cur.relative_humidity_2m)+'%</b></div><div><small>Давление</small><b>'+Math.round(cur.pressure_msl)+' гПа</b></div><div><small>Ветер</small><b>'+Math.round(cur.wind_speed_10m)+' м/с</b></div>';
  if(week)week.innerHTML=d.time.map((date,i)=>{const day=new Date(date+'T12:00:00'),name=i===0?'Сегодня':i===1?'Завтра':new Intl.DateTimeFormat('ru-RU',{weekday:'short'}).format(day),[desc,emoji]=headerWeatherCode(d.weather_code[i]),rain=d.precipitation_probability_max?.[i];return '<article class="header-weather-day"><b>'+esc(name)+'</b><time>'+day.toLocaleDateString('ru-RU',{day:'numeric',month:'short'})+'</time><span class="header-weather-day-icon" aria-label="'+esc(desc)+'">'+emoji+'</span><div class="header-weather-day-temps"><strong>'+Math.round(d.temperature_2m_max[i])+'°</strong><span>'+Math.round(d.temperature_2m_min[i])+'°</span></div><small>'+esc(desc)+'</small><small class="header-weather-day-extra">'+(rain==null?'—':'☂ '+rain+'%')+' · '+Math.round(d.wind_speed_10m_max[i])+' м/с</small></article>'}).join('');
  if(updated)updated.textContent='Обновлено: '+new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:tz}).format(new Date());
 }catch(error){if(temp)temp.textContent='Погода временно недоступна';if(condition)condition.textContent='Попробуй обновить окно позже';if(week)week.innerHTML='<p class="muted small">Не удалось загрузить прогноз на неделю. Проверь подключение к интернету.</p>';console.warn('Header weather forecast:',error)}
}


const headerClockDialog=document.getElementById('headerClockDialog');
const headerClockDetail=document.getElementById('headerClockDetail');
const headerClockBoth=document.getElementById('headerClockBoth');
const HEADER_CLOCKS=[{zone:'Asia/Vladivostok',name:'Владивосток',short:'ВЛД',timeId:'headerClockVladivostok'},{zone:'Europe/Moscow',name:'Москва',short:'МСК',timeId:'headerClockMoscow'}];
function headerClockParts(zone){
 const now=new Date();
 const time=new Intl.DateTimeFormat('ru-RU',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
 const date=new Intl.DateTimeFormat('ru-RU',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);
 const offsetLabel=new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(now).find(part=>part.type==='timeZoneName')?.value||'GMT';
 const match=offsetLabel.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
 const offset=match?(match[1]==='-'?-1:1)*(Number(match[2])*60+Number(match[3]||0)):0;
 return {time,date,offsetLabel:offsetLabel.replace('GMT','UTC'),offset};
}
function updateHeaderClocks(){
 HEADER_CLOCKS.forEach(clock=>{const el=document.getElementById(clock.timeId);if(el)el.textContent=headerClockParts(clock.zone).time});
 if(headerClockDialog?.open){const selected=headerClockDialog.dataset.zone||HEADER_CLOCKS[0].zone;showHeaderClockDetail(selected)}
}
function showHeaderClockDetail(zone){
 const clock=HEADER_CLOCKS.find(item=>item.zone===zone)||HEADER_CLOCKS[0],parts=headerClockParts(clock.zone),other=HEADER_CLOCKS.find(item=>item.zone!==clock.zone),otherParts=headerClockParts(other.zone);
 const delta=parts.offset-otherParts.offset,diff=Math.abs(delta)/60,deltaLabel=delta===0?'Одинаковое время':(delta>0?'Опережает':'Отстаёт')+' '+diff+' ч';
 headerClockDialog.dataset.zone=clock.zone;
 document.getElementById('headerClockDialogTitle').textContent=clock.name;
 if(headerClockDetail)headerClockDetail.innerHTML='<b>'+esc(parts.time)+'</b><span>'+esc(parts.date)+'</span><small>'+esc(parts.offsetLabel)+' · '+esc(clock.zone)+'</small>';
 if(headerClockBoth)headerClockBoth.innerHTML=HEADER_CLOCKS.map(item=>{const p=headerClockParts(item.zone);return '<div><small>'+esc(item.name)+'</small><b>'+esc(p.time)+'</b><span>'+esc(p.offsetLabel)+'</span></div>'}).join('')+'<p>'+esc(clock.name+' '+deltaLabel+' по сравнению с '+other.name)+'</p>';
}
document.querySelectorAll('[data-header-clock]').forEach(button=>button.addEventListener('click',()=>{
 const zone=button.dataset.headerClock;showHeaderClockDetail(zone);headerClockDialog?.showModal();
}));
updateHeaderClocks();setInterval(updateHeaderClocks,15000);
const headerNoteDestination=document.getElementById('headerQuickNoteDestination');
const headerWheelSphereWrap=document.getElementById('headerWheelSphereWrap');
const headerWheelSphere=document.getElementById('headerWheelSphere');
if(headerWheelSphere)headerWheelSphere.innerHTML=LIFE_AREAS.map(area=>'<option value="'+esc(area.id)+'">'+esc(area.name)+'</option>').join('');
function updateHeaderNoteDestination(){
 const isWheel=headerNoteDestination?.value==='wheel';
 if(headerWheelSphereWrap)headerWheelSphereWrap.hidden=!isWheel;
 if(headerWheelSphere)headerWheelSphere.required=isWheel;
 const hints={journal:'Мысли дня → Дневник → мысли дня.',event:'Событие дня → Календарь → событие на выбранную дату и время.',business:'Бизнес-идея → Идеи и заметки → бизнес-идеи.',joy:'Что радует → Желания → список радостей.',task:'Что сделать сейчас → Обзор → текущие задачи.',wheel:'Заметка для Колеса жизни → Идеи и заметки → запись с выбранной сферой.'};
 const hint=document.getElementById('headerNoteDestinationHint');if(hint)hint.textContent=hints[headerNoteDestination?.value]||'Выбери раздел, куда сохранить запись.';
}
headerNoteDestination?.addEventListener('change',updateHeaderNoteDestination);
updateHeaderNoteDestination();
document.getElementById('headerNotesBtn')?.addEventListener('click',()=>{
 if(!headerNotesDialog)return;
 updateHeaderNoteDestination();headerNotesDialog.showModal();
 requestAnimationFrame(()=>document.getElementById('headerQuickNoteText')?.focus());
});
document.getElementById('headerExpenseBtn')?.addEventListener('click',()=>{
 if(!headerExpenseDialog)return;
 const source=document.getElementById('financeCategory'),target=document.getElementById('headerQuickExpenseCategory');
 if(source&&target){target.innerHTML=source.innerHTML;target.value=source.value;if(!target.options.length)target.add(new Option('Прочее','Прочее'))}
 document.getElementById('headerQuickExpenseDate').value=localISODate();
 headerExpenseDialog.showModal();
 requestAnimationFrame(()=>document.getElementById('headerQuickExpenseAmount')?.focus());
});
document.querySelectorAll('[data-close-header-dialog]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog')?.close()));
[headerNotesDialog,headerExpenseDialog,headerProfileDialog,headerClockDialog].filter(Boolean).forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()}));
let headerNoteRecognition=null;
document.getElementById('headerNoteVoiceBtn')?.addEventListener('click',()=>{
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition,status=document.getElementById('headerNoteVoiceStatus'),button=document.getElementById('headerNoteVoiceBtn');
 if(!SpeechRecognition){if(status)status.textContent='Голосовой ввод не поддерживается этим браузером';return}
 if(headerNoteRecognition){headerNoteRecognition.stop();headerNoteRecognition=null;return}
 const recognition=new SpeechRecognition();headerNoteRecognition=recognition;recognition.lang='ru-RU';recognition.continuous=true;recognition.interimResults=false;
 if(status)status.textContent='Слушаю… нажми кнопку, чтобы остановить';if(button)button.textContent='■ Остановить запись';
 recognition.onresult=event=>{const input=document.getElementById('headerQuickNoteText'),parts=[];for(let i=event.resultIndex;i<event.results.length;i++)if(event.results[i].isFinal)parts.push(event.results[i][0].transcript.trim());if(parts.length&&input){input.value=(input.value.trim()?input.value.trim()+' ':'')+parts.join(' ');input.dispatchEvent(new Event('input',{bubbles:true}))}};
 recognition.onerror=event=>{if(status)status.textContent=event.error==='not-allowed'?'Разреши доступ к микрофону':'Не удалось распознать речь'};
 recognition.onend=()=>{headerNoteRecognition=null;if(button)button.textContent='🎙 Голосовой ввод';if(status&&status.textContent==='Слушаю… нажми кнопку, чтобы остановить')status.textContent='Голосовой ввод завершён'};
 recognition.start();
});
document.getElementById('headerQuickNoteForm')?.addEventListener('submit',event=>{
 event.preventDefault();
 const input=document.getElementById('headerQuickNoteText'),textValue=input.value.trim(),destination=headerNoteDestination?.value;
 if(!textValue)return;
 const now=Date.now(),date=localISODate();
 if(destination==='journal'){
  state.journal||=[];state.journal.push({id:'j'+now,mood:'Мысли дня',text:textValue,date,createdAt:now});
 }else if(destination==='event'){
  state.events||=[];const current=new Date(),time=String(current.getHours()).padStart(2,'0')+':'+String(current.getMinutes()).padStart(2,'0');
  state.events.push({id:'ev'+now,title:textValue,detail:'',date,start:date+'T'+time,createdAt:now});
 }else if(destination==='business'){
  state.notes||=[];state.notes.push({id:'in'+now,text:textValue,type:'business-idea',date,createdAt:now});
 }else if(destination==='joy'){
  state.wishes||=[];if(!state.wishes.includes(textValue))state.wishes.push(textValue);
 }else if(destination==='task'){
  state.quickTasks||=[];state.quickTasks.push({id:'qt'+now,title:textValue,done:false,createdAt:now,dueDate:date,priority:'normal',focusDay:true});
 }else if(destination==='wheel'){
  const sphereId=headerWheelSphere?.value,area=LIFE_AREAS.find(item=>item.id===sphereId);if(!area){toast('Выбери сферу Колеса жизни');return}
  state.notes||=[];state.notes.push({id:'in'+now,text:textValue,type:'wheel-note',sphereId,sphereName:area.name,date,createdAt:now});
 }else{toast('Выбери, куда сохранить запись');return}
 if(!save())return;
 input.value='';headerNotesDialog?.close();renderAll();toast('Запись сохранена');
});
document.getElementById('headerQuickExpenseForm')?.addEventListener('submit',event=>{
 event.preventDefault();
 const amount=Number(document.getElementById('headerQuickExpenseAmount').value),date=document.getElementById('headerQuickExpenseDate').value;
 if(!(amount>0)||!date)return;
 const type=document.getElementById('financeType'),category=document.getElementById('financeCategory'),currency=document.getElementById('financeTransactionCurrency'),amountField=document.getElementById('financeAmount'),dateField=document.getElementById('financeDate'),comment=document.getElementById('financeComment');
 type.value='expense';
 if(category&&[...category.options].some(option=>option.value===document.getElementById('headerQuickExpenseCategory').value))category.value=document.getElementById('headerQuickExpenseCategory').value;
 amountField.value=String(amount);dateField.value=date;comment.value=document.getElementById('headerQuickExpenseComment').value.trim();currency.value='RUB';lastTransactionCurrency='RUB';
 headerExpenseDialog.close();
 document.getElementById('financeForm').requestSubmit();
});
requestAnimationFrame(()=>restoreScrollForPage(rememberedPage));


/* MY ACTIVITY — personal interests, notes and resource links */
const LIFE_ACTIVITY_ITEMS=[
 {id:'ai-tools',icon:'✦',title:'ИИ и нейросети',caption:'Изучение и эксперименты',description:'Изучаю возможности искусственного интеллекта, пробую новые инструменты и ищу способы применять их в творчестве и повседневных задачах.'},
 {id:'life-space',icon:'▦',title:'LIFE SPACE',caption:'Мой навигатор жизни',description:'Разрабатываю и улучшаю собственный борд MILANA · LIFE SPACE: структуру, интерфейс, функции и удобные способы организовать жизнь.'},
 {id:'processes',icon:'↗',title:'Оптимизация',caption:'Документы и процессы',description:'Упрощаю документы, систематизирую информацию и проектирую более понятные и эффективные процессы.'},
 {id:'ai-art',icon:'◈',title:'ИИ-картины',caption:'Визуальное творчество',description:'Создаю изображения с помощью нейросетей, экспериментирую со стилями, образами и визуальными идеями.'},
 {id:'ai-stories',icon:'✎',title:'ИИ-истории',caption:'Сюжеты и миры',description:'Создаю истории, персонажей и вымышленные миры с помощью ИИ, развиваю сюжеты и художественные концепции.'}
];
function activityStorage(id){
 state.lifeActivities ||= {};
 state.lifeActivities[id] ||= {notes:'',links:[],status:'active'};
 const item=state.lifeActivities[id];
 item.notes=String(item.notes||'');
 item.links=Array.isArray(item.links)?item.links:[];
 item.files=Array.isArray(item.files)?item.files:[];
 if(!['active','inactive','completed'].includes(item.status))item.status='active';
 return item;
}
function activityStatusInfo(status){
 const values={active:{label:'Активен',className:'is-active'},inactive:{label:'Не активен',className:'is-inactive'},completed:{label:'Завершён',className:'is-completed'}};
 return values[status]||values.active;
}
function renderDashboardActivityList(){
 const host=document.getElementById('dashboardActivityList');if(!host)return;
 host.innerHTML=LIFE_ACTIVITY_ITEMS.map(item=>{
  const data=activityStorage(item.id),status=activityStatusInfo(data.status);
  return '<button type="button" class="dashboard-activity-item" data-dashboard-activity="'+item.id+'"><span aria-hidden="true">'+item.icon+'</span><span>'+esc(item.title)+'</span><span class="activity-status-badge '+status.className+'">'+status.label+'</span><span aria-hidden="true">↗</span></button>';
 }).join('');
}
document.getElementById('dashboardActivitiesOpen')?.addEventListener('click',openActivityDialog);
document.getElementById('dashboardActivityList')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-dashboard-activity]');if(!button)return;
 const dialog=document.getElementById('headerActivityDialog');if(dialog&&!dialog.open)openActivityDialog();
 openActivityDetail(button.dataset.dashboardActivity);
});
function activityItems(){
 state.lifeActivities ||= {};
 state.lifeActivities.customCards ||= [];
 return [...LIFE_ACTIVITY_ITEMS,...state.lifeActivities.customCards.filter(item=>item&&item.id&&item.title)];
}
function renderActivityCards(){
 const host=document.getElementById('activityCardGrid');if(!host)return;
 const cards=activityItems().map(item=>{
  const data=activityStorage(item.id),status=activityStatusInfo(data.status);
  return '<button class="activity-tile" type="button" data-activity-open="'+esc(item.id)+'"><span class="activity-tile-icon" aria-hidden="true">'+esc(item.icon||'✎')+'</span><span class="activity-tile-title">'+esc(item.title)+'</span><span class="activity-tile-caption">'+esc(item.caption||'Идея или проект')+'</span><span class="activity-status-badge '+status.className+'">'+status.label+'</span></button>';
 }).join('');
 host.innerHTML=cards+'<button class="activity-tile activity-add-task-tile" type="button" data-activity-add><span class="activity-add-task-plus" aria-hidden="true">＋</span><span class="activity-tile-title">Добавить проект</span><span class="activity-tile-caption">Новая идея или проект</span></button>';
}
let activeActivityId='';
function renderActivityLinks(){
 const host=document.getElementById('activityLinkList');if(!host)return;
 const item=activityStorage(activeActivityId);
 const links=item.links.map((link,index)=>'<div class="activity-link-row"><a href="'+esc(link.url)+'" target="_blank" rel="noopener noreferrer">🔗 '+esc(link.title||link.url)+'</a><button type="button" data-activity-remove-link="'+index+'" aria-label="Удалить ссылку" title="Удалить ссылку">×</button></div>').join('');
 const files=item.files.map((file,index)=>'<div class="activity-link-row"><button type="button" class="activity-file-open" data-activity-open-file="'+index+'">📎 '+esc(file.name)+' <span>'+esc(file.sizeLabel||'Файл')+'</span></button><button type="button" data-activity-remove-file="'+index+'" aria-label="Удалить файл" title="Удалить файл">×</button></div>').join('');
 host.innerHTML=links+files||( '<div class="activity-no-links">Добавь полезные ссылки, материалы или файлы проекта.</div>');
}
function openActivityDetail(id){
 const item=activityItems().find(activity=>activity.id===id);if(!item)return;
 activeActivityId=id;const data=activityStorage(id);
 document.getElementById('activityCardsView').hidden=true;
 document.getElementById('activityDetailView').hidden=false;
 document.getElementById('activityDetailIcon').textContent=item.icon;
 document.getElementById('activityDetailTitle').textContent=item.title;
 document.getElementById('activityDetailSubtitle').textContent=item.caption;
 document.getElementById('activityDetailDescription').textContent=item.description;
 document.getElementById('activityStatusSelect').value=data.status;
 document.getElementById('activityDetailNotes').value=data.notes;
 document.getElementById('activityAssetPanel').hidden=true;
 document.getElementById('activityAssetFile').value='';
 document.getElementById('activityLinkTitle').value='';
 document.getElementById('activityLinkUrl').value='';
 renderActivityLinks();
}
function showActivityCards(){
 activeActivityId='';
 const detail=document.getElementById('activityDetailView'),cards=document.getElementById('activityCardsView');
 if(detail)detail.hidden=true;if(cards)cards.hidden=false;
 renderActivityCards();
}
function openActivityDialog(){
 const dialog=document.getElementById('headerActivityDialog');if(!dialog)return;
 showActivityCards();if(!dialog.open)dialog.showModal();
}
document.getElementById('headerActivityBtn')?.addEventListener('click',openActivityDialog);
document.getElementById('headerActivityDialog')?.addEventListener('click',event=>{
 const dialog=event.currentTarget;
 if(event.target===dialog){dialog.close();return}
 if(event.target.closest('[data-activity-close]')){dialog.close();return}
 const addTask=event.target.closest('[data-activity-add]');
 if(addTask){
  const title=window.prompt('Название новой задачи');
  if(title===null)return;
  const cleanTitle=title.trim();if(!cleanTitle){toast('Введи название задачи');return}
  state.lifeActivities ||= {};state.lifeActivities.customCards ||= [];
  const task={id:'activity-task-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),icon:'＋',title:cleanTitle,caption:'Идея или проект',description:'',status:'active',createdAt:Date.now()};
  state.lifeActivities.customCards.push(task);
  if(save()){renderActivityCards();openActivityDetail(task.id);toast('Задача добавлена')}else{state.lifeActivities.customCards.pop()}
  return;
 }
 const card=event.target.closest('[data-activity-open]');if(card){openActivityDetail(card.dataset.activityOpen);return}
 if(event.target.closest('#activityBack')){showActivityCards();return}
 const remove=event.target.closest('[data-activity-remove-link]');if(remove&&activeActivityId){
  const data=activityStorage(activeActivityId),index=Number(remove.dataset.activityRemoveLink);
  if(Number.isInteger(index)&&index>=0&&index<data.links.length){data.links.splice(index,1);if(save())renderActivityLinks()}
 }
});
document.getElementById('activityStatusSelect')?.addEventListener('change',event=>{
 if(!activeActivityId)return;
 const data=activityStorage(activeActivityId);
 if(!['active','inactive','completed'].includes(event.target.value))return;
 data.status=event.target.value;
 if(save()){renderActivityCards();renderDashboardActivityList();toast('Статус обновлён')}
});
document.getElementById('activitySaveDetails')?.addEventListener('click',()=>{
 if(!activeActivityId)return;
 activityStorage(activeActivityId).notes=document.getElementById('activityDetailNotes').value;
 if(save())toast('Подробности сохранены');
});
document.getElementById('activityAddLinkForm')?.addEventListener('submit',event=>{
 event.preventDefault();if(!activeActivityId)return;
 const title=document.getElementById('activityLinkTitle').value.trim(),raw=document.getElementById('activityLinkUrl').value.trim();
 let url;try{url=new URL(raw)}catch(error){toast('Проверь адрес ссылки');return}
 if(!['http:','https:'].includes(url.protocol)){toast('Можно добавить только веб-ссылку');return}
 const data=activityStorage(activeActivityId);data.links.push({title:title||url.hostname,url:url.href});
 if(save()){document.getElementById('activityLinkTitle').value='';document.getElementById('activityLinkUrl').value='';renderActivityLinks();toast('Ссылка сохранена')}
});
const ACTIVITY_FILES_DB='milana-life-space-activity-files-v1';
function activityFilesDb(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(ACTIVITY_FILES_DB,1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('files'))db.createObjectStore('files',{keyPath:'id'})};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
 });
}
async function storeActivityFile(id,file){
 const db=await activityFilesDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction('files','readwrite');tx.objectStore('files').put({id,blob:file,name:file.name,type:file.type||'application/octet-stream'});
  tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};
 });
}
async function readActivityFile(id){
 const db=await activityFilesDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction('files','readonly'),request=tx.objectStore('files').get(id);
  request.onsuccess=()=>{db.close();resolve(request.result||null)};request.onerror=()=>{db.close();reject(request.error)};
 });
}
async function deleteActivityFile(id){
 const db=await activityFilesDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction('files','readwrite');tx.objectStore('files').delete(id);
  tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};
 });
}
document.getElementById('activityAssetAdd')?.addEventListener('click',()=>{
 const panel=document.getElementById('activityAssetPanel');panel.hidden=!panel.hidden;
 if(!panel.hidden)document.getElementById('activityAssetFile').focus();
});
document.getElementById('activityAssetUpload')?.addEventListener('click',async()=>{
 if(!activeActivityId)return;
 const input=document.getElementById('activityAssetFile'),file=input.files?.[0];if(!file){toast('Выбери файл');return}
 if(file.size>25*1024*1024){toast('Размер файла не должен превышать 25 МБ');return}
 const fileId='activity-file-'+activeActivityId+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 try{
  await storeActivityFile(fileId,file);
  const data=activityStorage(activeActivityId);
  data.files.push({id:fileId,name:file.name,type:file.type||'application/octet-stream',sizeLabel:file.size<1024*1024?Math.max(1,Math.round(file.size/1024))+' КБ':(file.size/1024/1024).toFixed(1)+' МБ'});
  if(save()){input.value='';renderActivityLinks();toast('Файл добавлен к проекту')}else{await deleteActivityFile(fileId)}
 }catch(error){console.error('Не удалось сохранить файл проекта',error);toast('Не удалось сохранить файл')}
});
document.getElementById('activityLinkList')?.addEventListener('click',async event=>{
 const open=event.target.closest('[data-activity-open-file]');
 if(open&&activeActivityId){
  const file=activityStorage(activeActivityId).files[Number(open.dataset.activityOpenFile)];if(!file)return;
  try{const stored=await readActivityFile(file.id);if(!stored?.blob){toast('Файл не найден в хранилище браузера');return}
   const url=URL.createObjectURL(stored.blob),link=document.createElement('a');link.href=url;link.download=stored.name||file.name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }catch(error){console.error(error);toast('Не удалось открыть файл')}
 }
 const remove=event.target.closest('[data-activity-remove-file]');
 if(remove&&activeActivityId){const data=activityStorage(activeActivityId),index=Number(remove.dataset.activityRemoveFile),file=data.files[index];if(file){try{await deleteActivityFile(file.id)}catch(error){console.warn(error)}data.files.splice(index,1);if(save())renderActivityLinks()}}
});
document.getElementById('headerActivityDialog')?.addEventListener('close',showActivityCards);
renderActivityCards();
renderDashboardActivityList();


/* TURNING POINTS: saved event reflections */
const TURNING_POINT_QUESTIONS=[
 'Что изменилось в моей жизни после этого события?',
 'Чему я научилась?',
 'Что я поняла о себе, людях или жизни?',
 'Как изменилось моё мышление, убеждения или взгляд на отношения?',
 'Что этот опыт внёс в мою жизнь — какие качества, знания, навыки или опору?',
 'Чего этот опыт меня лишил или какой ценой дался?',
 'Какие знакомства, знания, события или возможности не произошли бы без этого опыта?',
 'Какие новые люди, места, решения или события появились благодаря этому опыту?',
 'На какие другие сферы жизни он повлиял и как последствия отразились дальше?',
 'Какие выводы я сделала? Какие ценности, границы или критерии выбора стали яснее?',
 'Что я теперь выбираю делать иначе и что не хочу повторять?',
 'Какой смысл я сама могу придать этому опыту сегодня — даже если он был болезненным?'
];
function ensureTurningPointEvents(){
 const needsMigration=state.turningPointSeedVersion!==1;
 if(!Array.isArray(state.turningPointEvents))state.turningPointEvents=[];
 if(needsMigration){
  const seedEvents=[
   ['turning-point-vladivostok','Осталась во Владивостоке',{}],
   ['turning-point-meet-dima','Встретила Диму',{}],
   ['turning-point-dima','Отношения с Димой',{}],
   ['turning-point-live-dima','Захотела жить с Димой',{}],
   ['turning-point-car','Купила машину',{}],
   ['turning-point-georgia','Жила в Грузии',{}],
   ['turning-point-realization','Поняла, что жить с Димой невозможно',{}],
   ['turning-point-sergey','Вызвала Сергея',{}],
   ['turning-point-moscow','Сергей увёз меня на машине в Москву',{}]
  ];
  seedEvents.forEach(([id,title,answers])=>{if(!state.turningPointEvents.some(item=>item&&item.id===id||item&&item.title===title))state.turningPointEvents.push({id,title,createdAt:new Date().toISOString(),answers})});
  if(!Array.isArray(state.turningPointLinks)||state.turningPointLinks.length===0)state.turningPointLinks=[
   {id:'tp-link-1',from:'turning-point-vladivostok',to:'turning-point-meet-dima',label:'в этот период жизни'},
   {id:'tp-link-2',from:'turning-point-meet-dima',to:'turning-point-dima',label:'знакомство переросло в отношения'},
   {id:'tp-link-3',from:'turning-point-dima',to:'turning-point-live-dima',label:'отношения привели к желанию жить вместе'},
   {id:'tp-link-4',from:'turning-point-live-dima',to:'turning-point-car',label:'решение подготовило переезд'},
   {id:'tp-link-5',from:'turning-point-car',to:'turning-point-georgia',label:'машина дала возможность уехать'},
   {id:'tp-link-6',from:'turning-point-georgia',to:'turning-point-realization',label:'совместная жизнь показала, что это невозможно'},
   {id:'tp-link-7',from:'turning-point-realization',to:'turning-point-sergey',label:'после этого вызвала Сергея'},
   {id:'tp-link-8',from:'turning-point-sergey',to:'turning-point-moscow',label:'Сергей увёз меня на этой машине'},
   {id:'tp-link-9',from:'turning-point-dima',to:'turning-point-moscow',label:'финансовая поддержка Димы дала возможность уехать'}
  ];
  state.turningPointSeedVersion=1;
 }
 if(!Array.isArray(state.turningPointLinks))state.turningPointLinks=[];
 state.turningPointEvents=state.turningPointEvents.filter(item=>item&&typeof item==='object').map((item,index)=>({id:String(item.id||('turning-point-'+Date.now().toString(36)+'-'+index)),title:String(item.title||'Поворотное событие'),createdAt:item.createdAt||new Date().toISOString(),answers:item.answers&&typeof item.answers==='object'?item.answers:{}}));
 if(needsMigration)save();
 return state.turningPointEvents;
}
let activeTurningPointId='',turningPointSaveTimer=null;
function getTurningPoint(id){return ensureTurningPointEvents().find(item=>item.id===id)||null}
function renderTurningPointNetwork(){
 const host=document.getElementById('turningPointsNetwork');if(!host)return;
 const events=ensureTurningPointEvents(),links=Array.isArray(state.turningPointLinks)?state.turningPointLinks:[];
 const valid=links.filter(link=>events.some(item=>item.id===link.from)&&events.some(item=>item.id===link.to));
 host.innerHTML=valid.map(link=>{const from=getTurningPoint(link.from),to=getTurningPoint(link.to);return '<div class="turning-point-link"><button type="button" class="turning-point-node" data-turning-open="'+esc(from.id)+'">'+esc(from.title)+'</button><span class="turning-point-link-arrow" aria-hidden="true">→</span><div class="turning-point-link-middle"><small>'+esc(link.label||'связано с')+'</small><button type="button" class="turning-point-link-remove" data-turning-link-delete="'+esc(link.id)+'" aria-label="Удалить связь">×</button></div><button type="button" class="turning-point-node" data-turning-open="'+esc(to.id)+'">'+esc(to.title)+'</button></div>'}).join('')||'<p class="turning-points-empty">Связей пока нет — добавь первую ниже.</p>';
 const from=document.getElementById('turningPointLinkFrom'),to=document.getElementById('turningPointLinkTo');
 if(from&&to){const options=events.map(item=>'<option value="'+esc(item.id)+'">'+esc(item.title)+'</option>').join('');const prevFrom=from.value,prevTo=to.value;from.innerHTML=options;to.innerHTML=options;if(events.some(item=>item.id===prevFrom))from.value=prevFrom;if(events.some(item=>item.id===prevTo))to.value=prevTo;if(events.length>1&&from.value===to.value)to.selectedIndex=1}
}
function renderTurningPointCards(){
 const host=document.getElementById('turningPointsGrid');if(!host)return;
 host.innerHTML=ensureTurningPointEvents().map(item=>{const count=TURNING_POINT_QUESTIONS.filter((_,index)=>String(item.answers[index]||'').trim()).length;return '<button class="turning-point-tile" type="button" data-turning-open="'+esc(item.id)+'"><span class="turning-point-tile-mark" aria-hidden="true">✦</span><b>'+esc(item.title)+'</b><small>'+count+' из '+TURNING_POINT_QUESTIONS.length+' вопросов заполнено</small><span class="turning-point-tile-arrow" aria-hidden="true">↗</span></button>'}).join('')||'<p class="turning-points-empty">Пока нет событий. Добавь первое событие или период.</p>';renderTurningPointNetwork();
}
function showTurningPointCards(){activeTurningPointId='';const cards=document.getElementById('turningPointsCardsView'),detail=document.getElementById('turningPointsDetailView');if(cards)cards.hidden=false;if(detail)detail.hidden=true;renderTurningPointCards()}
function openTurningPointDetail(id){
 const item=getTurningPoint(id);if(!item)return;activeTurningPointId=id;
 document.getElementById('turningPointsCardsView').hidden=true;document.getElementById('turningPointsDetailView').hidden=false;document.getElementById('turningPointsDetailTitle').textContent=item.title;
 document.getElementById('turningPointsQuestionList').innerHTML=TURNING_POINT_QUESTIONS.map((question,index)=>'<label class="turning-point-question"><span><b>'+String(index+1).padStart(2,'0')+'</b>'+esc(question)+'</span><textarea rows="3" maxlength="5000" data-turning-answer="'+index+'" placeholder="Запиши свои наблюдения…">'+esc(item.answers[index]||'')+'</textarea></label>').join('');
}
function openTurningPointsDialog(){const dialog=document.getElementById('turningPointsDialog');if(!dialog)return;showTurningPointCards();if(!dialog.open)dialog.showModal()}
function persistTurningPointAnswers(){
 const item=getTurningPoint(activeTurningPointId);if(!item)return false;
 document.querySelectorAll('#turningPointsQuestionList [data-turning-answer]').forEach(field=>{item.answers[field.dataset.turningAnswer]=field.value});
 if(turningPointSaveTimer){clearTimeout(turningPointSaveTimer);turningPointSaveTimer=null}
 const ok=save();if(ok)renderTurningPointCards();return ok;
}
document.getElementById('headerTurningPointsBtn')?.addEventListener('click',openTurningPointsDialog);
document.getElementById('turningPointsDialog')?.addEventListener('click',event=>{
 const dialog=event.currentTarget;
 if(event.target===dialog){if(!document.getElementById('turningPointsDetailView').hidden)persistTurningPointAnswers();dialog.close();return}
 if(event.target.closest('[data-turning-close]')){if(!document.getElementById('turningPointsDetailView').hidden)persistTurningPointAnswers();dialog.close();return}
 const card=event.target.closest('[data-turning-open]');if(card){openTurningPointDetail(card.dataset.turningOpen);return}
 if(event.target.closest('#turningPointsBack')){persistTurningPointAnswers();showTurningPointCards();return}
 if(event.target.closest('#turningPointsSaveBtn')){if(persistTurningPointAnswers())toast('Выводы сохранены');return}
 if(event.target.closest('#turningPointsDeleteBtn')){
  const item=getTurningPoint(activeTurningPointId);if(!item)return;
  if(!confirm('Удалить событие «'+item.title+'» и его ответы?'))return;
  state.turningPointEvents=ensureTurningPointEvents().filter(entry=>entry.id!==activeTurningPointId);
  if(save()){showTurningPointCards();toast('Событие удалено')}
 }
});
document.getElementById('turningPointsLinkForm')?.addEventListener('submit',event=>{
 event.preventDefault();const from=document.getElementById('turningPointLinkFrom').value,to=document.getElementById('turningPointLinkTo').value,label=document.getElementById('turningPointLinkLabel').value.trim();
 if(!from||!to||from===to){toast('Выбери два разных события');return}
 if(!Array.isArray(state.turningPointLinks))state.turningPointLinks=[];
 const duplicate=state.turningPointLinks.some(link=>link.from===from&&link.to===to&&link.label===label);
 if(duplicate){toast('Такая связь уже есть');return}
 state.turningPointLinks.push({id:'tp-link-'+Date.now().toString(36),from,to,label:label||'связано с'});
 if(save()){document.getElementById('turningPointLinkLabel').value='';renderTurningPointNetwork();toast('Связь добавлена')}
});
document.getElementById('turningPointsDialog')?.addEventListener('click',event=>{
 const remove=event.target.closest('[data-turning-link-delete]');if(!remove)return;
 state.turningPointLinks=(Array.isArray(state.turningPointLinks)?state.turningPointLinks:[]).filter(link=>link.id!==remove.dataset.turningLinkDelete);
 if(save())renderTurningPointNetwork();
});
document.getElementById('turningPointsDialog')?.addEventListener('input',event=>{
 const field=event.target.closest('[data-turning-answer]');if(!field||!activeTurningPointId)return;
 const item=getTurningPoint(activeTurningPointId);if(!item)return;item.answers[field.dataset.turningAnswer]=field.value;
 if(turningPointSaveTimer)clearTimeout(turningPointSaveTimer);
 turningPointSaveTimer=setTimeout(()=>{turningPointSaveTimer=null;save();renderTurningPointCards()},450);
});
document.getElementById('turningPointsAddForm')?.addEventListener('submit',event=>{
 event.preventDefault();const field=document.getElementById('turningPointsNewTitle'),title=field.value.trim();if(!title)return;
 const id='turning-point-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 ensureTurningPointEvents().push({id,title,createdAt:new Date().toISOString(),answers:{}});
 if(save()){field.value='';renderTurningPointCards();toast('Событие добавлено')}
});
document.getElementById('turningPointsDialog')?.addEventListener('close',()=>{if(turningPointSaveTimer){clearTimeout(turningPointSaveTimer);turningPointSaveTimer=null;save()}showTurningPointCards()});
ensureTurningPointEvents();renderTurningPointCards();



/* Global voice input for text fields */
(()=>{
 const selector='textarea,input[type="text"],input:not([type]),input[type="search"],input[type="email"],input[type="url"],input[type="tel"],[contenteditable="true"]';
 let activeRecognition=null,activeField=null,activeButton=null;
 const micButtons=new WeakMap();
 const fieldObservers=new WeakMap();
 const visualViewportRef=window.visualViewport;
 const supported=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
 function placeButton(field,button){
  const rect=field.getBoundingClientRect();
  if(!rect.width||!rect.height||!field.isConnected){button.style.display='none';return}
  const viewportVisible=rect.bottom>0&&rect.top<window.innerHeight&&rect.right>0&&rect.left<window.innerWidth;
  if(!viewportVisible){button.style.display='none';return}
  let parent=field.parentElement;
  while(parent&&parent!==document.body){
   const style=getComputedStyle(parent);
   if(/auto|scroll|hidden|clip/.test(style.overflowY)||/auto|scroll|hidden|clip/.test(style.overflowX)){
    const clip=parent.getBoundingClientRect();
    if(rect.bottom<=clip.top||rect.top>=clip.bottom||rect.right<=clip.left||rect.left>=clip.right){button.style.display='none';return}
   }
   parent=parent.parentElement;
  }
  // Keep the microphone inside the input's own row. An absolutely positioned
  // child scrolls with its field and stays clipped by the same scroll container.
  const layer=field.parentElement||document.body;
  if(button.parentElement!==layer)layer.appendChild(button);
  if(getComputedStyle(layer).position==='static')layer.style.position='relative';
  button.style.display='inline-flex';
  button.style.position='absolute';
  button.style.left='auto';
  button.style.transform='none';
  // Current-task mic: anchor to the row itself, not the input's measured
  // rectangle. Inline positioning now agrees with the CSS and remains centered
  // when the input height or row layout changes.
  const currentTaskRow=field.closest('#operationalFociList .operational-focus-row');
  if(currentTaskRow){
   const removeButton=currentTaskRow.querySelector('[data-operational-focus-remove-id]');
   if(button.parentElement!==currentTaskRow)currentTaskRow.insertBefore(button,removeButton||null);
   button.style.position='static';
   button.style.left='';button.style.right='';button.style.top='';
   button.style.bottom='';button.style.transform='none';
   button.style.order='2';
   return;
  }
  const layerRect=layer.getBoundingClientRect();
  const top=rect.top-layerRect.top+layer.scrollTop-layer.clientTop+(rect.height-18)/2;
  const right=layerRect.right-rect.right+4+layer.scrollLeft-layer.clientLeft;
  button.style.right=Math.round(right)+'px';
  button.style.top=Math.round(top)+'px';
 }
 function positionAll(){document.querySelectorAll('.life-space-voice-mic').forEach(button=>{const field=button._voiceField;if(field)placeButton(field,button)})}
 window.positionVoiceButtons=positionAll;
 function insertText(field,text){
  if(field.isContentEditable){
   field.focus();const selection=window.getSelection();
   if(selection&&selection.rangeCount){const range=selection.getRangeAt(0);range.deleteContents();const node=document.createTextNode(text);range.insertNode(node);range.setStartAfter(node);range.collapse(true);selection.removeAllRanges();selection.addRange(range)}
   else field.append(document.createTextNode(text));
  }else{
   const start=typeof field.selectionStart==='number'?field.selectionStart:field.value.length,end=typeof field.selectionEnd==='number'?field.selectionEnd:start;
   const before=field.value.slice(0,start),after=field.value.slice(end),prefix=before&&!/\s$/.test(before)?' ':'';
   const spoken=text.trim();field.setRangeText(prefix+spoken+' ',start,end,'end');
  }
  field.dispatchEvent(new Event('input',{bubbles:true}));
  field.dispatchEvent(new Event('change',{bubbles:true}));
 }
 function stopVoice(){
  if(activeRecognition){try{activeRecognition.stop()}catch(e){}}
 }
 function toggleVoice(field,button){
  const SR=supported();
  if(!SR){button.title='Распознавание речи не поддерживается этим браузером';button.setAttribute('aria-label',button.title);return}
  if(activeRecognition){if(activeField===field){stopVoice();return}stopVoice()}
  const recognition=new SR();activeRecognition=recognition;activeField=field;activeButton=button;
  recognition.lang='ru-RU';recognition.continuous=true;recognition.interimResults=false;
  button.classList.add('is-listening');button.textContent='■';button.title='Остановить голосовой ввод';button.setAttribute('aria-label',button.title);
  field.classList.add('voice-input-listening');
  recognition.onresult=event=>{for(let i=event.resultIndex;i<event.results.length;i++){if(event.results[i].isFinal)insertText(field,event.results[i][0].transcript)}};
  recognition.onerror=event=>{button.title=event.error==='not-allowed'?'Разреши доступ к микрофону':'Не удалось распознать речь';button.setAttribute('aria-label',button.title)};
  recognition.onend=()=>{button.classList.remove('is-listening');button.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 2.75a3.25 3.25 0 0 0-3.25 3.25v5a3.25 3.25 0 0 0 6.5 0V6A3.25 3.25 0 0 0 12 2.75Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10.5v.5a6.5 6.5 0 0 0 13 0v-.5M12 17.5v3.75m-3 0h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';button.title='Голосовой ввод';button.setAttribute('aria-label','Голосовой ввод');field.classList.remove('voice-input-listening');if(activeRecognition===recognition){activeRecognition=null;activeField=null;activeButton=null}positionAll()};
  try{recognition.start()}catch(e){recognition.onend()}
 }
 function attach(field){
  if(!(field instanceof HTMLElement)||field.hasAttribute('data-voice-native')||field.matches('[type="password"],[type="hidden"],[type="checkbox"],[type="radio"],[type="button"],[type="submit"],[type="reset"],[type="file"],[type="color"],[type="range"]'))return;
  if(micButtons.has(field))return;
  const button=document.createElement('button');button.type='button';button.className='life-space-voice-mic';button.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 2.75a3.25 3.25 0 0 0-3.25 3.25v5a3.25 3.25 0 0 0 6.5 0V6A3.25 3.25 0 0 0 12 2.75Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10.5v.5a6.5 6.5 0 0 0 13 0v-.5M12 17.5v3.75m-3 0h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';button.title='Голосовой ввод';button.setAttribute('aria-label','Голосовой ввод');button._voiceField=field;
  button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();toggleVoice(field,button)});
  document.body.appendChild(button);micButtons.set(field,button);placeButton(field,button);
  if('ResizeObserver' in window){const observer=new ResizeObserver(()=>requestAnimationFrame(()=>placeButton(field,button)));observer.observe(field);fieldObservers.set(field,observer)}
  field.classList.add('life-space-voice-field');
 }
 function scan(root=document){root.querySelectorAll?.(selector).forEach(attach);if(root.matches?.(selector))attach(root)}
 scan();
 new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)scan(node)}))).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('focusin',event=>{if(event.target.matches?.(selector)){attach(event.target);requestAnimationFrame(positionAll)}});
 document.addEventListener('click',()=>requestAnimationFrame(positionAll),true);
 document.addEventListener('scroll',()=>requestAnimationFrame(positionAll),true);window.addEventListener('resize',()=>requestAnimationFrame(positionAll));
 if(visualViewportRef){visualViewportRef.addEventListener('resize',()=>requestAnimationFrame(positionAll));visualViewportRef.addEventListener('scroll',()=>requestAnimationFrame(positionAll))}
 window.addEventListener('orientationchange',()=>setTimeout(positionAll,120));
 // Dialog open/close changes layout and top-layer stacking; reposition on every state change.
 document.addEventListener('toggle',event=>{if(event.target.matches?.('dialog')){requestAnimationFrame(positionAll);requestAnimationFrame(()=>requestAnimationFrame(positionAll))}},true);
 document.querySelectorAll('dialog').forEach(dialog=>{dialog.addEventListener('close',()=>{requestAnimationFrame(positionAll);requestAnimationFrame(()=>requestAnimationFrame(positionAll))});dialog.addEventListener('click',()=>requestAnimationFrame(positionAll),true)});
 new MutationObserver(records=>{if(records.some(record=>record.attributeName==='open'))requestAnimationFrame(positionAll)}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open']});
 requestAnimationFrame(positionAll);
})();


/* Dashboard list scrolling: wheel + unobtrusive arrow controls */
(()=>{
 const rootSelector='#page-overview';
 const listSelector=[
  '#page-overview .smart-focus-list',
  '#page-overview .focus-day-task-list',
  '#page-overview .overview-week-list',
  '#page-overview .focus-day-manual-host',
  '#page-overview #dashboardActivityList',
  '#page-overview #priorityList'
 ].join(',');
 const managed=new WeakMap();
 function isTarget(el){return el instanceof HTMLElement&&el.matches(listSelector)}
 function canScroll(el){return isTarget(el)&&el.scrollHeight>el.clientHeight+6&&el.clientHeight>45}
 function update(el){
  const controls=managed.get(el);if(!controls)return;
  const up=controls.querySelector('[data-list-up]'),down=controls.querySelector('[data-list-down]');
  up.hidden=el.scrollTop<=2;
  down.hidden=el.scrollTop+el.clientHeight>=el.scrollHeight-2;
  controls.hidden=up.hidden&&down.hidden;
 }
 function attach(el){
  if(!isTarget(el)||managed.has(el))return;
  el.classList.add('life-list-scroll-enhanced');
  const controls=document.createElement('div');controls.className='life-list-scroll-arrows';
  const up=document.createElement('button');up.type='button';up.className='life-list-scroll-arrow';up.dataset.listUp='';up.textContent='⌃';up.title='Прокрутить вверх';up.setAttribute('aria-label','Прокрутить список вверх');
  const down=document.createElement('button');down.type='button';down.className='life-list-scroll-arrow';down.dataset.listDown='';down.textContent='⌄';down.title='Прокрутить вниз';down.setAttribute('aria-label','Прокрутить список вниз');
  controls.append(up,down);el.appendChild(controls);managed.set(el,controls);
  up.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();el.scrollBy({top:-Math.max(80,el.clientHeight*.65),behavior:'smooth'})});
  down.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();el.scrollBy({top:Math.max(80,el.clientHeight*.65),behavior:'smooth'})});
  el.addEventListener('scroll',()=>update(el),{passive:true});
  update(el);
 }
 function refresh(el){if(!isTarget(el))return;attach(el);requestAnimationFrame(()=>update(el))}
 function scan(root=document){
  if(root.matches?.(listSelector))refresh(root);
  root.querySelectorAll?.(listSelector).forEach(refresh);
 }
 scan();
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.target instanceof HTMLElement){
    let parent=record.target;
    while(parent&&parent!==document.body){if(isTarget(parent)){refresh(parent);break}parent=parent.parentElement}
   }
   for(const node of record.addedNodes)if(node.nodeType===1)scan(node);
  }
 });
 observer.observe(document.documentElement,{childList:true,subtree:true});
 window.addEventListener('resize',()=>document.querySelectorAll(listSelector).forEach(refresh));
 document.addEventListener('wheel',event=>{
  const list=event.target.closest?.(listSelector);
  if(!list||!canScroll(list))return;
  const atTop=list.scrollTop<=0&&event.deltaY<0;
  const atBottom=list.scrollTop+list.clientHeight>=list.scrollHeight-1&&event.deltaY>0;
  if(!atTop&&!atBottom){event.preventDefault();list.scrollTop+=event.deltaY}
 },{passive:false});
})()
document.getElementById('financeTopControls')&&document.getElementById('financeTopControls').addEventListener('click',function(event){
 const trigger=event.target.closest('[data-finance-dropdown-trigger]');
 if(trigger){
  const dropdown=trigger.closest('.finance-dropdown'),menu=dropdown&&dropdown.querySelector('.finance-dropdown-menu'),open=menu&&!menu.hidden;
  document.querySelectorAll('#financeTopControls .finance-dropdown-menu').forEach(function(item){item.hidden=true;const t=item.closest('.finance-dropdown')&&item.closest('.finance-dropdown').querySelector('[data-finance-dropdown-trigger]');if(t)t.setAttribute('aria-expanded','false')});
  if(menu&&!open){menu.hidden=false;trigger.setAttribute('aria-expanded','true')}
  return;
 }
 const button=event.target.closest('button[data-finance-control]');if(!button)return;
 const kind=button.dataset.financeControl,id=kind==='currency'?'financeDisplayCurrency':kind==='year'?'financeYear':'financeMonth',select=document.getElementById(id);
 if(!select)return;
 if(select.value===button.dataset.value){
  document.querySelectorAll('#financeTopControls .finance-dropdown-menu').forEach(function(menu){menu.hidden=true;const t=menu.closest('.finance-dropdown')&&menu.closest('.finance-dropdown').querySelector('[data-finance-dropdown-trigger]');if(t)t.setAttribute('aria-expanded','false')});
  return;
 }
 select.value=button.dataset.value;select.dispatchEvent(new Event('change',{bubbles:true}));
});
document.addEventListener('click',function(event){
 if(event.target.closest('#financeTopControls'))return;
 document.querySelectorAll('#financeTopControls .finance-dropdown-menu').forEach(function(menu){menu.hidden=true;const t=menu.closest('.finance-dropdown')&&menu.closest('.finance-dropdown').querySelector('[data-finance-dropdown-trigger]');if(t)t.setAttribute('aria-expanded','false')});
});
function financePeriod(){return {year:document.getElementById('financeYear').value,month:document.getElementById('financeMonth').value}}
function financeExpenseCategories(){return state.financeConfig.expenseCategories||FINANCE_EXPENSE_CATEGORIES}function financeIncomeCategories(){return state.financeConfig.incomeCategories||FINANCE_INCOME_CATEGORIES}
function financeCategoryIcon(name){const value=String(name||'').toLowerCase();const rules=[[/продукт|еда|кафе|ресторан/,'🥑'],[/жиль|жкх|дом и быт/,'⌂'],[/транспорт|автомоб|бензин/,'🚗'],[/здоров|аптек|медиц/,'♡'],[/питом|кош|собак/,'🐾'],[/одежд|украшен|уход за собой/,'✿'],[/образован|обучен|развит/,'✎'],[/путешеств|переезд|документ/,'✈'],[/подар|помощ|поддерж/,'♧'],[/работ|бизнес|фриланс|зарплат|доход/,'▤'],[/связь|подпис|банк/,'⌁'],[/техник|оборудован/,'▣'],[/развлеч|хобби/,'✦'],[/налог|штраф|потер/,'◇']];for(const [pattern,icon] of rules)if(pattern.test(value))return icon;return '•'}
function financeOptions(){const type=document.getElementById('financeType').value,arr=type==='income'?financeIncomeCategories():financeExpenseCategories(),sel=document.getElementById('financeCategory'),prev=sel.value;sel.innerHTML=arr.map(x=>`<option value="${esc(x)}">${financeCategoryIcon(x)}　${esc(x)}</option>`).join('');if(arr.includes(prev))sel.value=prev}
/* FINANCE SOURCE HISTORY — imported privately into this browser's local state */
function financeSourceRub(value){return new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:2}).format(Number(value)||0)}
function bindFinanceAnnualRows(host){
 host.querySelectorAll('[data-finance-annual-toggle]').forEach(row=>{
  const toggle=()=>{
   const detail=row.nextElementSibling;if(!detail||!detail.classList.contains('finance-annual-detail'))return;
   const open=!detail.hidden;row.setAttribute('aria-expanded',String(!open));detail.hidden=open;
   const yearButton=row.querySelector('[data-finance-year-toggle]');if(yearButton)yearButton.setAttribute('aria-expanded',String(!open));
   const chevron=row.querySelector('.finance-year-chevron');if(chevron)chevron.textContent=open?'›':'⌄';
  };
  const yearButton=row.querySelector('[data-finance-year-toggle]');
  if(yearButton)yearButton.addEventListener('click',event=>{event.stopPropagation();toggle()});
  row.addEventListener('click',event=>{if(event.target.closest('[data-finance-year-toggle]'))return;toggle()});
  row.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggle()}});
 });
}
function renderFinanceSourceHistory(){
 const host=document.getElementById('financeHistory');if(!host)return;
 const source=state.financeConfig?.sourceHistory;
 if(!source||!Array.isArray(source.years)||!Array.isArray(source.expense)||!Array.isArray(source.income)||!source.summary){
  const yearly=state.financeConfig?.yearlyBalances||{},years=new Set([...Object.keys(yearly).filter(year=>/^\d{4}$/.test(year)),...(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&/^\d{4}-/.test(String(t.date||''))).map(t=>String(t.date).slice(0,4)),...(state.financeConfig?.legacy2026||state.financeConfig?.workbook2026?['2026']:[]),String(new Date().getFullYear()),String(document.getElementById('financeYear')?.value||new Date().getFullYear())]);
  const ordered=[...years].sort((a,b)=>Number(b)-Number(a));
  const rows=ordered.map(year=>{
   const baseline=financeYearBaseline(year),items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-')),income=baseline.income+items.filter(t=>t.type==='income'||t.kind==='Доход').reduce((sum,t)=>sum+rubValue(t),0),expense=baseline.expense+items.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((sum,t)=>sum+rubValue(t),0),closing=baseline.openingBalance+income-expense;
   return '<tr class="finance-annual-row" data-finance-annual-toggle tabindex="0" role="button" aria-expanded="false"><th scope="row"><button type="button" class="finance-year-label finance-year-toggle" data-finance-year-toggle aria-expanded="false">'+esc(year)+'<span class="finance-year-chevron">›</span></button></th><td><div class="finance-year-flow"><span>Доходы <b>'+money(income)+'</b></span><span>Расходы <b>'+money(expense)+'</b></span></div></td><td><b>'+money(closing)+'</b></td></tr><tr class="finance-annual-detail" hidden><td colspan="3">'+renderAnnualDetail({year:Number(year)})+'</td></tr>';
  }).join('');
  host.innerHTML='<div class="finance-year-table-wrap"><table class="data-table finance-annual-summary"><thead><tr><th>Год</th><th>Доходы / расходы</th><th>Остаток</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="muted small finance-source-empty">Для восстановления помесячной истории Excel нажми «Импортировать историю» и выбери JSON из исходного файла.</p>';
  bindFinanceAnnualRows(host);return;
 }
 const years=source.years,monthlyByYear=source.monthlyByYear||{};
 const isCapitalPurchase=item=>['машина','автомобиль','покупка автомобиля'].includes(String(item?.category||'').trim().toLocaleLowerCase('ru-RU'));
 const capitalAnnual=(yearIndex)=>(source.expense||[]).filter(isCapitalPurchase).reduce((sum,item)=>sum+Number(item.values?.[yearIndex]||0),0);
 const capitalMonthly=(data)=>(data.expense||[]).filter(isCapitalPurchase).reduce((months,item)=>months.map((value,index)=>value+Number(item.values?.[index]||0)),Array((data.months||[]).length).fill(0));
 const fmt=value=>Number(value)===0?'—':financeSourceRub(value),fmtMonth=value=>Number(value)===0?'':financeSourceRub(value);
 const noteRow=(id,note,colspan)=>'<tr class="finance-source-note-row" data-source-note="'+id+'" hidden><td colspan="'+colspan+'"><div class="finance-source-note">'+(note?esc(note).replace(/\n/g,'<br>'):'В исходной таблице комментария или уточнения к этой категории нет.')+'</div></td></tr>';
 const annualMonths=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
 const categoryRows=(kind,items,yearIndex,monthly=false,emptyMonths=false)=>{
  const prefix=kind==='Расходы'?'expense':'income',labels=monthly?(monthlyByYear[years[yearIndex]]?.months||[]):annualMonths,emptyCount=emptyMonths?12:0,columns=monthly?labels.length:emptyCount;
  return '<tr class="finance-source-group"><th colspan="'+(columns+2)+'">'+kind+'</th></tr>'+items.map((item,index)=>{
   const id=prefix+'-'+years[yearIndex]+'-'+index,values=item.values||[],amount=monthly?item.total:values[yearIndex];
   const cells=monthly?labels.map((_,monthIndex)=>'<td><button type="button" class="finance-workbook-edit-value" data-source-edit-value="'+prefix+'" data-source-year-index="'+yearIndex+'" data-source-row="'+(prefix==='expense'?(monthly?monthlyByYear[years[yearIndex]].expense:source.expense):(monthly?monthlyByYear[years[yearIndex]].income:source.income)).indexOf(item)+'" data-source-month="'+monthIndex+'">'+fmtMonth(values[monthIndex]||0)+'</button></td>').join(''):emptyMonths?annualMonths.map(()=>'<td></td>').join(''):'';
   return '<tr class="finance-source-category" data-source-cat="'+id+'"><th scope="row"><button type="button" class="finance-source-category-button" aria-expanded="false" data-source-toggle="'+id+'">'+esc(item.category)+'<span class="finance-source-chevron">›</span></button><button type="button" class="finance-workbook-edit-category" data-source-edit-category="'+prefix+'" data-source-year-index="'+yearIndex+'" data-source-monthly="'+(monthly?'1':'0')+'" data-source-row="'+(prefix==='expense'?(monthly?monthlyByYear[years[yearIndex]].expense:source.expense):(monthly?monthlyByYear[years[yearIndex]].income:source.income)).indexOf(item)+'">✎</button></th>'+(monthly||emptyMonths?cells:'')+'<td class="finance-source-value">'+(monthly?fmt(amount||0):'<button type="button" class="finance-workbook-edit-value" data-source-edit-value="'+prefix+'" data-source-year-index="'+yearIndex+'" data-source-row="'+(prefix==='expense'?source.expense:source.income).indexOf(item)+'" data-source-month="annual">'+fmt(amount||0)+'</button>')+'</td></tr>'+noteRow(id,item.note||'',columns+2);
  }).join('');
 };
 const annualTable=(yearIndex,kind,items)=>{
  const expenses=kind==='Расходы',capital=(source.expense||[]).filter(isCapitalPurchase),ordinary=expenses?items.filter(item=>!isCapitalPurchase(item)):items,total=Number(source.summary[expenses?'expense':'income'][yearIndex]||0)-(expenses?capitalAnnual(yearIndex):0),blankMonths=annualMonths.map(()=>'<td></td>').join('');
  return '<div class="finance-year-table-wrap"><div class="finance-workbook-actions"><button type="button" class="btn" data-source-add-category="'+(expenses?'expense':'income')+'" data-source-year-index="'+yearIndex+'">＋ Добавить '+(expenses?'расход':'доход')+'</button></div><table class="data-table finance-source-history finance-source-annual"><thead><tr><th>Категория</th>'+annualMonths.map(month=>'<th>'+month+'</th>').join('')+'<th>Итого за '+years[yearIndex]+'</th></tr></thead><tbody>'+categoryRows(kind,ordinary,yearIndex,false,true)+'<tr class="finance-source-total '+(expenses?'expense-total':'income-total')+'"><th>Итого '+kind.toLowerCase()+'</th>'+blankMonths+'<td><b>'+financeSourceRub(total)+'</b></td></tr>'+(expenses&&capital.length?capitalRows(capital,yearIndex,false,null,true):'')+'</tbody></table></div>';
 };
 const capitalRows=(items,yearIndex,monthly,data,emptyMonths=false)=>{
  if(!items.length)return '';
  const months=data?.months||[],span=monthly?months.length+2:emptyMonths?14:2,rows=items.map((item,index)=>{
   const id='capital-'+years[yearIndex]+'-'+index,values=item.values||[],amount=monthly?values.reduce((sum,value)=>sum+Number(value||0),0):Number(values[yearIndex]||0),cells=monthly?months.map((_,monthIndex)=>'<td>'+fmtMonth(values[monthIndex]||0)+'</td>').join(''):emptyMonths?annualMonths.map(()=>'<td></td>').join(''):'';
   return '<tr class="finance-source-category finance-source-capital" data-source-cat="'+id+'"><th scope="row"><button type="button" class="finance-source-category-button" aria-expanded="false" data-source-toggle="'+id+'">'+esc(item.category)+'<span class="finance-source-chevron">›</span></button></th>'+cells+'<td class="finance-source-value">'+fmt(amount)+'</td></tr>'+noteRow(id,item.note||'',span);
  }).join(''),total=items.reduce((sum,item)=>sum+(monthly?(item.values||[]).reduce((a,v)=>a+Number(v||0),0):Number(item.values?.[yearIndex]||0)),0),blankCells=emptyMonths?annualMonths.map(()=>'<td></td>').join(''):'';
  return '<tr class="finance-source-group finance-source-capital-group"><th colspan="'+span+'">Крупные покупки из накоплений</th></tr>'+rows+'<tr class="finance-source-total capital-total"><th>Использовано из накоплений</th>'+(monthly?months.map((_,monthIndex)=>'<td>'+fmtMonth(items.reduce((sum,item)=>sum+Number(item.values?.[monthIndex]||0),0))+'</td>').join(''):blankCells)+'<td><b>'+financeSourceRub(total)+'</b></td></tr>';
 };
 const monthlyTable=(yearIndex,data)=> {
  const header='<thead><tr><th>Категория</th>'+(data.months||[]).map(label=>'<th>'+esc(label)+'</th>').join('')+'<th>Итого</th></tr></thead>';
  const totalRow=(label,values,total,cls)=>'<tr class="finance-source-total '+cls+'"><th>'+label+'</th>'+(data.months||[]).map((_,i)=>'<td>'+fmtMonth(values?.[i]||0)+'</td>').join('')+'<td><b>'+financeSourceRub(total||0)+'</b></td></tr>';
  const capital=(data.expense||[]).filter(isCapitalPurchase),ordinaryExpense=(data.expense||[]).filter(item=>!isCapitalPurchase(item)),capitalMonths=capitalMonthly(data),adjustedExpenseTotals=(data.expenseTotals||[]).map((value,index)=>Number(value||0)-capitalMonths[index]),adjustedExpenseTotal=Number(data.expenseTotal||0)-capitalMonths.reduce((a,b)=>a+b,0),adjustedBalance=(data.monthlyBalance||[]).map((value,index)=>Number(value||0)+capitalMonths[index]),body=categoryRows('Расходы',ordinaryExpense,yearIndex,true)+totalRow('Итого расходов',adjustedExpenseTotals,adjustedExpenseTotal,'expense-total')+capitalRows(capital,yearIndex,true,data)+categoryRows('Доходы',data.income||[],yearIndex,true)+totalRow('Итого доходов',data.incomeTotals,data.incomeTotal,'income-total')+totalRow('Остаток месяца без крупных покупок',adjustedBalance,adjustedBalance.reduce((a,b)=>a+(Number(b)||0),0),'closing-total');
  return '<div class="finance-year-table-wrap"><div class="finance-workbook-actions"><button type="button" class="btn" data-source-add-category="expense" data-source-year-index="'+yearIndex+'">＋ Добавить расход</button><button type="button" class="btn" data-source-add-category="income" data-source-year-index="'+yearIndex+'">＋ Добавить доход</button></div><table class="data-table finance-source-history finance-source-monthly">'+header+'<tbody>'+body+'</tbody></table></div>';
 };
 const needsMonthly2025=!monthlyByYear['2025'];
 const rows=[...years].map((year,yearIndex)=>({year,yearIndex})).sort((a,b)=>Number(b.year)-Number(a.year)).map(({year,yearIndex})=>{
  const detail=monthlyByYear[String(year)],income=detail?.incomeTotal??Number(source.summary.income[yearIndex]||0),capital=detail?capitalMonthly(detail).reduce((a,b)=>a+b,0):capitalAnnual(yearIndex),expense=(detail?.expenseTotal??Number(source.summary.expense[yearIndex]||0))-capital,opening=Number(source.summary.opening[yearIndex]||0),closing=Number(source.summary.closing[yearIndex]??(opening+income-expense));
  const contents=detail?monthlyTable(yearIndex,detail):annualTable(yearIndex,'Расходы',source.expense)+annualTable(yearIndex,'Доходы',source.income)+'<div class="finance-year-balance"><span>Остаток на начало года</span><b>'+financeSourceRub(opening)+'</b><span>Остаток на конец года</span><b>'+financeSourceRub(closing)+'</b></div>';
  return '<tr class="finance-annual-row" data-finance-annual-toggle tabindex="0" role="button" aria-expanded="false"><th scope="row"><button type="button" class="finance-year-label finance-year-toggle" data-finance-year-toggle aria-expanded="false">'+esc(year)+'<span class="finance-year-chevron">›</span></button></th><td><div class="finance-year-flow"><span>Доходы <b>'+financeSourceRub(income)+'</b></span><span>Расходы <b>'+financeSourceRub(expense)+'</b></span></div></td><td><b>'+financeSourceRub(closing)+'</b></td></tr><tr class="finance-annual-detail" hidden><td colspan="3">'+contents+'</td></tr>';
 }).join('');
 const extraYears=new Set([...Object.keys(state.financeConfig?.yearlyBalances||{}),...(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&/^\d{4}-/.test(String(t.date||''))).map(t=>String(t.date).slice(0,4)),...(state.financeConfig?.legacy2026||state.financeConfig?.workbook2026?['2026']:[]),String(new Date().getFullYear())]);
 const extras=[...extraYears].filter(year=>!years.map(String).includes(String(year))).sort((a,b)=>Number(b)-Number(a)).map(year=>{
  const baseline=financeYearBaseline(year),items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-')),income=baseline.income+items.filter(t=>t.type==='income'||t.kind==='Доход').reduce((sum,t)=>sum+rubValue(t),0),expense=baseline.expense+items.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((sum,t)=>sum+rubValue(t),0),closing=baseline.openingBalance+income-expense;
  return '<tr class="finance-annual-row" data-finance-annual-toggle tabindex="0" role="button" aria-expanded="false"><th scope="row"><button type="button" class="finance-year-label finance-year-toggle" data-finance-year-toggle aria-expanded="false">'+esc(year)+'<span class="finance-year-chevron">›</span></button></th><td><div class="finance-year-flow"><span>Доходы <b>'+money(income)+'</b></span><span>Расходы <b>'+money(expense)+'</b></span></div></td><td><b>'+money(closing)+'</b></td></tr><tr class="finance-annual-detail" hidden><td colspan="3">'+renderAnnualDetail({year:Number(year)})+'</td></tr>';
 }).join('');
 host.innerHTML=(needsMonthly2025?'<div class="finance-source-update-notice">Для помесячной таблицы 2025 года импортируй обновлённый JSON из исходного Excel.</div>':'')+'<div class="finance-year-table-wrap"><table class="data-table finance-annual-summary"><thead><tr><th>Год</th><th>Доходы / расходы</th><th>Остаток</th></tr></thead><tbody>'+extras+rows+'</tbody></table></div>';
 bindFinanceAnnualRows(host);
 host.querySelectorAll('[data-finance-add-category]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.financeAddCategory,items=kind==='expense'?state.financeConfig.workbook2026.expenses:state.financeConfig.workbook2026.income,name=prompt(kind==='expense'?'Название новой статьи расхода':'Название нового источника дохода');
  if(name===null)return;const value=name.trim();if(!value){toast('Название не может быть пустым');return}
  items.push({category:value,months:Array(12).fill(0),total:0});if(!save())return;renderFinanceSourceHistory();
 }));
 host.querySelectorAll('[data-finance-edit-category]').forEach(button=>button.addEventListener('click',()=>{
  const items=button.dataset.financeEditCategory==='expense'?state.financeConfig.workbook2026.expenses:state.financeConfig.workbook2026.income,item=items[Number(button.dataset.financeRow)];if(!item)return;
  const name=prompt('Изменить название статьи',item.category);if(name===null)return;const value=name.trim();if(!value)return;item.category=value;if(!save())return;renderFinanceSourceHistory();
 }));
 host.querySelectorAll('[data-finance-edit-value]').forEach(button=>button.addEventListener('click',()=>{
  const items=button.dataset.financeEditValue==='expense'?state.financeConfig.workbook2026.expenses:state.financeConfig.workbook2026.income,item=items[Number(button.dataset.financeRow)],month=Number(button.dataset.financeMonth);if(!item)return;
  const value=prompt('Сумма за '+['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][month],String(item.months[month]||0));if(value===null)return;const amount=Number(value.replace(',','.'));if(!Number.isFinite(amount)||amount<0){toast('Укажи корректную сумму');return}
  item.months[month]=amount;item.total=item.months.reduce((sum,n)=>sum+Number(n||0),0);const key=button.dataset.financeEditValue==='expense'?'expenseTotal':'incomeTotal';state.financeConfig.workbook2026[key]=(state.financeConfig.workbook2026[button.dataset.financeEditValue==='expense'?'expenses':'income']).reduce((sum,row)=>sum+Number(row.total||0),0);
  const decKey=button.dataset.financeEditValue==='expense'?'decemberExpense':'decemberIncome';state.financeConfig.workbook2026[decKey]=(state.financeConfig.workbook2026[button.dataset.financeEditValue==='expense'?'expenses':'income']).reduce((sum,row)=>sum+Number(row.months[11]||0),0);
  if(!save())return;renderFinance();renderFinanceSourceHistory();
 }));
 host.querySelectorAll('[data-source-edit-category]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.sourceEditCategory,yearIndex=Number(button.dataset.sourceYearIndex),year=String(years[yearIndex]),rowIndex=Number(button.dataset.sourceRow),monthly=button.dataset.sourceMonthly==='1',items=monthly?(kind==='expense'?monthlyByYear[year]?.expense:monthlyByYear[year]?.income):(kind==='expense'?source.expense:source.income),item=items?.[rowIndex];if(!item)return;
  const oldName=item.category,name=prompt('Изменить название категории',oldName);if(name===null)return;const value=name.trim();if(!value)return;item.category=value;
  if(monthly){(kind==='expense'?source.expense:source.income).forEach(row=>{if(financeCategoryKey(row.category)===financeCategoryKey(oldName))row.category=value});}else Object.values(monthlyByYear).forEach(data=>(kind==='expense'?data.expense:data.income||[]).forEach(row=>{if(financeCategoryKey(row.category)===financeCategoryKey(oldName))row.category=value}));
  if(!save())return;renderFinanceSourceHistory();renderFinance();
 }));
 host.querySelectorAll('[data-source-edit-value]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.sourceEditValue,yearIndex=Number(button.dataset.sourceYearIndex),rowIndex=Number(button.dataset.sourceRow),year=String(years[yearIndex]),isMonthly=button.dataset.sourceMonth!=='annual',month=Number(button.dataset.sourceMonth),items=isMonthly?(kind==='expense'?monthlyByYear[year]?.expense:monthlyByYear[year]?.income):(kind==='expense'?source.expense:source.income),item=items?.[rowIndex];if(!item)return;
  const values=item.values||(item.values=[]),label=isMonthly?(monthlyByYear[year]?.months?.[month]||'месяц'):'итог за '+year,initial=isMonthly?values[month]:values[yearIndex],raw=prompt('Сумма · '+label,String(initial??0));if(raw===null)return;const amount=Number(raw.replace(',','.'));if(!Number.isFinite(amount)||amount<0){toast('Укажи корректную сумму');return}
  if(isMonthly)values[month]=amount;else values[yearIndex]=amount;
  item.total=values.reduce((sum,value)=>sum+Number(value||0),0);
  if(isMonthly){const data=monthlyByYear[year],rows=kind==='expense'?data.expense:data.income,totalKey=kind==='expense'?'expenseTotal':'incomeTotal',totalsKey=kind==='expense'?'expenseTotals':'incomeTotals';data[totalKey]=rows.reduce((sum,row)=>sum+(row.values||[]).reduce((a,v)=>a+Number(v||0),0),0);data[totalsKey]=(data.months||[]).map((_,idx)=>rows.reduce((sum,row)=>sum+Number(row.values?.[idx]||0),0));const annualRows=kind==='expense'?source.expense:source.income;annualRows.forEach(annual=>{const monthlyRow=rows.find(row=>financeCategoryKey(row.category)===financeCategoryKey(annual.category));if(monthlyRow)annual.values[yearIndex]=(monthlyRow.values||[]).reduce((sum,value)=>sum+Number(value||0),0)});source.summary[kind][yearIndex]=data[totalKey];source.summary.closing[yearIndex]=Number(source.summary.opening[yearIndex]||0)+Number(source.summary.income[yearIndex]||0)-Number(source.summary.expense[yearIndex]||0);}
  else {source.summary[kind][yearIndex]=(kind==='expense'?source.expense:source.income).reduce((sum,row)=>sum+Number(row.values?.[yearIndex]||0),0);source.summary.closing[yearIndex]=Number(source.summary.opening[yearIndex]||0)+Number(source.summary.income[yearIndex]||0)-Number(source.summary.expense[yearIndex]||0);}
  if(!save())return;renderFinanceSourceHistory();renderFinance();
 }));
 host.querySelectorAll('[data-source-add-category]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.sourceAddCategory,name=prompt(kind==='expense'?'Название новой статьи расхода':'Название нового источника дохода');if(name===null)return;const category=name.trim();if(!category)return;
  const items=kind==='expense'?source.expense:source.income;if(items.some(row=>financeCategoryKey(row.category)===financeCategoryKey(category))){toast('Такая категория уже существует');return}
  items.push({category,values:Array(years.length).fill(0),note:''});
  Object.values(monthlyByYear).forEach(data=>{const target=kind==='expense'?data.expense:data.income;target.push({category,values:Array((data.months||[]).length).fill(0),total:0});});
  if(!save())return;renderFinanceSourceHistory();renderFinance();
 }));
 host.querySelectorAll('[data-source-toggle]').forEach(button=>button.addEventListener('click',()=>{
  const id=button.dataset.sourceToggle,row=host.querySelector('[data-source-note="'+id+'"]'),open=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!open));if(row)row.hidden=open;button.querySelector('.finance-source-chevron').textContent=open?'›':'⌄';
 }));
}
async function importFinanceSourceHistory(file){
 const raw=await file.text(),source=JSON.parse(raw);
 if(source?.type==='LIFE_SPACE_FINANCE_WORKBOOK_2026_V1'){
  const validRows=rows=>Array.isArray(rows)&&rows.every(row=>typeof row.category==='string'&&Array.isArray(row.months)&&row.months.length===12&&row.months.every(value=>Number.isFinite(Number(value)))&&Number.isFinite(Number(row.total)));
  const valid=Number.isFinite(Number(source.opening))&&Number.isFinite(Number(source.incomeTotal))&&Number.isFinite(Number(source.expenseTotal))&&Number.isFinite(Number(source.decemberIncome))&&Number.isFinite(Number(source.decemberExpense))&&validRows(source.expenses)&&validRows(source.income);
  if(!valid)throw new Error('Файл истории 2026 не прошёл проверку структуры');
  const previous=structuredClone(state.financeConfig||{});state.financeConfig ||= {};state.financeConfig.workbook2026=source;
  if(!save()){state.financeConfig=previous;throw new Error('Не удалось сохранить историю Excel в браузере')}
  renderFinance();renderFinanceSourceHistory();renderSavings();toast('История 2026 загружена из Excel');return;
 }
 const validYears=Array.isArray(source.years)&&source.years.length>0&&source.years.every((year,index)=>Number.isInteger(Number(year))&&Number(year)>=2021&&(!index||Number(year)>Number(source.years[index-1])));
 const yearCount=Array.isArray(source.years)?source.years.length:0;
 const validRows=items=>Array.isArray(items)&&items.every(item=>typeof item.category==='string'&&Array.isArray(item.values)&&item.values.length===yearCount&&item.values.every(value=>value===null||Number.isFinite(Number(value))));
 const validSummary=source.summary&&['opening','income','expense','closing'].every(key=>Array.isArray(source.summary[key])&&source.summary[key].length===yearCount&&source.summary[key].every(value=>value===null||Number.isFinite(Number(value))));
 const validMonthly=!source.monthlyByYear||Object.entries(source.monthlyByYear).every(([year,data])=>/^\d{4}$/.test(year)&&Array.isArray(data.months)&&Array.isArray(data.expense)&&Array.isArray(data.income)&&[...data.expense,...data.income].every(item=>typeof item.category==='string'&&Array.isArray(item.values)&&item.values.length===data.months.length&&item.values.every(value=>value===null||Number.isFinite(Number(value)))));
 if(!validYears||!validRows(source.expense)||!validRows(source.income)||!validSummary||!validMonthly)throw new Error('Файл должен содержать годовую историю с 2021 года: строки и итоги должны совпадать по числу лет, а помесячные строки — по числу месяцев.');
 state.financeConfig ||= {};
 state.financeConfig.sourceHistory=source;
 if(!save())throw new Error('Не удалось сохранить историю в браузере');
 renderFinanceSourceHistory();
 toast('История финансов импортирована в этот браузер');
}
document.getElementById('financeHistoryImportBtn')?.addEventListener('click',()=>document.getElementById('financeHistoryImportFile')?.click());
document.getElementById('financeHistoryImportFile')?.addEventListener('change',async event=>{
 const file=event.target.files?.[0];if(!file)return;
 try{await importFinanceSourceHistory(file)}catch(error){console.error(error);toast(error.message||'Не удалось импортировать файл')}
 event.target.value='';
});

function renderAnnualDetail(summary){
 const year=String(summary.year),legacy=state.financeConfig?.workbook2026||state.financeConfig?.legacy2026;
 if(year==='2026'&&legacy&&Array.isArray(legacy.expenses)&&Array.isArray(legacy.income)){
  const months=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
  const renderGroup=(type,items)=>{
   const kind=type==='Расход'?'expense':'income';
   return '<tr class="finance-source-group"><th colspan="14">'+(type==='Расход'?'Расходы':'Доходы')+'</th></tr>'+items.map((item,index)=>'<tr><td><button type="button" class="finance-workbook-edit-category" data-finance-edit-category="'+kind+'" data-finance-row="'+index+'">'+esc(item.category)+' ✎</button></td>'+item.months.map((value,monthIndex)=>'<td><button type="button" class="finance-workbook-edit-value" data-finance-edit-value="'+kind+'" data-finance-row="'+index+'" data-finance-month="'+monthIndex+'">'+(Number(value)?money(value):'')+'</button></td>').join('')+'<td><b>'+money(item.total)+'</b></td></tr>').join('');
  };
  return '<div class="finance-detail-box"><div class="finance-workbook-actions"><button type="button" class="btn" data-finance-add-category="expense">＋ Добавить расход</button><button type="button" class="btn" data-finance-add-category="income">＋ Добавить доход</button></div><div style="overflow:auto"><table class="data-table finance-source-history finance-source-monthly"><thead><tr><th>Тип / категория</th>'+months.map(month=>'<th>'+month+'</th>').join('')+'<th>Итого</th></tr></thead><tbody>'+renderGroup('Расход',legacy.expenses)+renderGroup('Доход',legacy.income)+'</tbody></table></div></div>';
 }
 const items=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'));
 const groups=new Map();
 items.forEach(item=>{
  const income=item.type==='income'||item.kind==='Доход',type=income?'Доход':'Расход',category=String(item.category||'Без категории'),key=type+'|'+category;
  if(!groups.has(key))groups.set(key,{type,category,total:0,months:Array(12).fill(0)});
  const group=groups.get(key),value=rubValue(item),month=Math.max(0,Math.min(11,Number(String(item.date||'').slice(5,7))-1));
  group.total+=value;group.months[month]+=value;
 });
 const rows=[...groups.values()].sort((a,b)=>a.type.localeCompare(b.type,'ru')||b.total-a.total);
 const monthNames=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
 if(!rows.length)return '<div class="finance-detail-box"><b>Годовой итог '+year+'</b><span class="muted small">Нет операций за год.</span></div>';
 return '<div class="finance-detail-box"><b>Детализация '+year+' по операциям</b><div style="overflow:auto"><table><thead><tr><th>Тип</th><th>Категория</th><th>За год</th></tr></thead><tbody>'+rows.map(row=>'<tr><td>'+row.type+'</td><td>'+esc(row.category)+'</td><td>'+money(row.total)+'</td></tr>').join('')+'</tbody></table></div><details class="finance-monthly-details"><summary>Помесячная разбивка</summary><div style="overflow:auto"><table><thead><tr><th>Категория</th>'+monthNames.map(month=>'<th>'+month+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><td>'+esc(row.category)+'</td>'+row.months.map(value=>'<td>'+(value?money(value):'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details></div>';
}
function ensureSavingsPotDetailDialog(){
 let dialog=document.getElementById('savingsPotDetailDialog');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='savingsPotDetailDialog';dialog.className='savings-pot-detail-dialog';
  dialog.setAttribute('aria-labelledby','savingsPotDetailTitle');
  dialog.innerHTML='<section class="savings-pot-detail-card"><button type="button" class="savings-pot-detail-close" aria-label="Закрыть">×</button><div class="eyebrow">НАКОПЛЕНИЯ</div><h2 id="savingsPotDetailTitle"></h2><div class="savings-pot-detail-amount" id="savingsPotDetailAmount"></div></section>';
  document.body.appendChild(dialog);
  dialog.querySelector('.savings-pot-detail-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 }
 if(dialog.parentElement!==document.body)document.body.appendChild(dialog);
 return dialog;
}
function openSavingsPotDetail(potId){
 const pot=(state.financeConfig?.savingsPots||[]).find(item=>String(item.id)===String(potId));
 if(!pot)return;
 const dialog=ensureSavingsPotDetailDialog();
 dialog.querySelector('#savingsPotDetailTitle').textContent=pot.name;
 dialog.querySelector('#savingsPotDetailAmount').textContent=money(pot.balance||0);
 if(!dialog.open)dialog.showModal();
}
document.getElementById('savingsPots')?.addEventListener('click',event=>{
 if(event.target.closest('[data-savings-delete]'))return;
 const card=event.target.closest('[data-savings-open]');if(card)openSavingsPotDetail(card.dataset.savingsOpen);
});
document.getElementById('savingsPots')?.addEventListener('keydown',event=>{
 const card=event.target.closest('[data-savings-open]');if(!card||!['Enter',' '].includes(event.key))return;
 event.preventDefault();openSavingsPotDetail(card.dataset.savingsOpen);
});
function renderSavings(){
 const pots=state.financeConfig.savingsPots||[],sel=document.getElementById('savingsPotSelect'),keep=sel.value;
 sel.innerHTML=pots.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('');if(pots.some(p=>p.id===keep))sel.value=keep;
 const savedTotal=pots.reduce((sum,p)=>sum+Number(p.balance||0),0),savingsTotalNode=document.getElementById('financeSavingsTotal');if(savingsTotalNode)savingsTotalNode.textContent=money(savedTotal);
 document.getElementById('savingsPots').innerHTML=pots.map(p=>'<article class="card finance-savings-pot" data-savings-open="'+esc(p.id)+'" role="button" tabindex="0" aria-label="Открыть копилку '+esc(p.name)+'"><div class="card-title"><h3>'+esc(p.name)+'</h3><button class="finance-delete" data-savings-delete="'+esc(p.id)+'" title="Удалить копилку" aria-label="Удалить копилку">×</button></div><div class="big-number finance-money">'+money(p.balance||0)+'</div></article>').join('');
 document.querySelectorAll('[data-savings-delete]').forEach(b=>b.onclick=()=>{const p=state.financeConfig.savingsPots.find(x=>x.id===b.dataset.savingsDelete);if(!p)return;if(Number(p.balance||0)>0){toast('Сначала верни деньги из копилки');return}if(confirm('Удалить копилку «'+p.name+'»?')){state.financeConfig.savingsPots=state.financeConfig.savingsPots.filter(x=>x.id!==p.id);save();renderSavings()}});
 const moves=state.financeConfig.savingsMoves||[],history=document.getElementById('savingsHistory');
 history.innerHTML='<details class="finance-savings-action finance-savings-history-details"><summary>История перемещений · '+moves.length+'</summary><div class="finance-savings-history-list">'+(moves.length?moves.slice().reverse().slice(0,12).map(m=>'<div class="metric-row"><span>'+esc(m.date)+' · '+esc(m.potName)+' · '+(m.action==='deposit'?'Отложено':'Возвращено')+'</span><b>'+money(m.rubAmount)+'</b></div>').join(''):'<p class="muted small">Пока нет перемещений.</p>')+'</div></details>';
 const year=String(document.getElementById('financeYear').value),baseline=financeYearBaseline(year),opening=baseline.openingBalance,baseIncome=baseline.income,baseExpense=baseline.expense,yearOps=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-')),allFunds=opening+baseIncome-baseExpense+yearOps.reduce((sum,t)=>sum+((t.type==='income'||t.kind==='Доход')?1:-1)*rubValue(t),0),saved=pots.reduce((sum,p)=>sum+Number(p.balance||0),0),free=allFunds-saved;
 document.getElementById('savingsTotalSummary').innerHTML='<details class="finance-savings-action finance-savings-total-details"><summary><span>Все средства</span><strong>'+money(allFunds)+'</strong></summary><div class="savings-total-lines"><div><span>Свободный остаток</span><b>'+money(free)+'</b></div><div><span>Во всех копилках</span><b>'+money(saved)+'</b></div></div></details>';
}
document.getElementById('financeAddPotQuick')?.addEventListener('click',()=>{const name=prompt('Название новой копилки');if(name===null)return;const value=name.trim();if(!value)return;state.financeConfig.savingsPots.push({id:'pot'+Date.now(),name:value,balance:0});if(save()){renderFinance();toast('Копилка создана')}});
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
 const opening=baseline.openingBalance,savingsTotal=(state.financeConfig?.savingsPots||[]).reduce((sum,p)=>sum+Number(p.balance||0),0),balanceYear=String(new Date().getFullYear()),balanceBaseline=financeYearBaseline(balanceYear),balanceOps=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(balanceYear+'-')),totalBalance=balanceBaseline.openingBalance+balanceBaseline.income-balanceBaseline.expense+balanceOps.reduce((sum,t)=>sum+((t.type==='income'||t.kind==='Доход')?1:-1)*rubValue(t),0),freeBalance=totalBalance-savingsTotal;
 if(document.getElementById('financeOpening'))document.getElementById('financeOpening').textContent=money(opening);document.getElementById('financeIncome').textContent=money(income);document.getElementById('financeExpense').textContent=money(expense);document.getElementById('financeTotalBalance').textContent=money(totalBalance);document.getElementById('financeBalance').textContent=money(freeBalance);
 document.getElementById('monthIncome').textContent=money(income);document.getElementById('monthExpense').textContent=money(expense);document.getElementById('monthNet').textContent=money(income-expense);
 document.getElementById('financePeriodLabel').textContent=document.getElementById('financeMonth').selectedOptions[0].text+' '+year;
 document.getElementById('financeMonthHint').textContent=`За весь ${year} год внесено: доходы ${money(yearIncome)}, расходы ${money(yearExpense)}.`;
 const max=Math.max(income,expense,1);document.getElementById('financeExpenseBar').style.width=Math.min(100,expense/max*100)+'%';
 const catTotals={},incomeCatTotals={};items.filter(t=>t.type!=='income'&&t.kind!=='Доход').forEach(t=>catTotals[t.category]=(catTotals[t.category]||0)+rubValue(t));items.filter(t=>t.type==='income'||t.kind==='Доход').forEach(t=>incomeCatTotals[t.category]=(incomeCatTotals[t.category]||0)+rubValue(t));
 const catRoot=document.getElementById('financeCategoryTotals'),catRows=Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);catRoot.innerHTML=catRows.length?catRows.map(([c,v])=>`<div class="finance-cat-row"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join(''):'<span class="muted small">В этом месяце пока нет расходов.</span>';
 const incRoot=document.getElementById('financeIncomeCategoryTotals'),incRows=Object.entries(incomeCatTotals).sort((a,b)=>b[1]-a[1]);incRoot.innerHTML=incRows.length?incRows.map(([c,v])=>`<div class="finance-cat-row"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join(''):'<span class="muted small">В этом месяце пока нет доходов.</span>';
 document.getElementById('financeOperationCount').textContent=items.length+' записей';
 document.getElementById('financeOperations').innerHTML=items.length?items.map(t=>'<tr class="finance-expandable" data-operation-toggle="'+esc(t.id)+'" tabindex="0" role="button" aria-expanded="false"><td>'+esc(transactionDateLabel(t))+'</td><td class="'+(t.type==='income'?'finance-type-income':'finance-type-expense')+'">'+(t.type==='income'?'Доход':'Расход')+'</td><td><button class="finance-expand-toggle" type="button"><span class="chevron">›</span>'+esc(t.category||t.title)+' <span class="finance-row-hint">Подробнее</span></button></td><td>'+(t.comment?'Комментарий':'Открыть детали')+'</td><td><b>'+transactionMoney(t)+'</b><small>≈ '+money(rubValue(t))+'</small></td><td><button class="finance-delete" data-finance-delete="'+esc(t.id)+'" title="Удалить операцию">×</button></td></tr><tr class="finance-detail-row" data-operation-detail="'+esc(t.id)+'" hidden><td colspan="6"><div class="finance-detail-box"><b>Комментарий к операции</b><p>'+esc(t.comment||'Комментарий не добавлен.')+'</p><p>Категория: '+esc(t.category||t.title||'—')+' · Валюта: '+esc(t.currency||'RUB')+' · Курс зафиксирован: '+esc(t.rateDate||'не указан')+'</p>'+(t.fundingSource?'<p>Источник средств: '+esc(t.fundingSource)+'</p>':'')+'<p>Сумма в валюте операции: '+transactionMoney(t)+' · Эквивалент: '+money(rubValue(t))+'</p></div></td></tr>').join(''):'<tr><td colspan="6" class="muted">Операций за выбранный месяц пока нет.</td></tr>';
document.querySelectorAll('[data-operation-toggle]').forEach(row=>{const toggle=()=>{const id=row.dataset.operationToggle,detail=document.querySelector('[data-operation-detail="'+CSS.escape(id)+'"]'),open=row.getAttribute('aria-expanded')==='true';row.setAttribute('aria-expanded',String(!open));detail.hidden=open;row.querySelector('.finance-row-hint').textContent=open?'Подробнее':'Скрыть'};row.addEventListener('click',e=>{if(e.target.closest('[data-finance-delete]'))return;toggle()});row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
document.querySelectorAll('[data-finance-delete]').forEach(b=>b.onclick=()=>{if(confirm('Удалить эту финансовую операцию?')){const previous=state.transactions;state.transactions=previous.filter(t=>t.id!==b.dataset.financeDelete);if(!save()){state.transactions=previous;return}renderFinance()}});
 renderFinanceTopControls();
 renderFinanceSourceHistory();
 renderSavings();
 renderEditableCategories();
 renderDashboardSummary();
}

function renderNotes(){const labels={'business-idea':'Бизнес-идея','wheel-note':'Колесо жизни'};document.getElementById('notesList').innerHTML=state.notes.map((n,i)=>{const label=labels[n.type]||(n.type==='idea'?'Идея':'Заметка'),sphere=n.sphereName?' · '+n.sphereName:'';return `<div class="list-row"><span>${esc(n.text)}<small>${esc(label+sphere+' · '+(n.date||''))}</small></span><button class="delete" data-note="${i}" aria-label="Удалить заметку">×</button></div>`}).join('');document.querySelectorAll('[data-note]').forEach(x=>x.onclick=()=>{state.notes.splice(+x.dataset.note,1);save();renderNotes()});renderDashboardSummary()}
let activeEventTaskRef='',activeEventTrigger=null,editingEventIndex=null;
function openEventDetail(index){
 const event=state.events?.[index];if(!event)return;
 activeEventTrigger=document.querySelector('[data-open-event="'+index+'"]');
 const modal=document.getElementById('eventDetailModal');
 if(modal.parentElement!==document.body)document.body.appendChild(modal);
 document.getElementById('eventDetailTitle').textContent=event.title||'Событие';
 const startValue=event.start||event.date||event.startDate||'',endValue=event.end||event.endDate||'';
 const startDate=smartItemDate(startValue),endDate=smartItemDate(endValue),allDay=!!event.allDay||!String(startValue).includes('T');
 const dateOptions={weekday:'long',day:'numeric',month:'long',year:'numeric'};
 let dateLabel='Дата не указана';
 if(startDate){
  dateLabel=startDate.toLocaleDateString('ru-RU',dateOptions);
  if(allDay)dateLabel+=' · весь день';
  else dateLabel+=' · '+startDate.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
  if(endDate){
   const sameDay=startDate.getFullYear()===endDate.getFullYear()&&startDate.getMonth()===endDate.getMonth()&&startDate.getDate()===endDate.getDate();
   if(sameDay&&!allDay)dateLabel+=' — '+endDate.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
   else dateLabel+=' — '+endDate.toLocaleDateString('ru-RU',dateOptions)+(allDay?'':' · '+endDate.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}));
  }
 }
 document.getElementById('eventDetailDate').textContent='Когда: '+dateLabel;
 document.getElementById('eventDetailDescription').textContent=event.detail||event.description||event.notes||'Подробности не добавлены.';
 const extra=[];if(event.location)extra.push('Место: '+event.location);if(event.reminder)extra.push('Напоминание: '+event.reminder);if(event.target)extra.push('Календарь: '+event.target);
 document.getElementById('eventDetailExtra').textContent=extra.join(' · ');
 const relation=taskRelationForRef(event.relatedTaskRef||''),relationText=taskRelationLabel(event),relationHost=document.getElementById('eventDetailRelation');
 if(relationHost)relationHost.textContent=relationText?'Связь: '+relationText:'';
 activeEventTaskRef=relation?.row&&!event.relatedTaskArchived?event.relatedTaskRef:'';
 const openButton=document.getElementById('eventDetailOpenTask');if(openButton)openButton.hidden=!activeEventTaskRef;
 const editButton=document.getElementById('eventDetailEdit');if(editButton)editButton.dataset.eventIndex=String(index);
 if(!modal.open)modal.showModal();document.body.style.overflow='hidden';
 document.getElementById('closeEventDetail')?.focus();
}
function closeEventDetail(){const modal=document.getElementById('eventDetailModal');if(modal?.open)modal.close();document.body.style.overflow='';const trigger=activeEventTrigger;activeEventTrigger=null;if(trigger?.isConnected)trigger.focus();}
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
function renderJournal(){
 state.journal=Array.isArray(state.journal)?state.journal:[];
 const dateHost=document.getElementById('journalToday'),listHost=document.getElementById('journalList');
 const d=new Date();if(dateHost)dateHost.textContent=d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
 if(listHost)listHost.innerHTML=state.journal.length?state.journal.slice().reverse().map(j=>`<article class="journal-entry"><div class="journal-entry-top"><b>${esc(j.mood||'Запись')}</b><time>${esc(j.date||'')}</time></div><div class="journal-entry-meta">${j.energy?'Энергия: '+esc(j.energy)+'/10':''}</div><p>${esc(j.text||'')}</p></article>`).join(''):'<div class="journal-empty">Пока нет записей. Напиши первую.</div>';
 try{renderWheel()}catch(error){console.error('LIFE SPACE journal wheel render failed',error)}
 try{renderLifeWheelHistory()}catch(error){console.error('LIFE SPACE journal history render failed',error)}
 try{renderDashboardSummary()}catch(error){console.error('LIFE SPACE journal summary render failed',error)}
}
function renderStats(){const total=allItems().length;document.getElementById('statTotal').textContent=total+' задач';document.getElementById('branchStats').innerHTML=state.branches.map(b=>`<div class="metric-row"><span>${esc(b.title)}</span><b>${pct(b)}%</b></div><div class="progress"><i style="width:${pct(b)}%;background:${b.color}"></i></div>`).join('<div style="height:12px"></div>')}
function renderArchive(){
 const goalHost=document.getElementById('archiveGoalsList'),taskHost=document.getElementById('archiveList');
 const goals=(state.branches||[]).filter(branch=>branch.archived||lifeBranchCompleted(branch));
 if(goalHost){
  goalHost.innerHTML=goals.length?goals.map(branch=>{
   const total=(branch.items||[]).reduce((n,item)=>n+1+(item.subtasks||[]).length,0);
   const done=(branch.items||[]).reduce((n,item)=>n+(item.done?1:0)+(item.subtasks||[]).filter(sub=>sub.done).length,0);
   return '<article class="archive-goal-row"><div class="archive-goal-copy"><b>'+esc(goalDisplayTitle(branch.title))+'</b><small>'+(branch.archived?'Перенесена в архив':'Завершена')+' · '+done+' из '+total+' шагов</small></div><div class="archive-goal-actions">'+(branch.archived?'<button type="button" class="btn" data-archive-restore-goal="'+esc(branch.id)+'">Вернуть в активные</button>':'<button type="button" class="btn" data-archive-open-goal="'+esc(branch.id)+'">Открыть карту</button>')+'</div></article>';
  }).join(''):'Пока нет архивированных или завершённых целей.';
  goalHost.querySelectorAll('[data-archive-restore-goal]').forEach(button=>button.onclick=()=>{
   const branch=state.branches.find(item=>item.id===button.dataset.archiveRestoreGoal);if(!branch)return;
   branch.archived=false;save();renderMap();renderOverview();renderArchive();toast('Цель возвращена в активные');
  });
  goalHost.querySelectorAll('[data-archive-open-goal]').forEach(button=>button.onclick=()=>goto('map'));
 }
 const completedSteps=[];
 (state.branches||[]).forEach(branch=>(branch.items||[]).forEach(item=>{
  if(item.done)completedSteps.push({title:item.title||'Задача',context:goalDisplayTitle(branch.title||'Цель')});
  (item.subtasks||[]).forEach(sub=>{if(sub&&typeof sub==='object'&&sub.done)completedSteps.push({title:sub.title||'Подзадача',context:goalDisplayTitle(branch.title||'Цель')+' · '+(item.title||'Задача')})});
 }));
 if(taskHost)taskHost.innerHTML=completedSteps.length?completedSteps.map(item=>'<div class="list-row"><span><b>'+esc(item.title)+'</b><small>'+esc(item.context)+'</small></span><span class="pill">Выполнено</span></div>').join(''):'Здесь появятся отмеченные выполненными задачи и подзадачи.';
}
let genealogyHealthRevealed=false;
function genealogyConfidenceBadge(confidence){
 const badges={confirmed:'<span class="badge badge-confirmed">✅ Подтверждено</span>',genotek:'<span class="badge badge-genotek">🧬 По данным ДНК</span>',unconfirmed:'<span class="badge badge-unconfirmed">⚠️ Требует проверки</span>'};
 return badges[confidence]||badges.unconfirmed;
}
function renderGenealogy(){
 const g=state.genealogy||DEFAULT_GENEALOGY,family=document.getElementById('genealogyFamilyContent');
 if(family){
  const renderPerson=(person,group,index,defaultRole)=>{
   const isString=typeof person==='string';
   const baseName=isString?person:String(person.name||'Без имени');
   const baseRole=!isString&&person.role?person.role:defaultRole;
   const rawId=!isString&&person.id?String(person.id):`${group}-${index}-${baseName}`;
   const personId=rawId.toLowerCase().replace(/[^a-zа-яё0-9]+/gi,'-').replace(/^-|-$/g,'');
   const details=g.personDetails?.[personId]||{};
   const name=String(details.fullName||baseName),role=String(details.relationship||baseRole);
   const badge=isString||group==='unconfirmed'||group==='lazarevBranch'
    ? genealogyConfidenceBadge('unconfirmed')
    : genealogyConfidenceBadge(person.confidence);
   return `<article class="card genealogy-person-card" data-person-id="${esc(personId)}">
    <details>
     <summary>
      <div class="person-head"><h3>${esc(name)}</h3>${badge}</div>
      <div class="person-role">${esc(role)}</div>
      ${!isString&&person.note?`<div class="person-role">${esc(person.note)}</div>`:''}
     </summary>
     <div class="person-details">
      <div class="field"><label>Полное имя</label><input type="text" placeholder="Фамилия, имя, отчество" data-person-field="fullName" value="${esc(details.fullName||name)}"></div>
      <div class="field"><label>Родство / роль</label><input type="text" placeholder="Кем приходится" data-person-field="relationship" value="${esc(details.relationship||role)}"></div>
      <div class="field"><label>Дата рождения</label><input type="text" placeholder="Дата или год" data-person-field="birthDate" value="${esc(details.birthDate||'')}"></div>
      <div class="field"><label>Дата смерти (если применимо)</label><input type="text" placeholder="Дата или год" data-person-field="deathDate" value="${esc(details.deathDate||'')}"></div>
      <div class="field"><label>Годы жизни</label><input type="text" placeholder="Например, 1930–2005" data-person-field="years" value="${esc(details.years||'')}"></div>
      <div class="field"><label>Место рождения</label><input type="text" placeholder="Город, область, страна" data-person-field="birthplace" value="${esc(details.birthplace||'')}"></div>
      <div class="field"><label>Профессия</label><input type="text" placeholder="Кем работал" data-person-field="profession" value="${esc(details.profession||'')}"></div>
      <div class="field"><label>Образование</label><input type="text" placeholder="Учебное заведение, специальность" data-person-field="education" value="${esc(details.education||'')}"></div>
      <div class="field"><label>Источник сведений</label><input type="text" placeholder="Документ, архив, рассказ родственника" data-person-field="source" value="${esc(details.source||'')}"></div>
      <div class="field"><label>Заметки и воспоминания</label><textarea rows="4" placeholder="Факты, истории, семейные сведения" data-person-field="notes">${esc(details.notes||'')}</textarea></div>
      <button class="btn primary" type="button" data-person-save>Сохранить информацию</button>
     </div>
    </details>
   </article>`;
  };
  const groups=[
   ['Я',g.me?[g.me]:[],true,'me','Я'],
   ['Родители',g.parents||[],false,'parents','Родственник'],
   ['Отцовская линия',g.paternal||[],false,'paternal','Родственник'],
   ['Материнская линия',g.maternal||[],false,'maternal','Родственник']
  ];
  family.innerHTML=groups.map(([title,people,isMe,group,role])=>
   `<section class="card genealogy-group ${isMe?'genealogy-me-card':''}"><h2>${esc(title)}</h2>${people.map((person,index)=>renderPerson(person,group,index,role)).join('')}</section>`
  ).join('')+
  `<section class="card genealogy-group"><h2>Требует проверки</h2>${(g.unconfirmed||[]).map((person,index)=>renderPerson(person,'unconfirmed',index,'Требуется уточнение')).join('')}</section>`+
  `<section class="card genealogy-group"><h2>Ветвь Лазаревых</h2>${(g.lazarevBranch||[]).map((person,index)=>renderPerson(person,'lazarevBranch',index,'Требуется уточнение')).join('')}</section>`;
 }
 const dna=g.dna||{},host=document.getElementById('genealogyDnaContent');
 if(host){
  const chips=arr=>(arr||[]).map(x=>'<span class="genealogy-chip">'+esc(x)+'</span>').join('');const percentLabel=value=>value===null||value===undefined||value===''?'Не заполнено':Number(value).toLocaleString('ru-RU')+'%';
  host.innerHTML='<div class="genealogy-dna-summary"><article class="card genealogy-percent-card"><span>Украинское происхождение</span><strong>'+esc(percentLabel(dna.ukrainian))+'</strong><div class="genealogy-meter"><i style="width:'+Math.max(0,Math.min(100,Number(dna.ukrainian)||0))+'%"></i></div></article><article class="card genealogy-percent-card"><span>Армянское происхождение</span><strong>'+esc(percentLabel(dna.armenian))+'</strong><div class="genealogy-meter"><i style="width:'+Math.max(0,Math.min(100,Number(dna.armenian)||0))+'%"></i></div></article><article class="card genealogy-haplo-card"><span>Материнская гаплогруппа</span><strong>'+esc(dna.haplogroup||'—')+'</strong></article></div><section class="card genealogy-group"><h2>География происхождения</h2><p class="muted small">Популяций в сравнении: '+esc(dna.populationsTested||'—')+'</p><h3>Украинские регионы</h3><div class="genealogy-chips">'+chips(dna.regions?.ukrainian)+'</div><h3>Армянские регионы</h3><div class="genealogy-chips">'+chips(dna.regions?.armenian)+'</div></section><section class="card genealogy-group"><h2>Генетические совпадения</h2>'+(dna.matches||[]).map(m=>'<div class="genealogy-match"><div><b>'+esc(m.name)+'</b><small>'+esc(m.relation)+'</small></div><span>'+esc(m.note||'')+'</span></div>').join('')+'</section>';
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
  ideasHost.innerHTML='<form class="inner-idea-form" id="innerIdeaForm"><input id="innerIdeaInput" maxlength="240" required placeholder="Записать новую идею…" aria-label="Новая идея"><button class="btn primary" type="submit">＋ Добавить</button></form><div class="inner-ideas-list">'+(ideas.length?ideas.map(idea=>'<article class="inner-idea-item" data-idea-id="'+esc(idea.id)+'"><span class="inner-idea-text">'+esc(idea.text)+'</span><span class="idea-status-badge '+(idea.status==='Превращена в проект'?'converted':idea.status==='Проект'?'project':idea.status==='Отложено'?'deferred':'idea')+'">'+esc(idea.status)+'</span>'+(idea.status==='Превращена в проект'?'<span class="idea-converted-label">Уже в проектах</span>':'<button type="button" class="btn inner-idea-project" data-idea-to-project="'+esc(idea.id)+'">🚀 Превратить в проект</button>')+'<select class="inner-idea-status" data-idea-status="'+esc(idea.id)+'" aria-label="Статус идеи"><option'+(idea.status==='Идея'?' selected':'')+'>Идея</option><option'+(idea.status==='Проект'?' selected':'')+'>Проект</option><option'+(idea.status==='Отложено'?' selected':'')+'>Отложено</option><option'+(idea.status==='Превращена в проект'?' selected':'')+'>Превращена в проект</option></select><button type="button" class="inner-idea-delete" data-idea-delete="'+esc(idea.id)+'" aria-label="Удалить идею">×</button></article>').join(''):'<p class="inner-ideas-empty">Банк пока пуст. Добавь сюда мысль, к которой захочется вернуться.</p>')+'</div>';
  const form=document.getElementById('innerIdeaForm');
  form?.addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('innerIdeaInput'),value=input?.value.trim();if(!value)return;state.innerCore ||= structuredClone(DEFAULT_INNER_CORE);state.innerCore.ideasBank ||= [];state.innerCore.ideasBank.unshift({id:'idea-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),text:value,status:'Идея'});save();renderInnerCore();document.getElementById('innerIdeaInput')?.focus()});
  ideasHost.querySelectorAll('[data-idea-delete]').forEach(button=>button.addEventListener('click',()=>{state.innerCore.ideasBank=(state.innerCore.ideasBank||[]).filter(x=>x.id!==button.dataset.ideaDelete);save();renderInnerCore()}));
  ideasHost.querySelectorAll('[data-idea-status]').forEach(select=>select.addEventListener('change',()=>{const idea=state.innerCore.ideasBank.find(x=>x.id===select.dataset.ideaStatus);if(!idea)return;idea.status=select.value;save();renderInnerCore()}));
  ideasHost.querySelectorAll('[data-idea-to-project]').forEach(button=>button.addEventListener('click',()=>openProjectFromIdea(button.dataset.ideaToProject)));
 }
}
function activateInnerTab(id){
 if(!['code','energy','ideas'].includes(id))return;
 document.querySelectorAll('#innerTabs [data-inner-tab]').forEach(button=>{const active=button.dataset.innerTab===id;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active))});
 document.querySelectorAll('#page-inner .inner-panel').forEach(panel=>{const active=panel.id==='inner-panel-'+id;panel.classList.toggle('active',active);panel.hidden=!active});
}

// ==========================================
// RELATIONSHIPS · private personal workspace
// ==========================================
let activeRelationshipTab = 'partner';
const relationshipPrivateVisibility = { sexuality: false, archive: false };

function renderRelationships() {
 const host = document.getElementById('page-relationships');
 if (!host) return;
 const data = state.relationships || (state.relationships = structuredClone(DEFAULT_RELATIONSHIPS));
 renderIpppChecklist();
 const fillList = (items, icon, className) => (Array.isArray(items) ? items : []).map(item =>
  `<li><span class="relationship-list-icon" aria-hidden="true">${icon}</span><span>${esc(item)}</span></li>`
 ).join('');
 const partner = document.getElementById('relationshipPartnerList');
 if (partner) partner.innerHTML = fillList(data.idealPartner, '✓', '');
 const needs = document.getElementById('relationshipNeedsList');
 if (needs) needs.innerHTML = fillList(data.myNeeds, '♡', '');
 const boundaries = document.getElementById('relationshipBoundaries');
 if (boundaries) {
  const groups = [
   {key:'red',title:'🔴 Красные',className:'boundary-red'},
   {key:'yellow',title:'🟡 Жёлтые',className:'boundary-yellow'},
   {key:'green',title:'🟢 Зелёные',className:'boundary-green'}
  ];
  boundaries.innerHTML = groups.map(group => `
   <article class="boundary-card ${group.className}">
    <h2>${group.title}</h2>
    <ul>${(Array.isArray(data.boundaries?.[group.key]) ? data.boundaries[group.key] : []).map(item => `<li>${esc(item)}</li>`).join('')}</ul>
   </article>`).join('');
 }
 const rules = document.getElementById('relationshipRulesList');
 if (rules) rules.innerHTML = (Array.isArray(data.myRules) ? data.myRules : []).map(item => `<li>${esc(item)}</li>`).join('');
 const sexuality = document.getElementById('relationshipSexualityContent');
 if (sexuality) sexuality.innerHTML = `<p>${esc(data.sexuality || '')}</p>`;
 const archive = document.getElementById('relationshipArchiveContent');
 if (archive) {
  const entries = Array.isArray(data.pastArchive) ? [...data.pastArchive] : [];
  entries.sort((a,b) => String(b.date || '').localeCompare(String(a.date || '')) || Number(b.createdAt || 0)-Number(a.createdAt || 0));
  archive.innerHTML = `
   <form id="relationshipArchiveForm" class="relationship-archive-form">
    <div class="field"><label for="relationshipArchiveDate">Дата</label><input id="relationshipArchiveDate" name="date" type="date" required></div>
    <div class="field"><label for="relationshipArchiveEvent">Событие</label><textarea id="relationshipArchiveEvent" name="event" maxlength="1200" rows="3" required placeholder="Что произошло? Опиши конкретные факты."></textarea></div>
    <div class="field"><label for="relationshipArchiveConclusion">Вывод</label><textarea id="relationshipArchiveConclusion" name="conclusion" maxlength="1200" rows="3" required placeholder="Что я поняла об этом опыте?"></textarea></div>
    <button class="btn primary" type="submit">＋ Сохранить запись</button>
   </form>
   <div class="relationship-archive-list">
    <h3>Мои записи <span class="pill">${entries.length}</span></h3>
    ${entries.length ? entries.map(item => `
     <article class="relationship-archive-entry">
      <time>${esc(item.date || 'Дата не указана')}</time>
      <p><b>Событие</b><br>${esc(item.event || '')}</p>
      <p><b>Вывод</b><br>${esc(item.conclusion || '')}</p>
     </article>`).join('') : '<p class="muted small">Архив пока пуст. Добавляй записи только тогда, когда захочешь осмыслить конкретный прошлый опыт.</p>'}
   </div>`;
 }
 host.querySelectorAll('[data-relationship-tab]').forEach(button => {
  const active = button.dataset.relationshipTab === activeRelationshipTab;
  button.classList.toggle('active', active);
  button.setAttribute('aria-selected', String(active));
 });
 host.querySelectorAll('.relationship-panel').forEach(panel => {
  const active = panel.id === 'relationships-panel-' + activeRelationshipTab;
  panel.classList.toggle('active', active);
  panel.hidden = !active;
 });
 applyRelationshipPrivacy();
}

function applyRelationshipPrivacy() {
 for (const key of ['sexuality','archive']) {
  const block = document.querySelector(`[data-private-block="${key}"]`);
  if (!block) continue;
  const visible = relationshipPrivateVisibility[key] === true;
  block.classList.toggle('is-revealed', visible);
  const content = block.querySelector('.private-content');
  if (content) content.classList.toggle('blurred', !visible);
  const overlay = block.querySelector('.private-overlay');
  if (overlay) overlay.hidden = visible;
  const button = block.querySelector('[data-private-toggle]');
  if (button) button.textContent = visible ? '🔓 Скрыть' : '🔒 Показать';
 }
}

function activateRelationshipTab(id) {
 if (!['partner','needs','boundaries','rules','ippp','private'].includes(id)) return;
 activeRelationshipTab = id;
 renderRelationships();
}

const relationshipsPage = document.getElementById('page-relationships');
relationshipsPage?.addEventListener('click', event => {
 const tab = event.target.closest('[data-relationship-tab]');
 if (tab) {
  event.preventDefault();
  activateRelationshipTab(tab.dataset.relationshipTab);
  return;
 }
 const toggle = event.target.closest('[data-private-toggle]');
 if (toggle) {
  event.preventDefault();
  const key = toggle.dataset.privateToggle;
  if (Object.prototype.hasOwnProperty.call(relationshipPrivateVisibility, key)) {
   relationshipPrivateVisibility[key] = !relationshipPrivateVisibility[key];
   applyRelationshipPrivacy();
  }
 }
});

relationshipsPage?.addEventListener('submit', event => {
 if (event.target.id !== 'relationshipArchiveForm') return;
 event.preventDefault();
 const form = event.target;
 const date = form.querySelector('[name="date"]')?.value || '';
 const eventText = form.querySelector('[name="event"]')?.value.trim() || '';
 const conclusion = form.querySelector('[name="conclusion"]')?.value.trim() || '';
 if (!date || !eventText || !conclusion) {
  toast('Заполни дату, событие и вывод');
  return;
 }
 state.relationships ||= structuredClone(DEFAULT_RELATIONSHIPS);
 state.relationships.pastArchive ||= [];
 state.relationships.pastArchive.push({
  id: 'relationship-' + Date.now(), date, event: eventText,
  conclusion, createdAt: Date.now()
 });
 if (save()) {
  activeRelationshipTab = 'private';
  renderRelationships();
  relationshipPrivateVisibility.archive = true;
  applyRelationshipPrivacy();
  toast('Запись добавлена в архив прошлого опыта');
 }
});

// ==========================================
// HEALTH · personal medical reference space
// ==========================================
let activeHealthTab = 'vitamins';

function renderIpppChecklist() {
 const data=state.health||(state.health=structuredClone(DEFAULT_HEALTH));
 const checklist=document.getElementById('healthIpppChecklist');
 const notes=[
  [/Mycoplasma genitalium/i,'Не относится к рутинному скринингу без симптомов; обсудить при стойких/повторных симптомах или иных показаниях.'],
  [/Trichomonas/i,'Тест назначают с учётом симптомов, факторов риска и местных рекомендаций.'],
  [/Гепатит B/i,'Для первичного скрининга часто используют тройную панель: HBsAg, anti-HBc и anti-HBs.'],
  [/Гепатит C/i,'При положительном anti-HCV нужен тест HCV RNA, чтобы проверить активную инфекцию.'],
  [/Хламиди/i,'Метод и места забора (моча/мазок, включая горло или прямую кишку) зависят от сексуальных контактов.'],
  [/Гоноре/i,'Места забора выбирают по контактам; при оральном/анальном сексе обсудить мазки из соответствующих зон.'],
  [/Сифилис/i,'Скрининговый анализ обычно требует подтверждающего теста по алгоритму лаборатории.'],
  [/ВИЧ/i,'Уточнить сроки после последнего контакта и необходимость повторного теста с учётом окна теста.']
 ];
 if(checklist)checklist.innerHTML=(data.ipppChecklist||[]).map(item=>{
  const checked=(data.ipppDone||[]).includes(item);
  const note=notes.find(([pattern])=>pattern.test(item))?.[1]||'Выбор анализа и срок обследования согласуйте с врачом.';
  return `<label class="ippp-item ${checked?'is-done':''}"><input type="checkbox" data-ippp-item="${esc(item)}" ${checked?'checked':''}><span><b>${esc(item)}</b><small>${esc(note)}</small></span></label>`;
 }).join('');
 const progress=document.getElementById('healthIpppProgress');
 if(progress)progress.textContent=`Отмечено: ${(data.ipppDone||[]).length} из ${(data.ipppChecklist||[]).length} · список для обсуждения с врачом, не универсальная обязательная панель`;
}

function renderGroupedVitamins(host) {
 const vitamins=Array.isArray(state.health?.vitamins)?state.health.vitamins:[];
 const guide=`<section class="vitamin-combinations-guide">
  <div class="health-section-head"><div class="eyebrow">СПРАВОЧНИК</div><h2>Как сочетать витамины и минералы</h2><p class="muted small">Общие ориентиры, а не персональная схема. Учитывай анализы, питание, заболевания и лекарства; совместимость конкретных препаратов проверяй с врачом или фармацевтом.</p></div>
  <div class="vitamin-guide-grid">
   <details class="card vitamin-guide-card"><summary><b>Железо + витамин C</b><span>Часто сочетают</span></summary><p>Витамин C может улучшать усвоение негемового железа. Железо лучше не принимать одновременно с кальцием; чай, кофе и молочные продукты также могут снижать его усвоение. Интервал и дозу уточни по препарату и назначению.</p></details>
   <details class="card vitamin-guide-card"><summary><b>Витамин D + кальций</b><span>Если оба нужны</span></summary><p>Витамин D участвует в обмене кальция. Не добавляй кальций автоматически: избыток может быть вреден, особенно при заболеваниях почек, камнях или повышенном кальции крови.</p></details>
   <details class="card vitamin-guide-card"><summary><b>Витамины группы B</b><span>Можно в комплексе</span></summary><p>Витамины B часто выпускают вместе. Избегай длительного приёма высоких доз B6 без назначения: избыток может повреждать нервы.</p></details>
   <details class="card vitamin-guide-card"><summary><b>A, D, E, K</b><span>Жирорастворимые</span></summary><p>Обычно принимают с пищей, содержащей жир, если так указано в инструкции. Не комбинируй несколько комплексов с одинаковыми витаминами без подсчёта суммарной дозы. Витамин K важен при приёме варфарина — не меняй его поступление без врача.</p></details>
   <details class="card vitamin-guide-card"><summary><b>Кальций, магний, цинк, железо</b><span>Минералы: проверить интервалы</span></summary><p>При больших дозах некоторые минералы могут мешать усвоению друг друга. Особенно важно разносить минералы с левотироксином, некоторыми антибиотиками и бисфосфонатами по инструкции конкретного лекарства; интервалы различаются.</p></details>
   <details class="card vitamin-guide-card"><summary><b>Цинк + медь</b><span>Баланс при длительном приёме</span></summary><p>Длительный приём высоких доз цинка может снижать усвоение меди. Не добавляй медь автоматически — обсуди длительность, дозу и необходимость анализов со специалистом.</p></details>
  </div>
  <p class="muted small vitamin-guide-warning">Не существует универсального «всё вместе можно». Запиши лекарства и добавки с дозировками и покажи врачу/фармацевту. Это особенно важно при беременности, болезнях почек/печени, антикоагулянтах и постоянной лекарственной терапии.</p>
 </section>`;
 const personal=vitamins.length?vitamins.map((item,index)=>`
  <article class="card vitamin-item-card"><div class="eyebrow">ЛИЧНАЯ ЗАПИСЬ</div><h3>${esc(item.name||'Добавка')}</h3>
   <p class="muted small">${esc(item.note||'Заметки не добавлены.')}</p><button type="button" class="btn" data-health-vitamin-delete="${index}">Удалить запись</button>
  </article>`).join(''):'<p class="muted small">Личных записей пока нет. Добавь только назначенные или выбранные после консультации добавки.</p>';
 host.innerHTML=guide+'<div class="health-section-head"><h2>Мои добавки и препараты</h2></div><div class="health-vitamins-grid">'+personal+'</div>';
}

function renderHealthPractices(host) {
 const practices=Array.isArray(state.health?.practices)?state.health.practices:[];
 host.innerHTML=practices.length?practices.map((item,index)=>{
  const name=String(item.name||'Практика'),description=String(item.description||'Описание не добавлено.');
  const isSurya=/сурья|намаскар/i.test(name),isDiet5=/диет\s*№?\s*5|стол\s*№?\s*5/i.test(name);
  const extra=isSurya?'<p class="muted small">Выполняй движения в комфортном диапазоне; при боли, головокружении или противопоказаниях остановись.</p>':isDiet5?'<p class="muted small">Диета № 5 — лечебный рацион по конкретным показаниям. Не используй его как универсальную диету для похудения; состав и длительность уточняй у врача.</p>':'';
  return `<article class="card practice-card practice-card-expandable">
   <details class="health-practice-details">
    <summary class="practice-head"><span><span class="eyebrow">${esc(item.type||'ПРАКТИКА')}</span><h3>${esc(name)}</h3></span><span class="practice-expand-icon" aria-hidden="true">⌄</span></summary>
    <div class="health-practice-detail-body"><p class="muted small">${esc(description)}</p>${extra}</div>
   </details>
   <div class="practice-card-actions"><button type="button" class="btn" data-health-practice-delete="${index}">Удалить запись</button></div>
  </article>`;
 }).join(''):'<p class="muted small">Практик пока нет. Добавь свою запись ниже — готовые медицинские схемы здесь не предлагаются.</p>';
}

function renderHealth() {
 const host = document.getElementById('page-health');
 if (!host) return;
 const data = state.health || (state.health = structuredClone(DEFAULT_HEALTH));
 const vitamins = document.getElementById('healthVitamins');
 if (vitamins) renderGroupedVitamins(vitamins);
 const foods = document.getElementById('healthFoods');
 if (foods) foods.innerHTML = (data.microbiota?.foods || []).length ? data.microbiota.foods.map((item,index) => `<div class="health-food-item"><span>${esc(item)}</span><button type="button" class="btn" data-health-food-delete="${index}">×</button></div>`).join('') : '<p class="muted small">Заметок пока нет.</p>';
 const probiotics = document.getElementById('healthProbiotics');
 if (probiotics) probiotics.innerHTML = (data.microbiota?.probiotics || []).length ? data.microbiota.probiotics.map((item,index) => `<div class="health-food-item"><span><b>${esc(item.strain)}</b><small>${esc(item.effect||'')}</small></span><button type="button" class="btn" data-health-probiotic-delete="${index}">×</button></div>`).join('') : '<p class="muted small">Записей пока нет.</p>';
 const archive = document.getElementById('healthMedicalArchive');
 if (archive) {
  const entries = Array.isArray(data.medicalArchive) ? [...data.medicalArchive] : [];
  const parseHealthDate = value => {
   const match = String(value || '').match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
   if (match) return new Date(Number(match[3]),Number(match[2])-1,Number(match[1])).getTime();
   const parsed = Date.parse(value || '');
   return Number.isFinite(parsed) ? parsed : 0;
  };
  entries.sort((a,b) => parseHealthDate(b.date)-parseHealthDate(a.date) || String(b.date || '').localeCompare(String(a.date || '')));
  archive.innerHTML = entries.length ? entries.map((item,index) => `
   <details class="medical-record" ${index===0?'open':''}>
    <summary><span class="medical-record-date">${esc(item.date || 'Дата не указана')}</span><span class="medical-record-type">${esc(item.type || 'Запись')}</span><span class="medical-record-count">${(item.items || []).length} пункт.</span></summary>
    <div class="medical-record-body"><ul>${(item.items || []).map(value => `<li>${esc(value)}</li>`).join('')}</ul>${item.note?`<p>${esc(item.note)}</p>`:''}</div>
   </details>`).join('') : '<p class="muted small">Записей пока нет.</p>';
 }
 renderIpppChecklist();
 const practices = document.getElementById('healthPractices');
 if (practices) renderHealthPractices(practices);
 host.querySelectorAll('[data-health-tab]').forEach(button => {
  const active = button.dataset.healthTab === activeHealthTab;
  button.classList.toggle('active',active);
  button.setAttribute('aria-selected',String(active));
 });
 host.querySelectorAll('.health-panel').forEach(panel => {
  const active = panel.id === 'health-panel-' + activeHealthTab;
  panel.classList.toggle('active',active);
  panel.hidden = !active;
 });
}

function activateHealthTab(id) {
 if (!['vitamins','microbiota','archive','practices','add'].includes(id)) return;
 activeHealthTab = id;
 renderHealth();
}

const healthPage = document.getElementById('page-health');
healthPage?.addEventListener('click',event=>{
 const practiceButton=event.target.closest('[data-health-practice-delete]');
 const vitaminButton=event.target.closest('[data-health-vitamin-delete]');
 const foodButton=event.target.closest('[data-health-food-delete]');
 const probioticButton=event.target.closest('[data-health-probiotic-delete]');
 if(foodButton){
  const index=Number(foodButton.dataset.healthFoodDelete);
  state.health.microbiota.foods.splice(index,1);
  if(save())renderHealth();
  return;
 }
 if(probioticButton){
  const index=Number(probioticButton.dataset.healthProbioticDelete);
  state.health.microbiota.probiotics.splice(index,1);
  if(save())renderHealth();
  return;
 }
 if(practiceButton){
  const index=Number(practiceButton.dataset.healthPracticeDelete);
  if(!Array.isArray(state.health?.practices)||!state.health.practices[index])return;
  state.health.practices.splice(index,1);
  if(save())renderHealth();
  return;
 }
 if(vitaminButton){
  const index=Number(vitaminButton.dataset.healthVitaminDelete);
  if(!Array.isArray(state.health?.vitamins)||!state.health.vitamins[index])return;
  state.health.vitamins.splice(index,1);
  if(save())renderHealth();
 }
});
healthPage?.addEventListener('submit',event=>{
 if(event.target.id!=='healthFoodForm'&&event.target.id!=='healthProbioticForm')return;
 event.preventDefault();
 const form=event.target;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 state.health.microbiota ||= {foods:[],probiotics:[]};
 if(form.id==='healthFoodForm'){
  const item=form.querySelector('[name="item"]')?.value.trim()||'';
  if(!item)return;
  state.health.microbiota.foods ||= [];state.health.microbiota.foods.push(item);
 }else{
  const strain=form.querySelector('[name="strain"]')?.value.trim()||'';
  if(!strain)return;
  state.health.microbiota.probiotics ||= [];
  state.health.microbiota.probiotics.push({strain,effect:form.querySelector('[name="effect"]')?.value.trim()||''});
 }
 if(save()){form.reset();activeHealthTab='microbiota';renderHealth();toast('Запись сохранена')}
});
healthPage?.addEventListener('submit',event=>{
 if(event.target.id!=='healthVitaminForm')return;
 event.preventDefault();
 const form=event.target,name=form.querySelector('[name="name"]')?.value.trim()||'';
 if(!name)return;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 state.health.vitamins ||= [];
 state.health.vitamins.push({name,note:form.querySelector('[name="note"]')?.value.trim()||''});
 if(save()){form.reset();activeHealthTab='vitamins';renderHealth();toast('Запись сохранена')}
});
healthPage?.addEventListener('submit',event=>{
 if(event.target.id!=='healthPracticeForm')return;
 event.preventDefault();
 const form=event.target,name=form.querySelector('[name="name"]')?.value.trim()||'';
 if(!name)return;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 state.health.practices ||= [];
 state.health.practices.push({
  name,
  type:form.querySelector('[name="type"]')?.value||'Практика',
  description:form.querySelector('[name="description"]')?.value.trim()||''
 });
 if(save()){form.reset();activeHealthTab='practices';renderHealth();toast('Практика сохранена')}
});
healthPage?.addEventListener('click',event => {
 const tab = event.target.closest('[data-health-tab]');
 if (tab) {
  event.preventDefault();
  activateHealthTab(tab.dataset.healthTab);
 }
});
function handleIpppChange(event) {
 const checkbox=event.target.closest('[data-ippp-item]');
 if(!checkbox)return;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 const item=checkbox.dataset.ipppItem;
 state.health.ipppDone ||= [];
 if(checkbox.checked){if(!state.health.ipppDone.includes(item))state.health.ipppDone.push(item)}
 else state.health.ipppDone=state.health.ipppDone.filter(value=>value!==item);
 if(save()){renderIpppChecklist()}
}
document.getElementById('page-relationships')?.addEventListener('change',handleIpppChange);
relationshipsPage?.addEventListener('change',handleIpppChange);
healthPage?.addEventListener('submit',event => {
 if (event.target.id !== 'healthRecordForm') return;
 event.preventDefault();
 const form = event.target;
 const type = form.querySelector('[name="type"]')?.value || 'Анализ';
 const name = form.querySelector('[name="name"]')?.value.trim() || '';
 const dateValue = form.querySelector('[name="date"]')?.value || '';
 const note = form.querySelector('[name="note"]')?.value.trim() || '';
 if (!name || !dateValue) {
  toast('Укажи название и дату записи');
  return;
 }
 const [year,month,day] = dateValue.split('-');
 const displayDate = `${day}.${month}.${year}`;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 state.health.medicalArchive ||= [];
 state.health.medicalArchive.push({
  id:'medical-'+Date.now(),type,items:[name],date:displayDate,note
 });
 if (save()) {
  form.reset();
  activeHealthTab='archive';
  renderHealth();
  toast('Запись добавлена в медицинский архив');
 }
});

// ==========================================
// PROJECTS · connect ideas with life goals
// ==========================================
let activeProjectsTab='active';
function projectStatusClass(s){return s==='В работе'||s==='Идея → В работе'?'working':s==='В разработке'||s==='Идея'?'developing':s==='Отложено'||s==='Приостановлен'?'paused':s==='Запущен'?'launched':s==='Завершён'?'completed':'neutral'}
function projectSphereColor(s){return ({career:'#d8bd72',business:'#87ad91',creativity:'#b99acb',health:'#9bbda7',lifestyle:'#d4a5a5'})[s]||'var(--sage)'}
function projectFind(id){for(const group of ['active','inDevelopment','onHold','completed']){const index=(state.projects?.[group]||[]).findIndex(p=>p.id===id);if(index>=0)return {group,index,project:state.projects[group][index]}}return null}
function projectMove(id,target,status){
 const found=projectFind(id);if(!found)return;
 const previous=structuredClone(state.projects);
 const item={...found.project,status};
 state.projects[found.group].splice(found.index,1);
 state.projects[target].unshift(item);
 if(!save()){state.projects=previous;return}
 renderProjects();
}
function updateProjectGoalContext(){
 const select=document.getElementById('projectGoalLink'),host=document.getElementById('projectGoalContext');if(!select||!host)return;
 const branch=(state.branches||[]).find(item=>item.id===select.value);
 if(!branch){host.textContent='Свяжи проект с целью, чтобы видеть его место в общей системе. Жизненная сфера определяется самой целью.';return}
 const area=LIFE_AREAS.find(item=>item.id===areaForBranch(branch));
 host.textContent=(area?'Жизненная сфера: '+area.name+'. ':'')+'Проект связан с целью «'+cleanGoalTitle(branch.title)+'».';
}

function renderProjects(){
 const page=document.getElementById('page-projects');if(!page)return;
 state.projects||=structuredClone(DEFAULT_PROJECTS);const data=state.projects;
 const status=document.getElementById('projectStatus');if(status){const value=status.value;status.innerHTML=data.statuses.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('');if(value)status.value=value}
 const sphere=document.getElementById('projectSphere');if(sphere){const value=sphere.value;sphere.innerHTML=Object.entries(data.spheres).map(([id,label])=>`<option value="${esc(id)}">${esc(label)}</option>`).join('');if(value)sphere.value=value}
 const goal=document.getElementById('projectGoalLink');if(goal){const value=goal.value;goal.innerHTML='<option value="">Не связывать с целью</option>'+(state.branches||[]).map(b=>`<option value="${esc(b.id)}">${esc(goalDisplayTitle(b.title))}</option>`).join('');if(value)goal.value=value}
 updateProjectGoalContext();
 const goalText=p=>{const branch=p.goalId?(state.branches||[]).find(b=>b.id===p.goalId):null;if(branch){const area=LIFE_AREAS.find(a=>a.id===areaForBranch(branch));return (area?'Жизненная сфера: '+area.name+' → ':'')+'Цель: '+goalDisplayTitle(branch.title)}if(p.relatedGoalArchived)return (p.relatedGoalContext?'Жизненная сфера: '+p.relatedGoalContext+' → ':'')+'Цель: '+(p.relatedGoalTitle||p.goalLink||'удалённая цель')+' · цель удалена';return p.goalLink?'Цель: '+p.goalLink:''};
 const active=document.getElementById('activeProjectsList');
 if(active)active.innerHTML=data.active.length?data.active.map(p=>`<article class="project-card" style="--project-sphere:${projectSphereColor(p.sphere)}" data-project-id="${esc(p.id)}">
  <div class="project-card-top"><span class="project-status-badge ${projectStatusClass(p.status)}">${esc(p.status)}</span><span class="project-sphere">Категория: ${esc(data.spheres[p.sphere]||p.sphere||'Не указана')}</span></div>
  <h3>${esc(p.name)}</h3>${p.niche?`<p class="project-niche">${esc(p.niche)}</p>`:''}${p.season?`<div class="project-meta"><span>Сезон / период</span><b>${esc(p.season)}</b></div>`:''}
  ${(p.platforms||[]).length?`<div class="project-platforms">${p.platforms.map(x=>`<span class="project-platform">${esc(x)}</span>`).join('')}</div>`:''}
  ${p.targetIncome?`<div class="project-meta"><span>Целевой доход</span><b>${esc(p.targetIncome)}</b></div>`:''}
  ${p.nextStep?`<div class="project-next-step"><small>СЛЕДУЮЩИЙ ШАГ</small><b>${esc(p.nextStep)}</b></div>`:''}
  ${goalText(p)?`<div class="project-linked-goal"><span>${esc(goalText(p))}</span>${p.goalId?`<button class="btn project-goal-link" type="button" data-project-open-goal="${esc(p.goalId)}">→ Открыть цель</button>`:''}</div>`:''}
  ${p.startDate?`<div class="project-meta"><span>Дата старта</span><b>${esc(p.startDate)}</b></div>`:''}${p.notes?`<p class="project-notes">${esc(p.notes)}</p>`:''}
  <div class="project-actions"><button class="btn" type="button" data-project-edit="${esc(p.id)}">✎ Редактировать</button><button class="btn" type="button" data-project-pause="${esc(p.id)}">⏸ Приостановить</button><button class="btn project-complete" type="button" data-project-complete="${esc(p.id)}">✓ Завершить</button></div>
 </article>`).join(''):'<div class="projects-empty">Пока нет активных проектов. Создай новый или переведи сюда проект из разработки.</div>';
 const dev=document.getElementById('developmentProjectsList');
 if(dev)dev.innerHTML=data.inDevelopment.length?data.inDevelopment.map(p=>`<article class="project-card project-card-simple" style="--project-sphere:${projectSphereColor(p.sphere)}"><div class="project-card-top"><span class="project-status-badge ${projectStatusClass(p.status)}">${esc(p.status)}</span><span class="project-sphere">Категория: ${esc(data.spheres[p.sphere]||p.sphere||'Не указана')}</span></div><h3>${esc(p.name)}</h3>${p.season?`<div class="project-meta"><span>Сезон / период</span><b>${esc(p.season)}</b></div>`:''}${p.nextStep?`<div class="project-next-step"><small>СЛЕДУЮЩИЙ ШАГ</small><b>${esc(p.nextStep)}</b></div>`:''}${goalText(p)?`<div class="project-linked-goal"><span>${esc(goalText(p))}</span>${p.goalId?`<button class="btn project-goal-link" type="button" data-project-open-goal="${esc(p.goalId)}">→ Открыть цель</button>`:''}</div>`:''}${p.notes?`<p class="project-notes">${esc(p.notes)}</p>`:''}<div class="project-actions"><button class="btn primary" type="button" data-project-promote="${esc(p.id)}">🚀 Перевести в активные</button><button class="btn" type="button" data-project-edit="${esc(p.id)}">✎ Редактировать</button></div></article>`).join(''):'<div class="projects-empty">Проектов в разработке пока нет.</div>';
 const archive=document.getElementById('archivedProjectsList');
 if(archive){const list=[...data.onHold.map(p=>({...p,_group:'onHold'})),...data.completed.map(p=>({...p,_group:'completed'}))];archive.innerHTML=list.length?list.map(p=>`<article class="project-archive-row"><div><b>${esc(p.name)}</b><span class="project-status-badge ${projectStatusClass(p.status)}">${esc(p.status)}</span>${p.season?`<small>Сезон / период: ${esc(p.season)}</small>`:''}${p.notes?`<small>${esc(p.notes)}</small>`:''}</div><div class="project-archive-actions"><button class="btn" type="button" data-project-return="${esc(p.id)}">Вернуть в работу</button><button class="btn project-delete" type="button" data-project-delete="${esc(p.id)}">Удалить</button></div></article>`).join(''):'<div class="projects-empty">Отложенных и завершённых проектов пока нет.</div>'}
 page.querySelectorAll('[data-project-tab]').forEach(b=>{const on=b.dataset.projectTab===activeProjectsTab;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on))});
 page.querySelectorAll('.projects-panel').forEach(p=>{const on=p.id==='projects-panel-'+activeProjectsTab;p.classList.toggle('active',on);p.hidden=!on});
}
function activateProjectsTab(id){if(!['active','development','archive','new'].includes(id))return;activeProjectsTab=id;renderProjects()}
function resetProjectForm(){const f=document.getElementById('projectForm');if(!f)return;f.reset();f.elements.projectId.value='';f.elements.sourceIdeaId.value='';document.getElementById('projectFormTitle').textContent='Создать проект';document.getElementById('projectFormEyebrow').textContent='НОВОЕ НАПРАВЛЕНИЕ';document.getElementById('projectSaveButton').textContent='Сохранить проект';document.querySelector('[data-project-cancel]').hidden=true}
function openProjectForm(project=null,ideaId=''){
 const f=document.getElementById('projectForm');if(!f)return;resetProjectForm();
 if(project){f.elements.projectId.value=project.id;f.elements.name.value=project.name||'';f.elements.status.value=project.status==='Идея → В работе'?'В работе':(project.status||'В работе');f.elements.sphere.value=project.sphere||'career';f.elements.niche.value=project.niche||'';f.elements.platforms.value=(project.platforms||[]).join(', ');f.elements.season.value=project.season||'';f.elements.targetIncome.value=project.targetIncome||'';f.elements.nextStep.value=project.nextStep||'';f.elements.goalId.value=project.goalId||'';f.elements.startDate.value=project.startDate||'';f.elements.notes.value=project.notes||'';document.getElementById('projectFormTitle').textContent='Редактировать проект';document.getElementById('projectFormEyebrow').textContent='ОБНОВЛЕНИЕ ПРОЕКТА';document.getElementById('projectSaveButton').textContent='Сохранить изменения';document.querySelector('[data-project-cancel]').hidden=false}
 else if(ideaId){const idea=(state.innerCore?.ideasBank||[]).find(x=>x.id===ideaId);if(idea){f.elements.name.value=idea.text;f.elements.sourceIdeaId.value=idea.id;f.elements.status.value='Идея';document.getElementById('projectFormTitle').textContent='Превратить идею в проект';document.getElementById('projectFormEyebrow').textContent='ИЗ БАНКА ИДЕЙ';document.getElementById('projectSaveButton').textContent='Создать проект из идеи'}}
 else{f.elements.status.value='В работе';f.elements.sphere.value='career'}
 updateProjectGoalContext();
 activeProjectsTab='new';goto('projects');renderProjects();
}
function openProjectFromIdea(id){openProjectForm(null,id)}
function openProjectGoal(id){goto('map');requestAnimationFrame(()=>{const el=[...document.querySelectorAll('[data-goal-id]')].find(x=>x.dataset.goalId===id);if(!el){toast('Связанная цель не найдена в Mind Map');return}el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('project-goal-highlight');window.setTimeout(()=>el.classList.remove('project-goal-highlight'),1800);const toggle=el.querySelector('[data-life-goal-toggle]');if(toggle&&toggle.getAttribute('aria-expanded')!=='true')toggle.click()})}
document.getElementById('projectGoalLink')?.addEventListener('change',updateProjectGoalContext);
const projectsPage=document.getElementById('page-projects');
projectsPage?.addEventListener('click',e=>{
 const tab=e.target.closest('[data-project-tab]');if(tab){activateProjectsTab(tab.dataset.projectTab);return}
 if(e.target.closest('[data-project-new]')){openProjectForm();return}
 const edit=e.target.closest('[data-project-edit]');if(edit){const f=projectFind(edit.dataset.projectEdit);if(f)openProjectForm(f.project);return}
 const pause=e.target.closest('[data-project-pause]');if(pause){activeProjectsTab='archive';projectMove(pause.dataset.projectPause,'onHold','Приостановлен');return}
 const complete=e.target.closest('[data-project-complete]');if(complete){activeProjectsTab='archive';projectMove(complete.dataset.projectComplete,'completed','Завершён');return}
 const promote=e.target.closest('[data-project-promote]');if(promote){activeProjectsTab='active';projectMove(promote.dataset.projectPromote,'active','В работе');return}
 const back=e.target.closest('[data-project-return]');if(back){activeProjectsTab='active';projectMove(back.dataset.projectReturn,'active','В работе');return}
 const del=e.target.closest('[data-project-delete]');if(del){
  const f=projectFind(del.dataset.projectDelete);
  if(!f)return;
  const linkedEvents=(state.events||[]).filter(event=>event.relatedProjectId===f.project.id);
  const nextStep=f.project.nextStep&&!f.project.nextStepDone?'\nСледующий шаг «'+f.project.nextStep+'» исчезнет из общего списка задач.':'';
  const eventNotice=linkedEvents.length?'\nСвязанных событий в календаре: '+linkedEvents.length+'. События останутся в календаре.':'';
  if(!confirm('Удалить проект «'+f.project.name+'» без возможности восстановления?'+nextStep+eventNotice))return;
  if(f){
   const previous=structuredClone(state.projects);
   state.projects[f.group].splice(f.index,1);
   if(!save()){state.projects=previous;return}
   renderProjects();
  }
  return;
 }
 const goal=e.target.closest('[data-project-open-goal]');if(goal){openProjectGoal(goal.dataset.projectOpenGoal);return}
 if(e.target.closest('[data-project-cancel]')){resetProjectForm();activeProjectsTab='active';renderProjects()}
});
projectsPage?.addEventListener('submit',e=>{
 if(e.target.id!=='projectForm')return;e.preventDefault();const f=e.target,name=f.elements.name.value.trim();if(!name){toast('Укажи название проекта');return}
 const previousProjects=structuredClone(state.projects);
 const previousIdeas=state.innerCore?structuredClone(state.innerCore.ideasBank||[]):null;
 const oldId=f.elements.projectId.value,sourceIdeaId=f.elements.sourceIdeaId.value,status=f.elements.status.value,goalId=f.elements.goalId.value||'',branch=(state.branches||[]).find(x=>x.id===goalId);
 const oldProject=oldId?projectFind(oldId)?.project:null;const item={id:oldId||'project-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,status,sphere:f.elements.sphere.value,niche:f.elements.niche.value.trim(),platforms:f.elements.platforms.value.split(',').map(x=>x.trim()).filter(Boolean),season:f.elements.season.value.trim(),targetIncome:f.elements.targetIncome.value.trim()||null,nextStep:f.elements.nextStep.value.trim(),goalLink:branch?goalDisplayTitle(branch.title):(oldProject?.relatedGoalArchived?oldProject.goalLink||oldProject.relatedGoalTitle||'':''),goalId:goalId||null,relatedGoalArchived:!!(!branch&&oldProject?.relatedGoalArchived),relatedGoalArchivedId:branch?null:(oldProject?.relatedGoalArchivedId||null),relatedGoalTitle:branch?null:(oldProject?.relatedGoalArchived?oldProject.relatedGoalTitle||null:null),relatedGoalContext:branch?null:(oldProject?.relatedGoalArchived?oldProject.relatedGoalContext||null:null),startDate:f.elements.startDate.value.trim(),notes:f.elements.notes.value.trim()};
 if(oldId){const old=projectFind(oldId);if(old)state.projects[old.group].splice(old.index,1)}
 const group=['Отложено','Приостановлен'].includes(status)?'onHold':status==='Завершён'?'completed':['В разработке','Идея'].includes(status)?'inDevelopment':'active';state.projects[group].unshift(item);
 if(sourceIdeaId){const idea=(state.innerCore?.ideasBank||[]).find(x=>x.id===sourceIdeaId);if(idea)idea.status='Превращена в проект'}
 if(save()){
  resetProjectForm();activeProjectsTab=group==='inDevelopment'?'development':['onHold','completed'].includes(group)?'archive':'active';renderProjects();if(sourceIdeaId)renderInnerCore();toast(oldId?'Изменения проекта сохранены':'Проект сохранён');
 }else{
  state.projects=previousProjects;
  if(previousIdeas&&state.innerCore)state.innerCore.ideasBank=previousIdeas;
 }
});


/* Unified task hub: one view over existing quick tasks and goal tasks.
   Source records remain in their original collections to preserve compatibility. */
let taskHubFilter='active';
let taskHubSelectedRef='';
function cleanGoalTitle(value){return String(value||'Цель').trim().replace(/^\d{1,3}\s*[·.)-]\s*/,'').trim()||'Цель'}
function goalDisplayTitle(value){return cleanGoalTitle(value).replace(/^\p{Extended_Pictographic}(?:\uFE0F|\uFE0E|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*\s*/u,'').trim()||'Цель'}

function collectTaskHubItems(options={}){
 const includeArchived=!!options.includeArchived,rows=[];
 (state.quickTasks||[]).forEach((task,index)=>{
  if(!task||typeof task!=='object')return;
  rows.push({source:'quick',index,task,taskRef:'quick:'+task.id,title:task.title||'Без названия',context:'Личная задача',dueDate:task.dueDate||'',priority:task.priority||'normal'});
 });
 (state.branches||[]).filter(branch=>includeArchived||!branch.archived).forEach(branch=>{
  const area=LIFE_AREAS.find(item=>item.id===areaForBranch(branch)),goalTitle=cleanGoalTitle(branch.title),goalContext=[area?.name,'Цель: '+goalTitle].filter(Boolean).join(' · ');
  (branch.items||[]).forEach((task,index)=>{
   if(!task||typeof task!=='object')return;
   const taskTitle=task.title||'Без названия';
   rows.push({source:'branch',index,branchId:branch.id,branch,task,taskRef:'goal:'+branch.id+':'+task.id,title:taskTitle,context:goalContext,dueDate:task.dueDate||branch.deadline||'',priority:task.priority||'normal',sphereId:area?.id||''});
   (task.subtasks||[]).forEach((sub,subIndex)=>{
    const normalized=typeof sub==='string'?{title:sub,done:false}:sub;if(!normalized||typeof normalized!=='object')return;
    rows.push({source:'subtask',index,subIndex,branchId:branch.id,branch,parentTaskId:task.id,parentTaskTitle:taskTitle,task:normalized,taskRef:'subtask:'+branch.id+':'+task.id+':'+normalized.id,title:normalized.title||'Подзадача',context:goalContext+' · '+taskTitle,dueDate:normalized.dueDate||task.dueDate||branch.deadline||'',priority:normalized.priority||task.priority||'normal',sphereId:area?.id||''});
   });
  });
 });
 const groups=includeArchived?['active','inDevelopment','onHold','completed']:['active','inDevelopment'];
 groups.flatMap(key=>state.projects?.[key]||[]).forEach(project=>{
  const title=String(project.nextStep||'').trim();if(!title)return;
  const done=project.nextStepDone===true&&project.nextStepDoneFor===title,goal=(state.branches||[]).find(branch=>branch.id===project.goalId),area=goal?LIFE_AREAS.find(item=>item.id===areaForBranch(goal)):null;
  const context=[area?.name,goal?'Цель: '+cleanGoalTitle(goal.title):null,'Проект: '+(project.name||'Без названия')].filter(Boolean).join(' · ')||'Проект: '+(project.name||'Без названия');
  const task={id:project.nextStepId||('step-'+project.id),title,done,dueDate:project.nextStepDueDate||'',priority:project.nextStepPriority||'important',isPinned:!!project.nextStepPinned,navigatorQuadrant:project.nextStepNavigatorQuadrant||''};
  rows.push({source:'project',projectId:project.id,project,task,taskRef:'project:'+project.id+':'+task.id,title,context,dueDate:task.dueDate,priority:task.priority,sphereId:area?.id||'',goalId:goal?.id||'',goalTitle:goal?.title||''});
 });
 return rows;
}

function taskRelationForRef(ref){
 if(!ref)return null;
 const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===ref);if(!row)return null;
 const branch=row.branch||((row.project?.goalId)?(state.branches||[]).find(item=>item.id===row.project.goalId):null),project=row.project||null;
 const area=branch?LIFE_AREAS.find(item=>item.id===areaForBranch(branch)):null,parts=[];
 if(area)parts.push(area.name);
 if(branch)parts.push('Цель: '+goalDisplayTitle(branch.title||'Цель'));
 if(project)parts.push('Проект: '+(project.name||'Без названия'));
 if(row.parentTaskTitle)parts.push(row.parentTaskTitle);
 parts.push(row.title);
 return {row,branch,project,goal:branch,sphereName:area?.name||'',label:parts.join(' → ')};
}

function archiveEventTaskRelation(event,row){
 if(!event||!row)return;
 event.relatedTaskArchived=true;event.relatedTaskArchivedRef=row.taskRef;
 event.relatedTaskTitle=row.title||'Задача';event.relatedTaskContext=row.context||'';
 event.relatedTaskParentTitle=row.parentTaskTitle||'';
 event.relatedTaskRef=null;
 if(Object.prototype.hasOwnProperty.call(event,'taskRef'))event.taskRef=null;
 if(row.branch){event.relatedGoalTitle=cleanGoalTitle(row.branch.title);event.relatedGoalContext=row.context||'';event.relatedSphereName=LIFE_AREAS.find(area=>area.id===areaForBranch(row.branch))?.name||event.relatedSphereName||'';}
 if(row.project){event.relatedProjectId=row.project.id;event.relatedProjectTitle=row.project.name||event.relatedProjectTitle||'';}
}
function taskRelationLabel(event){
 const ref=event?.relatedTaskRef||event?.taskRef||'',relation=taskRelationForRef(ref);
 if(relation)return relation.label+(event?.relatedGoalArchived?' · цель удалена: '+[event.relatedGoalContext,event.relatedGoalTitle].filter(Boolean).join(' → '):'');
 if(event?.relatedTaskArchived){
  const context=event.relatedTaskContext||[event.relatedSphereName,event.relatedGoalTitle,event.relatedProjectTitle,event.relatedTaskParentTitle].filter(Boolean).join(' → ');
  const label=[context,event.relatedTaskTitle||'Задача'].filter(Boolean).join(' → ')+' · задача удалена';
  return event.relatedGoalArchived?label+' · цель удалена: '+[event.relatedGoalContext,event.relatedGoalTitle].filter(Boolean).join(' → '):label;
 }
 if(event?.relatedGoalArchived)return [event.relatedGoalContext,event.relatedGoalTitle].filter(Boolean).join(' → ')+' · цель удалена';
 return [event?.relatedSphereName,event?.relatedGoalTitle,event?.relatedProjectTitle,event?.relatedTaskTitle].filter(Boolean).join(' → ');
}

function deleteTaskHubItem(taskRef){
 const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===taskRef);if(!row)return false;
 const linkedRows=row.source==='branch'?collectTaskHubItems({includeArchived:true}).filter(item=>item.taskRef===taskRef||(item.source==='subtask'&&item.branchId===row.branchId&&item.parentTaskId===row.task.id)):[row];
 const linkedRefs=new Set(linkedRows.map(item=>item.taskRef));
 const linkedEvents=(state.events||[]).filter(event=>linkedRefs.has(event.relatedTaskRef||event.taskRef));
 const warning=linkedEvents.length?'\nСвязанных событий: '+linkedEvents.length+'. События останутся, связи будут показаны как архивные.':'';
 if(!confirm('Удалить задачу «'+row.title+'»?'+warning))return false;
 let removeCollection=null,removeIndex=-1,projectToClear=null,parentTask=null;
 if(row.source==='quick'){
  removeCollection=state.quickTasks||[];removeIndex=removeCollection.findIndex(item=>item?.id===row.task.id);
 }else if(row.source==='branch'){
  const branch=(state.branches||[]).find(item=>item.id===row.branchId);removeCollection=branch?.items||null;removeIndex=removeCollection?.findIndex(item=>item?.id===row.task.id)??-1;
 }else if(row.source==='subtask'){
  const branch=(state.branches||[]).find(item=>item.id===row.branchId);parentTask=branch?.items?.find(item=>item?.id===row.parentTaskId)||null;
  removeCollection=parentTask?.subtasks||null;removeIndex=removeCollection?.findIndex(item=>(typeof item==='object'?item?.id:null)===row.task.id)??-1;
 }else if(row.source==='project'){
  projectToClear=['active','inDevelopment','onHold','completed'].flatMap(group=>state.projects?.[group]||[]).find(item=>item.id===row.projectId)||null;
 }
 if(row.source!=='project'&&(!removeCollection||removeIndex<0))return false;
 if(row.source==='project'&&!projectToClear)return false;
 const snapshot={quickTasks:structuredClone(state.quickTasks||[]),branches:structuredClone(state.branches||[]),projects:structuredClone(state.projects||{}),events:structuredClone(state.events||[])};
 linkedEvents.forEach(event=>{const linkedRow=linkedRows.find(item=>item.taskRef===(event.relatedTaskRef||event.taskRef));archiveEventTaskRelation(event,linkedRow||row)});
 if(row.source==='project'){
  projectToClear.nextStep='';projectToClear.nextStepId='';projectToClear.nextStepFor='';
  projectToClear.nextStepDone=false;projectToClear.nextStepDoneFor='';
  projectToClear.nextStepDueDate='';projectToClear.nextStepPriority='';projectToClear.nextStepPinned=false;
 }else removeCollection.splice(removeIndex,1);
 if(!save()){
  state.quickTasks=snapshot.quickTasks;state.branches=snapshot.branches;state.projects=snapshot.projects;state.events=snapshot.events;
  renderTasks();renderOverview();renderMap();renderProjects();renderEvents();return false;
 }
 renderTasks();renderOverview();renderMap();renderProjects();renderEvents();toast('Задача удалена');return true;
}
function renderEventTaskOptions(selectedValue){
 const select=document.getElementById('eventRelatedTask');if(!select)return;
 const keep=selectedValue===undefined?select.value:selectedValue,rows=collectTaskHubItems().sort((a,b)=>a.context.localeCompare(b.context,'ru')||a.title.localeCompare(b.title,'ru'));
 const options=rows.map(row=>'<option value="'+esc(row.taskRef)+'">'+esc(row.context+' → '+row.title+(row.task.done?' · выполнено':''))+'</option>').join('');
 const editingEvent=editingEventIndex!==null?state.events?.[editingEventIndex]:null;
 const keepArchivedRelation=keep&&editingEvent?.relatedTaskRef===keep&&!rows.some(row=>row.taskRef===keep);
 const archivedOption=keepArchivedRelation?'<option value="'+esc(keep)+'">'+esc(taskRelationLabel(editingEvent)||editingEvent.relatedTaskTitle||'Связанная задача')+' · вне активного списка</option>':'';
 select.innerHTML='<option value="">Без привязки</option>'+options+archivedOption;
 select.value=rows.some(row=>row.taskRef===keep)||keepArchivedRelation?keep:'';
}

function openTaskByRef(ref){
 const row=collectTaskHubItems({includeArchived:true}).find(item=>item.taskRef===ref);
 if(!row){toast('Задача больше не найдена. Проверь архив цели или проекта.');return}
 taskHubSelectedRef=ref;taskHubFilter='all';const search=document.getElementById('taskHubSearch');if(search)search.value='';goto('tasks');renderTasks();
 requestAnimationFrame(()=>{
  const target=[...document.querySelectorAll('#taskHubList .task-hub-row')].find(item=>item.dataset.taskRef===ref);
  if(!target)return;
  target.scrollIntoView({behavior:'smooth',block:'center'});target.classList.add('is-linked-target');
  window.setTimeout(()=>target.classList.remove('is-linked-target'),2400);
 });
}

function openCalendarForTask(ref){
 const row=collectTaskHubItems().find(item=>item.taskRef===ref);if(!row){toast('Задача больше не найдена');return}
 goto('calendar');renderEventTaskOptions(ref);
 const select=document.getElementById('eventRelatedTask');if(select)select.value=ref;
 document.getElementById('eventTitle')?.focus();toast('Задача связана с новым событием. Укажи дату и время.');
}

function formatTaskDueDate(value){
 if(!value)return 'Без срока';
 const date=new Date(String(value).slice(0,10)+'T00:00:00');
 if(Number.isNaN(date.getTime()))return 'Дата не указана';
 const today=new Date();today.setHours(0,0,0,0);
 const delta=Math.round((date.getTime()-today.getTime())/86400000);
 if(delta<0)return 'Просрочено · '+date.toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
 if(delta===0)return 'Сегодня';
 if(delta===1)return 'Завтра';
 return date.toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
}
function renderTasks(){
 const host=document.getElementById('taskHubList');
 if(!host)return;
 const search=(document.getElementById('taskHubSearch')?.value||'').trim().toLocaleLowerCase('ru');
 const all=collectTaskHubItems().sort((a,b)=>{
  const ad=a.dueDate||'9999-12-31',bd=b.dueDate||'9999-12-31';
  const rank={urgent:0,important:1,normal:2};
  return ad.localeCompare(bd)||(rank[a.priority]??2)-(rank[b.priority]??2)||a.title.localeCompare(b.title,'ru');
 });
 const active=all.filter(row=>!row.task.done);
 const done=all.filter(row=>row.task.done);
 const visible=all.filter(row=>{
  if(taskHubSelectedRef&&row.taskRef!==taskHubSelectedRef)return false;
  if(taskHubFilter==='active'&&row.task.done)return false;
  if(taskHubFilter==='done'&&!row.task.done)return false;
  return !search||(row.title+' '+row.context).toLocaleLowerCase('ru').includes(search);
 });
 const summary=document.getElementById('taskHubSummary');
 if(summary){if(taskHubSelectedRef){const selected=all.find(row=>row.taskRef===taskHubSelectedRef);summary.innerHTML='<span>Открыта одна задача: '+esc(selected?.title||'Задача')+'</span> <button type="button" class="task-hub-show-all" data-task-show-all>Показать все задачи</button>'}else summary.textContent=active.length+' активных · '+done.length+' выполнено'}
 document.querySelectorAll('[data-task-filter]').forEach(button=>{
  const selected=button.dataset.taskFilter===taskHubFilter;
  button.classList.toggle('active',selected);
  button.setAttribute('aria-pressed',String(selected));
 });
 if(!visible.length){
  host.innerHTML='<div class="task-hub-empty">'+(search?'Ничего не найдено. Попробуй изменить запрос.':taskHubFilter==='done'?'Здесь появятся выполненные задачи.':taskHubFilter==='all'?'Пока нет задач. Добавь первую выше или создай её внутри цели.':'Все задачи выполнены. Можно выдохнуть или добавить следующее дело.')+'</div>';
  return;
 }
 host.innerHTML=visible.map(row=>{
  const attrs='data-task-ref="'+esc(row.taskRef)+'" data-task-source="'+row.source+'"'+(row.index!==undefined?' data-task-index="'+row.index+'"':'')+(row.branchId?' data-task-branch="'+esc(row.branchId)+'"':'')+(row.projectId?' data-task-project="'+esc(row.projectId)+'"':'')+(row.subIndex!==undefined?' data-task-sub="'+row.subIndex+'"':'');
  const due=esc(formatTaskDueDate(row.dueDate)),priority=row.priority==='urgent'?'Срочно':row.priority==='important'?'Важно':'Обычный';
  const editControls='<details class="task-hub-edit"><summary>Изменить</summary><div class="task-hub-edit-fields"><label>Срок<input type="date" '+attrs+' data-task-field="dueDate" value="'+esc(row.dueDate||'')+'"></label><label>Приоритет<select '+attrs+' data-task-field="priority"><option value="normal" '+((row.priority||'normal')==='normal'?'selected':'')+'>Обычный</option><option value="important" '+(row.priority==='important'?'selected':'')+'>Важный</option><option value="urgent" '+(row.priority==='urgent'?'selected':'')+'>Срочный</option></select></label><label>Квадрант<select '+attrs+' data-task-field="navigatorQuadrant"><option value="" '+(!row.task.navigatorQuadrant?'selected':'')+'>Не распределена</option>'+LIFE_NAV_QUADRANTS.map(q=>'<option value="'+q[0]+'" '+(row.task.navigatorQuadrant===q[0]?'selected':'')+'>'+q[1]+'</option>').join('')+'</select></label></div></details>';
  const deleteControl='<button type="button" class="task-hub-plan-event task-hub-delete" data-task-delete="'+esc(row.taskRef)+'" aria-label="Удалить задачу">Удалить</button>';
  const linkedEvents=(state.events||[]).filter(event=>event.relatedTaskRef===row.taskRef||event.relatedTaskArchivedRef===row.taskRef);
  const eventDetails=linkedEvents.length?'<div class="task-hub-detail-events"><b>Связанные события</b>'+linkedEvents.map(event=>'<p>'+esc(event.title||'Событие')+' · '+esc(formatTaskDueDate(event.start||event.date||''))+'</p>').join('')+'</div>':'';
  const steps=row.source==='project'?(row.project?.nextStepSteps||[]):(row.task.steps||row.task.implementationSteps||[]);
  const stepDetails=Array.isArray(steps)&&steps.length?'<div class="task-hub-detail-steps"><b>Шаги по реализации</b><ul>'+steps.map(step=>{const item=typeof step==='string'?{text:step}:step||{};return item.text||item.title?'<li>'+esc(item.text||item.title)+'</li>':''}).join('')+'</ul></div>':'';
  const detailText=String(row.task.note||row.task.description||row.project?.notes||'').trim();
  return '<article class="task-hub-row '+(row.task.done?'is-done':'')+'" data-task-ref="'+esc(row.taskRef)+'"><label class="task-hub-check"><input type="checkbox" '+(row.task.done?'checked':'')+' '+attrs+' aria-label="Отметить задачу выполненной"></label><div class="task-hub-row-content"><button type="button" class="task-hub-title" data-task-detail-toggle aria-expanded="false">'+esc(row.title)+'</button><small class="task-hub-context">'+esc(row.context)+'</small><div class="task-hub-detail" hidden><div class="task-hub-detail-meta"><span>'+due+'</span><span>'+priority+'</span></div>'+(detailText?'<p>'+esc(detailText)+'</p>':'')+eventDetails+stepDetails+editControls+'</div></div><span class="task-hub-state">'+(row.task.done?'Готово':'К выполнению')+'</span><button type="button" class="task-hub-plan-event" data-task-plan-event="'+esc(row.taskRef)+'">＋ Событие</button>'+deleteControl+'</article>' }).join('');
}
document.getElementById('taskHubForm')?.addEventListener('submit',event=>{
 event.preventDefault();
 const input=document.getElementById('taskHubInput');
 const title=input?.value.trim();
 if(!title)return;
 state.quickTasks ||= [];
 const item={id:'qt'+Date.now(),title,done:false,isPinned:false,createdAt:Date.now(),dueDate:document.getElementById('taskHubDueDate')?.value||'',priority:document.getElementById('taskHubPriority')?.value||'normal'};
 state.quickTasks.push(item);
 if(!save()){state.quickTasks=state.quickTasks.filter(task=>task!==item);return}
 input.value='';
 const dueInput=document.getElementById('taskHubDueDate');if(dueInput)dueInput.value='';
 const priorityInput=document.getElementById('taskHubPriority');if(priorityInput)priorityInput.value='normal';
 taskHubFilter='active';
 renderTasks();
 toast('Задача добавлена');
});
document.getElementById('taskHubList')?.addEventListener('change',event=>{
 const control=event.target.closest('[data-task-source]');
 if(!control)return;
 const source=control.dataset.taskSource,index=Number(control.dataset.taskIndex),branch=state.branches?.find(item=>item.id===control.dataset.taskBranch);
 let target=null,project=null,subtask=null;
 if(source==='quick')target=state.quickTasks?.[index];
 if(source==='branch')target=branch?.items?.[index];
 if(source==='project')project=[...(state.projects?.active||[]),...(state.projects?.inDevelopment||[])].find(item=>item.id===control.dataset.taskProject);
 if(source==='subtask'){
  const parent=branch?.items?.[index],subIndex=Number(control.dataset.taskSub);
  if(parent?.subtasks?.[subIndex]!==undefined){
   if(typeof parent.subtasks[subIndex]==='string')parent.subtasks[subIndex]={title:parent.subtasks[subIndex],done:false};
   subtask=parent.subtasks[subIndex];
  }
 }
 if(control.type==='checkbox'){
  if(source==='project'&&project){project.nextStepDone=control.checked;project.nextStepDoneFor=String(project.nextStep||'')}
  else if(source==='subtask'&&subtask)subtask.done=control.checked;
  else if(target)target.done=control.checked;
 }else if(control.dataset.taskField){
  const field=control.dataset.taskField,value=control.value;
  if(source==='project'&&project){if(field==='dueDate')project.nextStepDueDate=value;if(field==='priority')project.nextStepPriority=value;if(field==='navigatorQuadrant')project.nextStepNavigatorQuadrant=value}
  else if(source==='subtask'&&subtask)subtask[field]=value;
  else if(target)target[field]=value;
 }
 if(save()){renderTasks();renderSmartFocus();renderMap();renderProjects()}
});
document.getElementById('taskHubSummary')?.addEventListener('click',event=>{if(!event.target.closest('[data-task-show-all]'))return;taskHubSelectedRef='';taskHubFilter='active';renderTasks()});
document.getElementById('taskHubList')?.addEventListener('click',event=>{
 const detailToggle=event.target.closest('[data-task-detail-toggle]');if(detailToggle){const row=detailToggle.closest('.task-hub-row'),detail=row?.querySelector('.task-hub-detail');if(detail){detail.hidden=!detail.hidden;detailToggle.setAttribute('aria-expanded',String(!detail.hidden));row.classList.toggle('is-expanded',!detail.hidden)}return}
 const remove=event.target.closest('[data-task-delete]');
 if(remove){deleteTaskHubItem(remove.dataset.taskDelete);return}
 const button=event.target.closest('[data-task-plan-event]');if(button)openCalendarForTask(button.dataset.taskPlanEvent);
});
document.getElementById('taskHubSearch')?.addEventListener('input',renderTasks);
document.querySelector('.task-hub-filters')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-task-filter]');
 if(!button||!event.currentTarget.contains(button))return;
 taskHubFilter=button.dataset.taskFilter;
 renderTasks();
});

function renderAll(){renderTasks();renderOverview();renderDailyContext();renderRelationships();renderHealth();renderProjects();renderMap();renderEvents();renderTransactions();renderNotes();renderWishes();renderJournal();renderStats();renderArchive();renderGenealogy();renderInnerCore()}
/* Focus Day creation carries its default quadrant through the existing quick-task modal. */
function openModal(type,branchId,sphereId,origin=''){if(type==='event'){resetCalendarEventForm();goto('calendar');requestAnimationFrame(()=>document.getElementById('eventTitle')?.focus());return}activeModal={type,branchId,sphereId,origin};document.getElementById('modalForm').reset();document.getElementById('modalTitle').textContent=({branch:'Новое направление',task:'Новая задача',quickTask:'Новая задача',event:'Новое событие',transaction:'Новая финансовая запись'}[type]);const dateInput=document.getElementById('modalDate');const dateLabel=document.getElementById('modalDateWrap').querySelector('label');dateInput.type=type==='transaction'?'number':'date';dateInput.placeholder=type==='transaction'?'Сумма в рублях':'';dateLabel.textContent=type==='transaction'?'Сумма в рублях': 'Дата';document.getElementById('modalDateWrap').style.display=['branch','event','transaction'].includes(type)?'grid':'none';if(type==='branch')dateLabel.textContent='Дедлайн цели (необязательно)';const sphereWrap=document.getElementById('modalSphereWrap'),sphereSelect=document.getElementById('modalSphere');if(sphereWrap&&sphereSelect){sphereSelect.innerHTML=LIFE_AREAS.map(a=>'<option value="'+a.id+'">'+a.name+'</option>').join('');sphereWrap.hidden=type!=='branch';sphereWrap.style.display=type==='branch'?'grid':'none';if(sphereId)sphereSelect.value=sphereId;}document.getElementById('modal').classList.add('show')}
function closeModal(){document.getElementById('modal').classList.remove('show');activeModal=null}
document.getElementById('modalCancel').onclick=closeModal;document.getElementById('modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
document.getElementById('modalForm').onsubmit=e=>{
 e.preventDefault();if(!activeModal)return;
 const title=document.getElementById('modalName').value.trim(),detail=document.getElementById('modalDetail').value.trim(),date=document.getElementById('modalDate').value,m=activeModal;
 if(!title){document.getElementById('modalName').focus();return}
 let addedItem=null,collection=null;
 try{
  if(m.type==='branch'){const colors=['#ff4d8d','#a855f7','#f59e0b','#10b981','#3b82f6','#ec4899','#8b5cf6','#f97316'];const branch={id:'b'+Date.now(),n:String(state.branches.length+1).padStart(2,'0'),title,createdAt:Date.now(),deadline:date||null,color:colors[state.branches.length%colors.length],x:600,y:100+state.branches.length*125,items:makeGoalItems(title),sphere:m.sphereId||document.getElementById('modalSphere')?.value||'growth'};state.branches.push(branch);addedItem=branch;collection=state.branches}
  if(m.type==='task'){const b=state.branches.find(x=>x.id===m.branchId);if(b){addedItem={title,note:detail,done:false,subtasks:[]};b.items.push(addedItem);collection=b.items}}
  if(m.type==='quickTask'){state.quickTasks ||= [];const fromFocusDay=m.origin==='focusDay',fromGlobalGoals=m.origin==='globalGoals';addedItem={id:'qt'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),title,note:detail,done:false,isPinned:!fromFocusDay&&!fromGlobalGoals,globalGoal:false,dashboardSection:fromFocusDay?'focusDay':'',createdAt:Date.now(),dueDate:'',priority:fromFocusDay?'urgent':fromGlobalGoals?'important':'normal',navigatorQuadrant:fromFocusDay?'important-urgent':fromGlobalGoals?'important-not-urgent':'',source:'dashboard'};state.quickTasks.push(addedItem);collection=state.quickTasks}
  if(m.type==='event'){addedItem={title,detail,date};state.events.push(addedItem);collection=state.events}
  if(m.type==='transaction'){addedItem={title,kind:detail||'Расход',amount:Number(date)||0,date:new Date().toLocaleDateString('ru-RU')};state.transactions.push(addedItem);collection=state.transactions}
  if(!save()){if(collection&&addedItem){const index=collection.indexOf(addedItem);if(index>=0)collection.splice(index,1)}return}
  closeModal();
  if(m.type==='quickTask'){if(m.origin==='focusDay'){renderSmartFocus();renderTasks();renderLifeNavigator()}else if(m.origin==='globalGoals'){renderWeekAgenda();renderTasks();renderLifeNavigator();renderLifeNavigatorSummary()}toast('Задача добавлена');return}
  renderAll();
 }catch(error){
  if(collection&&addedItem){const index=collection.indexOf(addedItem);if(index>=0)collection.splice(index,1)}
  console.error('LIFE SPACE task creation error',error);
  toast('Не удалось сохранить задачу. Проверь место в хранилище браузера.');
 }
};
document.getElementById('addEvent').onclick=()=>{if(editingEventIndex!==null)resetCalendarEventForm();goto('calendar');document.getElementById('eventTitle').focus()};
const eventAllDayToggle=document.getElementById('eventAllDay'),eventEndField=document.getElementById('eventEndField'),eventStartLabel=document.getElementById('eventStartLabel');
function syncCalendarAllDay(){
 const allDay=!!eventAllDayToggle?.checked,startInput=document.getElementById('eventStart'),endInput=document.getElementById('eventEnd');
 if(startInput)startInput.type=allDay?'date':'datetime-local';
 if(endInput){endInput.required=!allDay;if(allDay)endInput.value=''}
 if(eventEndField)eventEndField.hidden=allDay;
 if(eventStartLabel)eventStartLabel.textContent=allDay?'Дата':'Начало';
}
eventAllDayToggle?.addEventListener('change',syncCalendarAllDay);
syncCalendarAllDay();
function resetCalendarEventForm(){
 const form=document.getElementById('calendarEventForm');form?.reset();
 editingEventIndex=null;
 const heading=document.getElementById('eventFormHeading'),submit=document.getElementById('eventFormSubmit'),cancel=document.getElementById('eventEditCancel');
 if(heading)heading.textContent='Добавить событие';
 if(submit)submit.textContent='Сохранить событие';
 if(cancel)cancel.hidden=true;
 if(eventAllDayToggle)eventAllDayToggle.checked=false;
 syncCalendarAllDay();
 renderEventTaskOptions('');
}
function beginEventEdit(index){
 const event=state.events?.[index];if(!event)return;
 editingEventIndex=index;
 closeEventDetail();
 goto('calendar');
 const title=document.getElementById('eventTitle'),detail=document.getElementById('eventDetail'),startInput=document.getElementById('eventStart'),endInput=document.getElementById('eventEnd');
 const rawStart=String(event.start||event.date||event.startDate||''),rawEnd=String(event.end||event.endDate||'');
 const allDay=!!event.allDay||!rawStart.includes('T');
 if(title)title.value=event.title||'';
 if(detail)detail.value=event.detail||event.description||event.notes||'';
 if(eventAllDayToggle)eventAllDayToggle.checked=allDay;
 syncCalendarAllDay();
 if(startInput)startInput.value=allDay?rawStart.slice(0,10):rawStart.slice(0,16);
 if(endInput)endInput.value=allDay?'':rawEnd.slice(0,16);
 renderEventTaskOptions(event.relatedTaskRef||'');
 const heading=document.getElementById('eventFormHeading'),submit=document.getElementById('eventFormSubmit'),cancel=document.getElementById('eventEditCancel');
 if(heading)heading.textContent='Редактировать событие';
 if(submit)submit.textContent='Сохранить изменения';
 if(cancel)cancel.hidden=false;
 document.getElementById('calendarEventForm')?.scrollIntoView({behavior:'smooth',block:'start'});
 title?.focus({preventScroll:true});
}
document.getElementById('eventEditCancel')?.addEventListener('click',resetCalendarEventForm);
document.getElementById('calendarEventForm').onsubmit=e=>{
 e.preventDefault();
 const title=document.getElementById('eventTitle').value.trim(),detail=document.getElementById('eventDetail').value.trim(),start=document.getElementById('eventStart').value,end=document.getElementById('eventEnd').value,allDay=!!eventAllDayToggle?.checked;
 if(!title||!start||(!allDay&&!end)){toast(allDay?'Заполни название и дату события':'Заполни название, начало и окончание события');return}
 if(!allDay&&new Date(end)<new Date(start)){toast('Окончание не может быть раньше начала');return}
 const relatedTaskRef=document.getElementById('eventRelatedTask')?.value||'',relation=relatedTaskRef?taskRelationForRef(relatedTaskRef):null;
 const previous=editingEventIndex!==null?state.events[editingEventIndex]:null;
 const keepArchivedTaskRelation=!relation&&!relatedTaskRef&&!!previous?.relatedTaskArchived,keepPreviousRelation=(!relation&&previous?.relatedTaskRef&&previous.relatedTaskRef===relatedTaskRef)||keepArchivedTaskRelation;
 const eventItem={...(previous||{}),id:previous?.id||'ev'+Date.now(),title,detail,start:allDay?'':start,end:allDay?'':end,date:start,allDay,target:previous?.target||'local',createdAt:previous?.createdAt||Date.now(),relatedTaskRef:relatedTaskRef||(keepArchivedTaskRelation?null:''),relatedTaskArchived:!!(keepArchivedTaskRelation||(!relation&&previous?.relatedTaskArchived)),relatedTaskArchivedRef:relation?null:(keepArchivedTaskRelation?previous.relatedTaskArchivedRef:null),relatedTaskContext:relation?.row.context||(keepArchivedTaskRelation?previous.relatedTaskContext:'')||'',relatedTaskTitle:relation?.row.title||(keepPreviousRelation?previous.relatedTaskTitle:'')||'',relatedGoalId:relation?.goal?.id||(previous?.relatedGoalArchived&&!relation?null:(keepPreviousRelation?previous.relatedGoalId:''))||'',relatedGoalArchived:!!(previous?.relatedGoalArchived&&!relation),relatedGoalArchivedId:relation?.goal?null:(previous?.relatedGoalArchived?previous.relatedGoalArchivedId:null),relatedGoalContext:relation?.sphereName||(previous?.relatedGoalArchived?previous.relatedGoalContext:'')||'',relatedGoalTitle:relation?.goal?cleanGoalTitle(relation.goal.title):(keepPreviousRelation?previous.relatedGoalTitle:'')||'',relatedProjectId:relation?.project?.id||(keepPreviousRelation?previous.relatedProjectId:'')||'',relatedProjectTitle:relation?.project?.name||(keepPreviousRelation?previous.relatedProjectTitle:'')||'',relatedSphereId:relation?.goal?areaForBranch(relation.goal):(keepPreviousRelation?previous.relatedSphereId:'')||'',relatedSphereName:relation?.sphereName||(keepPreviousRelation?previous.relatedSphereName:'')||''};
 const index=editingEventIndex;
 if(index!==null&&previous)state.events[index]=eventItem;else state.events.push(eventItem);
 if(!save()){
  if(index!==null&&previous)state.events[index]=previous;else state.events=state.events.filter(item=>item!==eventItem);
  return;
 }
 resetCalendarEventForm();renderEventTaskOptions('');renderEvents();toast(index!==null?'Изменения события сохранены':'Событие сохранено');
};
for(const id of ['googleConnect','saveGoogleClient','googleRefresh']){const button=document.getElementById(id);if(button){button.disabled=true;button.title='Синхронизация Google Calendar пока не подключена';}}
const googleStatus=document.getElementById('googleStatus');if(googleStatus)googleStatus.textContent='Доступен локальный календарь';

function openFinanceOperationDialog(){
 const form=document.getElementById('financeForm'),dialog=document.getElementById('financeOperationDialog');
 if(!form||!dialog)return;
 pendingShoppingPurchaseId=null;form.reset();
 document.getElementById('financeType').value='expense';financeOptions();
 document.getElementById('financeDate').value=localISODate();
 document.getElementById('financeTransactionCurrency').value='RUB';
 document.getElementById('financeOperationDialogTitle').textContent='Новая операция';
 lastTransactionCurrency='RUB';transactionRateForDate='';updateTransactionRateInfo();
 if(!dialog.isConnected)document.body.appendChild(dialog);
 if(!dialog.open)dialog.showModal();
 requestAnimationFrame(()=>document.getElementById('financeAmount')?.focus());
}
document.getElementById('addTransaction').onclick=openFinanceOperationDialog;
document.getElementById('dashboardAddTransaction')?.addEventListener('click',openFinanceOperationDialog);
document.getElementById('financeOperationDialogClose')?.addEventListener('click',()=>document.getElementById('financeOperationDialog')?.close());
document.getElementById('financeOperationDialog')?.addEventListener('click',event=>{
 if(event.target===event.currentTarget)event.currentTarget.close();
});
document.getElementById('financeType').onchange=financeOptions;
document.getElementById('financeYear').onchange=()=>{state.uiSettings ||= {};state.uiSettings.financeYear=document.getElementById('financeYear').value;save();renderFinance()};document.getElementById('financeMonth').onchange=()=>{state.uiSettings ||= {};state.uiSettings.financeMonth=document.getElementById('financeMonth').value;save();renderFinance()};

document.getElementById('financeForm').onsubmit=async e=>{
 e.preventDefault();
 const amount=Number(document.getElementById('financeAmount').value),date=document.getElementById('financeDate').value;
 if(!(amount>0)||!date)return;
 const currency=document.getElementById('financeTransactionCurrency').value;
 let rate=0;
 if(currency==='RUB'){
  rate=1;
  transactionRateDate=date;
  transactionRateForDate=date;
 }else{
  if(transactionRateForDate!==date)await refreshOperationDateRate(false);
  rate=currencyRate(currency);
 }
 if(transactionRateForDate!==date||!rate){toast('Нет подтверждённого курса ЦБ на дату операции. Операция не сохранена.');return}
 const transaction={id:'tx'+Date.now(),type:document.getElementById('financeType').value,category:document.getElementById('financeCategory').value,amount,currency,rateToRub:rate,rateDate:transactionRateDate?new Date(transactionRateDate).toLocaleDateString('ru-RU'):'',date,comment:document.getElementById('financeComment').value.trim()};
 state.transactions.push(transaction);
 const previousShoppingList=state.shoppingList.slice();
 if(pendingShoppingPurchaseId)state.shoppingList=state.shoppingList.filter(item=>item.id!==pendingShoppingPurchaseId);
 populateFinanceYearOptions(date.slice(0,4));
 document.getElementById('financeYear').value=date.slice(0,4);
 document.getElementById('financeMonth').value=date.slice(5,7);
 if(!save()){state.transactions=state.transactions.filter(item=>item!==transaction);state.shoppingList=previousShoppingList;return}
 if(pendingShoppingPurchaseId){pendingShoppingPurchaseId=null;save();renderShoppingList()}
 document.getElementById('financeOperationDialog')?.close();
 document.getElementById('financeForm').reset();
 document.getElementById('financeDate').value=localISODate();
 document.getElementById('financeTransactionCurrency').value='RUB';
 lastTransactionCurrency='RUB';transactionRateForDate='';updateTransactionRateInfo();refreshOperationDateRate(false);financeOptions();renderFinance();toast('Операция добавлена');
};
document.getElementById('financeExport').onclick=()=>{const rows=[['Дата','Тип','Категория','Сумма','Валюта','Курс ЦБ (₽ за единицу)','Сумма в RUB','Дата курса','Комментарий'],...(state.transactions||[]).map(t=>[t.date,t.type==='income'?'Доход':'Расход',t.category,t.amount,t.currency||'RUB',t.rateToRub||1,rubValue(t),t.rateDate||'',t.comment||''])];const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='milana-finance.csv';a.click();URL.revokeObjectURL(u)};
document.getElementById('saveNote').onclick=()=>{const input=document.getElementById('noteInput'),text=input.value.trim();if(text){const note={text,date:new Date().toLocaleString('ru-RU')};state.notes.unshift(note);if(!save()){state.notes=state.notes.filter(item=>item!==note);return}input.value='';input.dataset.voiceBase='';renderNotes();toast('Заметка сохранена')}};

/* Voice notebook speech-to-text */
let speechRecognition=null,isListening=false;
const voiceBtn=document.getElementById('voiceToggle'),voiceInput=document.getElementById('noteInput');
function setVoiceUI(on,msg){isListening=on;voiceBtn.textContent=on?'■ Остановить диктовку':'● Начать диктовку';document.getElementById('voiceOrb').classList.toggle('listening',on);document.getElementById('voiceState').textContent=on?'Слушаю тебя…':(msg||'Готова записывать');}
voiceBtn.onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('В этом браузере нет распознавания речи. Попробуй Chrome.');return}if(isListening){speechRecognition?.stop();setVoiceUI(false,'Диктовка остановлена');return}speechRecognition=new SR();speechRecognition.lang='ru-RU';speechRecognition.continuous=true;speechRecognition.interimResults=true;let finalText='';speechRecognition.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t+' ';else interim+=t}voiceInput.value=(voiceInput.dataset.voiceBase||'')+finalText+interim};speechRecognition.onerror=e=>{setVoiceUI(false,'Не удалось распознать речь');document.getElementById('voiceHint').textContent='Проверь разрешение на микрофон и настройки браузера: '+e.error};speechRecognition.onend=()=>{voiceInput.dataset.voiceBase=voiceInput.value.trim()?voiceInput.value.trim()+' ':'';setVoiceUI(false,'Диктовка завершена')};voiceInput.dataset.voiceBase=voiceInput.value.trim()?voiceInput.value.trim()+' ':'';try{speechRecognition.start();setVoiceUI(true)}catch(e){setVoiceUI(false,'Не удалось запустить микрофон')}};
document.getElementById('clearNote').onclick=()=>{voiceInput.value='';voiceInput.dataset.voiceBase='';};

document.body.addEventListener('click',e=>{const trigger=e.target.closest('[data-open-wish]');if(trigger){e.preventDefault();e.stopPropagation();openWishPlan(Number(trigger.dataset.openWish))}});
document.body.addEventListener('click',e=>{const trigger=e.target.closest('[data-open-event]');if(trigger){e.preventDefault();e.stopPropagation();openEventDetail(Number(trigger.dataset.openEvent))}});
document.getElementById('closeEventDetail').onclick=closeEventDetail;document.getElementById('closeEventDetailBottom').onclick=closeEventDetail;document.getElementById('eventDetailOpenTask').onclick=()=>{const ref=activeEventTaskRef;closeEventDetail();if(ref)openTaskByRef(ref)};
document.getElementById('eventDetailEdit').onclick=()=>beginEventEdit(Number(document.getElementById('eventDetailEdit').dataset.eventIndex));document.getElementById('eventDetailModal').addEventListener('click',e=>{if(e.target.id==='eventDetailModal')closeEventDetail()});
document.getElementById('closeWishPlan').onclick=closeWishPlan;
document.getElementById('closeWishPlanBottom').onclick=closeWishPlan;
document.getElementById('wishPlanModal').addEventListener('click',e=>{if(e.target.id==='wishPlanModal')closeWishPlan()});
document.getElementById('wishPlanAddForm').onsubmit=e=>{e.preventDefault();const input=document.getElementById('wishPlanStepInput');addWishPlanStep(input.value);input.value='';input.focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('wishPlanModal').classList.contains('show'))closeWishPlan();if(e.key==='Escape'&&document.getElementById('eventDetailModal').classList.contains('show'))closeEventDetail()});
document.getElementById('addWish').onclick=()=>{const v=document.getElementById('wishInput').value.trim();if(v){state.wishes.push(v);state.wishPlans||={};state.wishPlans[v]=wishStarterSteps(v).map(text=>({text,done:false}));document.getElementById('wishInput').value='';save();renderWishes();renderOverview()}};
document.getElementById('saveJournal').onclick=()=>{const input=document.getElementById('journalInput'),textValue=input.value.trim();if(!textValue){toast('Добавь пару слов о своём состоянии');return}const entry={mood:document.getElementById('moodInput').value,energy:Number(document.getElementById('energyInput').value),text:textValue,date:new Date().toLocaleDateString('ru-RU'),createdAt:Date.now(),wheelScores:{...(state.wheelScores||{})}};state.journal.unshift(entry);if(!save()){state.journal=state.journal.filter(item=>item!==entry);return}input.value='';renderJournal();renderDailyContext();toast('Запись сохранена')};
document.getElementById('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='milana-life-space-backup.json';a.click();URL.revokeObjectURL(u)};
document.getElementById('importBtn').onclick=()=>document.getElementById('fileInput').click();
document.getElementById('fileInput').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  const parsed=JSON.parse(await file.text());
  if(parsed?.type==='LIFE_SPACE_FINANCE_MIGRATION_V1'&&parsed.financeConfig){
   const config=parsed.financeConfig,balances=config.yearlyBalances||{},legacy=config.legacy2026;
   const validRows=rows=>Array.isArray(rows)&&rows.every(row=>row&&typeof row.category==='string'&&Array.isArray(row.months)&&row.months.length===12&&row.months.every(value=>Number.isFinite(Number(value)))&&Number.isFinite(Number(row.total)));
   if(!balances||typeof balances!=='object'||Array.isArray(balances)||Object.entries(balances).some(([year,value])=>!/^\d{4}$/.test(year)||!value||!Number.isFinite(Number(value.openingBalance))||!Number.isFinite(Number(value.income))||!Number.isFinite(Number(value.expense)))||(legacy&&(!validRows(legacy.expenses)||!validRows(legacy.income)))){toast('Файл финансовой миграции повреждён или имеет неверный формат');return}
   const previous=structuredClone(state.financeConfig||{});
   state.financeConfig ||= {};
   state.financeConfig.yearlyBalances={...(state.financeConfig.yearlyBalances||{}),...balances};
   if(legacy)state.financeConfig.legacy2026=legacy;
   if(!save()){state.financeConfig=previous;toast('Не удалось сохранить финансовую историю');return}
   renderFinance();toast('Историческая финансовая сводка восстановлена. Остальные данные не изменены.');return;
  }
  const imported=normalizeState(parsed);
  if(!imported){toast('Файл не похож на резервную копию LIFE SPACE');return}
  if(!confirm('Полный импорт заменит текущие записи LIFE SPACE. Перед продолжением убедись, что у тебя есть свежая резервная копия. Продолжить?'))return;
  const previous=state;
  state=imported;
  populateFinanceYearOptions(state.uiSettings?.financeYear||String(new Date().getFullYear()));
  if(!save()){state=previous;renderAll();return}
  renderAll();renderAboutFields();
  toast('Резервная копия импортирована');
 }catch(err){console.error('LIFE SPACE import error',err);toast('Не удалось прочитать резервную копию')}
 finally{e.target.value=''}
};
if(ensureTaskIds()||vehiclePurchaseMonthFixed)save();
bindLifeNavigator();
renderAll();
if(ONE_PAGE_MODE){
 renderTasks();renderEvents();renderArchive();renderProjects();renderRelationships();renderHealth();renderInnerCore();renderGenealogy();drawMap();renderJournal();
}
activateMapTab(state.uiSettings?.mapTab||'wheel');
if(state.lifeNavigator?.city){const cityField=document.getElementById('lifeWeatherCity');if(cityField)cityField.value=state.lifeNavigator.city;if(Number.isFinite(Number(state.lifeNavigator.latitude))&&Number.isFinite(Number(state.lifeNavigator.longitude)))loadLifeWeather();else resolveLifeWeatherCity(state.lifeNavigator.city).then(loadLifeWeather).catch(error=>console.warn('Saved weather city could not be resolved:',error));}if(state.uiSettings?.financePrivacy)document.getElementById("page-finance").classList.add("privacy-on");document.getElementById("toggleFinancePrivacy").textContent=state.uiSettings?.financePrivacy?"Показать суммы":"Скрыть суммы";
/* About dossier tabs and persistent personal notes */
function embedAboutSections(){
 const host=document.getElementById('aboutExtraPanels');
 const aboutPage=document.getElementById('page-about');
 if(!host||!aboutPage)return;
 if(host.parentElement!==aboutPage)aboutPage.appendChild(host);
 ['projects','relationships','health','inner'].forEach(id=>{
  const page=document.getElementById('page-'+id);
  if(!page||page.dataset.aboutEmbedded==='true')return;
  const panel=document.createElement('div');
  panel.className='about-panel';
  panel.id='about-'+id;
  panel.hidden=true;
  page.classList.remove('page','active');
  page.classList.add('embedded-about-page');
  page.dataset.aboutEmbedded='true';
  panel.appendChild(page);
  host.appendChild(panel);
 });
}

function activateAboutTab(id){
 const button=document.querySelector('#aboutTabs [data-about="'+id+'"]');
 const panel=document.getElementById('about-'+id);
 if(!button||!panel)return false;
 document.querySelectorAll('#aboutTabs [data-about]').forEach(x=>{
  const active=x===button;
  x.classList.toggle('active',active);
  x.setAttribute('aria-selected',String(active));
  x.setAttribute('tabindex',active?'0':'-1');
 });
 if(ONE_PAGE_MODE){
  document.querySelectorAll('#page-about .about-panel').forEach(x=>{x.hidden=false;x.style.display='block';x.classList.toggle('active',x===panel)});
  panel.hidden=false;panel.style.display='block';
  viewState.aboutTab=id;
  if(id==='genealogy')renderGenealogy();
  try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
  panel.scrollIntoView({behavior:'smooth',block:'start'});
  return true;
 }
 document.querySelectorAll('#page-about .about-panel').forEach(x=>{
  const active=x===panel;
  x.classList.toggle('active',active);
  x.hidden=!active;
  x.style.display=active?'block':'none';
 });
 panel.classList.add('active');panel.hidden=false;panel.style.display='block';
 viewState.aboutTab=id;
 button.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
 if(id==='genealogy')renderGenealogy();
 try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
 return true;
}

// Daily context shortcut: open About → Genealogy and scroll to its panel.
document.addEventListener('click', event => {
 const button = event.target?.closest?.('[data-goto="about-genealogy"]');
 if (!button) return;
 event.preventDefault();
 event.stopPropagation();
 goto('about');
 activateAboutTab('genealogy');
 requestAnimationFrame(() => {
  const target = document.getElementById('about-genealogy');
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
 });
}, true);
document.getElementById('aboutTabs')?.addEventListener('click',e=>{
 const button=e.target.closest('button[data-about]');
 if(!button)return;
 e.preventDefault();e.stopPropagation();
 activateAboutTab(button.dataset.about);
});
document.querySelectorAll('#aboutTabs button[data-about]').forEach(button=>{
 button.addEventListener('click',()=>activateAboutTab(button.dataset.about));
});
document.getElementById('aboutTabs')?.addEventListener('keydown',e=>{
 const button=e.target.closest('button[data-about]');
 if(button&&(e.key==='Enter'||e.key===' ')){e.preventDefault();activateAboutTab(button.dataset.about)}
});
const ABOUT_PROFILE_DEFAULTS={};
function renderAboutFields(){
 state.about ||= {};
 let changed=false;
 document.querySelectorAll('[data-about-field]').forEach(el=>{
  const key=el.dataset.aboutField;
  if(state.about[key]===undefined&&ABOUT_PROFILE_DEFAULTS[key]){state.about[key]=ABOUT_PROFILE_DEFAULTS[key];changed=true}
  el.value=state.about[key]??'';
  const commitAboutValue=()=>{state.about||={};state.about[key]=el.value;save()};
  el.oninput=()=>{
   state.about||={};state.about[key]=el.value;
   clearTimeout(el._aboutSaveTimer);
   el._aboutSaveTimer=setTimeout(commitAboutValue,350);
  };
  el.onchange=()=>{clearTimeout(el._aboutSaveTimer);commitAboutValue()};
 });
 if(changed)save();
}
renderAboutFields();
embedAboutSections();if(viewState.aboutTab)activateAboutTab(viewState.aboutTab);
populateFinanceYearOptions(state.uiSettings?.financeYear||String(new Date().getFullYear()));document.getElementById('financeYear').value=state.uiSettings?.financeYear||String(new Date().getFullYear());document.getElementById('financeMonth').value=state.uiSettings?.financeMonth||String(new Date().getMonth()+1).padStart(2,'0');document.getElementById('financeDate').value=localISODate();financeOptions();renderFinance();if(state.uiSettings?.financePrivacy){document.getElementById('page-finance').classList.add('privacy-on');document.getElementById('toggleFinancePrivacy').textContent='Показать суммы'}document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;document.getElementById('financeBaseCurrency').textContent='Итоги в '+financeDisplayCurrency;document.getElementById('savingsCurrencyLabel').textContent=financeDisplayCurrency;lastTransactionCurrency=document.getElementById('financeTransactionCurrency').value;loadCBRRates().then(()=>refreshOperationDateRate(false));
/* Restore the last open section, its scroll position and inner settings after the UI is ready. */
if(viewState.aboutTab){const aboutBtn=document.querySelector('[data-about="'+viewState.aboutTab+'"]');if(aboutBtn)aboutBtn.click()}
const rememberedPage=['projects','relationships','health','inner'].includes(viewState.page)?'about':(document.getElementById('page-'+viewState.page)?viewState.page:(viewState.page==='genealogy'?'about':'overview'));document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+rememberedPage));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===rememberedPage));document.getElementById('crumb').textContent='LIFE SPACE / '+({overview:'ОБЗОР',map:'ЦЕЛИ И БАЛАНС',calendar:'КАЛЕНДАРЬ',finance:'ФИНАНСЫ',notes:'ЗАМЕТКИ',wishes:'ЖЕЛАНИЯ',journal:'ДНЕВНИК',stats:'СТАТИСТИКА',archive:'АРХИВ',about:'ОБО МНЕ',relationships:'ОТНОШЕНИЯ',health:'ЗДОРОВЬЕ',projects:'ПРОЕКТЫ',inner:'ВНУТРЕННЯЯ ОПОРА',genealogy:'РОДОСЛОВНАЯ И ДНК'}[rememberedPage]||rememberedPage).toUpperCase();if(rememberedPage==='map')drawMap();if(viewState.financeDisplayCurrency&&cbrRates[viewState.financeDisplayCurrency]){financeDisplayCurrency=viewState.financeDisplayCurrency;document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;renderFinance()}
/* Header quick actions use the existing LIFE SPACE data model and finance form. */
const headerNotesDialog=document.getElementById('headerNotesDialog');
const headerExpenseDialog=document.getElementById('headerExpenseDialog');
const headerProfileDialog=document.getElementById('headerProfileDialog');
const headerProfileSummary=document.getElementById('headerProfileSummary');
document.getElementById('headerProfileBtn')?.addEventListener('click',()=>{
 if(headerProfileDialog?.open)headerProfileDialog.close();
 goto('about');
});
document.getElementById('headerProfileOpenAbout')?.addEventListener('click',()=>{
 headerProfileDialog?.close();goto('about');
});

// Header shortcuts: date opens the calendar, weather icon opens the Gismeteo forecast.
document.getElementById('smartDateOpen')?.addEventListener('click',()=>goto('calendar'));
const headerWeatherDialog=document.getElementById('headerWeatherDialog');
document.getElementById('smartWeatherOpen')?.addEventListener('click',()=>{
 if(!headerWeatherDialog)return;
 headerWeatherDialog.showModal();
 loadHeaderWeatherForecast();
});
document.querySelectorAll('[data-close-weather-dialog]').forEach(button=>button.addEventListener('click',()=>headerWeatherDialog?.close()));
headerWeatherDialog?.addEventListener('click',event=>{
 if(event.target===headerWeatherDialog)headerWeatherDialog.close();
});
const HEADER_WEATHER_CODES={0:['Ясно','☀️'],1:['Преимущественно ясно','🌤️'],2:['Переменная облачность','⛅'],3:['Облачно','☁️'],45:['Туман','🌫️'],48:['Изморозь, туман','🌫️'],51:['Морось','🌦️'],53:['Морось','🌦️'],55:['Сильная морось','🌧️'],56:['Ледяная морось','🌧️'],57:['Сильная ледяная морось','🌧️'],61:['Небольшой дождь','🌧️'],63:['Дождь','🌧️'],65:['Сильный дождь','🌧️'],66:['Ледяной дождь','🌧️'],67:['Сильный ледяной дождь','🌧️'],71:['Небольшой снег','🌨️'],73:['Снег','❄️'],75:['Сильный снег','❄️'],77:['Снежные зёрна','🌨️'],80:['Кратковременный дождь','🌦️'],81:['Ливень','🌧️'],82:['Сильный ливень','⛈️'],85:['Снегопад','🌨️'],86:['Сильный снегопад','❄️'],95:['Гроза','⛈️'],96:['Гроза с градом','⛈️'],99:['Сильная гроза с градом','⛈️']};
function headerWeatherCode(code){return HEADER_WEATHER_CODES[Number(code)]||['Погодные условия','🌤️']}
async function loadHeaderWeatherForecast(){
 const week=document.getElementById('headerWeatherWeek'),temp=document.getElementById('headerWeatherCurrentTemp'),condition=document.getElementById('headerWeatherCurrentCondition'),icon=document.getElementById('headerWeatherConditionIcon'),details=document.getElementById('headerWeatherCurrentDetails'),updated=document.getElementById('headerWeatherUpdated');
 if(week)week.innerHTML='<p class="muted small">Загружаем прогноз…</p>';
 try{
  const saved=state.lifeNavigator||{};
  const weatherTitle=document.getElementById('headerWeatherTitle');
  if(weatherTitle)weatherTitle.textContent='Погода · '+(saved.city||'Владивосток');
  const lat=saved.latitude!=null&&saved.latitude!==''&&Number.isFinite(Number(saved.latitude))?Number(saved.latitude):43.1155;
  const lon=saved.longitude!=null&&saved.longitude!==''&&Number.isFinite(Number(saved.longitude))?Number(saved.longitude):131.8855;
  const tz=saved.timezone||'Asia/Vladivostok';
  const params=new URLSearchParams({latitude:String(lat),longitude:String(lon),current:'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',forecast_days:'7',timezone:tz,wind_speed_unit:'ms'});
  const response=await fetch('https://api.open-meteo.com/v1/forecast?'+params.toString());if(!response.ok)throw new Error('Погодный сервис недоступен');
  const data=await response.json(),cur=data.current,d=data.daily,[label,symbol]=headerWeatherCode(cur.weather_code);
  if(temp)temp.textContent=Math.round(cur.temperature_2m)+'°C';
  if(condition)condition.textContent=label+' · ощущается как '+Math.round(cur.apparent_temperature)+'°C';
  if(icon)icon.textContent=symbol;
  if(details)details.innerHTML='<div><small>Влажность</small><b>'+Math.round(cur.relative_humidity_2m)+'%</b></div><div><small>Давление</small><b>'+Math.round(cur.pressure_msl)+' гПа</b></div><div><small>Ветер</small><b>'+Math.round(cur.wind_speed_10m)+' м/с</b></div>';
  if(week)week.innerHTML=d.time.map((date,i)=>{const day=new Date(date+'T12:00:00'),name=i===0?'Сегодня':i===1?'Завтра':new Intl.DateTimeFormat('ru-RU',{weekday:'short'}).format(day),[desc,emoji]=headerWeatherCode(d.weather_code[i]),rain=d.precipitation_probability_max?.[i];return '<article class="header-weather-day"><b>'+esc(name)+'</b><time>'+day.toLocaleDateString('ru-RU',{day:'numeric',month:'short'})+'</time><span class="header-weather-day-icon" aria-label="'+esc(desc)+'">'+emoji+'</span><div class="header-weather-day-temps"><strong>'+Math.round(d.temperature_2m_max[i])+'°</strong><span>'+Math.round(d.temperature_2m_min[i])+'°</span></div><small>'+esc(desc)+'</small><small class="header-weather-day-extra">'+(rain==null?'—':'☂ '+rain+'%')+' · '+Math.round(d.wind_speed_10m_max[i])+' м/с</small></article>'}).join('');
  if(updated)updated.textContent='Обновлено: '+new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:tz}).format(new Date());
 }catch(error){if(temp)temp.textContent='Погода временно недоступна';if(condition)condition.textContent='Попробуй обновить окно позже';if(week)week.innerHTML='<p class="muted small">Не удалось загрузить прогноз на неделю. Проверь подключение к интернету.</p>';console.warn('Header weather forecast:',error)}
}


const headerClockDialog=document.getElementById('headerClockDialog');
const headerClockDetail=document.getElementById('headerClockDetail');
const headerClockBoth=document.getElementById('headerClockBoth');
const HEADER_CLOCKS=[{zone:'Asia/Vladivostok',name:'Владивосток',short:'ВЛД',timeId:'headerClockVladivostok'},{zone:'Europe/Moscow',name:'Москва',short:'МСК',timeId:'headerClockMoscow'}];
function headerClockParts(zone){
 const now=new Date();
 const time=new Intl.DateTimeFormat('ru-RU',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
 const date=new Intl.DateTimeFormat('ru-RU',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);
 const offsetLabel=new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(now).find(part=>part.type==='timeZoneName')?.value||'GMT';
 const match=offsetLabel.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
 const offset=match?(match[1]==='-'?-1:1)*(Number(match[2])*60+Number(match[3]||0)):0;
 return {time,date,offsetLabel:offsetLabel.replace('GMT','UTC'),offset};
}
function updateHeaderClocks(){
 HEADER_CLOCKS.forEach(clock=>{const el=document.getElementById(clock.timeId);if(el)el.textContent=headerClockParts(clock.zone).time});
 if(headerClockDialog?.open){const selected=headerClockDialog.dataset.zone||HEADER_CLOCKS[0].zone;showHeaderClockDetail(selected)}
}
function showHeaderClockDetail(zone){
 const clock=HEADER_CLOCKS.find(item=>item.zone===zone)||HEADER_CLOCKS[0],parts=headerClockParts(clock.zone),other=HEADER_CLOCKS.find(item=>item.zone!==clock.zone),otherParts=headerClockParts(other.zone);
 const delta=parts.offset-otherParts.offset,diff=Math.abs(delta)/60,deltaLabel=delta===0?'Одинаковое время':(delta>0?'Опережает':'Отстаёт')+' '+diff+' ч';
 headerClockDialog.dataset.zone=clock.zone;
 document.getElementById('headerClockDialogTitle').textContent=clock.name;
 if(headerClockDetail)headerClockDetail.innerHTML='<b>'+esc(parts.time)+'</b><span>'+esc(parts.date)+'</span><small>'+esc(parts.offsetLabel)+' · '+esc(clock.zone)+'</small>';
 if(headerClockBoth)headerClockBoth.innerHTML=HEADER_CLOCKS.map(item=>{const p=headerClockParts(item.zone);return '<div><small>'+esc(item.name)+'</small><b>'+esc(p.time)+'</b><span>'+esc(p.offsetLabel)+'</span></div>'}).join('')+'<p>'+esc(clock.name+' '+deltaLabel+' по сравнению с '+other.name)+'</p>';
}
document.querySelectorAll('[data-header-clock]').forEach(button=>button.addEventListener('click',()=>{
 const zone=button.dataset.headerClock;showHeaderClockDetail(zone);headerClockDialog?.showModal();
}));
updateHeaderClocks();setInterval(updateHeaderClocks,15000);
const headerNoteDestination=document.getElementById('headerQuickNoteDestination');
const headerWheelSphereWrap=document.getElementById('headerWheelSphereWrap');
const headerWheelSphere=document.getElementById('headerWheelSphere');
if(headerWheelSphere)headerWheelSphere.innerHTML=LIFE_AREAS.map(area=>'<option value="'+esc(area.id)+'">'+esc(area.name)+'</option>').join('');
function updateHeaderNoteDestination(){
 const isWheel=headerNoteDestination?.value==='wheel';
 if(headerWheelSphereWrap)headerWheelSphereWrap.hidden=!isWheel;
 if(headerWheelSphere)headerWheelSphere.required=isWheel;
 const hints={journal:'Мысли дня → Дневник → мысли дня.',event:'Событие дня → Календарь → событие на выбранную дату и время.',business:'Бизнес-идея → Идеи и заметки → бизнес-идеи.',joy:'Что радует → Желания → список радостей.',task:'Что сделать сейчас → Обзор → текущие задачи.',wheel:'Заметка для Колеса жизни → Идеи и заметки → запись с выбранной сферой.'};
 const hint=document.getElementById('headerNoteDestinationHint');if(hint)hint.textContent=hints[headerNoteDestination?.value]||'Выбери раздел, куда сохранить запись.';
}
headerNoteDestination?.addEventListener('change',updateHeaderNoteDestination);
updateHeaderNoteDestination();
document.getElementById('headerNotesBtn')?.addEventListener('click',()=>{
 if(!headerNotesDialog)return;
 updateHeaderNoteDestination();headerNotesDialog.showModal();
 requestAnimationFrame(()=>document.getElementById('headerQuickNoteText')?.focus());
});
document.getElementById('headerExpenseBtn')?.addEventListener('click',()=>{
 if(!headerExpenseDialog)return;
 const source=document.getElementById('financeCategory'),target=document.getElementById('headerQuickExpenseCategory');
 if(source&&target){target.innerHTML=source.innerHTML;target.value=source.value;if(!target.options.length)target.add(new Option('Прочее','Прочее'))}
 document.getElementById('headerQuickExpenseDate').value=localISODate();
 headerExpenseDialog.showModal();
 requestAnimationFrame(()=>document.getElementById('headerQuickExpenseAmount')?.focus());
});
document.querySelectorAll('[data-close-header-dialog]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog')?.close()));
[headerNotesDialog,headerExpenseDialog,headerProfileDialog,headerClockDialog].filter(Boolean).forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()}));
let headerNoteRecognition=null;
document.getElementById('headerNoteVoiceBtn')?.addEventListener('click',()=>{
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition,status=document.getElementById('headerNoteVoiceStatus'),button=document.getElementById('headerNoteVoiceBtn');
 if(!SpeechRecognition){if(status)status.textContent='Голосовой ввод не поддерживается этим браузером';return}
 if(headerNoteRecognition){headerNoteRecognition.stop();headerNoteRecognition=null;return}
 const recognition=new SpeechRecognition();headerNoteRecognition=recognition;recognition.lang='ru-RU';recognition.continuous=true;recognition.interimResults=false;
 if(status)status.textContent='Слушаю… нажми кнопку, чтобы остановить';if(button)button.textContent='■ Остановить запись';
 recognition.onresult=event=>{const input=document.getElementById('headerQuickNoteText'),parts=[];for(let i=event.resultIndex;i<event.results.length;i++)if(event.results[i].isFinal)parts.push(event.results[i][0].transcript.trim());if(parts.length&&input){input.value=(input.value.trim()?input.value.trim()+' ':'')+parts.join(' ');input.dispatchEvent(new Event('input',{bubbles:true}))}};
 recognition.onerror=event=>{if(status)status.textContent=event.error==='not-allowed'?'Разреши доступ к микрофону':'Не удалось распознать речь'};
 recognition.onend=()=>{headerNoteRecognition=null;if(button)button.textContent='🎙 Голосовой ввод';if(status&&status.textContent==='Слушаю… нажми кнопку, чтобы остановить')status.textContent='Голосовой ввод завершён'};
 recognition.start();
});
document.getElementById('headerQuickNoteForm')?.addEventListener('submit',event=>{
 event.preventDefault();
 const input=document.getElementById('headerQuickNoteText'),textValue=input.value.trim(),destination=headerNoteDestination?.value;
 if(!textValue)return;
 const now=Date.now(),date=localISODate();
 if(destination==='journal'){
  state.journal||=[];state.journal.push({id:'j'+now,mood:'Мысли дня',text:textValue,date,createdAt:now});
 }else if(destination==='event'){
  state.events||=[];const current=new Date(),time=String(current.getHours()).padStart(2,'0')+':'+String(current.getMinutes()).padStart(2,'0');
  state.events.push({id:'ev'+now,title:textValue,detail:'',date,start:date+'T'+time,createdAt:now});
 }else if(destination==='business'){
  state.notes||=[];state.notes.push({id:'in'+now,text:textValue,type:'business-idea',date,createdAt:now});
 }else if(destination==='joy'){
  state.wishes||=[];if(!state.wishes.includes(textValue))state.wishes.push(textValue);
 }else if(destination==='task'){
  state.quickTasks||=[];state.quickTasks.push({id:'qt'+now,title:textValue,done:false,createdAt:now,dueDate:date,priority:'normal',focusDay:true});
 }else if(destination==='wheel'){
  const sphereId=headerWheelSphere?.value,area=LIFE_AREAS.find(item=>item.id===sphereId);if(!area){toast('Выбери сферу Колеса жизни');return}
  state.notes||=[];state.notes.push({id:'in'+now,text:textValue,type:'wheel-note',sphereId,sphereName:area.name,date,createdAt:now});
 }else{toast('Выбери, куда сохранить запись');return}
 if(!save())return;
 input.value='';headerNotesDialog?.close();renderAll();toast('Запись сохранена');
});
document.getElementById('headerQuickExpenseForm')?.addEventListener('submit',event=>{
 event.preventDefault();
 const amount=Number(document.getElementById('headerQuickExpenseAmount').value),date=document.getElementById('headerQuickExpenseDate').value;
 if(!(amount>0)||!date)return;
 const type=document.getElementById('financeType'),category=document.getElementById('financeCategory'),currency=document.getElementById('financeTransactionCurrency'),amountField=document.getElementById('financeAmount'),dateField=document.getElementById('financeDate'),comment=document.getElementById('financeComment');
 type.value='expense';
 if(category&&[...category.options].some(option=>option.value===document.getElementById('headerQuickExpenseCategory').value))category.value=document.getElementById('headerQuickExpenseCategory').value;
 amountField.value=String(amount);dateField.value=date;comment.value=document.getElementById('headerQuickExpenseComment').value.trim();currency.value='RUB';lastTransactionCurrency='RUB';
 headerExpenseDialog.close();
 document.getElementById('financeForm').requestSubmit();
});
requestAnimationFrame(()=>restoreScrollForPage(rememberedPage));


/* MY ACTIVITY — personal interests, notes and resource links */
const LIFE_ACTIVITY_ITEMS=[
 {id:'ai-tools',icon:'✦',title:'ИИ и нейросети',caption:'Изучение и эксперименты',description:'Изучаю возможности искусственного интеллекта, пробую новые инструменты и ищу способы применять их в творчестве и повседневных задачах.'},
 {id:'life-space',icon:'▦',title:'LIFE SPACE',caption:'Мой навигатор жизни',description:'Разрабатываю и улучшаю собственный борд MILANA · LIFE SPACE: структуру, интерфейс, функции и удобные способы организовать жизнь.'},
 {id:'processes',icon:'↗',title:'Оптимизация',caption:'Документы и процессы',description:'Упрощаю документы, систематизирую информацию и проектирую более понятные и эффективные процессы.'},
 {id:'ai-art',icon:'◈',title:'ИИ-картины',caption:'Визуальное творчество',description:'Создаю изображения с помощью нейросетей, экспериментирую со стилями, образами и визуальными идеями.'},
 {id:'ai-stories',icon:'✎',title:'ИИ-истории',caption:'Сюжеты и миры',description:'Создаю истории, персонажей и вымышленные миры с помощью ИИ, развиваю сюжеты и художественные концепции.'}
];
function activityStorage(id){
 state.lifeActivities ||= {};
 state.lifeActivities[id] ||= {notes:'',links:[],status:'active'};
 const item=state.lifeActivities[id];
 item.notes=String(item.notes||'');
 item.links=Array.isArray(item.links)?item.links:[];
 item.files=Array.isArray(item.files)?item.files:[];
 if(!['active','inactive','completed'].includes(item.status))item.status='active';
 return item;
}
function activityStatusInfo(status){
 const values={active:{label:'Активен',className:'is-active'},inactive:{label:'Не активен',className:'is-inactive'},completed:{label:'Завершён',className:'is-completed'}};
 return values[status]||values.active;
}
function renderDashboardActivityList(){
 const host=document.getElementById('dashboardActivityList');if(!host)return;
 host.innerHTML=LIFE_ACTIVITY_ITEMS.map(item=>{
  const data=activityStorage(item.id),status=activityStatusInfo(data.status);
  return '<button type="button" class="dashboard-activity-item" data-dashboard-activity="'+item.id+'"><span aria-hidden="true">'+item.icon+'</span><span>'+esc(item.title)+'</span><span class="activity-status-badge '+status.className+'">'+status.label+'</span><span aria-hidden="true">↗</span></button>';
 }).join('');
}
document.getElementById('dashboardActivitiesOpen')?.addEventListener('click',openActivityDialog);
document.getElementById('dashboardActivityList')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-dashboard-activity]');if(!button)return;
 const dialog=document.getElementById('headerActivityDialog');if(dialog&&!dialog.open)openActivityDialog();
 openActivityDetail(button.dataset.dashboardActivity);
});
function activityItems(){
 state.lifeActivities ||= {};
 state.lifeActivities.customCards ||= [];
 return [...LIFE_ACTIVITY_ITEMS,...state.lifeActivities.customCards.filter(item=>item&&item.id&&item.title)];
}
function renderActivityCards(){
 const host=document.getElementById('activityCardGrid');if(!host)return;
 const cards=activityItems().map(item=>{
  const data=activityStorage(item.id),status=activityStatusInfo(data.status);
  return '<button class="activity-tile" type="button" data-activity-open="'+esc(item.id)+'"><span class="activity-tile-icon" aria-hidden="true">'+esc(item.icon||'✎')+'</span><span class="activity-tile-title">'+esc(item.title)+'</span><span class="activity-tile-caption">'+esc(item.caption||'Идея или проект')+'</span><span class="activity-status-badge '+status.className+'">'+status.label+'</span></button>';
 }).join('');
 host.innerHTML=cards+'<button class="activity-tile activity-add-task-tile" type="button" data-activity-add><span class="activity-add-task-plus" aria-hidden="true">＋</span><span class="activity-tile-title">Добавить проект</span><span class="activity-tile-caption">Новая идея или проект</span></button>';
}
let activeActivityId='';
function renderActivityLinks(){
 const host=document.getElementById('activityLinkList');if(!host)return;
 const item=activityStorage(activeActivityId);
 const links=item.links.map((link,index)=>'<div class="activity-link-row"><a href="'+esc(link.url)+'" target="_blank" rel="noopener noreferrer">🔗 '+esc(link.title||link.url)+'</a><button type="button" data-activity-remove-link="'+index+'" aria-label="Удалить ссылку" title="Удалить ссылку">×</button></div>').join('');
 const files=item.files.map((file,index)=>'<div class="activity-link-row"><button type="button" class="activity-file-open" data-activity-open-file="'+index+'">📎 '+esc(file.name)+' <span>'+esc(file.sizeLabel||'Файл')+'</span></button><button type="button" data-activity-remove-file="'+index+'" aria-label="Удалить файл" title="Удалить файл">×</button></div>').join('');
 host.innerHTML=links+files||( '<div class="activity-no-links">Добавь полезные ссылки, материалы или файлы проекта.</div>');
}
function openActivityDetail(id){
 const item=activityItems().find(activity=>activity.id===id);if(!item)return;
 activeActivityId=id;const data=activityStorage(id);
 document.getElementById('activityCardsView').hidden=true;
 document.getElementById('activityDetailView').hidden=false;
 document.getElementById('activityDetailIcon').textContent=item.icon;
 document.getElementById('activityDetailTitle').textContent=item.title;
 document.getElementById('activityDetailSubtitle').textContent=item.caption;
 document.getElementById('activityDetailDescription').textContent=item.description;
 document.getElementById('activityStatusSelect').value=data.status;
 document.getElementById('activityDetailNotes').value=data.notes;
 document.getElementById('activityAssetPanel').hidden=true;
 document.getElementById('activityAssetFile').value='';
 document.getElementById('activityLinkTitle').value='';
 document.getElementById('activityLinkUrl').value='';
 renderActivityLinks();
}
function showActivityCards(){
 activeActivityId='';
 const detail=document.getElementById('activityDetailView'),cards=document.getElementById('activityCardsView');
 if(detail)detail.hidden=true;if(cards)cards.hidden=false;
 renderActivityCards();
}
function openActivityDialog(){
 const dialog=document.getElementById('headerActivityDialog');if(!dialog)return;
 showActivityCards();if(!dialog.open)dialog.showModal();
}
document.getElementById('headerActivityBtn')?.addEventListener('click',openActivityDialog);
document.getElementById('headerActivityDialog')?.addEventListener('click',event=>{
 const dialog=event.currentTarget;
 if(event.target===dialog){dialog.close();return}
 if(event.target.closest('[data-activity-close]')){dialog.close();return}
 const addTask=event.target.closest('[data-activity-add]');
 if(addTask){
  const title=window.prompt('Название новой задачи');
  if(title===null)return;
  const cleanTitle=title.trim();if(!cleanTitle){toast('Введи название задачи');return}
  state.lifeActivities ||= {};state.lifeActivities.customCards ||= [];
  const task={id:'activity-task-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),icon:'＋',title:cleanTitle,caption:'Идея или проект',description:'',status:'active',createdAt:Date.now()};
  state.lifeActivities.customCards.push(task);
  if(save()){renderActivityCards();openActivityDetail(task.id);toast('Задача добавлена')}else{state.lifeActivities.customCards.pop()}
  return;
 }
 const card=event.target.closest('[data-activity-open]');if(card){openActivityDetail(card.dataset.activityOpen);return}
 if(event.target.closest('#activityBack')){showActivityCards();return}
 const remove=event.target.closest('[data-activity-remove-link]');if(remove&&activeActivityId){
  const data=activityStorage(activeActivityId),index=Number(remove.dataset.activityRemoveLink);
  if(Number.isInteger(index)&&index>=0&&index<data.links.length){data.links.splice(index,1);if(save())renderActivityLinks()}
 }
});
document.getElementById('activityStatusSelect')?.addEventListener('change',event=>{
 if(!activeActivityId)return;
 const data=activityStorage(activeActivityId);
 if(!['active','inactive','completed'].includes(event.target.value))return;
 data.status=event.target.value;
 if(save()){renderActivityCards();renderDashboardActivityList();toast('Статус обновлён')}
});
document.getElementById('activitySaveDetails')?.addEventListener('click',()=>{
 if(!activeActivityId)return;
 activityStorage(activeActivityId).notes=document.getElementById('activityDetailNotes').value;
 if(save())toast('Подробности сохранены');
});
document.getElementById('activityAddLinkForm')?.addEventListener('submit',event=>{
 event.preventDefault();if(!activeActivityId)return;
 const title=document.getElementById('activityLinkTitle').value.trim(),raw=document.getElementById('activityLinkUrl').value.trim();
 let url;try{url=new URL(raw)}catch(error){toast('Проверь адрес ссылки');return}
 if(!['http:','https:'].includes(url.protocol)){toast('Можно добавить только веб-ссылку');return}
 const data=activityStorage(activeActivityId);data.links.push({title:title||url.hostname,url:url.href});
 if(save()){document.getElementById('activityLinkTitle').value='';document.getElementById('activityLinkUrl').value='';renderActivityLinks();toast('Ссылка сохранена')}
});
const ACTIVITY_FILES_DB='milana-life-space-activity-files-v1';
function activityFilesDb(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(ACTIVITY_FILES_DB,1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('files'))db.createObjectStore('files',{keyPath:'id'})};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
 });
}
async function storeActivityFile(id,file){
 const db=await activityFilesDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction('files','readwrite');tx.objectStore('files').put({id,blob:file,name:file.name,type:file.type||'application/octet-stream'});
  tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};
 });
}
async function readActivityFile(id){
 const db=await activityFilesDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction('files','readonly'),request=tx.objectStore('files').get(id);
  request.onsuccess=()=>{db.close();resolve(request.result||null)};request.onerror=()=>{db.close();reject(request.error)};
 });
}
async function deleteActivityFile(id){
 const db=await activityFilesDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction('files','readwrite');tx.objectStore('files').delete(id);
  tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};
 });
}
document.getElementById('activityAssetAdd')?.addEventListener('click',()=>{
 const panel=document.getElementById('activityAssetPanel');panel.hidden=!panel.hidden;
 if(!panel.hidden)document.getElementById('activityAssetFile').focus();
});
document.getElementById('activityAssetUpload')?.addEventListener('click',async()=>{
 if(!activeActivityId)return;
 const input=document.getElementById('activityAssetFile'),file=input.files?.[0];if(!file){toast('Выбери файл');return}
 if(file.size>25*1024*1024){toast('Размер файла не должен превышать 25 МБ');return}
 const fileId='activity-file-'+activeActivityId+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 try{
  await storeActivityFile(fileId,file);
  const data=activityStorage(activeActivityId);
  data.files.push({id:fileId,name:file.name,type:file.type||'application/octet-stream',sizeLabel:file.size<1024*1024?Math.max(1,Math.round(file.size/1024))+' КБ':(file.size/1024/1024).toFixed(1)+' МБ'});
  if(save()){input.value='';renderActivityLinks();toast('Файл добавлен к проекту')}else{await deleteActivityFile(fileId)}
 }catch(error){console.error('Не удалось сохранить файл проекта',error);toast('Не удалось сохранить файл')}
});
document.getElementById('activityLinkList')?.addEventListener('click',async event=>{
 const open=event.target.closest('[data-activity-open-file]');
 if(open&&activeActivityId){
  const file=activityStorage(activeActivityId).files[Number(open.dataset.activityOpenFile)];if(!file)return;
  try{const stored=await readActivityFile(file.id);if(!stored?.blob){toast('Файл не найден в хранилище браузера');return}
   const url=URL.createObjectURL(stored.blob),link=document.createElement('a');link.href=url;link.download=stored.name||file.name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }catch(error){console.error(error);toast('Не удалось открыть файл')}
 }
 const remove=event.target.closest('[data-activity-remove-file]');
 if(remove&&activeActivityId){const data=activityStorage(activeActivityId),index=Number(remove.dataset.activityRemoveFile),file=data.files[index];if(file){try{await deleteActivityFile(file.id)}catch(error){console.warn(error)}data.files.splice(index,1);if(save())renderActivityLinks()}}
});
document.getElementById('headerActivityDialog')?.addEventListener('close',showActivityCards);
renderActivityCards();
renderDashboardActivityList();


/* TURNING POINTS: saved event reflections */
const TURNING_POINT_QUESTIONS=[
 'Что изменилось в моей жизни после этого события?',
 'Чему я научилась?',
 'Что я поняла о себе, людях или жизни?',
 'Как изменилось моё мышление, убеждения или взгляд на отношения?',
 'Что этот опыт внёс в мою жизнь — какие качества, знания, навыки или опору?',
 'Чего этот опыт меня лишил или какой ценой дался?',
 'Какие знакомства, знания, события или возможности не произошли бы без этого опыта?',
 'Какие новые люди, места, решения или события появились благодаря этому опыту?',
 'На какие другие сферы жизни он повлиял и как последствия отразились дальше?',
 'Какие выводы я сделала? Какие ценности, границы или критерии выбора стали яснее?',
 'Что я теперь выбираю делать иначе и что не хочу повторять?',
 'Какой смысл я сама могу придать этому опыту сегодня — даже если он был болезненным?'
];
function ensureTurningPointEvents(){
 const needsMigration=state.turningPointSeedVersion!==1;
 if(!Array.isArray(state.turningPointEvents))state.turningPointEvents=[];
 if(needsMigration){
  const seedEvents=[
   ['turning-point-vladivostok','Осталась во Владивостоке',{}],
   ['turning-point-meet-dima','Встретила Диму',{}],
   ['turning-point-dima','Отношения с Димой',{}],
   ['turning-point-live-dima','Захотела жить с Димой',{}],
   ['turning-point-car','Купила машину',{}],
   ['turning-point-georgia','Жила в Грузии',{}],
   ['turning-point-realization','Поняла, что жить с Димой невозможно',{}],
   ['turning-point-sergey','Вызвала Сергея',{}],
   ['turning-point-moscow','Сергей увёз меня на машине в Москву',{}]
  ];
  seedEvents.forEach(([id,title,answers])=>{if(!state.turningPointEvents.some(item=>item&&item.id===id||item&&item.title===title))state.turningPointEvents.push({id,title,createdAt:new Date().toISOString(),answers})});
  if(!Array.isArray(state.turningPointLinks)||state.turningPointLinks.length===0)state.turningPointLinks=[
   {id:'tp-link-1',from:'turning-point-vladivostok',to:'turning-point-meet-dima',label:'в этот период жизни'},
   {id:'tp-link-2',from:'turning-point-meet-dima',to:'turning-point-dima',label:'знакомство переросло в отношения'},
   {id:'tp-link-3',from:'turning-point-dima',to:'turning-point-live-dima',label:'отношения привели к желанию жить вместе'},
   {id:'tp-link-4',from:'turning-point-live-dima',to:'turning-point-car',label:'решение подготовило переезд'},
   {id:'tp-link-5',from:'turning-point-car',to:'turning-point-georgia',label:'машина дала возможность уехать'},
   {id:'tp-link-6',from:'turning-point-georgia',to:'turning-point-realization',label:'совместная жизнь показала, что это невозможно'},
   {id:'tp-link-7',from:'turning-point-realization',to:'turning-point-sergey',label:'после этого вызвала Сергея'},
   {id:'tp-link-8',from:'turning-point-sergey',to:'turning-point-moscow',label:'Сергей увёз меня на этой машине'},
   {id:'tp-link-9',from:'turning-point-dima',to:'turning-point-moscow',label:'финансовая поддержка Димы дала возможность уехать'}
  ];
  state.turningPointSeedVersion=1;
 }
 if(!Array.isArray(state.turningPointLinks))state.turningPointLinks=[];
 state.turningPointEvents=state.turningPointEvents.filter(item=>item&&typeof item==='object').map((item,index)=>({id:String(item.id||('turning-point-'+Date.now().toString(36)+'-'+index)),title:String(item.title||'Поворотное событие'),createdAt:item.createdAt||new Date().toISOString(),answers:item.answers&&typeof item.answers==='object'?item.answers:{}}));
 if(needsMigration)save();
 return state.turningPointEvents;
}
let activeTurningPointId='',turningPointSaveTimer=null;
function getTurningPoint(id){return ensureTurningPointEvents().find(item=>item.id===id)||null}
function renderTurningPointNetwork(){
 const host=document.getElementById('turningPointsNetwork');if(!host)return;
 const events=ensureTurningPointEvents(),links=Array.isArray(state.turningPointLinks)?state.turningPointLinks:[];
 const valid=links.filter(link=>events.some(item=>item.id===link.from)&&events.some(item=>item.id===link.to));
 host.innerHTML=valid.map(link=>{const from=getTurningPoint(link.from),to=getTurningPoint(link.to);return '<div class="turning-point-link"><button type="button" class="turning-point-node" data-turning-open="'+esc(from.id)+'">'+esc(from.title)+'</button><span class="turning-point-link-arrow" aria-hidden="true">→</span><div class="turning-point-link-middle"><small>'+esc(link.label||'связано с')+'</small><button type="button" class="turning-point-link-remove" data-turning-link-delete="'+esc(link.id)+'" aria-label="Удалить связь">×</button></div><button type="button" class="turning-point-node" data-turning-open="'+esc(to.id)+'">'+esc(to.title)+'</button></div>'}).join('')||'<p class="turning-points-empty">Связей пока нет — добавь первую ниже.</p>';
 const from=document.getElementById('turningPointLinkFrom'),to=document.getElementById('turningPointLinkTo');
 if(from&&to){const options=events.map(item=>'<option value="'+esc(item.id)+'">'+esc(item.title)+'</option>').join('');const prevFrom=from.value,prevTo=to.value;from.innerHTML=options;to.innerHTML=options;if(events.some(item=>item.id===prevFrom))from.value=prevFrom;if(events.some(item=>item.id===prevTo))to.value=prevTo;if(events.length>1&&from.value===to.value)to.selectedIndex=1}
}
function renderTurningPointCards(){
 const host=document.getElementById('turningPointsGrid');if(!host)return;
 host.innerHTML=ensureTurningPointEvents().map(item=>{const count=TURNING_POINT_QUESTIONS.filter((_,index)=>String(item.answers[index]||'').trim()).length;return '<button class="turning-point-tile" type="button" data-turning-open="'+esc(item.id)+'"><span class="turning-point-tile-mark" aria-hidden="true">✦</span><b>'+esc(item.title)+'</b><small>'+count+' из '+TURNING_POINT_QUESTIONS.length+' вопросов заполнено</small><span class="turning-point-tile-arrow" aria-hidden="true">↗</span></button>'}).join('')||'<p class="turning-points-empty">Пока нет событий. Добавь первое событие или период.</p>';renderTurningPointNetwork();
}
function showTurningPointCards(){activeTurningPointId='';const cards=document.getElementById('turningPointsCardsView'),detail=document.getElementById('turningPointsDetailView');if(cards)cards.hidden=false;if(detail)detail.hidden=true;renderTurningPointCards()}
function openTurningPointDetail(id){
 const item=getTurningPoint(id);if(!item)return;activeTurningPointId=id;
 document.getElementById('turningPointsCardsView').hidden=true;document.getElementById('turningPointsDetailView').hidden=false;document.getElementById('turningPointsDetailTitle').textContent=item.title;
 document.getElementById('turningPointsQuestionList').innerHTML=TURNING_POINT_QUESTIONS.map((question,index)=>'<label class="turning-point-question"><span><b>'+String(index+1).padStart(2,'0')+'</b>'+esc(question)+'</span><textarea rows="3" maxlength="5000" data-turning-answer="'+index+'" placeholder="Запиши свои наблюдения…">'+esc(item.answers[index]||'')+'</textarea></label>').join('');
}
function openTurningPointsDialog(){const dialog=document.getElementById('turningPointsDialog');if(!dialog)return;showTurningPointCards();if(!dialog.open)dialog.showModal()}
function persistTurningPointAnswers(){
 const item=getTurningPoint(activeTurningPointId);if(!item)return false;
 document.querySelectorAll('#turningPointsQuestionList [data-turning-answer]').forEach(field=>{item.answers[field.dataset.turningAnswer]=field.value});
 if(turningPointSaveTimer){clearTimeout(turningPointSaveTimer);turningPointSaveTimer=null}
 const ok=save();if(ok)renderTurningPointCards();return ok;
}
document.getElementById('headerTurningPointsBtn')?.addEventListener('click',openTurningPointsDialog);
document.getElementById('turningPointsDialog')?.addEventListener('click',event=>{
 const dialog=event.currentTarget;
 if(event.target===dialog){if(!document.getElementById('turningPointsDetailView').hidden)persistTurningPointAnswers();dialog.close();return}
 if(event.target.closest('[data-turning-close]')){if(!document.getElementById('turningPointsDetailView').hidden)persistTurningPointAnswers();dialog.close();return}
 const card=event.target.closest('[data-turning-open]');if(card){openTurningPointDetail(card.dataset.turningOpen);return}
 if(event.target.closest('#turningPointsBack')){persistTurningPointAnswers();showTurningPointCards();return}
 if(event.target.closest('#turningPointsSaveBtn')){if(persistTurningPointAnswers())toast('Выводы сохранены');return}
 if(event.target.closest('#turningPointsDeleteBtn')){
  const item=getTurningPoint(activeTurningPointId);if(!item)return;
  if(!confirm('Удалить событие «'+item.title+'» и его ответы?'))return;
  state.turningPointEvents=ensureTurningPointEvents().filter(entry=>entry.id!==activeTurningPointId);
  if(save()){showTurningPointCards();toast('Событие удалено')}
 }
});
document.getElementById('turningPointsLinkForm')?.addEventListener('submit',event=>{
 event.preventDefault();const from=document.getElementById('turningPointLinkFrom').value,to=document.getElementById('turningPointLinkTo').value,label=document.getElementById('turningPointLinkLabel').value.trim();
 if(!from||!to||from===to){toast('Выбери два разных события');return}
 if(!Array.isArray(state.turningPointLinks))state.turningPointLinks=[];
 const duplicate=state.turningPointLinks.some(link=>link.from===from&&link.to===to&&link.label===label);
 if(duplicate){toast('Такая связь уже есть');return}
 state.turningPointLinks.push({id:'tp-link-'+Date.now().toString(36),from,to,label:label||'связано с'});
 if(save()){document.getElementById('turningPointLinkLabel').value='';renderTurningPointNetwork();toast('Связь добавлена')}
});
document.getElementById('turningPointsDialog')?.addEventListener('click',event=>{
 const remove=event.target.closest('[data-turning-link-delete]');if(!remove)return;
 state.turningPointLinks=(Array.isArray(state.turningPointLinks)?state.turningPointLinks:[]).filter(link=>link.id!==remove.dataset.turningLinkDelete);
 if(save())renderTurningPointNetwork();
});
document.getElementById('turningPointsDialog')?.addEventListener('input',event=>{
 const field=event.target.closest('[data-turning-answer]');if(!field||!activeTurningPointId)return;
 const item=getTurningPoint(activeTurningPointId);if(!item)return;item.answers[field.dataset.turningAnswer]=field.value;
 if(turningPointSaveTimer)clearTimeout(turningPointSaveTimer);
 turningPointSaveTimer=setTimeout(()=>{turningPointSaveTimer=null;save();renderTurningPointCards()},450);
});
document.getElementById('turningPointsAddForm')?.addEventListener('submit',event=>{
 event.preventDefault();const field=document.getElementById('turningPointsNewTitle'),title=field.value.trim();if(!title)return;
 const id='turning-point-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 ensureTurningPointEvents().push({id,title,createdAt:new Date().toISOString(),answers:{}});
 if(save()){field.value='';renderTurningPointCards();toast('Событие добавлено')}
});
document.getElementById('turningPointsDialog')?.addEventListener('close',()=>{if(turningPointSaveTimer){clearTimeout(turningPointSaveTimer);turningPointSaveTimer=null;save()}showTurningPointCards()});
ensureTurningPointEvents();renderTurningPointCards();



/* Global voice input for text fields */
(()=>{
 const selector='textarea,input[type="text"],input:not([type]),input[type="search"],input[type="email"],input[type="url"],input[type="tel"],[contenteditable="true"]';
 let activeRecognition=null,activeField=null,activeButton=null;
 const micButtons=new WeakMap();
 const fieldObservers=new WeakMap();
 const visualViewportRef=window.visualViewport;
 const supported=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
 function placeButton(field,button){
  const rect=field.getBoundingClientRect();
  if(!rect.width||!rect.height||!field.isConnected){button.style.display='none';return}
  const viewportVisible=rect.bottom>0&&rect.top<window.innerHeight&&rect.right>0&&rect.left<window.innerWidth;
  if(!viewportVisible){button.style.display='none';return}
  let parent=field.parentElement;
  while(parent&&parent!==document.body){
   const style=getComputedStyle(parent);
   if(/auto|scroll|hidden|clip/.test(style.overflowY)||/auto|scroll|hidden|clip/.test(style.overflowX)){
    const clip=parent.getBoundingClientRect();
    if(rect.bottom<=clip.top||rect.top>=clip.bottom||rect.right<=clip.left||rect.left>=clip.right){button.style.display='none';return}
   }
   parent=parent.parentElement;
  }
  // Keep the microphone inside the input's own row. An absolutely positioned
  // child scrolls with its field and stays clipped by the same scroll container.
  const layer=field.parentElement||document.body;
  if(button.parentElement!==layer)layer.appendChild(button);
  if(getComputedStyle(layer).position==='static')layer.style.position='relative';
  button.style.display='inline-flex';
  button.style.position='absolute';
  button.style.left='auto';
  button.style.transform='none';
  // Current-task mic: anchor to the row itself, not the input's measured
  // rectangle. Inline positioning now agrees with the CSS and remains centered
  // when the input height or row layout changes.
  const currentTaskRow=field.closest('#operationalFociList .operational-focus-row');
  if(currentTaskRow){
   const removeButton=currentTaskRow.querySelector('[data-operational-focus-remove-id]');
   if(button.parentElement!==currentTaskRow)currentTaskRow.insertBefore(button,removeButton||null);
   button.style.position='static';
   button.style.left='';button.style.right='';button.style.top='';
   button.style.bottom='';button.style.transform='none';
   button.style.order='2';
   return;
  }
  const layerRect=layer.getBoundingClientRect();
  const top=rect.top-layerRect.top+layer.scrollTop-layer.clientTop+(rect.height-18)/2;
  const right=layerRect.right-rect.right+4+layer.scrollLeft-layer.clientLeft;
  button.style.right=Math.round(right)+'px';
  button.style.top=Math.round(top)+'px';
 }
 function positionAll(){document.querySelectorAll('.life-space-voice-mic').forEach(button=>{const field=button._voiceField;if(field)placeButton(field,button)})}
 window.positionVoiceButtons=positionAll;
 function insertText(field,text){
  if(field.isContentEditable){
   field.focus();const selection=window.getSelection();
   if(selection&&selection.rangeCount){const range=selection.getRangeAt(0);range.deleteContents();const node=document.createTextNode(text);range.insertNode(node);range.setStartAfter(node);range.collapse(true);selection.removeAllRanges();selection.addRange(range)}
   else field.append(document.createTextNode(text));
  }else{
   const start=typeof field.selectionStart==='number'?field.selectionStart:field.value.length,end=typeof field.selectionEnd==='number'?field.selectionEnd:start;
   const before=field.value.slice(0,start),after=field.value.slice(end),prefix=before&&!/\s$/.test(before)?' ':'';
   const spoken=text.trim();field.setRangeText(prefix+spoken+' ',start,end,'end');
  }
  field.dispatchEvent(new Event('input',{bubbles:true}));
  field.dispatchEvent(new Event('change',{bubbles:true}));
 }
 function stopVoice(){
  if(activeRecognition){try{activeRecognition.stop()}catch(e){}}
 }
 function toggleVoice(field,button){
  const SR=supported();
  if(!SR){button.title='Распознавание речи не поддерживается этим браузером';button.setAttribute('aria-label',button.title);return}
  if(activeRecognition){if(activeField===field){stopVoice();return}stopVoice()}
  const recognition=new SR();activeRecognition=recognition;activeField=field;activeButton=button;
  recognition.lang='ru-RU';recognition.continuous=true;recognition.interimResults=false;
  button.classList.add('is-listening');button.textContent='■';button.title='Остановить голосовой ввод';button.setAttribute('aria-label',button.title);
  field.classList.add('voice-input-listening');
  recognition.onresult=event=>{for(let i=event.resultIndex;i<event.results.length;i++){if(event.results[i].isFinal)insertText(field,event.results[i][0].transcript)}};
  recognition.onerror=event=>{button.title=event.error==='not-allowed'?'Разреши доступ к микрофону':'Не удалось распознать речь';button.setAttribute('aria-label',button.title)};
  recognition.onend=()=>{button.classList.remove('is-listening');button.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 2.75a3.25 3.25 0 0 0-3.25 3.25v5a3.25 3.25 0 0 0 6.5 0V6A3.25 3.25 0 0 0 12 2.75Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10.5v.5a6.5 6.5 0 0 0 13 0v-.5M12 17.5v3.75m-3 0h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';button.title='Голосовой ввод';button.setAttribute('aria-label','Голосовой ввод');field.classList.remove('voice-input-listening');if(activeRecognition===recognition){activeRecognition=null;activeField=null;activeButton=null}positionAll()};
  try{recognition.start()}catch(e){recognition.onend()}
 }
 function attach(field){
  if(!(field instanceof HTMLElement)||field.hasAttribute('data-voice-native')||field.matches('[type="password"],[type="hidden"],[type="checkbox"],[type="radio"],[type="button"],[type="submit"],[type="reset"],[type="file"],[type="color"],[type="range"]'))return;
  if(micButtons.has(field))return;
  const button=document.createElement('button');button.type='button';button.className='life-space-voice-mic';button.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 2.75a3.25 3.25 0 0 0-3.25 3.25v5a3.25 3.25 0 0 0 6.5 0V6A3.25 3.25 0 0 0 12 2.75Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10.5v.5a6.5 6.5 0 0 0 13 0v-.5M12 17.5v3.75m-3 0h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';button.title='Голосовой ввод';button.setAttribute('aria-label','Голосовой ввод');button._voiceField=field;
  button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();toggleVoice(field,button)});
  document.body.appendChild(button);micButtons.set(field,button);placeButton(field,button);
  if('ResizeObserver' in window){const observer=new ResizeObserver(()=>requestAnimationFrame(()=>placeButton(field,button)));observer.observe(field);fieldObservers.set(field,observer)}
  field.classList.add('life-space-voice-field');
 }
 function scan(root=document){root.querySelectorAll?.(selector).forEach(attach);if(root.matches?.(selector))attach(root)}
 scan();
 new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)scan(node)}))).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('focusin',event=>{if(event.target.matches?.(selector)){attach(event.target);requestAnimationFrame(positionAll)}});
 document.addEventListener('click',()=>requestAnimationFrame(positionAll),true);
 document.addEventListener('scroll',()=>requestAnimationFrame(positionAll),true);window.addEventListener('resize',()=>requestAnimationFrame(positionAll));
 if(visualViewportRef){visualViewportRef.addEventListener('resize',()=>requestAnimationFrame(positionAll));visualViewportRef.addEventListener('scroll',()=>requestAnimationFrame(positionAll))}
 window.addEventListener('orientationchange',()=>setTimeout(positionAll,120));
 // Dialog open/close changes layout and top-layer stacking; reposition on every state change.
 document.addEventListener('toggle',event=>{if(event.target.matches?.('dialog')){requestAnimationFrame(positionAll);requestAnimationFrame(()=>requestAnimationFrame(positionAll))}},true);
 document.querySelectorAll('dialog').forEach(dialog=>{dialog.addEventListener('close',()=>{requestAnimationFrame(positionAll);requestAnimationFrame(()=>requestAnimationFrame(positionAll))});dialog.addEventListener('click',()=>requestAnimationFrame(positionAll),true)});
 new MutationObserver(records=>{if(records.some(record=>record.attributeName==='open'))requestAnimationFrame(positionAll)}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open']});
 requestAnimationFrame(positionAll);
})();


/* Dashboard list scrolling: wheel + unobtrusive arrow controls */
(()=>{
 const rootSelector='#page-overview';
 const listSelector=[
  '#page-overview .smart-focus-list',
  '#page-overview .focus-day-task-list',
  '#page-overview .overview-week-list',
  '#page-overview .focus-day-manual-host',
  '#page-overview #dashboardActivityList',
  '#page-overview #priorityList'
 ].join(',');
 const managed=new WeakMap();
 function isTarget(el){return el instanceof HTMLElement&&el.matches(listSelector)}
 function canScroll(el){return isTarget(el)&&el.scrollHeight>el.clientHeight+6&&el.clientHeight>45}
 function update(el){
  const controls=managed.get(el);if(!controls)return;
  const up=controls.querySelector('[data-list-up]'),down=controls.querySelector('[data-list-down]');
  up.hidden=el.scrollTop<=2;
  down.hidden=el.scrollTop+el.clientHeight>=el.scrollHeight-2;
  controls.hidden=up.hidden&&down.hidden;
 }
 function attach(el){
  if(!isTarget(el)||managed.has(el))return;
  el.classList.add('life-list-scroll-enhanced');
  const controls=document.createElement('div');controls.className='life-list-scroll-arrows';
  const up=document.createElement('button');up.type='button';up.className='life-list-scroll-arrow';up.dataset.listUp='';up.textContent='⌃';up.title='Прокрутить вверх';up.setAttribute('aria-label','Прокрутить список вверх');
  const down=document.createElement('button');down.type='button';down.className='life-list-scroll-arrow';down.dataset.listDown='';down.textContent='⌄';down.title='Прокрутить вниз';down.setAttribute('aria-label','Прокрутить список вниз');
  controls.append(up,down);el.appendChild(controls);managed.set(el,controls);
  up.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();el.scrollBy({top:-Math.max(80,el.clientHeight*.65),behavior:'smooth'})});
  down.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();el.scrollBy({top:Math.max(80,el.clientHeight*.65),behavior:'smooth'})});
  el.addEventListener('scroll',()=>update(el),{passive:true});
  update(el);
 }
 function refresh(el){if(!isTarget(el))return;attach(el);requestAnimationFrame(()=>update(el))}
 function scan(root=document){
  if(root.matches?.(listSelector))refresh(root);
  root.querySelectorAll?.(listSelector).forEach(refresh);
 }
 scan();
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.target instanceof HTMLElement){
    let parent=record.target;
    while(parent&&parent!==document.body){if(isTarget(parent)){refresh(parent);break}parent=parent.parentElement}
   }
   for(const node of record.addedNodes)if(node.nodeType===1)scan(node);
  }
 });
 observer.observe(document.documentElement,{childList:true,subtree:true});
 window.addEventListener('resize',()=>document.querySelectorAll(listSelector).forEach(refresh));
 document.addEventListener('wheel',event=>{
  const list=event.target.closest?.(listSelector);
  if(!list||!canScroll(list))return;
  const atTop=list.scrollTop<=0&&event.deltaY<0;
  const atBottom=list.scrollTop+list.clientHeight>=list.scrollHeight-1&&event.deltaY>0;
  if(!atTop&&!atBottom){event.preventDefault();list.scrollTop+=event.deltaY}
 },{passive:false});
})();