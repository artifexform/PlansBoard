/*
 * PlansBoard · «Колесо жизни» на главной: новое оформление блока.
 * Использует данные приложения как есть: LIFE_AREAS (сферы) и state.wheelScores (оценки 1–10).
 * Находит карточку «Колесо жизни» на главной по заголовку и подменяет её содержимое;
 * исходная разметка остаётся в DOM скрытой, поэтому прежняя логика приложения не ломается.
 * Если карточка не найдена, модуль ничего не меняет.
 */
(function () {
  'use strict';
  var FALLBACK = [
    { id: 'finance', name: 'Финансы и безопасность', short: 'Финансы', color: '#b9c5dc' },
    { id: 'health', name: 'Здоровье и тело', short: 'Здоровье', color: '#b8cdb2' },
    { id: 'career', name: 'Карьера и развитие', short: 'Карьера', color: '#e9dca0' },
    { id: 'partner', name: 'Партнёр, отношения', short: 'Партнёр', color: '#e8c99e' },
    { id: 'family', name: 'Семья, в том числе питомцы', short: 'Семья', color: '#e4b7b2' },
    { id: 'friends', name: 'Друзья и окружение', short: 'Друзья', color: '#b9dce0' },
    { id: 'personal_time', name: 'Личное время и хобби', short: 'Личное время', color: '#e6bfd3' },
    { id: 'contribution', name: 'Призвание / вклад в мир', short: 'Призвание', color: '#c9b9d8' }
  ];
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt1 = function (n) { return (Math.round(n * 10) / 10).toFixed(1).replace('.', ','); };
  var card = null, host = null, lastKey = '', mo = null, busy = false;

  function areas() { try { if (typeof LIFE_AREAS !== 'undefined' && Array.isArray(LIFE_AREAS) && LIFE_AREAS.length) return LIFE_AREAS; } catch (e) { } return FALLBACK; }
  function st() { try { if (typeof state !== 'undefined' && state) return state; } catch (e) { } return window.state || null; }
  function scores() { var s = st(); return (s && s.wheelScores) || {}; }
  function score(a) { var v = Number(scores()[a.id]); return isFinite(v) && v > 0 ? Math.min(10, v) : 5; }
  function persist() { try { if (typeof save === 'function') save(); } catch (e) { } }

  function findCard() {
    // Target the dedicated overview wheel card first. A broad descendant-title
    // search can attach the new wheel to a nested/legacy card and leave two wheels visible.
    var dedicated = document.querySelector('#page-overview .overview-wheel-card');
    if (dedicated) return dedicated;
    var cards = document.querySelectorAll('#page-overview .card');
    for (var i = 0; i < cards.length; i++) {
      var h = cards[i].querySelector(':scope > .card-title h3, :scope > h3, :scope > h2');
      if (h && /колесо жизни/i.test(h.textContent)) return cards[i];
    }
    return null;
  }
  function chartSvg(list) {
    var N = list.length, S = 380, c = S / 2, R = 128, step = 2 * Math.PI / N, g = '';
    var P = function (i, v, k) { var a = -Math.PI / 2 + i * step + (k || 0); return [c + Math.cos(a) * R * v / 10, c + Math.sin(a) * R * v / 10]; };
    [2, 4, 6, 8, 10].forEach(function (r) {
      g += '<polygon points="' + list.map(function (_, i) { return P(i, r).join(','); }).join(' ') + '" class="pb-w-ring' + (r === 10 ? ' outer' : '') + '"/>';
    });
    list.forEach(function (a, i) {
      var v = score(a), p1 = P(i, v, -step / 2), p2 = P(i, v, step / 2), e = P(i, 10);
      g += '<path d="M' + c + ',' + c + ' L' + p1.join(',') + ' A' + (R * v / 10) + ',' + (R * v / 10) + ' 0 0 1 ' + p2.join(',') + ' Z" fill="' + a.color + '" class="pb-w-wedge"><title>' + esc(a.name) + ': ' + fmt1(v) + ' из 10</title></path>';
      g += '<line x1="' + c + '" y1="' + c + '" x2="' + e[0] + '" y2="' + e[1] + '" class="pb-w-axis"/>';
    });
    g += '<polygon points="' + list.map(function (a, i) { return P(i, score(a)).join(','); }).join(' ') + '" class="pb-w-poly"/>';
    list.forEach(function (a, i) {
      var p = P(i, score(a)), l = P(i, 12.4);
      g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#fff" stroke="' + a.color + '" stroke-width="2.5" class="pb-w-dot"/>';
      var anchor = Math.abs(l[0] - c) < 8 ? 'middle' : (l[0] > c ? 'start' : 'end');
      g += '<text x="' + l[0] + '" y="' + (l[1] - 2) + '" text-anchor="' + anchor + '" class="pb-w-lab">' + esc(a.short || a.name) + '</text><text x="' + l[0] + '" y="' + (l[1] + 12) + '" text-anchor="' + anchor + '" class="pb-w-val">' + fmt1(score(a)) + '</text>';
    });
    return '<svg viewBox="-72 -4 ' + (S + 144) + ' ' + (S + 8) + '" class="pb-w-svg" role="img" aria-label="Колесо жизненного баланса">' + g + '</svg>';
  }
  function build() {
    var list = areas(), vals = list.map(score);
    var avg = vals.reduce(function (s, v) { return s + v; }, 0) / (vals.length || 1);
    var lo = 0, hi = 0; vals.forEach(function (v, i) { if (v < vals[lo]) lo = i; if (v > vals[hi]) hi = i; });
    var rows = list.map(function (a, i) {
      var v = vals[i];
      return '<li class="pb-w-row"><span class="pb-w-dotc" style="background:' + a.color + '"></span>' +
        '<label for="pbw-' + a.id + '" title="' + esc(a.description || a.name) + '">' + esc(a.name) + '</label>' +
        '<input type="range" id="pbw-' + a.id + '" min="1" max="10" step="1" value="' + Math.round(v) + '" data-id="' + a.id + '" style="--c:' + a.color + ';--p:' + ((Math.round(v) - 1) / 9 * 100) + '%" aria-label="' + esc(a.name) + '">' +
        '<output>' + Math.round(v) + '</output></li>';
    }).join('');
    return '<div class="pb-wheel2">' +
      '<div class="pb-w-chart">' + chartSvg(list) + '</div>' +
      '<div class="pb-w-side">' +
        '<div class="pb-w-score"><div><b>' + fmt1(avg) + '</b><span>/ 10</span></div><small>Средняя оценка по сферам</small></div>' +
        '<div class="pb-w-hints"><div><small>Опора</small><b>' + esc(list[hi].short || list[hi].name) + ' · ' + fmt1(vals[hi]) + '</b></div><div class="low"><small>Просело</small><b>' + esc(list[lo].short || list[lo].name) + ' · ' + fmt1(vals[lo]) + '</b></div></div>' +
        '<ul class="pb-w-list">' + rows + '</ul>' +
      '</div></div>';
  }
  function keyOf() { return areas().map(function (a) { return a.id + ':' + score(a); }).join('|'); }
  function mount() {
    if (busy) return; busy = true;
    try {
      var c = findCard();
      if (!c) { return; }
      if (c !== card) { card = c; card.classList.add('pb-wheel2-card'); }
      if (!host || !card.contains(host)) { host = document.createElement('div'); host.className = 'pb-w-host'; card.appendChild(host); lastKey = ''; }
      var k = keyOf();
      if (k !== lastKey) {
        // не пересобираем, пока человек двигает ползунок: обновляем данные на месте
        if (document.activeElement && host.contains(document.activeElement) && document.activeElement.type === 'range') return;
        host.innerHTML = build(); lastKey = k;
      }
    } finally { busy = false; }
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t.matches || !t.matches('.pb-w-host input[type=range]')) return;
    var s = st(); if (!s) return;
    s.wheelScores = s.wheelScores && typeof s.wheelScores === 'object' ? s.wheelScores : {};
    s.wheelScores[t.dataset.id] = Number(t.value);
    persist();
    var focusId = t.id, pos = t.value;
    host.innerHTML = build(); lastKey = keyOf();
    var again = host.querySelector('#' + focusId); if (again) again.focus({ preventScroll: true });
    try { document.dispatchEvent(new CustomEvent('pb:wheel-changed', { detail: { id: t.dataset.id, value: Number(pos) } })); } catch (er) { }
  });
  function start() {
    mount();
    var po = document.getElementById('page-overview');
    if (po && window.MutationObserver) { var tm; mo = new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(mount, 80); }); mo.observe(po, { childList: true, subtree: true }); }
    setInterval(mount, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PlansBoardWheel = { mount: mount };
})();
