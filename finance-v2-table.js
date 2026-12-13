/*
 * PlansBoard · финансовый модуль v2: ОТРИСОВКА И ОБРАБОТЧИКИ (часть 1, без CSS)
 * Работает со страницей finance.html и данными из finance-v2-data.js (window.FinanceData).
 * Весь вид (классы fin-*) оформляется во второй части; здесь только структура и поведение.
 */
(function (global) {
  'use strict';
  var FD = global.FinanceData;
  var $ = function (id) { return document.getElementById(id); };
  var state = { year: 2026, currency: 'RUB', type: 'expense' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
  var MASK = '•••••';
  var hidden = function () { return !!FD.getUi().hideAmounts; };
  function fmt(v, zeroBlank) { v = Number(v) || 0; if (!v && zeroBlank) return ''; return hidden() ? MASK : nf.format(v); }
  function money(v) { var c = FD.currencyInfo(state.currency); return hidden() ? MASK : nf.format(Number(v) || 0) + '\u00a0' + c.symbol; }
  function parseNum(v) {
    v = String(v == null ? '' : v).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
    if (v === '' || v === '-') return 0;
    return /^-?\d+(\.\d+)?$/.test(v) ? Math.round(parseFloat(v) * 100) / 100 : NaN;
  }
  var toastT;
  function toast(msg) { var t = $('finToast'); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600); }

  /* ---------- управляющие элементы ---------- */
  function renderControls() {
    var ui = FD.getUi();
    document.querySelectorAll('#finTabs [data-type]').forEach(function (b) { var on = b.dataset.type === state.type; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); b.setAttribute('aria-pressed', on); });
    $('finCurrency').innerHTML = FD.CURRENCIES.map(function (c) { var on = c.code === state.currency; return '<button type="button" class="fin-cur' + (on ? ' is-active' : '') + '" data-cur="' + c.code + '" aria-pressed="' + on + '" aria-label="' + esc(c.name) + '">' + c.symbol + '</button>'; }).join('');
    $('finCurMenu').innerHTML = FD.CURRENCIES.map(function (c) { var on = c.code === state.currency; return '<button type="button" role="option" class="fin-cur-option' + (on ? ' is-active' : '') + '" data-cur="' + c.code + '" aria-selected="' + on + '"><span class="fin-cur-symbol">' + c.symbol + '</span> ' + esc(c.name) + '</button>'; }).join('');
    $('finYearBtn').textContent = state.year; $('finYearBtn').setAttribute('aria-expanded', !$('finYearMenu').hidden);
    $('finYearMenu').innerHTML = FD.getYears().map(function (y) { return '<button type="button" role="option" class="fin-year-option' + (y === state.year ? ' is-active' : '') + '" data-year="' + y + '" aria-selected="' + (y === state.year) + '">' + y + '</button>'; }).join('');
    var hb = $('finHide'); hb.textContent = ui.hideAmounts ? 'Показать суммы' : 'Скрыть суммы'; hb.setAttribute('aria-pressed', !!ui.hideAmounts);
    $('finTables').dataset.activeType = state.type; $('finTables').dataset.hidden = !!ui.hideAmounts;
    document.querySelectorAll('[data-nav="income"],[data-nav="expense"]').forEach(function (b) { b.classList.toggle('is-active', b.dataset.nav === state.type); });
  }
  function closeMenus() { ['finCurMenu', 'finYearMenu'].forEach(function (id) { var m = $(id); if (m) m.hidden = true; }); $('finYearBtn').setAttribute('aria-expanded', 'false'); }

  /* ---------- таблицы ---------- */
  function cellInput(type, row, col, value, editable) {
    var label = row.name + ', ' + (col === 'once' ? 'разово' : col === 'total' ? 'итого за год' : FD.MONTHS_LONG[col]);
    var ro = !editable || hidden();
    return '<input class="fin-cell" type="text" inputmode="decimal" autocomplete="off" data-type="' + type + '" data-cat="' + row.id + '" data-col="' + col + '" value="' + esc(fmt(value, col !== 'total')) + '" aria-label="' + esc(label) + '"' + (ro ? ' readonly' : '') + '>';
  }
  function neg(v) { return v < 0 ? ' fin-neg' : ''; }
  function tableHtml(Y, type) {
    var T = Y[type], isEx = type === 'expense', cols = FD.MONTHS.length;
    var h = '<table class="fin-table fin-table-' + type + '" data-type="' + type + '"><caption class="fin-caption">' + (isEx ? 'Расходы' : 'Доходы') + ' ' + Y.year + ', ' + esc(FD.currencyInfo(Y.currency).name) + '</caption><thead><tr><th scope="col" class="fin-th-cat">' + (isEx ? 'Остаток (доход − расход + остаток на начало года)' : 'доходы') + '</th>' +
      FD.MONTHS.map(function (m, i) { return '<th scope="col" data-col="' + i + '">' + m + '</th>'; }).join('') + '<th scope="col" data-col="once">Разово</th><th scope="col" data-col="total">Итого</th></tr></thead><tbody>';
    if (isEx) h += '<tr class="fin-opening-row"><th scope="row">Остаток на начало года</th><td colspan="' + (cols + 2) + '"><input class="fin-opening" type="text" inputmode="decimal" autocomplete="off" value="' + esc(fmt(Y.opening)) + '" aria-label="Остаток на начало года"' + (hidden() ? ' readonly' : '') + '> <span class="fin-closing">Остаток на конец года: <b>' + esc(money(Y.closing)) + '</b></span> <input class="fin-min-note" type="text" maxlength="200" value="' + esc(Y.minimum) + '" aria-label="Заметка о необходимом минимуме"></td></tr>';
    if (!T.rows.length) h += '<tr class="fin-empty-row"><td colspan="' + (cols + 3) + '">Нет данных за этот год. Добавьте операцию кнопкой «+ Добавить операцию».</td></tr>';
    T.rows.forEach(function (r) {
      h += '<tr class="fin-row' + (r.lead ? ' fin-group-lead' : '') + (r.indent ? ' fin-indent' : '') + (r.legacy ? ' fin-legacy' : '') + (r.custom ? ' fin-custom' : '') + '" data-type="' + type + '" data-cat="' + r.id + '"><th scope="row" class="fin-cat" title="' + esc(r.src.length ? 'Из Excel: ' + r.src.join('; ') : 'Категория добавлена вручную') + '">' + esc(r.name) + '</th>';
      for (var i = 0; i < cols; i++) h += '<td data-col="' + i + '">' + cellInput(type, r, i, r.months[i], true) + '</td>';
      h += '<td data-col="once">' + cellInput(type, r, 'once', r.once, true) + '</td><td data-col="total" class="fin-total-cell' + neg(r.total) + '" title="' + (r.totalEditable ? 'Годовой итог без разбивки по месяцам (можно править)' : 'Сумма за год') + '">' + cellInput(type, r, 'total', r.total, r.totalEditable) + '</td></tr>';
    });
    h += '</tbody><tfoot><tr class="fin-total-row"><th scope="row">' + (isEx ? 'итого расходов:' : 'итого доходов:') + '</th>' + T.totals.months.map(function (v, i) { return '<td data-col="' + i + '" data-total="m' + i + '">' + esc(fmt(v, true)) + '</td>'; }).join('') + '<td data-col="once" data-total="once">' + esc(fmt(T.totals.once, true)) + '</td><td data-col="total" data-total="total">' + esc(fmt(T.totals.total)) + '</td></tr>';
    if (isEx) {
      [['residence', 'Место проживания'], ['work', 'Место работы'], ['rate', 'КУРС валюты']].forEach(function (p) {
        h += '<tr class="fin-place-row" data-place="' + p[0] + '"><th scope="row">' + p[1] + '</th>' + Y.places[p[0]].map(function (t, i) { return '<td data-col="' + i + '"><input class="fin-place" type="text" maxlength="80" data-row="' + p[0] + '" data-m="' + i + '" value="' + esc(t) + '" aria-label="' + p[1] + ', ' + FD.MONTHS_LONG[i] + '"></td>'; }).join('') + '<td data-col="once"></td><td data-col="total"></td></tr>';
      });
    } else {
      h += '<tr class="fin-personal-row"><th scope="row">МОИ ЛИЧНЫЕ ДОХОДЫ</th>' + Y.personal.months.map(function (v, i) { return '<td data-col="' + i + '">' + esc(fmt(v, true)) + '</td>'; }).join('') + '<td data-col="once">' + esc(fmt(Y.personal.once, true)) + '</td><td data-col="total">' + esc(fmt(Y.personal.total)) + '</td></tr>' +
        '<tr class="fin-balance-row"><th scope="row">остатки месяца</th>' + Y.balance.months.map(function (v, i) { return '<td data-col="' + i + '" class="' + neg(v).trim() + '">' + esc(fmt(v, true)) + '</td>'; }).join('') + '<td data-col="once" class="' + neg(Y.balance.once).trim() + '">' + esc(fmt(Y.balance.once, true)) + '</td><td data-col="total" class="' + neg(Y.balance.total).trim() + '">' + esc(fmt(Y.balance.total)) + '</td></tr>';
    }
    return h + '</tfoot></table>';
  }
  function renderTables() {
    var act = document.activeElement, keep = null;
    if (act && act.classList && (act.classList.contains('fin-cell') || act.classList.contains('fin-place'))) keep = { c: act.className, a: act.dataset.cat, t: act.dataset.type, col: act.dataset.col, row: act.dataset.row, m: act.dataset.m };
    var Y = FD.buildYear(state.year, state.currency);
    $('finTableExpense').innerHTML = tableHtml(Y, 'expense'); $('finTableIncome').innerHTML = tableHtml(Y, 'income');
    $('finSectionExpense').classList.toggle('is-active', state.type === 'expense'); $('finSectionIncome').classList.toggle('is-active', state.type === 'income');
    if (keep) {
      var sel = keep.c.indexOf('fin-place') >= 0 ? '.fin-place[data-row="' + keep.row + '"][data-m="' + keep.m + '"]' : '.fin-cell[data-type="' + keep.t + '"][data-cat="' + keep.a + '"][data-col="' + keep.col + '"]';
      var el = document.querySelector(sel); if (el) el.focus();
    }
  }
  function renderOps() {
    var ops = FD.getOperations(state.year), all = ops['расходы'].concat(ops['доходы']).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    $('finOpsCount').textContent = all.length;
    $('finOpsList').innerHTML = all.length ? all.map(function (o) {
      var c = FD.findCategory(o.type, o.category), cur = FD.currencyInfo(o.currency);
      return '<li class="fin-op" data-id="' + o.id + '"><span class="fin-op-date">' + o.date + '</span> <span class="fin-op-type">' + (o.type === 'income' ? 'доход' : 'расход') + '</span> <span class="fin-op-cat">' + esc(c ? c.name : o.category) + '</span> <span class="fin-op-month">' + (o.month === 'once' ? 'Разово' : FD.MONTHS[o.month]) + '</span> <b class="fin-op-amount">' + (hidden() ? MASK : nf.format(o.amount) + '\u00a0' + cur.symbol) + '</b>' + (o.comment ? ' <span class="fin-op-comment">' + esc(o.comment) + '</span>' : '') + ' <button type="button" class="fin-op-del" data-del="' + o.id + '" aria-label="Удалить операцию">×</button></li>';
    }).join('') : '<li class="fin-op-empty">За этот год операций пока нет.</li>';
  }
  function renderFooter() {
    var c = FD.getCourses();
    $('finRates').textContent = 'Курс валют: ' + FD.CURRENCIES.map(function (x) { return x.symbol + '=' + c[x.code]; }).join(' | ');
    $('finNotes').innerHTML = FD.getNotes().map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
  }
  /* главная функция страницы */
  function renderFinancePage(year, currency) {
    state.year = Number(year) || state.year; state.currency = currency || state.currency;
    FD.setUi({ year: state.year, currency: state.currency, type: state.type });
    renderControls(); renderTables(); renderOps(); renderFooter();
    document.title = 'Финансы ' + state.year + ' · MILANA · LIFE SPACE';
  }
  global.renderFinancePage = renderFinancePage;

  /* ---------- окно «Добавить операцию» ---------- */
  function fillCategories(type, selected) {
    var cats = FD.getCategories(type), groups = [['Основные', function (c) { return !c.group; }], ['Машина и покупки', function (c) { return c.group === 'car'; }], ['Мои категории', function (c) { return c.group === 'custom'; }], ['Прежние категории', function (c) { return c.group === 'legacy'; }]];
    $('finOpCategory').innerHTML = groups.map(function (g) { var list = cats.filter(g[1]); return list.length ? '<optgroup label="' + g[0] + '">' + list.map(function (c) { return '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</optgroup>' : ''; }).join('');
  }
  function openOpDialog() {
    var d = $('finOpDialog'), f = $('finOpForm'); f.reset(); $('finOpError').textContent = '';
    f.elements.type.value = state.type; fillCategories(state.type);
    f.elements.currency.innerHTML = FD.CURRENCIES.map(function (c) { return '<option value="' + c.code + '">' + c.symbol + ' ' + c.name + '</option>'; }).join(''); f.elements.currency.value = state.currency;
    f.elements.month.innerHTML = FD.MONTHS.map(function (m, i) { return '<option value="' + i + '">' + m + '</option>'; }).join('') + '<option value="once">Разово</option>';
    var now = new Date(), pad = function (n) { return ('0' + n).slice(-2); };
    var date = now.getFullYear() === state.year ? now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) : state.year + '-12-31';
    f.elements.date.value = date; f.elements.month.value = String(Number(date.slice(5, 7)) - 1); f.dataset.monthTouched = '';
    d.showModal(); f.elements.amount.focus();
  }
  function submitOp(e) {
    e.preventDefault(); var f = e.target, v = f.elements;
    var res = FD.addOperation({ type: v.type.value, category: v.category.value, amount: parseNum(v.amount.value), currency: v.currency.value, date: v.date.value, month: v.month.value === 'once' ? 'once' : Number(v.month.value), comment: v.comment.value });
    if (!res.ok) { $('finOpError').textContent = res.error; return; }
    $('finOpDialog').close(); state.type = res.operation.type; var y = res.operation.year;
    renderFinancePage(y, state.currency); toast('Операция добавлена');
  }

  /* ---------- CSV, данные, курсы ---------- */
  function download(name, text, mime) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 800); }
  function downloadCsv() { download('finance-' + state.year + '-' + state.currency + '.csv', FD.exportCSV(state.year, state.currency), 'text/csv;charset=utf-8'); toast('CSV сохранён'); }
  function openRates() {
    var c = FD.getCourses(), f = $('finRatesForm');
    f.innerHTML = FD.CURRENCIES.filter(function (x) { return x.code !== 'RUB'; }).map(function (x) { return '<label>1 ' + x.symbol + ' (' + esc(x.name) + ') = <input name="' + x.code + '" type="text" inputmode="decimal" value="' + c[x.code] + '"> ₽</label>'; }).join('') + '<p class="fin-note">Сумма в валюте = сумма в рублях ÷ курс. Курсы хранятся на этом устройстве.</p><div class="fin-dialog-actions"><button type="button" data-close>Отмена</button><button type="submit">Сохранить курсы</button></div>';
    $('finRatesDialog').showModal();
  }

  /* ---------- события ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target, b = t.closest ? t.closest('button,a') : null;
    if (!t.closest || !t.closest('.fin-currency,.fin-cur-menu,.fin-year')) closeMenus();
    if (!b) return;
    if (b.matches('#finTabs [data-type],[data-nav="income"],[data-nav="expense"]')) {
      state.type = b.dataset.type || b.dataset.nav; FD.setUi({ type: state.type }); renderControls();
      $('finSectionExpense').classList.toggle('is-active', state.type === 'expense'); $('finSectionIncome').classList.toggle('is-active', state.type === 'income');
      var sec = state.type === 'expense' ? $('finSectionExpense') : $('finSectionIncome'); if (sec.scrollIntoView) sec.scrollIntoView({ block: 'start', behavior: 'smooth' }); return;
    }
    if (b.matches('#finCurrency [data-cur]')) { renderFinancePage(state.year, b.dataset.cur); var m = $('finCurMenu'); m.hidden = b.dataset.cur === 'RUB'; return; }
    if (b.matches('#finCurMenu [data-cur]')) { renderFinancePage(state.year, b.dataset.cur); $('finCurMenu').hidden = true; return; }
    if (b.id === 'finYearBtn') { var ym = $('finYearMenu'); ym.hidden = !ym.hidden; b.setAttribute('aria-expanded', !ym.hidden); return; }
    if (b.matches('#finYearMenu [data-year]')) { $('finYearMenu').hidden = true; renderFinancePage(Number(b.dataset.year), state.currency); return; }
    if (b.id === 'finHide') { FD.toggleHideAmounts(); renderControls(); renderTables(); renderOps(); return; }
    if (b.id === 'finBtnCsv') return downloadCsv();
    if (b.id === 'finBtnAdd') return openOpDialog();
    if (b.id === 'finBtnSave') { document.activeElement && document.activeElement.blur && document.activeElement.blur(); var ok = FD.save(); toast(ok ? 'Сохранено на этом устройстве' : 'Не удалось сохранить'); return; }
    if (b.id === 'finRatesInfo') return openRates();
    if (b.dataset.del) { if (confirm('Удалить операцию?')) { FD.deleteOperation(b.dataset.del); renderTables(); renderOps(); toast('Операция удалена'); } return; }
    if (b.dataset.info) { $('finInfoText').textContent = b.dataset.info === 'adaptive' ? 'Страница подстраивается под компьютер и телефон: на узком экране таблица прокручивается по горизонтали, первый столбец остаётся на месте.' : 'Все данные хранятся только в этом браузере (localStorage, ключ ' + FD.STORAGE_KEY + ') и не отправляются никуда. Резервную копию можно сделать кнопкой «Экспорт / Импорт данных».'; $('finInfoDialog').showModal(); return; }
    if (b.id === 'finBtnData') { $('finDataDialog').showModal(); return; }
    if (b.id === 'finDataExport') { download('finance-v2-backup.json', FD.exportJSON(), 'application/json'); toast('Резервная копия сохранена'); return; }
    if (b.id === 'finDataImport') { $('finImportFile').click(); return; }
    if (b.id === 'finDataReset') { if (confirm('Вернуть таблицу к данным из Excel? Операции и правки будут заменены (копия сохранится на этом устройстве).')) { FD.resetToExcel(); $('finDataDialog').close(); renderFinancePage(state.year, state.currency); toast('Данные из Excel восстановлены'); } return; }
    if (b.id === 'finOpNewCat') { var name = prompt('Название новой категории'); if (name) { var type = $('finOpForm').elements.type.value, c = FD.addCategory(type, name); if (c) { fillCategories(type, c.id); toast('Категория добавлена'); } else toast('Такая категория уже есть или название пустое'); } return; }
    if (b.hasAttribute('data-close')) { var dlg = b.closest('dialog'); if (dlg) dlg.close(); return; }
    if (b.dataset.nav === 'soon') { toast('Этот раздел появится позже'); return; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenus(); });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('.fin-cell') && !t.readOnly) {
      var v = parseNum(t.value); if (isNaN(v)) { toast('Введите число, например 12500 или 12 500,50'); renderTables(); return; }
      FD.setCell(state.year, t.dataset.type, t.dataset.cat, t.dataset.col === 'once' || t.dataset.col === 'total' ? t.dataset.col : Number(t.dataset.col), v, state.currency); renderTables();
    } else if (t.matches('.fin-place')) { FD.setPlace(state.year, t.dataset.row, Number(t.dataset.m), t.value); }
    else if (t.matches('.fin-opening') && !t.readOnly) { var o = parseNum(t.value); if (isNaN(o)) { toast('Введите число'); renderTables(); return; } FD.setOpening(state.year, o, state.currency); renderTables(); }
    else if (t.matches('.fin-min-note')) { FD.setNote('minimum', t.value); }
    else if (t.id === 'finOpType') { fillCategories(t.value); }
    else if (t.id === 'finOpDate') { var f = $('finOpForm'); if (!f.dataset.monthTouched && /^\d{4}-\d{2}-\d{2}$/.test(t.value)) f.elements.month.value = String(Number(t.value.slice(5, 7)) - 1); }
    else if (t.id === 'finOpMonth') { $('finOpForm').dataset.monthTouched = '1'; }
    else if (t.id === 'finImportFile') {
      var file = t.files[0]; if (!file) return; var rd = new FileReader();
      rd.onload = function () { var r = FD.importJSON(String(rd.result)); if (r.ok) { $('finDataDialog').close(); renderFinancePage(FD.getUi().year, FD.getUi().currency); toast('Данные импортированы'); } else toast(r.error); };
      rd.readAsText(file); t.value = '';
    }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'finOpForm') return submitOp(e);
    if (e.target.id === 'finRatesForm') {
      e.preventDefault(); var els = e.target.elements, bad = false;
      FD.CURRENCIES.forEach(function (c) { if (c.code === 'RUB' || bad) return; var v = parseNum(els[c.code].value); if (!(v > 0)) bad = true; else FD.setCourse(c.code, v); });
      if (bad) { toast('Курс должен быть числом больше нуля'); return; }
      $('finRatesDialog').close(); renderFinancePage(state.year, state.currency); toast('Курсы сохранены');
    }
  });
  /* подсветка строки и столбца при наведении */
  var lastTable = null;
  function clearHover() { document.querySelectorAll('.fin-hover-row,.fin-hover-col').forEach(function (el) { el.classList.remove('fin-hover-row', 'fin-hover-col'); }); lastTable = null; }
  document.addEventListener('mouseover', function (e) {
    var cell = e.target.closest && e.target.closest('.fin-table td, .fin-table th'); if (!cell) { if (lastTable) clearHover(); return; }
    var table = cell.closest('table'), tr = cell.closest('tr'), col = cell.dataset.col;
    clearHover(); lastTable = table; tr.classList.add('fin-hover-row');
    if (col !== undefined) table.querySelectorAll('[data-col="' + col + '"]').forEach(function (c) { c.classList.add('fin-hover-col'); });
  });
  document.addEventListener('mouseleave', clearHover, true);

  function start() {
    var ui = FD.getUi(); state.type = ui.type || 'expense'; var years = FD.getYears();
    renderFinancePage(years.indexOf(ui.year) >= 0 ? ui.year : years[years.length - 1], ui.currency || 'RUB');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);