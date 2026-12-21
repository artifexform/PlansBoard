/*
 * PlansBoard · окно «Финансы»: таблица доходов и расходов по годам (2018–2026).
 * Открывается по клику на блок «Финансы» или кнопку «Подробнее» на главной.
 * Данные: finance-data.js (из xlsx) → localStorage['plansboard_finance_table_v1'] (редактируются здесь).
 * Ключ основного состояния приложения (milana_life_space_v2) модуль не читает и не изменяет.
 */
(function () {
  'use strict';
  var LS = 'plansboard_finance_table_v1';
  var UI = 'plansboard_finance_ui_v2';
  var BK = 'plansboard_finance_table_backup_';
  var MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
  var MONTHS_FULL = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  var TYPES = { expense: 'Расходы', income: 'Доходы' };
  var data = null, ui = { view: 'months', type: 'all', year: 2026, unit: 'year', collapsed: {} }, dlg = null;
  var undoStack = [], redoStack = [], HISTORY_LIMIT = 40;
  var corruptStorageDetected = false, corruptRawStorage = null;
  function snapshot(){return JSON.parse(JSON.stringify(data));}
  function remember(){if(!data)return;undoStack.push(snapshot());if(undoStack.length>HISTORY_LIMIT)undoStack.shift();redoStack=[];}
  function undo(){if(!undoStack.length)return toast('Нет изменений для отмены');redoStack.push(snapshot());data=undoStack.pop();save();render();toast('Изменение отменено');}
  function redo(){if(!redoStack.length)return toast('Нет изменений для возврата');undoStack.push(snapshot());data=redoStack.pop();save();render();toast('Изменение возвращено');}

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var uid = function () { return 'f' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3); };
  var r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };
  var fmt = function (n) {
    n = (Number(n) || 0)/rate;
    return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(Math.round(n * 100) / 100);
  };
  var money = function (n) { return new Intl.NumberFormat('ru-RU',{style:'currency',currency:code,minimumFractionDigits:2,maximumFractionDigits:2}).format(n/rate); };

  /* ---------- данные ---------- */
  function fromSeed() {
    var s = window.PB_FINANCE_SEED || { years: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026], expense: [], income: [], notes: [] };
    var cp = function (rows) { return rows.map(function (r) { return { id: uid(), cat: r.cat, src: (r.src || []).slice(), cells: JSON.parse(JSON.stringify(r.cells || {})), note: typeof r.note === 'string' ? r.note : '', hidden: !!r.hidden }; }); };
    return { version: 1, seedVersion: s.version || 1, years: s.years.slice(), expense: cp(s.expense), income: cp(s.income), balance2026: s.balance2026 || null, notes: (s.notes || []).slice(), savings: [], updated: Date.now() };
  }
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(LS); } catch (e) { corruptStorageDetected = true; return fromSeed(); }
    if (raw !== null) {
      try {
        var d = JSON.parse(raw);
        var validRows = function(rows) {
          return Array.isArray(rows) && rows.every(function(r) {
            if (!r || typeof r !== 'object' || Array.isArray(r) || typeof r.cat !== 'string' ||
                !r.cells || typeof r.cells !== 'object' || Array.isArray(r.cells)) return false;
            return Object.keys(r.cells).every(function(year) {
              var cell = r.cells[year];
              return /^\d{4}$/.test(year) && cell && typeof cell === 'object' && !Array.isArray(cell) &&
                Array.isArray(cell.m) && cell.m.length === 12 &&
                cell.m.every(function(value){return Number.isFinite(Number(value));}) &&
                Number.isFinite(Number(cell.a));
            });
          });
        };
        var validYears = d && Array.isArray(d.years) && d.years.length > 0 &&
          d.years.every(function(y){return Number.isInteger(Number(y)) && Number(y) >= 1900 && Number(y) <= 2200;}) &&
          new Set(d.years.map(Number)).size === d.years.length;
        var validSavings = d && (d.savings === undefined || (Array.isArray(d.savings) &&
          d.savings.every(function(j) {
            return j && typeof j === 'object' && !Array.isArray(j) &&
              typeof j.id === 'string' && j.id.length > 0 &&
              typeof j.name === 'string' && j.name.trim().length > 0 &&
              Number.isFinite(Number(j.target)) && Number(j.target) >= 0 &&
              Number.isFinite(Number(j.saved)) && Number(j.saved) >= 0;
          })));
        if (d && validYears && validRows(d.expense) && validRows(d.income) && validSavings) return d;
      } catch (e) {}
      corruptStorageDetected = true; corruptRawStorage = raw;
      try { localStorage.setItem(BK + 'corrupt-' + Date.now(), raw); } catch (backupError) {}
    }
    return fromSeed();
  }
  function save() {
    if (corruptStorageDetected) { toast('Сохранение заблокировано: сначала восстановите корректную резервную копию финансов'); return false; }
    data.updated = Date.now();
    try { localStorage.setItem(LS, JSON.stringify(data)); return true; } catch (e) { toast('Не удалось сохранить таблицу'); return false; }
  }
  function ensureData() { if (!data) { data = load(); if (!corruptStorageDetected && localStorage.getItem(LS) === null) save(); } if (!Array.isArray(data.savings)) data.savings = []; ['income','expense'].forEach(function(k){data[k].forEach(function(r){if(typeof r.note!=='string')r.note='';if(typeof r.hidden!=='boolean')r.hidden=false;});}); }
  function visibleRows(type) { return data[type].filter(function (r) { return !r.hidden; }); }
  function hiddenCount() { return data.income.filter(function (r) { return r.hidden; }).length + data.expense.filter(function (r) { return r.hidden; }).length; }
  function cellOf(row, y, create) {
    var c = row.cells[y];
    if (!c && create) c = row.cells[y] = { m: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], a: 0 };
    return c || null;
  }
  function monthSum(c) { return c ? c.m.reduce(function (s, v) { return s + (Number(v) || 0); }, 0) : 0; }
  function total(row, y) { var c = cellOf(row, y); return c ? r2(monthSum(c) + (Number(c.a) || 0)) : 0; }
  function rowAll(row) { return data.years.reduce(function (s, y) { return s + total(row, y); }, 0); }
  function colTotal(type, y) { return data[type].reduce(function (s, r) { return s + total(r, y); }, 0); }
  function monthTotal(type, y, m) { return data[type].reduce(function (s, r) { var c = cellOf(r, y); return s + (c ? Number(c.m[m]) || 0 : 0); }, 0); }
  function annualOnly(type, y) { return data[type].reduce(function (s, r) { var c = cellOf(r, y); return s + (c ? Number(c.a) || 0 : 0); }, 0); }
  function parseNum(v) {
    v = String(v == null ? '' : v).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').replace(/[₽рР]$/g, '');
    if (v === '' || v === '-') return 0;
    if (!/^-?\d+(\.\d+)?$/.test(v)) return NaN;
    return r2(parseFloat(v));
  }

  /* ---------- интерфейс ---------- */
  var toastT;
  function toast(msg) {
    var t = dlg && dlg.querySelector('.pb-toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function loadUi() { try { var u = JSON.parse(localStorage.getItem(UI) || '{}'); ['view', 'type', 'unit'].forEach(function (k) { if (u[k]) ui[k] = u[k]; }); if (u.year) ui.year = u.year; if(u.collapsed&&typeof u.collapsed==='object')ui.collapsed=u.collapsed; } catch (e) { } }
  function saveUi() { try { localStorage.setItem(UI, JSON.stringify(ui)); } catch (e) { } }

  let code='RUB',rate=1;
  function setupLedger(){
    const wrap=dlg.querySelector('.pb-fin-in'),header=wrap.querySelector('.pb-dlg-top');
    header.insertAdjacentHTML('afterend',`
      <div class="ledger-summary">
       <button type="button" data-fin="kpi-income"><svg viewBox="0 0 32 32"><ellipse cx="12" cy="8" rx="9" ry="4"/><path d="M3 8v12c0 3 6 5 11 4M3 14c0 3 6 5 11 4M21 8v5"/><ellipse cx="22" cy="18" rx="7" ry="3"/><path d="M15 18v8c0 4 14 4 14 0v-8m-14 4c0 4 14 4 14 0"/></svg><span>Доход за месяц<b></b></span></button>
       <button type="button" data-fin="kpi-expense"><svg viewBox="0 0 32 32"><path d="M27 14v-4H6a2 2 0 0 1 0-4l16-3v7M4 8v17q0 2 3 2h20v-6"/><rect x="18" y="14" width="12" height="7" rx="2"/><circle cx="22" cy="17.5" r="1"/></svg><span>Расход за месяц<b></b></span></button>
       <button type="button" data-fin="new-savings" title="Создать копилку"><svg viewBox="0 0 32 32"><path d="M6 12 5 6l7 3q14-3 15 9 0 4-4 6v4h-4v-3h-8v3H7v-5l-5-3v-6h3zM27 16q5-1 3-5M13 12h6"/><circle cx="9" cy="16" r="1"/><circle cx="16" cy="4" r="3"/></svg><span>Свободный остаток<small>Сейчас, за вычетом копилок</small><b></b></span><i>+</i></button>
      </div>
      <div class="ledger-tools">
       <button type="button" data-fin="hide-sums" aria-pressed="false">◉ Скрыть суммы</button>
       <details class="ledger-currency"><summary aria-label="Валюта таблицы">₽ RUB</summary><div></div></details>
       
      </div>
      <div class="ledger-rates"><strong>Курсы валют ЦБ</strong></div>
      <div class="ledger-stats"></div>`);
    wrap.querySelector('.pb-fin-bar').append(wrap.querySelector('.pb-fin-create-row'));
    header.append(header.querySelector('.pb-fin-close'));
    const tools=wrap.querySelector('.ledger-tools'),menu=tools.querySelector('details');
    for(const action of ['csv','new-operation'])tools.insertBefore(header.querySelector('[data-fin="'+action+'"]'),menu);
    const add=tools.querySelector('[data-fin=new-operation]');
    add.textContent='＋ Новая операция';add.setAttribute('aria-label','Новая операция');
    for(const id of ['cbrRateDate','refreshCBR','cbrRateInfo'])wrap.querySelector('.ledger-rates').append(document.getElementById(id));
    const rates=wrap.querySelector('.ledger-rates');
    const pop=document.createElement('details');
    pop.className='ledger-fx';
    pop.innerHTML='<summary>Курсы ЦБ</summary>';
    pop.append(rates);tools.prepend(pop);
    header.querySelector('.pb-fin-title-row').after(tools);
    wrap.querySelector('.pb-fin-bar').prepend(wrap.querySelector('[data-year-wrap]'));
    const jar=wrap.querySelector('.pb-savings-form');
    wrap.querySelector('#pbFinSavings').before(jar);
    dlg.addEventListener('close',()=>{pop.open=false;jar.hidden=true});
    wrap.addEventListener('click',e=>{if(!pop.contains(e.target))pop.open=false});
    const units={RUB:['₽','Рубли'],USD:['$','Доллары'],EUR:['€','Евро'],JPY:['¥','Иены'],CNY:['¥','Юани'],VND:['₫','Донги'],THB:['฿','Баты'],GEL:['₾','Лари'],GBP:['£','Фунты']};
    const options=menu.querySelector('div');
    options.innerHTML=Object.entries(units).map(([k,[symbol,name]])=>'<button type="button" data-unit="'+k+'"><span>'+symbol+'</span>'+name+'</button>').join('');
    function sync(){
      menu.querySelector('summary').textContent=units[code][0]+' '+code;
      options.querySelectorAll('button').forEach(b=>{
        b.setAttribute('aria-pressed',String(b.dataset.unit===code));
        b.disabled=b.dataset.unit!=='RUB'&&!(window.pbDailyRates?.[b.dataset.unit]>0);
        b.title=b.disabled?'Курс пока недоступен':'';
      });
    }
    sync();
    wrap.addEventListener('click',e=>{
      if(!menu.contains(e.target))menu.open=false;
      const unit=e.target.closest('[data-unit]')?.dataset.unit;
      if(unit){
        const next=unit==='RUB'?1:Number(window.pbDailyRates?.[unit]);
        if(!(next>0&&Number.isFinite(next)))return;
        code=unit;rate=next;menu.open=false;sync();render();
      }
  
    });
    dlg.addEventListener('cancel',e=>{if(menu.open){e.preventDefault();menu.open=false}});
    dlg.addEventListener('close',()=>menu.open=false);
    document.getElementById('financeOperationDialog').addEventListener('close',()=>{if(dlg.open)renderKpi()});
    window.addEventListener('pb-daily-rates',()=>{
      sync();
      if(code!=='RUB'&&window.pbDailyRates[code]>0&&rate!==window.pbDailyRates[code]&&!dlg.querySelector('input:focus')){
        rate=window.pbDailyRates[code];render();
      }
    });
  }
  function updateSummary(inc,exp,years){
    const cards=dlg.querySelectorAll('.ledger-summary b');
    const current=dashboardFinanceNow();
    const saved=data.savings.reduce((s,j)=>s+Number(j.saved||0),0);
    cards[0].textContent=money(current.income);cards[1].textContent=money(current.expense);
    cards[2].textContent=money(current.freeRub-saved);
    showDashboardFree(current.freeRub,saved);
    dlg.querySelector('.ledger-stats').innerHTML='<span>Всего расходов <b>'+money(exp)+'</b></span><span>В среднем за месяц <b>'+money(exp/(12*years.length))+'</b></span><span>Категорий расходов <b>'+data.expense.length+'</b></span>';
  }


  function build() {
    dlg = document.createElement('dialog');
    dlg.id = 'pbFinDlg'; dlg.className = 'pb-dlg pb-fin';
    dlg.setAttribute('aria-labelledby', 'pbFinTitle');
    dlg.innerHTML =
      '<div class="pb-fin-in">' +
      '<div class="pb-dlg-top"><div class="pb-fin-title-row"><div><div class="pb-eyebrow">ДЕНЬГИ · УЧЁТ ПО ГОДАМ</div><h2 id="pbFinTitle">Финансы</h2></div><button type="button" class="pb-btn pb-create-savings" data-fin="new-savings">＋ Создать копилку</button><button type="button" class="pb-fin-close" data-fin="close" title="Закрыть окно" aria-label="Закрыть финансовую таблицу">×</button></div>' +
      '<div class="pb-dlg-actions pb-fin-toolbar">' +
      '<button type="button" class="pb-sq" data-fin="undo" title="Отменить последнее изменение" aria-label="Отменить">↶</button>' +
      '<button type="button" class="pb-sq" data-fin="redo" title="Вернуть отменённое изменение" aria-label="Вернуть">↷</button>' +
      '<button type="button" class="pb-btn" data-fin="save">Сохранить</button>' +
      '<button type="button" class="pb-btn" data-fin="csv">Экспорт CSV</button>' +
      '<button type="button" class="pb-sq pb-add-operation" data-fin="new-operation" title="Добавить операцию" aria-label="Добавить операцию">＋</button></div></div>' +
      '<div class="pb-fin-controls"><label class="pb-sel" data-year-wrap>Год <select data-fin="year"></select></label><div class="pb-fin-currency-slot"></div></div>' +
      '<div class="pb-fin-create-row"><button type="button" class="pb-btn pb-add-income" data-fin="new-income">＋ Доход</button><button type="button" class="pb-btn pb-add-expense" data-fin="new-expense">＋ Расход</button></div>' +
      '<div class="pb-fin-kpi" id="pbFinKpi"></div>' +
      '<div class="pb-fin-wrap" id="pbFinTable"></div>' +
      '<div id="pbFinSavings"></div>' +
      '<div class="pb-fin-bar">' +
        '<div class="pb-seg" role="group" aria-label="Вид таблицы" data-seg="view"></div>' +
        '<div class="pb-seg" role="group" aria-label="Тип" data-seg="type"></div>' +
        '<div class="pb-seg" role="group" aria-label="Единицы" data-seg="unit"></div>' +
      '</div>' +
      '' +
      '<form class="pb-fin-add" data-fin="addcat" hidden><select name="type" data-fin="newtype" aria-label="Тип категории"><option value="expense">Расход</option><option value="income">Доход</option></select><input type="text" name="cat" maxlength="80" placeholder="Название новой категории" aria-label="Название новой категории" autocomplete="off"><button class="pb-btn primary" type="submit">Добавить категорию</button></form>' +
      '<form class="pb-savings-form" data-fin="addjar" hidden><input name="jar" maxlength="60" placeholder="Название копилки" required><input name="target" inputmode="decimal" placeholder="Цель, ₽"><input name="saved" inputmode="decimal" placeholder="Уже накоплено, ₽"><button class="pb-btn primary" type="submit">Создать копилку</button><button type="button" class="pb-btn" data-fin="cancel-jar">Отмена</button></form>' +
      '<div class="pb-fin-foot"><span id="pbFinNote"></span><span class="pb-fin-foot-actions"><button type="button" class="pb-btn ghost" data-fin="show-hidden" hidden>Показать скрытое</button><button type="button" class="pb-btn ghost" data-fin="reset">Вернуть данные из Excel</button></span></div>' +
      '<dialog class="pb-note-dialog" id="pbFinNoteDialog"><form method="dialog" class="pb-note-panel"><div class="pb-note-head"><b id="pbFinNoteTitle">Заметка</b><span class="pb-note-head-actions"><button type="button" class="pb-note-mic" data-fin="note-voice" aria-label="Голосовой ввод" title="Голосовой ввод"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 2.75a3.25 3.25 0 0 0-3.25 3.25v5a3.25 3.25 0 0 0 6.5 0V6A3.25 3.25 0 0 0 12 2.75Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10.5v.5a6.5 6.5 0 0 0 13 0v-.5M12 17.5v3.75m-3 0h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="pb-sq" data-fin="close-note">×</button></span></div><label>Пояснение, цена или причина покупки</label><textarea class="pb-note-text" data-voice-native rows="5" maxlength="3000" placeholder="Например: 12 500 ₽ — ремонт; важно помнить срок или причину."></textarea><div class="pb-note-actions"><button type="button" class="pb-btn" data-fin="close-note">Отмена</button><button type="button" class="pb-btn primary" data-fin="save-note">Сохранить заметку</button></div></form></dialog>' +
      '<div class="pb-fin-context" hidden role="menu"><button type="button" data-fin="context-hide" role="menuitem">Скрыть категорию</button><button type="button" data-fin="context-delete" role="menuitem" class="danger">Удалить категорию</button><button type="button" data-fin="context-cancel" role="menuitem">Отмена</button></div>' +
      '<div class="pb-toast" role="status"></div></div>';
    document.body.appendChild(dlg);
    if (corruptStorageDetected) { var warning = document.createElement('div'); warning.className = 'pb-fin-corruption-warning'; warning.setAttribute('role','alert'); warning.textContent = 'Обнаружена повреждённая версия финансовой таблицы. Исходная запись не перезаписана. Редактирование и сохранение заблокированы до восстановления данных.'; dlg.querySelector('.pb-fin-in').insertBefore(warning, dlg.querySelector('.pb-dlg-top')); }
    var currencyPanel=document.getElementById('financeCurrencyPanel');
    if(currencyPanel){currencyPanel.classList.add('pb-fin-currency-panel');dlg.querySelector('.pb-fin-currency-slot').appendChild(currencyPanel);}
    setupLedger();
    if (corruptStorageDetected) dlg.classList.add('pb-fin-readonly');
    dlg.addEventListener('click', onClick);
    dlg.addEventListener('change', onChange);
    dlg.addEventListener('submit', onSubmit);
    dlg.addEventListener('keydown', onKey);
    dlg.addEventListener('contextmenu', onContextMenu);
    dlg.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('input.pb-cell')) e.target.select(); });
  }
  function seg(host, items, current) {
    host.innerHTML = items.map(function (it) { return '<button type="button" class="' + (it[0] === current ? 'on' : '') + '" data-v="' + it[0] + '" aria-pressed="' + (it[0] === current) + '">' + it[1] + '</button>'; }).join('');
  }
  function renderBar() {
    seg(dlg.querySelector('[data-seg=view]'), [['years', 'По годам'], ['months', 'По месяцам'], ['summary', 'Итоги']], ui.view);
    var typeHost = dlg.querySelector('[data-seg=type]');
    typeHost.hidden = ui.view === 'summary'; seg(typeHost, [['all', 'Все'], ['expense', 'Расходы'], ['income', 'Доходы']], ui.type);
    var yearWrap = dlg.querySelector('[data-year-wrap]'); yearWrap.hidden=false;
    var sel = dlg.querySelector('[data-fin=year]');
    sel.innerHTML = data.years.map(function (y) { return '<option value="' + y + '"' + (y === ui.year ? ' selected' : '') + '>' + y + '</option>'; }).join('');
    var uh = dlg.querySelector('[data-seg=unit]');
    uh.hidden = ui.view !== 'years'; seg(uh, [['year',code+' за год'],['month',code+' в среднем за месяц']], ui.unit);
  }
  function renderKpi() {
    var y = ui.view === 'months' ? ui.year : null;
    var ys = y ? [y] : data.years;
    var inc = ys.reduce(function (s, v) { return s + colTotal('income', v); }, 0), exp = ys.reduce(function (s, v) { return s + colTotal('expense', v); }, 0);
    var label = y ? String(y) : data.years[0] + '–' + data.years[data.years.length - 1];
    updateSummary(inc,exp,ys);
    dlg.querySelector('#pbFinKpi').innerHTML =
      '<button type="button" class="pb-kpi" data-fin="kpi-income"><small>Доходы ' + label + ' · открыть</small><b data-calc="kpi-inc">' + money(inc) + '</b></button>' +
      '<button type="button" class="pb-kpi" data-fin="kpi-expense"><small>Расходы ' + label + ' · открыть</small><b data-calc="kpi-exp">' + money(exp) + '</b></button>' +
      '<button type="button" class="pb-kpi ' + (inc - exp < 0 ? 'neg' : 'pos') + '" data-fin="kpi-balance"><small>Баланс ' + label + ' · открыть итоги</small><b data-calc="kpi-bal">' + money(inc - exp) + '</b></button>' +
      (data.balance2026 != null ? '<button type="button" class="pb-kpi" data-fin="kpi-excel"><small>Остаток из Excel (2026) · история</small><b>' + money(data.balance2026) + '</b></button>' : '');
  }
  function input(type, row, y, m, val, readonly, title) {
    return '<input class="pb-cell" data-voice-native inputmode="decimal" autocomplete="off" value="' + (val ? esc(fmt(val)) : '') + '" placeholder="–" data-t="' + type + '" data-r="' + row.id + '" data-y="' + y + '" data-m="' + m + '"' + (readonly ? ' readonly tabindex="-1"' : '') + (title ? ' title="' + esc(title) + '"' : '') + ' aria-label="' + esc(row.cat + ', ' + (m === 'y' ? y : m === 'a' ? y + ' без разбивки' : MONTHS_FULL[m] + ' ' + y)) + '">';
  }
  function categoryIcon(name) {
    var v = String(name || '').toLowerCase();
    var rules = [
      [/еда|продукт|кафе|ресторан|кулин/, '🥑'],
      [/транспорт|автомоб|такси|бензин/, '🚗'],
      [/жкх|жиль|дом|быт|ремонт/, '⌂'],
      [/здоров|аптек|медиц/, '♡'],
      [/питом|животн|ветерин/, '🐾'],
      [/одежд|обув|украшен|космет|уход/, '✿'],
      [/образован|обучен|курс|книг/, '✎'],
      [/путешеств|отпуск|переезд/, '✈'],
      [/подар|помощ|поддерж|благотвор/, '♧'],
      [/зарплат|доход|фриланс|работ|бизнес|подработ/, '▤'],
      [/связь|интернет|подпис|банк/, '⌁'],
      [/техник|оборудован|электрон/, '▣'],
      [/развлеч|хобби|кино|театр/, '✦'],
      [/налог|штраф|страхов|документ/, '◇']
    ];
    for (var i = 0; i < rules.length; i++) if (rules[i][0].test(v)) return rules[i][1];
    return '•';
  }

  function rowHead(type, row) {
    var tip = (row.src && row.src.length) ? 'Из Excel: ' + row.src.join('; ') : 'Категория добавлена вручную';
    var noteColor = row.note ? 'has-note' : '';
    return '<th scope="row" class="pb-cat" title="' + esc(tip) + '" data-t="' + type + '" data-r="' + row.id + '"><button type="button" class="pb-note-arrow ' + type + ' ' + noteColor + '" data-fin="note" data-t="' + type + '" data-r="' + row.id + '" aria-label="Открыть заметку: ' + esc(row.cat) + '" title="Открыть пояснение">↗</button><input class="pb-cat-edit" data-voice-native aria-label="Название категории" value="' + esc(row.cat) + '" data-t="' + type + '" data-r="' + row.id + '" maxlength="80"></th>';
  }
  function groupHead(kind, colspan) { var closed=!!ui.collapsed[kind], visible=visibleRows(kind).length, hidden=data[kind].length-visible, count=visible+' категори'+(visible===1?'я':visible>=2&&visible<=4?'и':'й')+(hidden?' · '+hidden+' скрыто':''); return '<tr class="pb-group-row"><th colspan="' + colspan + '"><div class="pb-group-head"><button type="button" data-fin="toggle-group" data-group="' + kind + '" aria-expanded="' + (!closed) + '"><span class="pb-group-chevron">' + (closed?'›':'⌄') + '</span>' + TYPES[kind] + '<small>' + count + '</small></button><button type="button" class="pb-group-add" data-fin="add-group-category" data-group="' + kind + '" title="Добавить категорию в раздел ' + TYPES[kind] + '" aria-label="Добавить категорию в раздел ' + TYPES[kind] + '">＋</button></div></th></tr>'; }
  function renderSavings(){renderKpi();var host=dlg.querySelector('#pbFinSavings');if(!data.savings.length){host.innerHTML='';return;}host.innerHTML='<div class="pb-savings-title">Копилки</div><div class="pb-savings-list">'+data.savings.map(function(j){var p=j.target>0?Math.min(100,Math.max(0,j.saved/j.target*100)):0;return '<article class="pb-saving"><div><b>'+esc(j.name)+'</b><button type="button" data-fin="delete-jar" data-id="'+j.id+'" title="Удалить копилку">×</button></div><div class="pb-saving-numbers"><span>'+money(j.saved)+'</span><small>'+(j.target>0?'из '+money(j.target):'без цели')+'</small></div><div class="pb-saving-track"><i style="width:'+p+'%"></i></div><div class="pb-saving-edit"><small>Ввод в ₽</small><input inputmode="decimal" aria-label="Накоплено в '+esc(j.name)+'" value="'+esc(String(j.saved))+'" data-fin="jar-saved" data-id="'+j.id+'"><input inputmode="decimal" aria-label="Цель копилки '+esc(j.name)+'" value="'+esc(String(j.target||''))+'" placeholder="Цель" data-fin="jar-target" data-id="'+j.id+'"></div></article>';}).join('')+'</div>';}
  function categoryHeading(type,label){
    const groups=type==='all'?['income','expense']:[type];
    const closed=groups.every(k=>ui.collapsed[k]);
    return '<button type="button" data-fin="fold-list" aria-expanded="'+(!closed)+'">'+(closed?'▸ ':'▾ ')+label+'</button>';
  }
  function tableYears() {
    var type = ui.type, avg = ui.unit === 'month', div = avg ? 12 : 1;
    var h = '<table class="pb-table"><thead><tr><th class="pb-cat">'+categoryHeading(type,'Категория')+'</th>' + data.years.map(function (y) { return '<th>' + y + '</th>'; }).join('') + '<th class="pb-tot">Всего</th></tr></thead><tbody>';
    var types = type === 'all' ? ['income','expense'] : [type];
    types.forEach(function(kind){
      if(type==='all') h += groupHead(kind,data.years.length+2);
      if(!ui.collapsed[kind]) visibleRows(kind).forEach(function(row){
        h += '<tr>' + rowHead(kind,row);
        data.years.forEach(function(y){
          var c=cellOf(row,y),hasM=c&&monthSum(c)!==0;
          h += '<td>' + input(kind,row,y,'y',total(row,y)/div,avg,avg?'Среднее за месяц (только просмотр)':(hasM?'Сумма по месяцам; при изменении разница уйдёт в «без разбивки по месяцам»':'')) + '</td>';
        });
        h += '<td class="pb-tot" data-calc="rt|' + kind + '|' + row.id + '">' + fmt(rowAll(row)/div) + '</td></tr>';
      });
    });
    if(!types.some(function(kind){return visibleRows(kind).length;})) h += '<tr><td colspan="' + (data.years.length+2) + '" class="pb-empty">Все категории скрыты — воспользуйтесь кнопкой «Показать скрытое».</td></tr>';
    h += '</tbody><tfoot>' + types.map(function(kind){
      return '<tr><th class="pb-cat">Итого · ' + TYPES[kind] + '</th>' + data.years.map(function(y){
        return '<td data-calc="ct|' + kind + '|' + y + '">' + fmt(colTotal(kind,y)/div) + '</td>';
      }).join('') + '<td class="pb-tot" data-calc="gt|' + kind + '">' + fmt(data.years.reduce(function(sum,y){return sum+colTotal(kind,y);},0)/div) + '</td></tr>';
    }).join('') + '</tfoot></table>';
    return h;
  }
  function tableMonths() {
    var type = ui.type, y = ui.year;
    var h = '<table class="pb-table pb-month-table ' + (type === 'all' ? 'pb-all' : 'pb-single') + '"><thead><tr><th class="pb-cat">'+categoryHeading(type,'Категория · '+y)+'</th>' + MONTHS.map(function(m){return '<th>' + m + '</th>';}).join('') + '<th title="Сумма за год без разбивки">Без разб.</th><th class="pb-tot">Итого</th></tr></thead><tbody>';
    var types=type==='all'?['income','expense']:[type];
    types.forEach(function(kind){
      if(type==='all') h += groupHead(kind,15);
      if(!ui.collapsed[kind]) visibleRows(kind).forEach(function(row){
        var c=cellOf(row,y);
        h += '<tr>' + rowHead(kind,row);
        for(var m=0;m<12;m++) h += '<td>' + input(kind,row,y,m,c?c.m[m]:0) + '</td>';
        h += '<td>' + input(kind,row,y,'a',c?c.a:0) + '</td><td class="pb-tot" data-calc="rt|' + kind + '|' + row.id + '">' + fmt(total(row,y)) + '</td></tr>';
      });
    });
    if(!types.some(function(kind){return visibleRows(kind).length;})) h += '<tr><td colspan="15" class="pb-empty">Все категории скрыты — воспользуйтесь кнопкой «Показать скрытое».</td></tr>';
    h += '</tbody><tfoot>' + types.map(function(kind){
      return '<tr><th class="pb-cat">Итого · '+TYPES[kind]+'</th>' + MONTHS.map(function(_,m){
        return '<td data-calc="mt|' + kind + '|' + m + '">'+fmt(monthTotal(kind,y,m))+'</td>';
      }).join('') + '<td data-calc="at|' + kind + '">'+fmt(annualOnly(kind,y))+'</td><td class="pb-tot" data-calc="ct|' + kind + '|' + y + '">'+fmt(colTotal(kind,y))+'</td></tr>';
    }).join('') + '</tfoot></table>';
    return h;
  }
  function chart() {
    var W = 760, H = 220, pl = 8, pb = 26, n = data.years.length, gw = (W - pl * 2) / n, bw = Math.min(26, gw / 2.6);
    var max = Math.max.apply(null, [1].concat(data.years.map(function (y) { return Math.max(colTotal('income', y), colTotal('expense', y)); })));
    var g = '';
    for (var i = 0; i <= 4; i++) { var yy = H - pb - (H - pb - 10) * i / 4; g += '<line x1="' + pl + '" x2="' + (W - pl) + '" y1="' + yy + '" y2="' + yy + '" class="pb-grid"/>'; }
    data.years.forEach(function (y, i) {
      var cx = pl + gw * i + gw / 2, inc = colTotal('income', y), exp = colTotal('expense', y), ch = H - pb - 10;
      var hi = inc / max * ch, he = exp / max * ch;
      g += '<rect x="' + (cx - bw - 1) + '" y="' + (H - pb - hi) + '" width="' + bw + '" height="' + hi + '" rx="3" class="pb-bar-inc"><title>' + y + ' · доходы ' + money(inc) + '</title></rect>';
      g += '<rect x="' + (cx + 1) + '" y="' + (H - pb - he) + '" width="' + bw + '" height="' + he + '" rx="3" class="pb-bar-exp"><title>' + y + ' · расходы ' + money(exp) + '</title></rect>';
      g += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle" class="pb-axis">' + y + '</text>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="pb-chart" role="img" aria-label="Доходы и расходы по годам">' + g + '</svg><div class="pb-legend"><span><i class="inc"></i>Доходы</span><span><i class="exp"></i>Расходы</span></div>';
  }
  function tableSummary() {
    var h = chart() + '<table class="pb-table pb-sum"><thead><tr><th class="pb-cat">Год</th><th>Доходы</th><th>Расходы</th><th>Баланс</th><th>Сбережения, %</th></tr></thead><tbody>';
    var ti = 0, te = 0;
    data.years.forEach(function (y) {
      var i = colTotal('income', y), e = colTotal('expense', y), b = i - e; ti += i; te += e;
      h += '<tr><th scope="row" class="pb-cat"><span>' + y + '</span></th><td>' + fmt(i) + '</td><td>' + fmt(e) + '</td><td class="' + (b < 0 ? 'neg' : 'pos') + '">' + fmt(b) + '</td><td>' + (i > 0 ? Math.round(b / i * 100) + '%' : '–') + '</td></tr>';
    });
    h += '</tbody><tfoot><tr><th class="pb-cat">Всего</th><td>' + fmt(ti) + '</td><td>' + fmt(te) + '</td><td class="' + (ti - te < 0 ? 'neg' : 'pos') + '">' + fmt(ti - te) + '</td><td>' + (ti > 0 ? Math.round((ti - te) / ti * 100) + '%' : '–') + '</td></tr></tfoot></table>';
    return h;
  }
  function render() {
    ensureData(); renderBar(); renderKpi();
    dlg.dataset.view = ui.view;
    var host = dlg.querySelector('#pbFinTable');
    host.innerHTML = ui.view === 'years' ? tableYears() : ui.view === 'months' ? tableMonths() : tableSummary();
    dlg.querySelector('.pb-fin-add').hidden = true;
    renderSavings();
    dlg.querySelector('[data-fin=show-hidden]').hidden = hiddenCount() === 0;
    dlg.querySelector('#pbFinNote').textContent = ui.view === 'summary' ? 'Баланс = доходы − расходы за год.' : (ui.view === 'months' ? 'Изменения сохраняются сразу. Tab — к следующей ячейке.' : 'Клик по ячейке — редактирование. Итоги пересчитываются сразу.');
  }
  /* пересчёт без перерисовки (чтобы не терять фокус при переходе по Tab) */
  function recalc() {
    var avg = ui.view === 'years' && ui.unit === 'month', div = avg ? 12 : 1;
    dlg.querySelectorAll('[data-calc]').forEach(function (el) {
      var k = el.getAttribute('data-calc').split('|'), v = null;
      if (k[0] === 'rt') { var row = find(k[1], k[2]); v = row ? (ui.view === 'months' ? total(row, ui.year) : rowAll(row) / div) : 0; }
      else if (k[0] === 'ct') v = colTotal(k[1], Number(k[2])) / (ui.view === 'years' ? div : 1);
      else if (k[0] === 'gt') v = data.years.reduce(function (s, y) { return s + colTotal(k[1], y); }, 0) / div;
      else if (k[0] === 'mt') v = monthTotal(k[1], ui.year, Number(k[2]));
      else if (k[0] === 'at') v = annualOnly(k[1], ui.year);
      if (v != null) el.textContent = fmt(v);
    });
    renderKpi();
    if (ui.view === 'years') dlg.querySelectorAll('input.pb-cell[data-m=y]').forEach(function (inp) { if (inp !== document.activeElement && !avg) { var row = find(inp.dataset.t, inp.dataset.r); if (row) inp.value = total(row, Number(inp.dataset.y)) ? fmt(total(row, Number(inp.dataset.y))) : ''; } });
  }
  function find(type, id) { return data[type].filter(function (r) { return r.id === id; })[0] || null; }
  var noteRecognition = null;
  function noteVoice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, field = dlg.querySelector('.pb-note-text'), button = dlg.querySelector('[data-fin=note-voice]');
    if (!SR) { toast('Голосовой ввод недоступен в этом браузере. Попробуйте Chrome.'); return; }
    if (noteRecognition) { noteRecognition.stop(); return; }
    var recognition = new SR(); noteRecognition = recognition;
    recognition.lang = 'ru-RU'; recognition.continuous = false; recognition.interimResults = false;
    button.classList.add('is-listening'); button.setAttribute('aria-pressed', 'true');
    recognition.onresult = function (e) { var text = e.results[0][0].transcript.trim(); if (text) field.value = (field.value.trim() ? field.value.trim() + ' ' : '') + text; };
    recognition.onerror = function (e) { toast(e.error === 'not-allowed' ? 'Разрешите доступ к микрофону в браузере' : 'Не удалось распознать речь'); };
    recognition.onend = function () { button.classList.remove('is-listening'); button.setAttribute('aria-pressed', 'false'); if (noteRecognition === recognition) noteRecognition = null; };
    try { recognition.start(); } catch (e) { noteRecognition = null; button.classList.remove('is-listening'); button.setAttribute('aria-pressed', 'false'); toast('Не удалось запустить микрофон'); }
  }
  function hideContextMenu() { var menu = dlg && dlg.querySelector('.pb-fin-context'); if (menu) menu.hidden = true; }
  function onContextMenu(e) {
    var cell = e.target.closest && e.target.closest('th.pb-cat[data-t][data-r]');
    if (!cell || !dlg.contains(cell)) return;
    e.preventDefault();
    var menu = dlg.querySelector('.pb-fin-context');
    dlg.dataset.contextType = cell.dataset.t; dlg.dataset.contextId = cell.dataset.r;
    menu.hidden = false;
    menu.style.left = Math.max(8, Math.min(e.clientX, window.innerWidth - 210)) + 'px';
    menu.style.top = Math.max(8, Math.min(e.clientY, window.innerHeight - 150)) + 'px';
  }

  /* ---------- события ---------- */
  function onChange(e) {
    if (corruptStorageDetected) { toast('Таблица открыта только для просмотра: данные повреждены'); render(); return; }
    var t = e.target;
    if (t.matches('[data-fin=year]')) { ui.view='months';ui.year = Number(t.value); saveUi(); render(); return; }
    if(t.matches('input[data-fin=jar-saved],input[data-fin=jar-target]')){var jar=data.savings.filter(function(x){return x.id===t.dataset.id;})[0];if(jar){var jv=parseNum(t.value);if(!isNaN(jv)&&jv>=0){remember();jar[t.dataset.fin==='jar-saved'?'saved':'target']=jv;save();renderSavings();}else toast('Укажи неотрицательную сумму');}return;}
    if(t.matches('input.pb-cat-edit')){var cr=find(t.dataset.t,t.dataset.r),nn=t.value.replace(/\s+/g,' ').trim();if(!cr)return;if(!nn){t.value=cr.cat;toast('Название не может быть пустым');return;}if(data[t.dataset.t].some(function(r){return r.id!==cr.id&&r.cat.toLowerCase()===nn.toLowerCase();})){t.value=cr.cat;toast('Такая категория уже есть');return;}if(nn!==cr.cat){remember();cr.cat=nn;save();toast('Название сохранено');}return;}
    if (!t.matches('input.pb-cell') || t.readOnly) return;
    var row = find(t.dataset.t, t.dataset.r); if (!row) return;
    var v = parseNum(t.value), y = Number(t.dataset.y), m = t.dataset.m;
    if (isNaN(v)) { toast('Введите число, например 12500 или 12 500,50'); var c0 = cellOf(row, y); t.value = fmt(m === 'y' ? total(row, y) : m === 'a' ? (c0 ? c0.a : 0) : (c0 ? c0.m[m] : 0)) || ''; return; }
    v=r2(v*rate);
    remember(); var c = cellOf(row, y, true);
    if (m === 'y') c.a = r2(v - monthSum(c));
    else if (m === 'a') c.a = v;
    else c.m[Number(m)] = v;
    t.value = v ? fmt(v) : '';
    save(); recalc();
  }
  function onKey(e) {
    var t = e.target;
    if (t.matches && t.matches('input.pb-cell')) {
      if (e.key === 'Enter') { e.preventDefault(); t.blur(); var all = [].slice.call(dlg.querySelectorAll('input.pb-cell:not([readonly])')); var i = all.indexOf(t); var same = all.filter(function (x) { return x.dataset.y === t.dataset.y && x.dataset.m === t.dataset.m; }); var j = same.indexOf(t); if (same[j + 1]) same[j + 1].focus(); }
      if (e.key === 'Escape') { e.stopPropagation(); render(); }
    }
  }
  function onSubmit(e) {
    if (corruptStorageDetected) { e.preventDefault(); toast('Редактирование заблокировано до восстановления данных'); return; }
    var jarForm=e.target.closest('form[data-fin=addjar]');if(jarForm){e.preventDefault();var jarName=jarForm.jar.value.replace(/\s+/g,' ').trim(),target=parseNum(jarForm.elements.namedItem('target').value||'0'),saved=parseNum(jarForm.saved.value||'0');if(!jarName||isNaN(target)||isNaN(saved)||target<0||saved<0){toast('Проверь название и суммы копилки');return;}remember();data.savings.push({id:uid(),name:jarName,target:target,saved:saved});save();jarForm.reset();jarForm.hidden=true;renderSavings();toast('Копилка создана');return;}
    var f = e.target.closest('form[data-fin=addcat]'); if (!f) return; e.preventDefault();
    var name = f.cat.value.replace(/\s+/g, ' ').trim(); if (!name) return;
    var categoryType = f.querySelector('[data-fin=newtype]').value || (ui.type === 'all' ? 'expense' : ui.type);
    var list = data[categoryType];
    if (list.some(function (r) { return r.cat.toLowerCase() === name.toLowerCase(); })) { toast('Такая категория уже есть'); return; }
    remember(); list.push({ id: uid(), cat: name, src: [], cells: {} });
    save(); f.reset(); f.hidden=true; render();
    var last = dlg.querySelector('tbody tr:last-child input.pb-cell:not([readonly])'); if (last) { last.scrollIntoView({ block: 'nearest' }); last.focus(); }
    toast('Категория добавлена: ' + name);
  }
  function onClick(e) {
    var b = e.target.closest('[data-fin],[data-seg] button'); if (!b) { if (e.target === dlg) dlg.close(); return; }
    var seg = b.closest('[data-seg]');
    if (seg && b.dataset.v) { ui[seg.dataset.seg] = b.dataset.v; if (seg.dataset.seg === 'view' && b.dataset.v === 'months' && data.years.indexOf(ui.year) < 0) ui.year = data.years[data.years.length - 1]; saveUi(); render(); return; }
    var act = b.dataset.fin;
    if (act !== 'context-hide' && act !== 'context-delete' && act !== 'context-cancel') hideContextMenu();
    if (corruptStorageDetected && act !== 'close' && act !== 'csv' && act !== 'close-note') { toast('Редактирование заблокировано: восстановите финансовую таблицу из копии'); return; }
    if(act==='new-operation'){var addButton=document.getElementById('addTransaction');if(addButton)addButton.click();return;}
    if(act==='hide-sums'){dlg.classList.toggle('pb-fin-hide-sums');b.setAttribute('aria-pressed',dlg.classList.contains('pb-fin-hide-sums')?'true':'false');b.textContent=dlg.classList.contains('pb-fin-hide-sums')?'◉ Показать суммы':'◉ Скрыть суммы';return;}
    if(act==='add-group-category'){var addForm=dlg.querySelector('.pb-fin-add');addForm.hidden=false;addForm.querySelector('[data-fin=newtype]').value=b.dataset.group;addForm.querySelector('[name=cat]').placeholder=b.dataset.group==='income'?'Название новой категории дохода':'Название новой категории расхода';addForm.querySelector('[name=cat]').focus();return;}
    if(act==='fold-list'){
      const groups=ui.type==='all'?['income','expense']:[ui.type];
      const closed=!groups.every(k=>ui.collapsed[k]);
      groups.forEach(k=>ui.collapsed[k]=closed);saveUi();render();return;
    }
    if(act==='toggle-group'){var group=b.dataset.group;ui.collapsed[group]=!ui.collapsed[group];saveUi();render();return;}
    if(act==='note'){var nr=find(b.dataset.t,b.dataset.r);if(!nr)return;dlg.dataset.noteType=b.dataset.t;dlg.dataset.noteId=b.dataset.r;dlg.querySelector('#pbFinNoteTitle').textContent=nr.cat;dlg.querySelector('.pb-note-text').value=nr.note||'';dlg.querySelector('#pbFinNoteDialog').showModal();return;}
    if(act==='note-voice'){noteVoice();return;}
    if(act==='close-note'){dlg.querySelector('#pbFinNoteDialog').close();return;}
    if(act==='save-note'){var nt=find(dlg.dataset.noteType,dlg.dataset.noteId);if(nt){remember();nt.note=dlg.querySelector('.pb-note-text').value.trim();save();dlg.querySelector('#pbFinNoteDialog').close();render();toast('Заметка сохранена');}return;}
    if(act==='new-income'||act==='new-expense'){var fadd=dlg.querySelector('.pb-fin-add');fadd.hidden=false;fadd.querySelector('[data-fin=newtype]').value=act==='new-income'?'income':'expense';fadd.cat.placeholder=act==='new-income'?'Название новой категории дохода':'Название новой категории расхода';fadd.cat.focus();return;}
    if(act==='new-savings'){var jf=dlg.querySelector('.pb-savings-form');jf.hidden=!jf.hidden;if(!jf.hidden){jf.scrollIntoView({block:"center"});jf.jar.focus()};return;}
    if(act==='cancel-jar'){dlg.querySelector('.pb-savings-form').hidden=true;return;}
    if(act==='delete-jar'){if(!confirm('Удалить копилку?'))return;remember();data.savings=data.savings.filter(function(x){return x.id!==b.dataset.id;});save();renderSavings();return;}
    if (act === 'close') { var noteDialog=dlg.querySelector('#pbFinNoteDialog');if(noteDialog&&noteDialog.open)noteDialog.close();dlg.close(); }
    else if (act === 'csv') exportCsv();
    else if (act === 'save') { if (save()) toast('Все изменения сохранены'); }
    else if (act === 'undo') undo();
    else if (act === 'redo') redo();
    else if (act === 'show-hidden') { if (!hiddenCount()) return; remember(); ['income','expense'].forEach(function(kind){data[kind].forEach(function(row){row.hidden=false;});}); save(); render(); toast('Скрытые категории показаны'); }
    else if (act === 'context-cancel') hideContextMenu();
    else if (act === 'context-hide') { var hiddenRow=find(dlg.dataset.contextType,dlg.dataset.contextId); if(!hiddenRow)return; remember();hiddenRow.hidden=true;save();hideContextMenu();render();toast('Категория скрыта'); }
    else if (act === 'context-delete') { var deletedRow=find(dlg.dataset.contextType,dlg.dataset.contextId); if(!deletedRow)return; if(!confirm('Удалить категорию «' + deletedRow.cat + '» со всеми её суммами?'))return; remember();data[dlg.dataset.contextType]=data[dlg.dataset.contextType].filter(function(r){return r.id!==dlg.dataset.contextId;});save();hideContextMenu();render();toast('Категория удалена'); }
    else if (act === 'kpi-income') { ui.view='months';ui.type='income';saveUi();render(); }
    else if (act === 'kpi-expense') { ui.view='months';ui.type='expense';saveUi();render(); }
    else if (act === 'kpi-balance') { ui.view='summary';saveUi();render(); }
    else if (act === 'kpi-excel') { ui.view='months';ui.type='all';ui.year=2026;saveUi();render();toast('Показана история 2026 года'); }
    else if (act === 'reset') {
      if (!confirm('Вернуть таблицу к данным из Excel? Ваши правки будут заменены (резервная копия сохранится на этом устройстве).')) return;
      try { localStorage.setItem(BK + Date.now(), JSON.stringify(data)); } catch (er) { }
      data = fromSeed(); save(); render(); toast('Данные из Excel восстановлены');
    }
  }
  function csvCell(v) { v = String(v == null ? '' : v); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function num(n) { return String(r2(n)).replace('.', ','); }
  function exportCsv() {
    var rows = [], name;
    if (ui.view === 'years') {
      var div = ui.unit === 'month' ? 12 : 1;
      var exportTypes = ui.type === 'all' ? ['income','expense'] : [ui.type];
      rows.push(['Категория'].concat(ui.type === 'all' ? ['Тип'] : [], data.years, ['Всего']));
      exportTypes.forEach(function(kind){data[kind].forEach(function(r){rows.push([r.cat].concat(ui.type==='all'?[TYPES[kind]]:[],data.years.map(function(y){return num(total(r,y)/div);}),[num(rowAll(r)/div)]));});});
      exportTypes.forEach(function(kind){rows.push(['Итого · '+TYPES[kind]].concat(ui.type==='all'?['']:[],data.years.map(function(y){return num(colTotal(kind,y)/div);}),[num(data.years.reduce(function(sum,y){return sum+colTotal(kind,y);},0)/div)]));});
      name = 'finance-' + ui.type + '-by-years' + (div > 1 ? '-per-month' : '');
    } else if (ui.view === 'months') {
      var exportTypes = ui.type === 'all' ? ['income','expense'] : [ui.type];
      rows.push(['Категория ' + ui.year].concat(ui.type==='all'?['Тип']:[],MONTHS,['Без разбивки','Итого']));
      exportTypes.forEach(function(kind){data[kind].forEach(function(r){var c=cellOf(r,ui.year);rows.push([r.cat].concat(ui.type==='all'?[TYPES[kind]]:[],MONTHS.map(function(_,m){return num(c?c.m[m]:0);}),[num(c?c.a:0),num(total(r,ui.year))]));});});
      exportTypes.forEach(function(kind){rows.push(['Итого · '+TYPES[kind]].concat(ui.type==='all'?['']:[],MONTHS.map(function(_,m){return num(monthTotal(kind,ui.year,m));}),[num(annualOnly(kind,ui.year)),num(colTotal(kind,ui.year))]));});
      name = 'finance-' + ui.type + '-' + ui.year;
    } else {
      rows.push(['Год', 'Доходы', 'Расходы', 'Баланс', 'Сбережения, %']);
      data.years.forEach(function (y) { var i = colTotal('income', y), e = colTotal('expense', y); rows.push([y, num(i), num(e), num(i - e), i > 0 ? Math.round((i - e) / i * 100) : '']); });
      name = 'finance-summary';
    }
    var text = '\uFEFF' + rows.map(function (r) { return r.map(csvCell).join(';'); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    var d = new Date(); a.download = name + '-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
    toast('CSV сохранён');
  }

  function open() {
    ensureData(); loadUi(); if (!dlg) build();
    if (data.years.indexOf(ui.year) < 0) ui.year = data.years[data.years.length - 1];
    render(); if(window.artPaper?.(dlg,'finance'))return; if (!dlg.open) dlg.showModal();
  }

  /* ---------- открытие с главной ---------- */
  function isFinanceCard(card) { var h = card && card.querySelector('h3,h2'); return !!h && /^финансы$/i.test(h.textContent.trim()); }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var card = t.closest('#page-overview .card'); if (!card || !isFinanceCard(card)) return;
    var btn = t.closest('button,a');
    if (btn && (btn.matches('[data-goto="finance"]') || /подробнее/i.test(btn.textContent))) { e.preventDefault(); e.stopImmediatePropagation(); open(); return; }
    if (t.closest('button,a,input,select,textarea,label')) return;    // «＋» и прочие кнопки работают как раньше
    open();
  }, true);
  function tag() { document.querySelectorAll('#page-overview .card').forEach(function (c) { if (isFinanceCard(c)) { c.classList.add('pb-fin-card'); c.setAttribute('title', 'Открыть таблицу «Финансы»'); } }); }
  function start() {
    tag();
    var po = document.getElementById('page-overview');
    if (po && window.MutationObserver) { var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(tag, 150); }).observe(po, { childList: true, subtree: true }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PlansBoardFinance = { open: open, get data() { ensureData(); return data; } };
})();
