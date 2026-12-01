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
const DEFAULT_RELATIONSHIPS = {
 idealPartner: [
  "Уважает слово «нет»",
  "Слова совпадают с поступками",
  "Не исчезает во время конфликтов",
  "Умеет обозначить паузу и вернуться к разговору",
  "Не скрывает значимые обстоятельства своей жизни",
  "Не создаёт двойственных ситуаций с бывшими и другими женщинами",
  "Уважает личные границы и темп сближения",
  "Не заставляет заслуживать любовь",
  "Сам проявляет инициативу",
  "Создаёт ощущение спокойствия и предсказуемости"
 ],
 myNeeds: [
  "Моногамность и сексуальная исключительность",
  "Взаимное влечение",
  "Верность и прозрачность",
  "Интерес друг к другу",
  "Совместное время",
  "Внимание к моим чувствам",
  "Физическая близость",
  "Отсутствие конкуренции с другими женщинами за внимание партнёра",
  "Уважение к прошлому и настоящему друг друга"
 ],
 boundaries: {
  red: [
   "Ложь и намеренное сокрытие значимых фактов",
   "Использование молчания как наказания",
   "Угрозы расставанием как инструмент давления",
   "Унижение и использование личных слабостей в ссорах",
   "Нарушение договорённостей об исключительности отношений"
  ],
  yellow: [
   "Предупреждать об изменении планов",
   "Выделять время друг для друга",
   "Поддерживать ежедневный контакт",
   "Знакомить с близким окружением",
   "Соблюдать договорённости о помощи и финансах"
  ],
  green: [
   "Личное пространство",
   "Время на хобби",
   "Индивидуальные интересы",
   "Способы проведения свободного времени"
  ]
 },
 myRules: [
  "Не писать длинные сообщения-протоколы",
  "Соблюдать баланс инициативы и общения",
  "Не брать ответственность за чужие проблемы и обязательства",
  "Возвращать разговор к конкретным фактам вместо бесконечных оправданий",
  "Не принимать эмоциональных решений в течение 24 часов"
 ],
 sexuality: "Соблазнение для меня — творческий процесс, способ проявлять чувственность, игра между двумя людьми. Это возможность манить, провоцировать, удивлять. Проявление открытости и уязвимости, требующее доверия и надёжной эмоциональной связи. Я не вкладываюсь в случайных мужчин ради процесса. Это желанное занятие именно с любимым человеком.",
 pastArchive: []
};

const DEFAULT_HEALTH = {
 vitamins: [
  { name: "Железо", note: "Разделять с кальцием на 4-6 часов" },
  { name: "B6", note: "Можно принимать вместе с B12" },
  { name: "B9 (фолат)", note: "Важно для женщин репродуктивного возраста" },
  { name: "B12", note: "Не разрушается от B6" },
  { name: "C", note: "Улучшает усвоение железа" },
  { name: "D", note: "Можно принимать с E" },
  { name: "E", note: "Антиоксидант" },
  { name: "Цинк", note: "Поддержка иммунитета" },
  { name: "Магний", note: "Расслабление, сон" },
  { name: "Кальций", note: "Разделять с железом" },
  { name: "Омега-3", note: "Противовоспалительное действие" }
 ],
 microbiota: {
  foods: [
   "Квашеная капуста (молочнокислые бактерии)",
   "Чеснок и лук (инулин, пребиотики)",
   "Бананы и семена чиа (пищевые волокна)",
   "Бобовые (клетчатка, пребиотики)",
   "Ягоды и тёмный шоколад (антиоксиданты, флавоноиды)",
   "Йогурт, кефир, овсянка (пробиотики, пищевые волокна)",
   "Кокосовое масло (среднецепочечные триглицериды)"
  ],
  probiotics: [
   { strain: "Lactobacillus plantarum", effect: "Поддержание нормального pH" },
   { strain: "Lactobacillus reuteri", effect: "Кишечная флора, симптомы колик" },
   { strain: "Lactobacillus fermentum", effect: "Антиоксидантные свойства" },
   { strain: "Lactobacillus rhamnosus GR1", effect: "Восстановление после антибиотиков" },
   { strain: "Lactobacillus acidophilus NCFM", effect: "Поддержка полезных бактерий" },
   { strain: "Lactobacillus casei Shirota", effect: "Пищеварение" },
   { strain: "Bifidobacterium adolescentis", effect: "Поддержка кишечника" },
   { strain: "Streptococcus thermophilus", effect: "Нормализация микробиоты" },
   { strain: "Saccharomyces boulardii", effect: "Противодиарейные свойства" },
   { strain: "Bifidobacterium bifidum", effect: "Поддержка микробиоты" },
   { strain: "Bifidobacterium lactis BB-12", effect: "Микробиота и иммунный ответ" },
   { strain: "Bifidobacterium longum BB536", effect: "Воспаление и состав микробиоты" }
  ]
 },
 medicalArchive: [
  { type: "Прививки", items: ["Корь", "Дифтерия", "Столбняк"], date: "Не указана" },
  { type: "Анализы 2017", items: ["Антитела к гепатиту A"], date: "2017" },
  { type: "Анализы 30.01.2025", items: ["HBsAg — отрицательный", "Anti-HCV — отрицательный", "РМП — отрицательный"], date: "30.01.2025" }
 ],
 ipppChecklist: [
  "ВИЧ 1/2 Ag/Ab",
  "Гепатит B — HBsAg",
  "Гепатит C — anti-HCV",
  "Сифилис — RPR/РМП",
  "Хламидии — Chlamydia trachomatis",
  "Гонорея — Neisseria gonorrhoeae",
  "Mycoplasma genitalium",
  "Trichomonas vaginalis"
 ],
 ipppDone: [],
 practices: [
  { name: "Сурья Намаскар", description: "Утренний ритуал, 12 положений, связь дыхания и движения", type: "Физическая практика" },
  { name: "Диета №5", description: "Лечебный рацион для печени и желчевыводящей системы (по рекомендации врача)", type: "Питание" }
 ]
};

const DEFAULT_PROJECTS = {
 active: [
  {id:"p1",name:"Дизайн карточек для маркетплейсов",status:"В работе",sphere:"career",niche:"Карточки для кондитерских брендов (10 лет опыта + дизайн)",platforms:["Kwork","FL.ru","Профи.ру"],targetIncome:"30-40 тыс. ₽/мес. в первый месяц",nextStep:"Собрать 3-5 работ в портфолио",goalLink:"Работа: карточки маркетплейсов",goalId:"work",startDate:"2026",notes:"Точка входа — ниша кондитерских изделий"},
  {id:"p2",name:"Блог «Архитектура эмоций»",status:"Идея → В работе",sphere:"creativity",niche:"Интеллектуально-визуальный проект, личная эссеистика",platforms:["Telegram","Instagram Stories"],targetIncome:null,nextStep:"Определить первые 3 темы для публикаций",goalLink:null,goalId:null,startDate:"2026",notes:"Рубрики: Архитектура эмоций, Инсайты, Психология отношений, Философия жизни"}
 ],
 inDevelopment: [
  {id:"p3",name:"Сезонное кафе в Триозерье",status:"В разработке",sphere:"business",season:"Июнь-Сентябрь",nextStep:"Согласовать формат с семейной базой отдыха",notes:"Летний сезон во Владивостоке, октябрь-май — подготовка"},
  {id:"p4",name:"Портфолио учебных проектов",status:"В работе",sphere:"career",nextStep:"Сделать 3 кейса для кондитерских брендов за 2 недели",notes:"Связан с проектом p1"}
 ],
 onHold:[
  {id:"p5",name:"Прокат на базе отдыха",status:"Отложено",notes:"Зависит от решения по кафе"},
  {id:"p6",name:"Магазин российских товаров",status:"Отложено",notes:"Требует анализа рынка"},
  {id:"p7",name:"Авторская сувенирка",status:"Отложено",notes:"Может стать частью блога"}
 ],
 completed:[],
 statuses:["Идея","В работе","В разработке","Запущен","Приостановлен","Отложено","Завершён"],
 spheres:{career:"Карьера и дело",business:"Бизнес и деньги",creativity:"Творчество",health:"Здоровье",lifestyle:"Образ жизни"}
};
const initial={genealogyVersion:2,genealogy:structuredClone(DEFAULT_GENEALOGY),innerCore:structuredClone(DEFAULT_INNER_CORE),relationships:structuredClone(DEFAULT_RELATIONSHIPS),health:structuredClone(DEFAULT_HEALTH),projects:structuredClone(DEFAULT_PROJECTS),branches,events:[{title:'Тусовка',detail:'План: пойти, если хочется и позволяет самочувствие',date:'2026-12-05'},{title:'Подготовка к поездке',detail:'Билеты, хостелы, страховка',date:'2027-01-15'}],notes:[],wishes:['Свой дом во Владивостоке','Зимовка во Вьетнаме на 4–5 месяцев','Студия дизайна: карточки и шаблоны','Финансовая свобода и доход 200 000+ ₽'],journal:[],transactions:[],financeConfig:{openingBalance:679611},done:[]};
let state=load(),activeModal=null,scale=Number(state.uiSettings?.mapScale)||.72,tx=Number(state.uiSettings?.mapX)||0,ty=Number(state.uiSettings?.mapY)||0;
let cbrRates={RUB:1},cbrRateDate="",financeDisplayCurrency=state.financeConfig?.displayCurrency||"RUB",lastTransactionCurrency="RUB";
state.financeConfig ||= {openingBalance:679611};state.financeConfig.savingsPots ||= [];state.financeConfig.savingsMoves ||= [];
/* Keep the last confirmed state so any failed save can roll back mutations consistently. */
let lastPersistedState=structuredClone(state);
function normalizeState(x){
 if(!x||!Array.isArray(x.branches))return null;
 if(Number(x.genealogyVersion || 0) < 2){x.genealogy=structuredClone(DEFAULT_GENEALOGY);x.genealogyVersion=2;}else{x.genealogy=x.genealogy&&typeof x.genealogy==='object'?x.genealogy:structuredClone(DEFAULT_GENEALOGY);}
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
 x.health.ipppChecklist=Array.isArray(x.health.ipppChecklist)?x.health.ipppChecklist.map(String):structuredClone(DEFAULT_HEALTH.ipppChecklist);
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
  lastPersistedState=structuredClone(state);
  const status=document.getElementById('saveStatus');if(status)status.textContent='Сохранено на устройстве';
 }catch(storageError){
  const status=document.getElementById('saveStatus');if(status)status.textContent='Ошибка сохранения — экспортируй резервную копию';
  if(!(storageError&&(storageError.name==='QuotaExceededError'||storageError.name==='NS_ERROR_DOM_QUOTA_REACHED'||storageError.code===22||storageError.code===1014)))toast('Не удалось записать данные в браузер. Не закрывай страницу: экспортируй резервную копию.');
  console.error('LIFE SPACE storage error',storageError);
  state=structuredClone(lastPersistedState);
  return false;
 }
 try{renderOverview();renderStats();renderArchive();if(document.getElementById('financeIncome'))renderFinance()}catch(renderError){console.error('LIFE SPACE render after save',renderError);toast('Данные записаны, но один из блоков не обновился. Перезагрузи страницу.')}
 return true;
}
function toast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800)}
function localISODate(date=new Date()){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')}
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
function goto(p,tab){
 if(!document.getElementById('page-'+p))return;
 persistView();
 document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+p));
 document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===p && (p!=='about' || (x.dataset.tab||'')===(tab||''))));
 const crumb=document.getElementById('crumb');
 if(crumb)crumb.textContent='LIFE SPACE / '+({overview:'ОБЗОР',map:'MIND MAP',calendar:'КАЛЕНДАРЬ',finance:'ФИНАНСЫ',notes:'ЗАМЕТКИ',wishes:'ЖЕЛАНИЯ',journal:'ДНЕВНИК',stats:'СТАТИСТИКА',archive:'АРХИВ',about:'ОБО МНЕ',relationships:'ОТНОШЕНИЯ',health:'ЗДОРОВЬЕ',projects:'ПРОЕКТЫ',inner:'ВНУТРЕННЯЯ ОПОРА',genealogy:'РОДОСЛОВНАЯ И ДНК'}[p]||p).toUpperCase();
 viewState.page=p;
 if(p==='map')drawMap();
 if(p==='journal')requestAnimationFrame(()=>renderJournal());
 if(p==='about'){
  if(tab)activateAboutTab(tab);
  else renderGenealogy();
 }
 try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
 restoreScrollForPage(p);
}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>goto(b.dataset.page,b.dataset.tab));

document.getElementById('innerTabs')?.addEventListener('click',e=>{const button=e.target.closest('[data-inner-tab]');if(button)activateInnerTab(button.dataset.innerTab)});
document.getElementById('genealogyFamilyContent')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-person-save]');if(!button)return;
 const card=button.closest('[data-person-id]');if(!card)return;
 state.genealogy ||= structuredClone(DEFAULT_GENEALOGY);state.genealogy.personDetails ||= {};
 const values={};card.querySelectorAll('[data-person-field]').forEach(field=>{values[field.dataset.personField]=field.value.trim()});
 state.genealogy.personDetails[card.dataset.personId]={years:values.years||'',birthplace:values.birthplace||'',profession:values.profession||'',notes:values.notes||''};
 if(save())toast('Информация о родственнике сохранена');
});
document.getElementById('genealogyTabs')?.addEventListener('click',e=>{const button=e.target.closest('[data-genealogy-tab]');if(button)activateGenealogyTab(button.dataset.genealogyTab)});
document.getElementById('genealogyHealthReveal')?.addEventListener('click',()=>{genealogyHealthRevealed=!genealogyHealthRevealed;renderGenealogy()});
document.getElementById('smartQuickTaskForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const input=document.getElementById('smartQuickTaskInput'),title=input?.value.trim();
  if(!title)return;
  state.quickTasks ||= [];
  const task={id:'qt'+Date.now(),title,done:false,isPinned:false,createdAt:Date.now()};
  state.quickTasks.push(task);
  if(!save()){
   state.quickTasks=state.quickTasks.filter(item=>item!==task);
   renderSmartFocus();
   return;
  }
  input.value='';
  renderSmartFocus();
 });
document.getElementById('lifeQuickTaskForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const input=document.getElementById('lifeQuickTaskInput'),title=input?.value.trim();
  if(!title)return;
  state.quickTasks ||= [];
  const task={id:'qt'+Date.now(),title,done:false,createdAt:Date.now()};
  state.quickTasks.push(task);
  if(!save()){
   state.quickTasks=state.quickTasks.filter(item=>item!==task);
   renderLifeNavigator();
   return;
  }
  input.value='';
  renderLifeNavigator();
 });
document.getElementById('lifeZodiac')?.addEventListener('change',e=>{state.lifeNavigator ||= {};state.lifeNavigator.zodiac=e.target.value;save();updateLifeHoroscope()});
document.getElementById('lifeWeatherRefresh')?.addEventListener('click',loadLifeWeather);
document.getElementById('addMainGoal')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openModal('branch')});
document.getElementById('homeLogo')?.addEventListener('click',()=>{goto('overview');window.scrollTo({top:0,behavior:'smooth'})});document.querySelectorAll('[data-goto]').forEach(b=>{
 b.onclick=e=>{if(e.defaultPrevented)return;goto(b.dataset.goto,b.dataset.tab)};
 if(b.classList.contains('dashboard-link'))b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goto(b.dataset.goto,b.dataset.tab)}};
});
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
  timeZone: 'Asia/Vladivostok',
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
 if (state.weather?.hourly?.time && state.weather?.daily?.time) return state.weather;
 if (dailyContextWeatherPromise && (!dailyContextWeatherFetchedAt || Date.now() - dailyContextWeatherFetchedAt < DAILY_CONTEXT_WEATHER_TTL)) return dailyContextWeatherPromise;

 dailyContextWeatherPromise = (async () => {
  try {
   const url = 'https://api.open-meteo.com/v1/forecast' +
    '?latitude=43.1155&longitude=131.8855' +
    '&hourly=temperature_2m,pressure_msl,wind_speed_10m,relative_humidity_2m,cloud_cover' +
    '&daily=sunrise,sunset&forecast_days=2&past_days=1' +
    '&wind_speed_unit=ms&timezone=Asia%2FVladivostok';
   const response = await fetch(url);
   if (!response.ok) throw new Error(`Open-Meteo HTTP ${response.status}`);
   const data = await response.json();
   if (!Array.isArray(data.hourly?.time) || !data.hourly.time.length || !Array.isArray(data.daily?.time)) {
    throw new Error('Open-Meteo returned incomplete weather data');
   }
   const local = dailyContextLocalParts();
   const currentIndex = data.hourly.time.findIndex(time => String(time).startsWith(local.date + 'T' + local.hour));
   if (currentIndex >= 0) {
    data.current = {
     temperature_2m: data.hourly.temperature_2m?.[currentIndex] ?? null,
     pressure_msl: data.hourly.pressure_msl?.[currentIndex] ?? null,
     wind_speed_10m: data.hourly.wind_speed_10m?.[currentIndex] ?? null,
     relative_humidity_2m: data.hourly.relative_humidity_2m?.[currentIndex] ?? null,
     cloud_cover: data.hourly.cloud_cover?.[currentIndex] ?? null
    };
   }
   state.weather = data;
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
 const signals = [];
 let weatherDataAvailable = false;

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

  // Выбираем ближайший час к текущему времени Владивостока.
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

   if (currentPressure !== null && previousPressure !== null) {
    const pressureChange = Math.abs(currentPressure - previousPressure);
    if (pressureChange >= 8) {
     signals.push({
      priority: 2, icon: '🌡', title: 'Перепад давления',
      text: `Давление за сутки изменилось на ${pressureChange.toFixed(1)} гПа. У некоторых людей резкие изменения погоды могут совпадать с головной болью или усталостью.`,
      action: 'Поддерживай обычный питьевой режим, кофеин — в первую половину дня; при возможности перенеси необязательные тяжёлые дела.'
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
   <article class="daily-context-signal">
    <div class="daily-context-signal-icon" aria-hidden="true">${signal.icon}</div>
    <div class="daily-context-signal-content">
     <b>${esc(signal.title)}</b>
     <div class="muted">${esc(signal.text)}</div>
     <div class="daily-context-signal-action">${esc(signal.action)}</div>
    </div>
   </article>`).join('');
 }

 // Используем существующий расчёт фазы Луны в проекте.
 const moon = lifeMoonInfo(new Date());
 astroHost.innerHTML = `
  <b>🌙 Луна: ${esc(moon.name)}.</b>
  <p>Понаблюдай за своим уровнем энергии в течение дня и запиши в дневник, если заметишь изменения.</p>
  <p class="muted small">Это контекст для рефлексии, а не причина твоего состояния.</p>`;
}

function localDateKey(date){const d=new Date(date);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function smartItemDate(value){if(!value)return null;if(value instanceof Date)return Number.isNaN(value.getTime())?null:value;const raw=String(value).trim();const dateOnly=raw.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);const d=dateOnly?new Date(Number(dateOnly[1]),Number(dateOnly[2])-1,Number(dateOnly[3])):new Date(raw);return Number.isNaN(d.getTime())?null:d}
let smartWeatherRequested=false;

function renderSmartFocus(){
 if(!smartWeatherRequested){smartWeatherRequested=true;loadLifeWeather()}
 const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const dateEl=document.getElementById('smartTodayDate');
 if(dateEl){
  const value=now.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
  dateEl.textContent=value.charAt(0).toLocaleUpperCase('ru-RU')+value.slice(1);
 }
 const moon=lifeMoonInfo(now);
 const moonIcon=document.getElementById('smartMoonIcon'),moonPhase=document.getElementById('smartMoonPhase');
 if(moonIcon)moonIcon.textContent=moon.icon;
 if(moonPhase)moonPhase.textContent=moon.name;

 const items=[],seen=new Set();
 const add=(obj,source,index,title,tag,extra={})=>{
  if(!obj||obj.done)return;
  const key=source+':'+String(obj.id??index);
  if(seen.has(key))return;
  seen.add(key);
  items.push({obj,source,index,title:String(title||obj.title||'Задача'),tag,...extra});
 };
 const dueOf=obj=>obj?.dueDate||obj?.deadline||obj?.plannedDate||obj?.date||obj?.start||'';
 const isOverdue=obj=>{
  const raw=dueOf(obj);if(!raw)return false;
  const date=smartItemDate(raw);if(!date)return false;
  return new Date(date.getFullYear(),date.getMonth(),date.getDate())<today;
 };

 // Сначала закреплённые задачи из ручного списка и карты целей.
 (state.quickTasks||[]).forEach((task,index)=>{if(task.isPinned)add(task,'quick',index,task.title,'Закреплено')});
 (state.branches||[]).forEach(branch=>(branch.items||[]).forEach((task,index)=>{
  if(task.isPinned)add(task,'branch',index,task.title,'Закреплено',{branchId:branch.id,branchTitle:branch.title});
 }));

 // Затем просроченные задачи — дата может храниться в любом из поддерживаемых полей.
 (state.quickTasks||[]).forEach((task,index)=>{if(!task.isPinned&&isOverdue(task))add(task,'quick',index,task.title,'Просрочено')});
 (state.branches||[]).forEach(branch=>(branch.items||[]).forEach((task,index)=>{
  if(!task.isPinned&&isOverdue(task))add(task,'branch',index,task.title,'Просрочено',{branchId:branch.id,branchTitle:branch.title});
 }));

 // Первые незавершённые шаги активных проектов.
 (state.projects?.active||[]).forEach((project,index)=>{
  if(!project)return;
  const branch=(state.branches||[]).find(item=>item.id===project.goalId);
  const nextTask=(branch?.items||[]).find(task=>!task.done);
  if(nextTask)add(nextTask,'branch',branch.items.indexOf(nextTask),nextTask.title||project.nextStep||project.name,'Проект',{branchId:branch.id,branchTitle:branch.title,projectName:project.name});
  else if(project.nextStep&&!project.nextStepDone)add(project,'project',index,project.nextStep,'Проект',{projectName:project.name});
 });

 const priority={ 'Закреплено':0,'Просрочено':1,'Проект':2 };
 items.sort((a,b)=>(priority[a.tag]??9)-(priority[b.tag]??9));
 const visible=items.slice(0,3),host=document.getElementById('smartFocusList');
 if(!host)return;
 if(!visible.length){
  host.innerHTML='<div class="smart-focus-empty">Срочных и закреплённых дел нет. Можно выбрать следующий шаг в активных целях.</div>';
 }else{
  host.innerHTML=visible.map((item,index)=>'<article class="smart-focus-item '+(item.tag==='Просрочено'?'urgent':'')+(item.obj.isPinned?' pinned':'')+'">'+
   '<input type="checkbox" data-focus-done="'+index+'" aria-label="Отметить выполненной задачу">'+
   '<div class="smart-focus-task-copy"><b>'+esc(item.title)+'</b>'+
   (item.projectName?'<small>'+esc(item.projectName)+'</small>':'')+
   (item.branchTitle?'<small>'+esc(item.branchTitle)+'</small>':'')+
   '<span class="smart-focus-tag '+(item.tag==='Просрочено'?'urgent-tag':item.tag==='Проект'?'project-tag':'manual-tag')+'">'+esc(item.tag)+'</span></div>'+
   '<button type="button" class="smart-pin-button '+(item.obj.isPinned?'active':'')+'" data-focus-pin="'+index+'" aria-label="'+(item.obj.isPinned?'Открепить':'Закрепить')+'" title="'+(item.obj.isPinned?'Открепить':'Закрепить')+'">📌</button></article>'
  ).join('');
  host.querySelectorAll('[data-focus-done]').forEach(button=>button.addEventListener('change',()=>{
   const item=visible[Number(button.dataset.focusDone)];if(!item)return;
   if(item.source==='project')item.obj.nextStepDone=true;else item.obj.done=true;
   if(save()){renderSmartFocus();renderOverviewActiveProjects()}
  }));
  host.querySelectorAll('[data-focus-pin]').forEach(button=>button.addEventListener('click',()=>{
   const item=visible[Number(button.dataset.focusPin)];if(!item)return;
   item.obj.isPinned=!item.obj.isPinned;
   if(save())renderSmartFocus();
  }));
 }
 const caption=document.getElementById('smartFocusCaption');
 if(caption)caption.textContent=items.length
  ?'Показаны '+visible.length+' из '+items.length+' приоритетных дел.'
  :'Все срочные дела закрыты — можно двигаться по плану.';
}

function renderOverviewActiveProjects(){
 const host=document.getElementById('overviewActiveProjects');if(!host)return;
 const projects=(state.projects?.active||[]).slice(0,3);
 if(!projects.length){host.innerHTML='<p class="muted small">Пока нет активных проектов.</p>';return;}
 host.innerHTML=projects.map((project,index)=>{
  const branch=(state.branches||[]).find(item=>item.id===project.goalId);
  const nextTask=(branch?.items||[]).find(task=>!task.done);
  const nextStep=nextTask?.title||project.nextStep||'Следующий шаг пока не задан';
  const complete=!!project.nextStepDone&&!nextTask;
  return '<article class="overview-project-card" data-overview-project="'+esc(project.id||index)+'">'+
   '<div class="eyebrow">'+esc(project.status||'АКТИВНЫЙ ПРОЕКТ')+'</div>'+
   '<h3>'+esc(project.name||'Проект')+'</h3>'+
   '<div class="overview-project-next">СЛЕДУЮЩИЙ ШАГ<b>'+esc(nextStep)+'</b></div>'+
   '<button class="btn '+(complete?'':'primary')+'" type="button" data-project-step-done="'+esc(project.id||index)+'" '+(complete?'disabled':'')+'>'+(complete?'Выполнено ✓':'Выполнить')+'</button>'+
  '</article>';
 }).join('');
 host.querySelectorAll('[data-project-step-done]').forEach(button=>button.addEventListener('click',()=>{
  const project=(state.projects?.active||[]).find((item,index)=>String(item.id||index)===button.dataset.projectStepDone);
  if(!project)return;
  const branch=(state.branches||[]).find(item=>item.id===project.goalId);
  const nextTask=(branch?.items||[]).find(task=>!task.done);
  if(nextTask)nextTask.done=true;else project.nextStepDone=true;
  if(save()){renderOverviewActiveProjects();renderSmartFocus();renderOverview()}
 }));
}

const cockpitCaptureForm=document.getElementById('cockpitCaptureForm');
const cockpitCaptureType=document.getElementById('cockpitCaptureType');
function updateQuickCaptureFields(){
 const type=cockpitCaptureType?.value;
 const eventFields=document.getElementById('captureEventFields');
 const expenseFields=document.getElementById('captureExpenseFields');
 if(eventFields)eventFields.hidden=type!=='event';
 if(expenseFields)expenseFields.hidden=type!=='expense';
}
cockpitCaptureType?.addEventListener('change',updateQuickCaptureFields);
const captureExpenseCategory=document.getElementById('captureExpenseCategory');
if(captureExpenseCategory&&typeof financeExpenseCategories==='function'){
 captureExpenseCategory.innerHTML=financeExpenseCategories().map(category=>'<option value="'+esc(category)+'">'+esc(category)+'</option>').join('');
}
document.getElementById('captureEventDate')?.setAttribute('value',localISODate());

async function handleQuickCapture(event){
 event?.preventDefault?.();
 const input=document.getElementById('cockpitCaptureInput');
 const title=input?.value.trim();
 const type=cockpitCaptureType?.value||'task';
 if(!title){input?.focus();return false;}
 const today=localISODate();
 let created=null;

 if(type==='task'){
  state.quickTasks||=[];
  created={id:'qt'+Date.now(),title,done:false,isPinned:false,createdAt:Date.now()};
  state.quickTasks.push(created);
 }else if(type==='idea'){
  state.innerCore ||= structuredClone(DEFAULT_INNER_CORE);
  state.innerCore.ideasBank||=[];
  created={id:'idea-'+Date.now(),text:title,status:'Идея'};
  state.innerCore.ideasBank.push(created);
 }else if(type==='event'){
  const date=document.getElementById('captureEventDate')?.value||today;
  if(!date){toast('Укажи дату события');return false;}
  state.events||=[];
  created={id:'event-'+Date.now(),title,date,detail:''};
  state.events.push(created);
 }else if(type==='expense'){
  const amount=Number(document.getElementById('captureExpenseAmount')?.value);
  const category=document.getElementById('captureExpenseCategory')?.value;
  const currency=document.getElementById('captureExpenseCurrency')?.value||'RUB';
  if(!(amount>0)||!category){toast('Укажи сумму и категорию расхода');return false;}
  if(currency!=='RUB'&&transactionRateForDate!==today)await refreshOperationDateRate(false);
  const rate=currencyRate(currency);
  if(!rate||(currency!=='RUB'&&transactionRateForDate!==today)){
   toast('Нет подтверждённого курса ЦБ на сегодня. Расход не сохранён.');return false;
  }
  state.transactions||=[];
  created={id:'tx'+Date.now(),type:'expense',category,amount,currency,rateToRub:rate,rateDate:transactionRateDate?new Date(transactionRateDate).toLocaleDateString('ru-RU'):'',date:today,comment:title};
  state.transactions.push(created);
 }else return false;

 if(!save()){
  if(type==='task')state.quickTasks=state.quickTasks.filter(item=>item!==created);
  if(type==='idea')state.innerCore.ideasBank=state.innerCore.ideasBank.filter(item=>item!==created);
  if(type==='event')state.events=state.events.filter(item=>item!==created);
  if(type==='expense')state.transactions=state.transactions.filter(item=>item!==created);
  return false;
 }
 if(input)input.value='';
 const amount=document.getElementById('captureExpenseAmount');if(amount)amount.value='';
 if(cockpitCaptureType)cockpitCaptureType.value='task';
 const eventDate=document.getElementById('captureEventDate');if(eventDate)eventDate.value=today;
 updateQuickCaptureFields();
 renderSmartFocus();renderOverviewActiveProjects();
 if(typeof renderEvents==='function')renderEvents();
 if(typeof renderFinance==='function')renderFinance();
 toast('Сохранено');
 return true;
}
cockpitCaptureForm?.addEventListener('submit',handleQuickCapture);


function renderOverview(){
 renderSmartFocus();
 renderOverviewActiveProjects();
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
 const sphereCompactList=document.getElementById('sphereCompactList');
 if(sphereCompactList){
  const compact=sphereCompactList.querySelector('[data-sphere-open="'+id+'"] .sphere-score');
  if(compact)compact.textContent=state.wheelScores[id]+'/10';
 }
 const detail=document.querySelector('#sphereDetailRange[data-detail-sphere="'+id+'"]');
 if(detail&&document.activeElement!==detail)detail.value=state.wheelScores[id];
 const detailValue=document.getElementById('sphereDetailValue');
 if(detailValue&&detail)detailValue.textContent=state.wheelScores[id]+'/10';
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
 const el=document.getElementById('lifeWheelHistory');
 if(!el)return;
 const rows=(state.wheelHistory||[]).slice(-12).reverse();
 el.innerHTML=rows.length?'<div class="life-history-table"><div class="life-history-header"><span>Дата</span>'+LIFE_AREAS.map(a=>'<span>'+a.short+'</span>').join('')+'</div>'+rows.map(r=>'<div class="life-history-row"><time>'+esc(r.dateLabel||r.date||'')+'</time>'+LIFE_AREAS.map(a=>'<b>'+Number(r.scores?.[a.id]??5).toFixed(0)+'</b>').join('')+'</div>').join('')+'</div>':'<p class="muted small">Пока нет сохранённых измерений. Измени оценку хотя бы одной сферы — первая запись появится здесь.</p>';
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
 const imported=FINANCE_HISTORY.find(item=>String(item.year)===String(year));
 if(imported)return {income:Number(imported.income||0),expense:Number(imported.expense||0),openingBalance:Number(imported.opening||0)};
 return {income:0,expense:0,openingBalance:Number(config.openingBalance??0)};
}
function importedMonthlyFinance(year,month){
 if(String(year)!=='2026')return {income:0,expense:0,incomeByCategory:{},expenseByCategory:{}};
 const index=Number(month)-1,incomeByCategory={},expenseByCategory={};
 FINANCE_2026_INCOME.forEach(row=>{const value=Number(row[1]?.[index]||0);if(value)incomeByCategory[row[0]]=value});
 FINANCE_2026_EXPENSES.forEach(row=>{const value=Number(row[1]?.[index]||0);if(value)expenseByCategory[row[0]]=value});
 return {income:Object.values(incomeByCategory).reduce((a,b)=>a+b,0),expense:Object.values(expenseByCategory).reduce((a,b)=>a+b,0),incomeByCategory,expenseByCategory};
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
   return '<article class="life-area-goal" data-goal-id="'+esc(branch.id)+'"><div class="life-area-goal-top"><b>'+esc(branch.title.replace(/^.{1,3}/,''))+'</b><button type="button" class="goal-chevron-button '+(open?'expanded':'')+'" data-life-goal-toggle="'+esc(branch.id)+'" aria-expanded="'+String(open)+'" aria-label="Показать задачи">⌄</button></div><div class="life-area-meta">'+done+' из '+count+' шагов · '+pct+'%</div><div class="life-area-goal-progress"><i style="width:'+pct+'%"></i></div><div class="life-area-goal-tasks" data-life-goal-tasks="'+esc(branch.id)+'" '+(open?'':'hidden')+'>'+tasks+'<div class="life-goal-actions"><button type="button" data-life-goal-archive="'+esc(branch.id)+'">В архив</button><button type="button" data-life-goal-add-task="'+esc(branch.id)+'">＋ Задача</button></div></div></article>';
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
async function loadCBRRates(force=false){try{const cached=JSON.parse(localStorage.getItem('milanaCbrRates')||'null');if(!force&&cached&&Date.now()-cached.savedAt<6*60*60*1000){cbrRates=cached.rates;cbrRateDate=cached.date;updateRateUI();return}const res=await fetch('https://www.cbr-xml-daily.ru/daily_json.js',{cache:'no-store'});if(!res.ok)throw new Error('HTTP '+res.status);const data=await res.json(),rates={RUB:1};Object.entries(data.Valute||{}).forEach(([code,v])=>{rates[code]=Number(v.Value)/Number(v.Nominal)});cbrRates=rates;cbrRateDate=data.Date||data.Timestamp||'';setLocalStorageSafely('milanaCbrRates',JSON.stringify({rates,date:cbrRateDate,savedAt:Date.now()}));updateRateUI()}catch(e){let cached=null;try{cached=JSON.parse(localStorage.getItem('milanaCbrRates')||'null')}catch(cacheError){console.warn('LIFE SPACE currency cache is corrupted',cacheError)}if(cached?.rates&&typeof cached.rates==='object'){cbrRates=cached.rates;cbrRateDate=cached.date||'';updateRateUI('Нет связи — показан последний сохранённый курс')}else{document.getElementById('cbrRateInfo').textContent='Не удалось загрузить курсы. Проверь интернет и попробуй ещё раз.';document.getElementById('cbrRateDate').textContent='Нет данных'}}}
function updateRateUI(message=''){const d=cbrRateDate?new Date(cbrRateDate).toLocaleDateString('ru-RU'):'дата неизвестна';document.getElementById('cbrRateDate').textContent='Курс на '+d;document.getElementById('cbrRateInfo').textContent=(message?message+' · ':'')+'Загружено валют: '+Object.keys(cbrRates).length+'. Курс указан в рублях за 1 единицу валюты.';const tx=document.getElementById('financeTransactionCurrency'),keep=tx.value;tx.innerHTML=Object.keys(cbrRates).sort().map(c=>'<option value="'+c+'">'+c+'</option>').join('');tx.value=cbrRates[keep]?keep:'RUB';updateTransactionRateInfo();document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;renderFinance()}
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
 const importedMonth=importedMonthlyFinance(year,month);
 const income=importedMonth.income+items.filter(t=>t.type==='income'||t.kind==='Доход').reduce((s,t)=>s+rubValue(t),0),expense=importedMonth.expense+items.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((s,t)=>s+rubValue(t),0);
 const yearItems=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(year+'-'));
 const baseline=financeYearBaseline(year),baseYearIncome=baseline.income,baseYearExpense=baseline.expense;
 const yearIncome=baseYearIncome+yearItems.filter(t=>t.type==='income'||t.kind==='Доход').reduce((s,t)=>s+rubValue(t),0),yearExpense=baseYearExpense+yearItems.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((s,t)=>s+rubValue(t),0);
 const currentYear=String(new Date().getFullYear()),currentBaseline=financeYearBaseline(currentYear),currentYearItems=(state.transactions||[]).filter(t=>!isInternalSavingsTransfer(t)&&(t.date||'').startsWith(currentYear+'-')),currentYearIncome=currentBaseline.income+currentYearItems.filter(t=>t.type==='income'||t.kind==='Доход').reduce((sum,t)=>sum+rubValue(t),0),currentYearExpense=currentBaseline.expense+currentYearItems.filter(t=>t.type!=='income'&&t.kind!=='Доход').reduce((sum,t)=>sum+rubValue(t),0),opening=baseline.openingBalance,savingsTotal=(state.financeConfig?.savingsPots||[]).reduce((sum,p)=>sum+Number(p.balance||0),0),currentBalance=currentBaseline.openingBalance+currentYearIncome-currentYearExpense-savingsTotal;
 if(document.getElementById('financeOpening'))document.getElementById('financeOpening').textContent=money(opening);document.getElementById('financeIncome').textContent=money(income);document.getElementById('financeExpense').textContent=money(expense);document.getElementById('financeBalance').textContent=money(currentBalance);
 document.getElementById('monthIncome').textContent=money(income);document.getElementById('monthExpense').textContent=money(expense);document.getElementById('monthNet').textContent=money(income-expense);
 document.getElementById('financePeriodLabel').textContent=document.getElementById('financeMonth').selectedOptions[0].text+' '+year;
 document.getElementById('financeMonthHint').textContent=`Включены перенесённые суммы из отчёта за ${year} год и новые операции. Итог за год: доходы ${money(yearIncome)}, расходы ${money(yearExpense)}.`;
 const max=Math.max(income,expense,1);document.getElementById('financeExpenseBar').style.width=Math.min(100,expense/max*100)+'%';
 const catTotals={...importedMonth.expenseByCategory},incomeCatTotals={...importedMonth.incomeByCategory};items.filter(t=>t.type!=='income'&&t.kind!=='Доход').forEach(t=>catTotals[t.category]=(catTotals[t.category]||0)+rubValue(t));items.filter(t=>t.type==='income'||t.kind==='Доход').forEach(t=>incomeCatTotals[t.category]=(incomeCatTotals[t.category]||0)+rubValue(t));
 const catRoot=document.getElementById('financeCategoryTotals'),catRows=Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);catRoot.innerHTML=catRows.length?catRows.map(([c,v])=>`<div class="finance-cat-row"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join(''):'<span class="muted small">В этом месяце пока нет расходов.</span>';
 const incRoot=document.getElementById('financeIncomeCategoryTotals'),incRows=Object.entries(incomeCatTotals).sort((a,b)=>b[1]-a[1]);incRoot.innerHTML=incRows.length?incRows.map(([c,v])=>`<div class="finance-cat-row"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join(''):'<span class="muted small">В этом месяце пока нет доходов.</span>';
 document.getElementById('financeOperationCount').textContent=items.length+' записей';
 document.getElementById('financeOperations').innerHTML=items.length?items.map(t=>'<tr class="finance-expandable" data-operation-toggle="'+esc(t.id)+'" tabindex="0" role="button" aria-expanded="false"><td>'+esc(t.date)+'</td><td class="'+(t.type==='income'?'finance-type-income':'finance-type-expense')+'">'+(t.type==='income'?'Доход':'Расход')+'</td><td><button class="finance-expand-toggle" type="button"><span class="chevron">›</span>'+esc(t.category||t.title)+' <span class="finance-row-hint">Подробнее</span></button></td><td>'+(t.comment?'Комментарий':'Открыть детали')+'</td><td><b>'+transactionMoney(t)+'</b><small>≈ '+money(rubValue(t))+'</small></td><td><button class="finance-delete" data-finance-delete="'+esc(t.id)+'" title="Удалить операцию">×</button></td></tr><tr class="finance-detail-row" data-operation-detail="'+esc(t.id)+'" hidden><td colspan="6"><div class="finance-detail-box"><b>Комментарий к операции</b><p>'+esc(t.comment||'Комментарий не добавлен.')+'</p><p>Категория: '+esc(t.category||t.title||'—')+' · Валюта: '+esc(t.currency||'RUB')+' · Курс зафиксирован: '+esc(t.rateDate||'не указан')+'</p><p>Сумма в валюте операции: '+transactionMoney(t)+' · Эквивалент: '+money(rubValue(t))+'</p></div></td></tr>').join(''):'<tr><td colspan="6" class="muted">Операций за выбранный месяц пока нет.</td></tr>';
document.querySelectorAll('[data-operation-toggle]').forEach(row=>{const toggle=()=>{const id=row.dataset.operationToggle,detail=document.querySelector('[data-operation-detail="'+CSS.escape(id)+'"]'),open=row.getAttribute('aria-expanded')==='true';row.setAttribute('aria-expanded',String(!open));detail.hidden=open;row.querySelector('.finance-row-hint').textContent=open?'Подробнее':'Скрыть'};row.addEventListener('click',e=>{if(e.target.closest('[data-finance-delete]'))return;toggle()});row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
document.querySelectorAll('[data-finance-delete]').forEach(b=>b.onclick=()=>{if(confirm('Удалить эту финансовую операцию?')){const previous=state.transactions;state.transactions=previous.filter(t=>t.id!==b.dataset.financeDelete);if(!save()){state.transactions=previous;return}renderFinance()}});
 document.getElementById('financeHistory').innerHTML=[...FINANCE_HISTORY].sort((a,b)=>b.year-a.year).map(h=>'<tr class="finance-expandable" data-year-toggle="'+h.year+'" tabindex="0" role="button" aria-expanded="false"><td><button class="finance-expand-toggle" type="button"><span class="chevron">›</span><b>'+h.year+'</b><span class="finance-row-hint">Открыть детализацию</span></button></td><td>'+money(h.opening)+'</td><td>'+money(h.income)+'</td><td>'+money(h.expense)+'</td><td><b>'+money(h.closing)+'</b></td></tr><tr class="finance-detail-row" data-year-detail="'+h.year+'" hidden><td colspan="5">'+renderAnnualDetail(h)+'</td></tr>').join('');
document.querySelectorAll('[data-year-toggle]').forEach(row=>{const toggle=()=>{const year=row.dataset.yearToggle,detail=document.querySelector('[data-year-detail="'+year+'"]'),open=row.getAttribute('aria-expanded')==='true';row.setAttribute('aria-expanded',String(!open));detail.hidden=open;row.querySelector('.finance-row-hint').textContent=open?'Открыть детализацию':'Скрыть детализацию'};row.addEventListener('click',()=>toggle());row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
 renderSavings();
 renderEditableCategories();
}

function renderNotes(){
 const host=document.getElementById('notesList');if(!host)return;
 const notes=Array.isArray(state.notes)?state.notes:[];
 host.innerHTML=notes.map((note,index)=>{
  const archived=!!note.processed;
  return '<article class="note-entry '+(archived?'note-entry-archived':'note-entry-pending')+'">'+
   '<div class="note-entry-copy"><span class="note-entry-status">'+(archived?'✓ Сохранено как заметка':'◷ Ждёт обработки')+'</span>'+
   '<div class="note-entry-text">'+esc(note.text||'')+'</div><small>'+esc(note.date||'')+'</small></div>'+
   '<div class="note-entry-actions"><label class="note-convert-label" for="noteConvert-'+index+'">⚙️ Превратить в...</label>'+
   '<select id="noteConvert-'+index+'" class="note-convert-select" data-note-convert="'+index+'" aria-label="Превратить заметку в">'+
   '<option value="">Выбрать действие</option><option value="task">Задача на сегодня</option><option value="event">Событие в календарь</option><option value="project">Цель / Проект в Mind Map</option><option value="keep">Оставить как заметку</option></select>'+
   '<button type="button" class="delete" data-note-delete="'+index+'" aria-label="Удалить заметку">×</button></div></article>';
 }).join('')||'<p class="muted small">Пока нет заметок. Можно наговорить мысль или написать её выше.</p>';
 host.querySelectorAll('[data-note-convert]').forEach(select=>select.addEventListener('change',()=>convertNote(Number(select.dataset.noteConvert),select.value,select)));
 host.querySelectorAll('[data-note-delete]').forEach(button=>button.addEventListener('click',()=>{
  const index=Number(button.dataset.noteDelete);if(!state.notes[index])return;
  if(!confirm('Удалить эту заметку?'))return;
  state.notes.splice(index,1);if(save())renderNotes();
 }));
}
function convertNote(index,action,control){
 const note=state.notes?.[index];if(!note||!action)return;
 const text=String(note.text||'').trim();if(!text){toast('В заметке нет текста для преобразования');control.value='';return;}
 if(action==='keep'){
  const previous=!!note.processed;note.processed=true;
  if(save()){renderNotes();toast('Заметка оставлена в блокноте')}
  else note.processed=previous;
  return;
 }
 if(action==='event'){
  goto('calendar');
  const title=document.getElementById('eventTitle'),detail=document.getElementById('eventDetail');
  const start=document.getElementById('eventStart'),end=document.getElementById('eventEnd');
  if(title)title.value=text.slice(0,160);
  if(detail)detail.value=text.length>160?text:'';
  const now=new Date(),startDate=new Date(now.getTime()+60*60*1000),endDate=new Date(startDate.getTime()+60*60*1000);
  const localDateTime=value=>{const pad=n=>String(n).padStart(2,'0');return value.getFullYear()+'-'+pad(value.getMonth()+1)+'-'+pad(value.getDate())+'T'+pad(value.getHours())+':'+pad(value.getMinutes())};
  if(start&&!start.value)start.value=localDateTime(startDate);
  if(end&&!end.value)end.value=localDateTime(endDate);
  document.getElementById('calendarEventForm')?.scrollIntoView({behavior:'smooth',block:'center'});
  title?.focus();
  toast('Название перенесено в форму календаря. Исходная заметка сохранена.');
  control.value='';
  return;
 }
 const previousNotes=state.notes.slice(),previousTasks=(state.quickTasks||[]).slice(),previousBranches=(state.branches||[]).slice();
 if(action==='task'){
  state.quickTasks||=[];
  state.quickTasks.push({id:'qt-note-'+Date.now(),title:text,done:false,isPinned:true,createdAt:Date.now(),sourceNoteDate:note.date||null});
 }else if(action==='project'){
  state.branches||=[];
  const colors=['#ff4d8d','#a855f7','#f59e0b','#10b981','#3b82f6','#ec4899','#8b5cf6','#f97316'];
  state.branches.push({id:'b'+Date.now(),n:String(state.branches.length+1).padStart(2,'0'),title:text,createdAt:Date.now(),deadline:null,color:colors[state.branches.length%colors.length],x:600,y:100+state.branches.length*125,items:makeGoalItems(text),sphere:'growth'});
 }else{control.value='';return;}
 state.notes.splice(index,1);
 if(!save()){state.notes=previousNotes;state.quickTasks=previousTasks;state.branches=previousBranches;return;}
 renderAll();
 toast(action==='task'?'Заметка превращена в задачу':'Цель добавлена в Mind Map');
}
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
 state.wheelNotes ||= {};
 const svg=document.getElementById('lifeWheel');
 const sphereCompactList=document.getElementById('sphereCompactList');
 if(!svg)return;
 const cx=200,cy=200,R=124;
 const angles=WHEEL_SPHERES.map((_,i)=>-Math.PI/2+i*Math.PI/4);
 const pt=(r,a)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r];
 const vals=WHEEL_SPHERES.map(sp=>Math.max(1,Math.min(10,Number(state.wheelScores[sp.id]??5))));
 let h='';
 WHEEL_SPHERES.forEach((sp,i)=>{
  const a=angles[i],p1=pt(R,a-Math.PI/8),p2=pt(R,a+Math.PI/8);
  h+=`<path data-wheel-index="${i}" data-sphere="${sp.id}" d="M ${cx} ${cy} L ${p1[0]} ${p1[1]} A ${R} ${R} 0 0 1 ${p2[0]} ${p2[1]} Z" fill="${sp.color}" fill-opacity=".32" stroke="#fffaf6" stroke-width="2" style="cursor:pointer"><title>${sp.name}: ${vals[i]}/10 — нажми, чтобы открыть оценку</title></path>`;
 });
 for(let n=1;n<=10;n++)h+=`<circle cx="${cx}" cy="${cy}" r="${R*n/10}" fill="none" stroke="#bfa9a1" stroke-opacity="${n===10?'.9':'.48'}" stroke-width="${n===10?1.8:1}" pointer-events="none"/>`;
 angles.forEach(a=>{const p=pt(R,a);h+=`<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#bfa9a1" stroke-opacity=".7" stroke-width="1" pointer-events="none"/>`});
 const poly=vals.map((v,i)=>pt(R*v/10,angles[i]));
 h+=`<polygon points="${poly.map(p=>p.join(',')).join(' ')}" fill="#b77e83" fill-opacity=".36" stroke="#a96f75" stroke-width="2.5" stroke-linejoin="round" pointer-events="none"/>`;
 poly.forEach((p,i)=>h+=`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${WHEEL_SPHERES[i].color}" stroke="#fffaf6" stroke-width="2" pointer-events="none"/>`);
 WHEEL_SPHERES.forEach((sp,i)=>{const p=pt(R+34,angles[i]);h+=`<text x="${p[0]}" y="${p[1]}" text-anchor="middle" dominant-baseline="middle" class="wheel-label" font-size="10" pointer-events="none">${sp.short}</text>`});
 h+=`<circle cx="${cx}" cy="${cy}" r="19" fill="#fffaf6" stroke="#d9bdb5" stroke-width="1.5" pointer-events="none"/><text x="${cx}" y="${cy+4}" text-anchor="middle" class="wheel-center" pointer-events="none">Я</text>`;
 svg.innerHTML=h;
 const avg=vals.reduce((a,b)=>a+b,0)/vals.length;
 const average=document.getElementById('wheelAverage');if(average)average.textContent=avg.toFixed(1).replace('.',',')+'/10';
 const label=document.getElementById('wheelBalanceLabel');if(label)label.textContent=avg>=8?'Хороший баланс':avg>=6?'Есть точки роста':avg>=4?'Нужна поддержка сфер':'Время уделить себе внимание';
 if(sphereCompactList){
  sphereCompactList.innerHTML=WHEEL_SPHERES.map((sp,i)=>`<button type="button" class="sphere-compact-item" data-sphere-open="${sp.id}" aria-label="Открыть оценку сферы ${sp.name}"><span class="sphere-name">${sp.name}</span><span class="sphere-score">${vals[i]}/10</span></button>`).join('');
  const panel=document.getElementById('sphereDetailPanel');
  const activeId=panel?.dataset.activeSphere;
  sphereCompactList.querySelectorAll('[data-sphere-open]').forEach(item=>item.classList.toggle('active',!panel?.hidden&&item.dataset.sphereOpen===activeId));
 }
 const panel=document.getElementById('sphereDetailPanel');
 const activeId=panel?.dataset.activeSphere;
 if(activeId&&panel&&!panel.hidden){
  const current=Number(state.wheelScores[activeId]??5);
  const range=document.querySelector('#sphereDetailRange[data-detail-sphere="'+activeId+'"]');
  if(range&&document.activeElement!==range)range.value=current;
  const output=document.getElementById('sphereDetailValue');
  if(output)output.textContent=current+'/10';
  const hint=document.getElementById('sphereDetailHint');
  if(hint)hint.textContent=current<=3?'Сфера требует внимания':current<=6?'Есть пространство для улучшений':current<=8?'В целом устраивает':'Сейчас это твоя сильная сторона';
 }
}
function showSphereDetail(sphereName){
 const sp=WHEEL_SPHERES.find(x=>x.id===sphereName||x.name===sphereName);
 const panel=document.getElementById('sphereDetailPanel');
 const title=document.getElementById('sphereDetailTitle');
 const eyebrow=document.getElementById('sphereDetailEyebrow');
 const content=document.getElementById('sphereDetailContent');
 if(!sp||!panel||!title||!content)return;
 state.wheelScores ||= {};state.wheelNotes ||= {};
 const score=Math.max(1,Math.min(10,Number(state.wheelScores[sp.id]??5)));
 panel.hidden=false;panel.dataset.activeSphere=sp.id;
 title.textContent=sp.name;
 if(eyebrow)eyebrow.textContent='МОЯ ОЦЕНКА · '+sp.short.toUpperCase();
 content.innerHTML=`<div class="sphere-detail-score"><label for="sphereDetailRange">Оценка сферы</label><output id="sphereDetailValue">${score}/10</output></div><input class="sphere-detail-range" id="sphereDetailRange" type="range" min="1" max="10" step="1" value="${score}" data-detail-sphere="${sp.id}" aria-label="Оценка сферы ${sp.name} от 1 до 10"><div class="sphere-hint" id="sphereDetailHint">${score<=3?'Сфера требует внимания':score<=6?'Есть пространство для улучшений':score<=8?'В целом устраивает':'Сейчас это твоя сильная сторона'}</div><div class="field" style="margin-top:16px"><label for="sphereDetailNote">Комментарий к сфере</label><textarea class="sphere-detail-note" id="sphereDetailNote" data-detail-note="${sp.id}" maxlength="1000" placeholder="Что сейчас происходит в этой сфере? Что хотелось бы изменить?">${esc(state.wheelNotes[sp.id]||'')}</textarea></div>`;
 const sphereCompactList=document.getElementById('sphereCompactList');
 if(sphereCompactList)sphereCompactList.querySelectorAll('[data-sphere-open]').forEach(item=>item.classList.toggle('active',item.dataset.sphereOpen===sp.id));
}
document.getElementById('sphereDetailClose')?.addEventListener('click',()=>{
 const panel=document.getElementById('sphereDetailPanel');if(panel){panel.hidden=true;delete panel.dataset.activeSphere}
 const sphereCompactList=document.getElementById('sphereCompactList');
 if(sphereCompactList)sphereCompactList.querySelectorAll('[data-sphere-open]').forEach(item=>item.classList.remove('active'));
});
const sphereCompactList=document.getElementById('sphereCompactList');
if(sphereCompactList)sphereCompactList.addEventListener('click',e=>{
 const item=e.target.closest('[data-sphere-open]');if(item)showSphereDetail(item.dataset.sphereOpen);
});
document.getElementById('sphereDetailContent')?.addEventListener('input',e=>{
 const range=e.target.closest('[data-detail-sphere]');
 if(range){
  setWheelScore(range.dataset.detailSphere,range.value);
  const output=document.getElementById('sphereDetailValue');
  if(output)output.textContent=range.value+'/10';
  const hint=document.getElementById('sphereDetailHint'),v=Number(range.value);
  if(hint)hint.textContent=v<=3?'Сфера требует внимания':v<=6?'Есть пространство для улучшений':v<=8?'В целом устраивает':'Сейчас это твоя сильная сторона';
 }
 const note=e.target.closest('[data-detail-note]');
 if(note){state.wheelNotes ||= {};state.wheelNotes[note.dataset.detailNote]=note.value;save()}
});
function setWheelScore(id,value){setLifeAreaScore(id,value)}

document.getElementById('lifeWheel')?.addEventListener('click',e=>{
 const sector=e.target.closest('[data-sphere],[data-wheel-index]');if(!sector)return;
 const sp=WHEEL_SPHERES.find(x=>x.id===sector.dataset.sphere)||WHEEL_SPHERES[Number(sector.dataset.wheelIndex)];
 if(sp)showSphereDetail(sp.id);
});
function renderJournalInsights(){
 const host=document.getElementById('journalInsights');
 if(!host)return;
 const entries=(state.journal||[]).filter(entry=>entry.weatherSnapshot&&typeof entry.weatherSnapshot==='object'&&Number.isFinite(Number(entry.energy)));
 const count=entries.length;
 if(count<10){
  host.textContent='Аналитика включится, когда накопится 10+ записей с погодой. Сейчас записей: '+count+'. Чем больше — тем точнее видно, от чего тебе хуже и что помогает.';
  return;
 }
 const average=items=>items.length?items.reduce((sum,item)=>sum+Number(item.energy),0)/items.length:null;
 const fmt=value=>value===null?'недостаточно данных':value.toFixed(1);
 const lines=[];
 const compare=(label,a,b,aName,bName)=>{
  const av=average(a),bv=average(b);
  if(av===null||bv===null){lines.push(label+': пока недостаточно записей в обеих группах.');return}
  lines.push('Энергия '+(av<bv?'ниже':'выше')+' среднего '+label+' (среднее '+fmt(av)+' против '+fmt(bv)+' '+bName+').');
 };
 const pressures=entries.map(e=>e.weatherSnapshot.pressure).filter(v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))).map(Number).sort((a,b)=>a-b);
 if(pressures.length>=2){
  const median=pressures[Math.floor(pressures.length/2)];
  const pressureEntries=entries.filter(e=>e.weatherSnapshot.pressure!==null&&e.weatherSnapshot.pressure!==undefined&&e.weatherSnapshot.pressure!==''&&Number.isFinite(Number(e.weatherSnapshot.pressure)));
  compare('при высоком давлении vs низком',pressureEntries.filter(e=>Number(e.weatherSnapshot.pressure)>=median),pressureEntries.filter(e=>Number(e.weatherSnapshot.pressure)<median),'высокое','при низком давлении');
 }else lines.push('Давление: пока недостаточно данных.');
 const windEntries=entries.filter(e=>e.weatherSnapshot.wind!==null&&e.weatherSnapshot.wind!==undefined&&e.weatherSnapshot.wind!==''&&Number.isFinite(Number(e.weatherSnapshot.wind)));
 compare('в дни с ветром >15 м/с vs в тихие',windEntries.filter(e=>Number(e.weatherSnapshot.wind)>15),windEntries.filter(e=>Number(e.weatherSnapshot.wind)<=15),'ветер','в тихие дни');
 const cloudEntries=entries.filter(e=>e.weatherSnapshot.cloud!==null&&e.weatherSnapshot.cloud!==undefined&&e.weatherSnapshot.cloud!==''&&Number.isFinite(Number(e.weatherSnapshot.cloud)));
 compare('в пасмурно vs ясно',cloudEntries.filter(e=>Number(e.weatherSnapshot.cloud)>=50),cloudEntries.filter(e=>Number(e.weatherSnapshot.cloud)<=20),'пасмурно','в ясные дни');
 compare('в дни с событиями vs без',entries.filter(e=>Array.isArray(e.eventsOnDate)&&e.eventsOnDate.length>0),entries.filter(e=>!Array.isArray(e.eventsOnDate)||e.eventsOnDate.length===0),'события','без событий');
 host.innerHTML='<div><b>Наблюдения по твоим записям</b></div><ul>'+lines.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul><p class="muted small">Это простое сравнение средних по сохранённым отметкам, не доказательство причинно-следственной связи.</p>';
}
function renderJournal(){
 const today=document.getElementById('journalToday');
 const list=document.getElementById('journalList');
 if(!today||!list)return;
 const d=new Date();
 today.textContent=d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
 renderWheel();
 list.innerHTML=state.journal.length?[...state.journal].reverse().map(j=>`<article class="journal-entry"><div class="journal-entry-top"><b>${esc(j.mood||'Запись')}</b><time>${esc(j.date||'')}</time></div><div class="journal-entry-meta">${j.energy?'Энергия: '+esc(j.energy)+'/10':''}</div><p>${esc(j.text||'')}</p></article>`).join(''):'<div class="journal-empty">Пока нет записей. Напиши первую.</div>';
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
  const details=g.personDetails||{},slug=value=>String(value||'person').toLowerCase().replace(/[^a-zа-яё0-9]+/gi,'-').replace(/^-|-$/g,'')||'person';
  const person=(p,group,index)=>{const personId=p.id||group+'-'+slug(p.name)+'-'+index,fields=details[personId]||{};
   return `<article class="card genealogy-person-card" data-person-id="${esc(personId)}"><details><summary><div class="person-head"><h3>${esc(p.name||'')}</h3>${genealogyConfidenceBadge(p.confidence)}</div><div class="person-role">${esc(p.role||'')}${p.note?' · '+esc(p.note):''}</div></summary><div class="person-details">
    <div class="field"><label>Годы жизни</label><input type="text" placeholder="Например, 1930–2005" data-person-field="years" value="${esc(fields.years||'')}"></div><div class="field"><label>Место рождения</label><input type="text" placeholder="Город, область" data-person-field="birthplace" value="${esc(fields.birthplace||'')}"></div><div class="field"><label>Профессия</label><input type="text" placeholder="Кем работал" data-person-field="profession" value="${esc(fields.profession||'')}"></div><div class="field"><label>Заметки</label><textarea rows="3" placeholder="Воспоминания, факты, источники" data-person-field="notes">${esc(fields.notes||'')}</textarea></div><button class="btn primary" type="button" data-person-save>Сохранить</button>
   </div></details></article>`;};
  const rawPerson=(name,group,index)=>person({id:group+'-'+slug(name)+'-'+index,name,role:'Требуется уточнение',confidence:'unconfirmed'},group,index);
  const groups=[['Я',g.me?[g.me]:[],true,'me'],['Родители',g.parents||[],false,'parents'],['Отцовская линия',g.paternal||[],false,'paternal'],['Материнская линия',g.maternal||[],false,'maternal']];
  family.innerHTML=groups.map(([title,people,isMe,key])=>'<section class="card genealogy-group '+(isMe?'genealogy-me-card':'')+'"><h2>'+esc(title)+'</h2>'+people.map((p,index)=>person(p,key,index)).join('')+'</section>').join('')+'<section class="card genealogy-group"><h2>Требует проверки</h2>'+(g.unconfirmed||[]).map((name,index)=>rawPerson(name,'unconfirmed',index)).join('')+'</section><section class="card genealogy-group"><h2>Ветвь Лазаревых</h2>'+(g.lazarevBranch||[]).map((name,index)=>rawPerson(name,'lazarevBranch',index)).join('')+'</section>';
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
 document.querySelectorAll('#about-inner-tab .inner-panel').forEach(panel=>{const active=panel.id==='inner-panel-'+id;panel.classList.toggle('active',active);panel.hidden=!active});
}

// ==========================================
// RELATIONSHIPS · private personal workspace
// ==========================================
let activeRelationshipTab = 'partner';
const relationshipPrivateVisibility = { sexuality: false, archive: false };

function renderRelationships() {
 const host = document.getElementById('about-relationships-tab');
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

const relationshipsPage = document.getElementById('about-relationships-tab');
relationshipsPage?.addEventListener('change',event => {
 const checkbox = event.target.closest('[data-ippp-item]');
 if (!checkbox) return;
 state.health ||= structuredClone(DEFAULT_HEALTH);
 const item = checkbox.dataset.ipppItem;
 state.health.ipppDone ||= [];
 if (checkbox.checked) { if (!state.health.ipppDone.includes(item)) state.health.ipppDone.push(item); }
 else state.health.ipppDone = state.health.ipppDone.filter(value => value !== item);
 if (save()) renderHealth();
});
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
 const data = state.health || (state.health = structuredClone(DEFAULT_HEALTH));
 const checklist = document.getElementById('healthIpppChecklist');
 if (checklist) checklist.innerHTML = (data.ipppChecklist || []).map(item => {
  const checked = (data.ipppDone || []).includes(item);
  return `<label class="ippp-item ${checked?'is-done':''}"><input type="checkbox" data-ippp-item="${esc(item)}" ${checked?'checked':''}><span>${esc(item)}</span></label>`;
 }).join('');
 const progress = document.getElementById('relationshipIpppProgress');
 if (progress) progress.textContent = `Отмечено: ${(data.ipppDone || []).length} из ${(data.ipppChecklist || []).length}`;
}

function renderHealth() {
 const host = document.getElementById('about-health-tab');
 if (!host) return;
 const data = state.health || (state.health = structuredClone(DEFAULT_HEALTH));
 const vitamins = document.getElementById('healthVitamins');
 if (vitamins) { vitamins.className = 'vitamins-grouped'; vitamins.innerHTML = `
  <section class="card vitamin-group"><div class="vitamin-group-head"><div class="eyebrow">С ЕДОЙ · содержащей жиры</div><h3>Жирорастворимые</h3><p class="muted small">A, D3, E и K2 обычно принимают с пищей; индивидуальная схема зависит от показаний.</p></div><div class="vitamin-list"><div class="vitamin-item"><b>A</b><small>Зрение, кожа, иммунитет</small></div><div class="vitamin-item"><b>D3</b><small>Кости, иммунитет, настроение</small></div><div class="vitamin-item"><b>E</b><small>Антиоксидант, кожа</small></div><div class="vitamin-item"><b>K2</b><small>Свёртываемость, кости</small></div></div></section>
  <section class="card vitamin-group"><div class="vitamin-group-head"><div class="eyebrow">ДЕНЬ · по индивидуальной схеме</div><h3>Водорастворимые · группа B</h3><p class="muted small">Потребность и дозировки зависят от питания, анализов и рекомендаций врача.</p></div><div class="vitamin-list"><div class="vitamin-item"><b>B1</b><small>Нервная система, энергия</small></div><div class="vitamin-item"><b>B2</b><small>Обмен веществ, кожа</small></div><div class="vitamin-item"><b>B6</b><small>Настроение, нервная система</small></div><div class="vitamin-item"><b>B9 (фолат)</b><small>Клеточное деление, кровь</small></div><div class="vitamin-item"><b>B12</b><small>Нервы, кровь, энергия</small></div></div></section>
  <section class="card vitamin-group"><div class="vitamin-group-head"><div class="eyebrow">ПО ИНДИВИДУАЛЬНОЙ СХЕМЕ</div><h3>Минералы</h3><p class="muted small">Время приёма зависит от дозы, питания, лекарств и переносимости.</p></div><div class="vitamin-list"><div class="vitamin-item"><b>Магний (Mg)</b><small>Нервы, мышцы, сон</small></div><div class="vitamin-item"><b>Цинк (Zn)</b><small>Иммунитет, кожа, гормоны</small></div></div></section>
  <section class="card vitamin-group warning"><div class="vitamin-group-head"><div class="eyebrow">⚠️ ВОЗМОЖНЫЕ ВЗАИМОДЕЙСТВИЯ</div><h3>Что обсудить с врачом</h3><p class="muted small">Не все сочетания требуют разнесения. Это зависит от дозировок и конкретных препаратов.</p></div><div class="vitamin-conflict-list"><div class="conflict-item"><b>Железо + кальций</b><small>Кальций может снижать всасывание железа при совместном приёме; интервал подбирают по схеме лечения.</small></div><div class="conflict-item"><b>Цинк + медь</b><small>Длительный приём высоких доз цинка может влиять на уровень меди.</small></div><div class="conflict-item"><b>Витамин K + варфарин</b><small>Важно сохранять согласованное с врачом потребление витамина K.</small></div><div class="conflict-item"><b>Добавки + назначенные лекарства</b><small>Проверяй взаимодействия с врачом или фармацевтом до начала приёма.</small></div></div></section>`; }
 const foods = document.getElementById('healthFoods');
 if (foods) foods.innerHTML = (data.microbiota?.foods || []).map(item => `<div class="health-food-item"><span aria-hidden="true">•</span><span>${esc(item)}</span></div>`).join('');
 const probiotics = document.getElementById('healthProbiotics');
 if (probiotics) probiotics.innerHTML = (data.microbiota?.probiotics || []).map(item => `<tr><td>${esc(item.strain)}</td><td>${esc(item.effect)}</td></tr>`).join('');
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
 if (practices) practices.innerHTML = `
  <article class="card practice-card"><details><summary><div class="practice-icon">🧘</div><div class="practice-head"><div class="eyebrow">ФИЗИЧЕСКАЯ ПРАКТИКА</div><h3>Сурья Намаскар</h3><p class="muted small">Утренний ритуал, 12 положений, связь дыхания и движения</p></div></summary><div class="practice-content"><h4>Как выполнять</h4><ol><li>Пранамасана — стойка с молитвой, вдох</li><li>Хаста Уттанасана — прогиб назад, выдох</li><li>Хаста Пада Санасана — наклон вперёд, выдох</li><li>Ашва Санчаласана — выпад правой ногой назад, вдох</li><li>Дандасана — планка, задержка дыхания</li><li>Аштанга Намаскара — 8 точек касания, выдох</li><li>Бхуджангасана — кобра, вдох</li><li>Адхо Мукха Шванасана — собака мордой вниз, выдох</li><li>Ашва Санчаласана — выпад левой ногой вперёд, вдох</li><li>Хаста Пада Санасана — наклон вперёд, выдох</li><li>Хаста Уттанасана — прогиб назад, вдох</li><li>Пранамасана — стойка с молитвой, выдох</li></ol><p class="muted small">Начинай с 3–5 циклов, постепенно увеличивай до 12. Дыши носом, движение синхронно с дыханием. При боли, головокружении или ограничениях по здоровью остановись и согласуй практику со специалистом.</p></div></details></article>
  <article class="card practice-card"><details><summary><div class="practice-icon">🍽</div><div class="practice-head"><div class="eyebrow">ПИТАНИЕ</div><h3>Диета №5</h3><p class="muted small">Лечебный рацион для печени и желчевыводящей системы (по рекомендации врача)</p></div></summary><div class="practice-content"><h4>Можно</h4><ul><li>Овощные супы, крупяные на воде</li><li>Нежирное мясо (курица, индейка, говядина) — варёное или на пару</li><li>Рыба нежирных сортов</li><li>Кисломолочные продукты низкой жирности</li><li>Овощи (кроме редиса, щавеля, шпината)</li><li>Сладкие фрукты и ягоды</li><li>Хлеб вчерашний, сухари</li></ul><h4>Нельзя</h4><ul><li>Жареное, копчёное, острое</li><li>Жирное мясо и рыба</li><li>Бобовые, грибы</li><li>Свежая выпечка, сдоба</li><li>Шоколад, мороженое</li><li>Алкоголь, газировка</li><li>Кофе, какао</li></ul><p class="muted small">Режим: 5–6 раз в день небольшими порциями. Температура еды — тёплая, не горячая и не холодная. Диету применяют по показаниям и с учётом переносимости, а не как универсальное ограничение.</p></div></details></article>`;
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

const healthPage = document.getElementById('about-health-tab');
healthPage?.addEventListener('click',event => {
 const tab = event.target.closest('[data-health-tab]');
 if (tab) {
  event.preventDefault();
  activateHealthTab(tab.dataset.healthTab);
 }
});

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
function renderProjects(){
 const page=document.getElementById('page-projects');if(!page)return;
 state.projects||=structuredClone(DEFAULT_PROJECTS);const data=state.projects;
 const status=document.getElementById('projectStatus');if(status){const value=status.value;status.innerHTML=data.statuses.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('');if(value)status.value=value}
 const sphere=document.getElementById('projectSphere');if(sphere){const value=sphere.value;sphere.innerHTML=Object.entries(data.spheres).map(([id,label])=>`<option value="${esc(id)}">${esc(label)}</option>`).join('');if(value)sphere.value=value}
 const goal=document.getElementById('projectGoalLink');if(goal){const value=goal.value;goal.innerHTML='<option value="">Не связывать с целью</option>'+(state.branches||[]).map(b=>`<option value="${esc(b.id)}">${esc(b.title.replace(/^.{1,3}/,''))}</option>`).join('');if(value)goal.value=value}
 const goalText=p=>p.goalId?(state.branches||[]).find(b=>b.id===p.goalId)?.title.replace(/^.{1,3}/,'')||p.goalLink:p.goalLink;
 const active=document.getElementById('activeProjectsList');
 if(active)active.innerHTML=data.active.length?data.active.map(p=>`<article class="project-card" style="--project-sphere:${projectSphereColor(p.sphere)}" data-project-id="${esc(p.id)}">
  <div class="project-card-top"><span class="project-status-badge ${projectStatusClass(p.status)}">${esc(p.status)}</span><span class="project-sphere">${esc(data.spheres[p.sphere]||p.sphere||'Без сферы')}</span></div>
  <h3>${esc(p.name)}</h3>${p.niche?`<p class="project-niche">${esc(p.niche)}</p>`:''}${p.season?`<div class="project-meta"><span>Сезон / период</span><b>${esc(p.season)}</b></div>`:''}
  ${(p.platforms||[]).length?`<div class="project-platforms">${p.platforms.map(x=>`<span class="project-platform">${esc(x)}</span>`).join('')}</div>`:''}
  ${p.targetIncome?`<div class="project-meta"><span>Целевой доход</span><b>${esc(p.targetIncome)}</b></div>`:''}
  ${p.nextStep?`<div class="project-next-step"><small>СЛЕДУЮЩИЙ ШАГ</small><b>${esc(p.nextStep)}</b></div>`:''}
  ${goalText(p)?`<div class="project-linked-goal"><span>Цель: ${esc(goalText(p))}</span>${p.goalId?`<button class="btn project-goal-link" type="button" data-project-open-goal="${esc(p.goalId)}">→ Открыть цель</button>`:''}</div>`:''}
  ${p.startDate?`<div class="project-meta"><span>Дата старта</span><b>${esc(p.startDate)}</b></div>`:''}${p.notes?`<p class="project-notes">${esc(p.notes)}</p>`:''}
  <div class="project-actions"><button class="btn" type="button" data-project-edit="${esc(p.id)}">✎ Редактировать</button><button class="btn" type="button" data-project-pause="${esc(p.id)}">⏸ Приостановить</button><button class="btn project-complete" type="button" data-project-complete="${esc(p.id)}">✓ Завершить</button></div>
 </article>`).join(''):'<div class="projects-empty">Пока нет активных проектов. Создай новый или переведи сюда проект из разработки.</div>';
 const dev=document.getElementById('developmentProjectsList');
 if(dev)dev.innerHTML=data.inDevelopment.length?data.inDevelopment.map(p=>`<article class="project-card project-card-simple" style="--project-sphere:${projectSphereColor(p.sphere)}"><div class="project-card-top"><span class="project-status-badge ${projectStatusClass(p.status)}">${esc(p.status)}</span><span class="project-sphere">${esc(data.spheres[p.sphere]||p.sphere||'Без сферы')}</span></div><h3>${esc(p.name)}</h3>${p.season?`<div class="project-meta"><span>Сезон / период</span><b>${esc(p.season)}</b></div>`:''}${p.nextStep?`<div class="project-next-step"><small>СЛЕДУЮЩИЙ ШАГ</small><b>${esc(p.nextStep)}</b></div>`:''}${p.notes?`<p class="project-notes">${esc(p.notes)}</p>`:''}<div class="project-actions"><button class="btn primary" type="button" data-project-promote="${esc(p.id)}">🚀 Перевести в активные</button><button class="btn" type="button" data-project-edit="${esc(p.id)}">✎ Редактировать</button></div></article>`).join(''):'<div class="projects-empty">Проектов в разработке пока нет.</div>';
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
 activeProjectsTab='new';goto('projects');renderProjects();
}
function openProjectFromIdea(id){openProjectForm(null,id)}
function openProjectGoal(id){goto('map');requestAnimationFrame(()=>{const el=[...document.querySelectorAll('[data-goal-id]')].find(x=>x.dataset.goalId===id);if(!el){toast('Связанная цель не найдена в Mind Map');return}el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('project-goal-highlight');window.setTimeout(()=>el.classList.remove('project-goal-highlight'),1800);const toggle=el.querySelector('[data-life-goal-toggle]');if(toggle&&toggle.getAttribute('aria-expanded')!=='true')toggle.click()})}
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
  if(!confirm('Удалить проект без возможности восстановления?'))return;
  const f=projectFind(del.dataset.projectDelete);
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
 const item={id:oldId||'project-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,status,sphere:f.elements.sphere.value,niche:f.elements.niche.value.trim(),platforms:f.elements.platforms.value.split(',').map(x=>x.trim()).filter(Boolean),season:f.elements.season.value.trim(),targetIncome:f.elements.targetIncome.value.trim()||null,nextStep:f.elements.nextStep.value.trim(),goalLink:branch?branch.title.replace(/^.{1,3}/,''):'',goalId:goalId||null,startDate:f.elements.startDate.value.trim(),notes:f.elements.notes.value.trim()};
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

function renderAll(){renderOverview();renderDailyContext();renderRelationships();renderHealth();renderProjects();renderMap();renderEvents();renderTransactions();renderNotes();renderWishes();renderStats();renderArchive();renderGenealogy();renderInnerCore()}
function openModal(type,branchId,sphereId){activeModal={type,branchId,sphereId};document.getElementById('modalForm').reset();document.getElementById('modalTitle').textContent=({branch:'Новое направление',task:'Новая задача',event:'Новое событие',transaction:'Новая финансовая запись'}[type]);const dateInput=document.getElementById('modalDate');const dateLabel=document.getElementById('modalDateWrap').querySelector('label');dateInput.type=type==='transaction'?'number':'date';dateInput.placeholder=type==='transaction'?'Сумма в рублях':'';dateLabel.textContent=type==='transaction'?'Сумма в рублях': 'Дата';document.getElementById('modalDateWrap').style.display=['branch','event','transaction'].includes(type)?'grid':'none';if(type==='branch')dateLabel.textContent='Дедлайн цели (необязательно)';const sphereWrap=document.getElementById('modalSphereWrap'),sphereSelect=document.getElementById('modalSphere');if(sphereWrap&&sphereSelect){sphereSelect.innerHTML=LIFE_AREAS.map(a=>'<option value="'+a.id+'">'+a.name+'</option>').join('');sphereWrap.hidden=type!=='branch';sphereWrap.style.display=type==='branch'?'grid':'none';if(sphereId)sphereSelect.value=sphereId;}document.getElementById('modal').classList.add('show')}
function closeModal(){document.getElementById('modal').classList.remove('show');activeModal=null}
document.getElementById('modalCancel').onclick=closeModal;document.getElementById('modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
document.getElementById('modalForm').onsubmit=e=>{
 e.preventDefault();if(!activeModal)return;
 const previous=structuredClone(state);
 const title=document.getElementById('modalName').value.trim(),detail=document.getElementById('modalDetail').value.trim(),date=document.getElementById('modalDate').value;const m=activeModal;
 if(!title){toast('Укажи название');return}
 if(m.type==='branch'){const colors=['#ff4d8d','#a855f7','#f59e0b','#10b981','#3b82f6','#ec4899','#8b5cf6','#f97316'];const branch={id:'b'+Date.now(),n:String(state.branches.length+1).padStart(2,'0'),title,createdAt:Date.now(),deadline:date||null,color:colors[state.branches.length%colors.length],x:600,y:100+state.branches.length*125,items:makeGoalItems(title),sphere:m.sphereId||document.getElementById('modalSphere')?.value||'growth'};state.branches.push(branch)}
 if(m.type==='task'){const b=state.branches.find(x=>x.id===m.branchId);if(b)b.items.push({title,note:detail,done:false,subtasks:[]})}
 if(m.type==='event')state.events.push({title,detail,date});
 if(m.type==='transaction')state.transactions.push({title,kind:detail||'Расход',amount:Number(date)||0,date:new Date().toLocaleDateString('ru-RU')});
 if(!save()){state=previous;return}
 closeModal();renderAll();
};
document.getElementById('addEvent').onclick=()=>{goto('calendar');document.getElementById('eventTitle').focus()};
document.getElementById('calendarEventForm').onsubmit=e=>{
 e.preventDefault();
 const title=document.getElementById('eventTitle').value.trim(),detail=document.getElementById('eventDetail').value.trim(),start=document.getElementById('eventStart').value,end=document.getElementById('eventEnd').value,target=document.getElementById('eventTarget').value;
 if(!title||!start||!end){toast('Заполни название, начало и окончание события');return}
 if(new Date(end)<new Date(start)){toast('Окончание не может быть раньше начала');return}
 const eventItem={id:'ev'+Date.now(),title,detail,start,end,date:start,target,createdAt:Date.now()};
 state.events.push(eventItem);
 if(!save()){state.events=state.events.filter(item=>item!==eventItem);return}
 document.getElementById('calendarEventForm').reset();renderEvents();toast(target==='both'?'Событие сохранено в LIFE SPACE. Синхронизация Google пока не настроена.':'Событие сохранено');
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
 const transaction={id:'tx'+Date.now(),type:document.getElementById('financeType').value,category:document.getElementById('financeCategory').value,amount,currency,rateToRub:rate,rateDate:transactionRateDate?new Date(transactionRateDate).toLocaleDateString('ru-RU'):'',date,comment:document.getElementById('financeComment').value.trim()};
 state.transactions.push(transaction);
 document.getElementById('financeYear').value=date.slice(0,4);
 document.getElementById('financeMonth').value=date.slice(5,7);
 if(!save()){state.transactions=state.transactions.filter(item=>item!==transaction);return}
 document.getElementById('financeForm').reset();
 document.getElementById('financeDate').value=localISODate();
 document.getElementById('financeTransactionCurrency').value='RUB';
 lastTransactionCurrency='RUB';transactionRateForDate='';updateTransactionRateInfo();refreshOperationDateRate(false);financeOptions();renderFinance();toast('Операция добавлена');
};
document.getElementById('financeExport').onclick=()=>{const rows=[['Дата','Тип','Категория','Сумма','Валюта','Курс ЦБ (₽ за единицу)','Сумма в RUB','Дата курса','Комментарий'],...(state.transactions||[]).map(t=>[t.date,t.type==='income'?'Доход':'Расход',t.category,t.amount,t.currency||'RUB',t.rateToRub||1,rubValue(t),t.rateDate||'',t.comment||''])];const csv='\\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='milana-finance.csv';a.click();URL.revokeObjectURL(u)};
document.getElementById('saveNote').onclick=()=>{const input=document.getElementById('noteInput'),text=input.value.trim();if(text){const note={text,date:new Date().toLocaleString('ru-RU')};state.notes.unshift(note);if(!save()){state.notes=state.notes.filter(item=>item!==note);return}input.value='';input.dataset.voiceBase='';renderNotes();toast('Заметка сохранена')}};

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
document.querySelector('.journal-history-card')?.addEventListener('toggle',event=>{if(event.currentTarget.open)renderJournalInsights()});
document.getElementById('saveJournal').onclick=()=>{
 const input=document.getElementById('journalInput'),textValue=input.value.trim();
 if(!textValue){toast('Добавь пару слов о своём состоянии');return}
 const now=new Date(),dateKey=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const weather=state.weather||null,current=weather?.current||weather||{};
 const pick=(...values)=>{for(const value of values){if(value!==undefined&&value!==null&&value!=='')return value}return null};
 const weatherSnapshot=weather?{
  temp:pick(current.temperature_2m,current.temp,current.temperature),
  pressure:pick(current.pressure_msl,current.pressure),
  wind:pick(current.wind_speed_10m,current.wind),
  humidity:pick(current.relative_humidity_2m,current.humidity),
  cloud:pick(current.cloud_cover,current.cloud)
 }:null;
 const eventsOnDate=(state.events||[]).filter(event=>{
  const eventDate=String(event.start||event.date||'').slice(0,10);
  return eventDate===dateKey||eventDate===now.toLocaleDateString('ru-RU');
 }).map(event=>event.title||'Событие');
 const entry={mood:document.getElementById('moodInput').value,energy:Number(document.getElementById('energyInput').value),text:textValue,date:now.toLocaleDateString('ru-RU'),createdAt:Date.now(),wheelScores:{...(state.wheelScores||{})},weatherSnapshot,eventsOnDate};
 state.journal.unshift(entry);
 if(!save()){state.journal=state.journal.filter(item=>item!==entry);return}
 input.value='';
 renderJournal();
 renderJournalInsights();
 renderDailyContext();
 toast('Запись сохранена')
};
document.getElementById('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='milana-life-space-backup.json';a.click();URL.revokeObjectURL(u)};
document.getElementById('importBtn').onclick=()=>document.getElementById('fileInput').click();
document.getElementById('fileInput').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  const parsed=JSON.parse(await file.text());
  const imported=normalizeState(parsed);
  if(!imported){toast('Файл не похож на резервную копию LIFE SPACE');return}
  const previousState=state;
  state=imported;
  if(!save()){
   state=previousState;
   renderAll();
   renderAboutFields();
   return;
  }
  renderAll();
  renderAboutFields();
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
 document.querySelectorAll('#page-about .about-panel').forEach(x=>{const active=x===panel;x.classList.toggle('active',active);x.hidden=!active;});
 viewState.aboutTab=id;
 if(id==='genealogy')renderGenealogy();
 if(id==='journal-tab')renderJournal();
 try{setLocalStorageSafely(VIEW_KEY,JSON.stringify(viewState))}catch(e){}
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

/* ARCHETYPE · STYLE · COLOR TYPE */
function renderStyleProfile() {
  state.about ||= {};
  const style = state.about.style || {};
  const archetypes = Array.isArray(style.archetypes) ? style.archetypes : [];
  const measurements = style.measurements || {};

  document.querySelectorAll('#about-style [data-style-field="archetype"]').forEach(input => {
    input.checked = archetypes.includes(input.value);
  });

  document.querySelectorAll('#about-style [data-style-field="measurements"]').forEach(input => {
    input.value = measurements[input.dataset.metric] ?? '';
  });
}

document.getElementById('saveStyleMeasurements')?.addEventListener('click', () => {
  state.about ||= {};
  const archetypes = [...document.querySelectorAll('#about-style [data-style-field="archetype"]:checked')]
    .map(input => input.value);
  const measurements = {};

  document.querySelectorAll('#about-style [data-style-field="measurements"]').forEach(input => {
    measurements[input.dataset.metric] = input.value.trim();
  });

  state.about.style = { ...state.about.style, archetypes, measurements };
  if (save()) toast('Мерки сохранены');
});

renderStyleProfile();

if(viewState.aboutTab)activateAboutTab(viewState.aboutTab);
document.getElementById('financeYear').value=state.uiSettings?.financeYear||String(new Date().getFullYear());document.getElementById('financeMonth').value=state.uiSettings?.financeMonth||String(new Date().getMonth()+1).padStart(2,'0');document.getElementById('financeDate').value=localISODate();financeOptions();renderFinance();if(state.uiSettings?.financePrivacy){document.getElementById('page-finance').classList.add('privacy-on');document.getElementById('toggleFinancePrivacy').textContent='Показать суммы'}document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;document.getElementById('financeBaseCurrency').textContent='Итоги в '+financeDisplayCurrency;document.getElementById('savingsCurrencyLabel').textContent=financeDisplayCurrency;lastTransactionCurrency=document.getElementById('financeTransactionCurrency').value;loadCBRRates().then(()=>refreshOperationDateRate(false));
/* Restore the last open section, its scroll position and inner settings after the UI is ready. */
if(viewState.aboutTab){const aboutBtn=document.querySelector('[data-about="'+viewState.aboutTab+'"]');if(aboutBtn)aboutBtn.click()}
const rememberedPage=document.getElementById('page-'+viewState.page)?viewState.page:(viewState.page==='genealogy'?'about':'overview');document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+rememberedPage));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===rememberedPage));document.getElementById('crumb').textContent='LIFE SPACE / '+({overview:'ОБЗОР',map:'MIND MAP',calendar:'КАЛЕНДАРЬ',finance:'ФИНАНСЫ',notes:'ЗАМЕТКИ',wishes:'ЖЕЛАНИЯ',journal:'ДНЕВНИК',stats:'СТАТИСТИКА',archive:'АРХИВ',about:'ОБО МНЕ',relationships:'ОТНОШЕНИЯ',health:'ЗДОРОВЬЕ',projects:'ПРОЕКТЫ',inner:'ВНУТРЕННЯЯ ОПОРА',genealogy:'РОДОСЛОВНАЯ И ДНК'}[rememberedPage]||rememberedPage).toUpperCase();if(rememberedPage==='map')drawMap();if(viewState.financeDisplayCurrency&&cbrRates[viewState.financeDisplayCurrency]){financeDisplayCurrency=viewState.financeDisplayCurrency;document.getElementById('financeDisplayCurrency').value=financeDisplayCurrency;renderFinance()}requestAnimationFrame(()=>restoreScrollForPage(rememberedPage));


/* PWA install prompt */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredPrompt = event;
  const installButton = document.getElementById('installAppBtn');
  if (installButton) installButton.style.display = 'block';
});
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  const installButton = document.getElementById('installAppBtn');
  if (installButton) installButton.style.display = 'none';
});
document.getElementById('installAppBtn')?.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  await promptEvent.prompt();
  await promptEvent.userChoice;
  const installButton = document.getElementById('installAppBtn');
  if (installButton) installButton.style.display = 'none';
});

/* Deliberate reset: remove LIFE SPACE-owned keys only, not unrelated site data. */
document.getElementById('resetAllData')?.addEventListener('click', () => {
  if (!confirm('Все данные MILANA · LIFE SPACE будут удалены. Сначала сделайте экспорт. Продолжить?')) return;
  if (!confirm('Это действие нельзя отменить. Вы уверены?')) return;
  const ownedKeys = [
    'milana_life_space_v2',
    'milana_life_space_recovery_v1',
    'milana_life_space_corrupt_backup',
    'milana_life_space_finance_v1',
    'milana_life_space_view_v1',
    'milanaCbrRates'
  ];
  try {
    ownedKeys.forEach(key => localStorage.removeItem(key));
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith('milanaCbrRates_')) localStorage.removeItem(key);
    }
    location.reload();
  } catch (error) {
    alert('Не удалось полностью сбросить данные. Проверьте настройки хранения браузера.');
    console.error('LIFE SPACE reset failed:', error);
  }
});
