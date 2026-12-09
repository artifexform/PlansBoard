/*
 * PlansBoard · «Колесо жизни» на главной в стиле референса «Колесо женского счастья».
 *
 * Берёт данные приложения как есть: сферы из LIFE_AREAS (ваши 8 основных сфер, цвета и описания)
 * и оценки из state.wheelScores (1–10). Оценки записывает штатной функцией приложения setLifeAreaScore(),
 * поэтому история колеса, колесо в «Дневнике» и «Целях» обновляются как раньше.
 *
 * Подменяет только содержимое карточки .overview-wheel-card (заголовок и кнопка «Сферы ↗» остаются).
 * Прежняя разметка колеса остаётся в DOM скрытой, так что логика приложения не ломается.
 * Единственные собственные данные модуля: текст «маленького шага» (localStorage: plansboard_wheel_step_v1).
 */
(function () {
  'use strict';
  var NOTE_KEY = 'plansboard_wheel_step_v1';
  var ACTIVE_KEY = 'pbwr_active';

  var FALLBACK = [
    { id: 'finance', name: 'Финансы и безопасность', short: 'Финансы', color: '#b9c5dc', description: 'Доход, бюджет, сбережения, финансовая подушка и ощущение защищённости.' },
    { id: 'health', name: 'Здоровье и тело', short: 'Здоровье', color: '#b8cdb2', description: 'Самочувствие, питание, спорт, сон и профилактика.' },
    { id: 'career', name: 'Карьера и развитие', short: 'Карьера', color: '#e9dca0', description: 'Работа, рост, вовлечённость, коллектив и перспективы.' },
    { id: 'partner', name: 'Партнёр, отношения', short: 'Партнёр', color: '#e8c99e', description: 'Близость, доверие, время вдвоём, общие планы и ценности.' },
    { id: 'family', name: 'Семья, в том числе питомцы', short: 'Семья', color: '#e4b7b2', description: 'Близость, поддержка, совместное время и забота о питомцах.' },
    { id: 'friends', name: 'Друзья и окружение', short: 'Друзья', color: '#b9dce0', description: 'Надёжные связи, регулярное общение и влияние окружения.' },
    { id: 'personal_time', name: 'Личное время и хобби (только для себя)', short: 'Личное время', color: '#e6bfd3', description: 'Увлечения, восстановление, отдых и творчество для себя.' },
    { id: 'contribution', name: 'Призвание / вклад в мир', short: 'Призвание', color: '#c9b9d8', description: 'Смысл деятельности, реализация талантов, помощь другим.' }
  ];

  /* вопросы для размышления по сферам (по аналогии с референсом) */
  var Q = {
    finance: ['Чувствую ли я финансовую опору и спокойствие?', 'Позволяю ли я себе хотеть большего и планировать?', 'Есть ли у меня страхи, связанные с деньгами?'],
    health: ['Хватает ли мне сил на жизнь, а не только на выживание?', 'Нравится ли мне жить в своём теле и заботиться о нём?', 'Что меня восстанавливает, а что забирает силы?'],
    career: ['Чувствую ли я смысл и рост в том, чем занимаюсь?', 'Есть ли у меня ощущение «это моё»?', 'Получаю ли я результат и признание, которых заслуживаю?'],
    partner: ['Чувствую ли я себя любимой и ценной рядом с партнёром?', 'Есть ли в отношениях уважение, доверие и безопасность?', 'Могу ли я быть собой и говорить о своих потребностях?'],
    family: ['Есть ли в семье поддержка и тепло?', 'Хватает ли мне времени и сил на близких и питомцев?', 'Справедливо ли распределены обязанности и забота?'],
    friends: ['Есть ли рядом люди, с которыми я могу быть собой?', 'Достаточно ли у меня живого общения?', 'Окружение меня наполняет или истощает?'],
    personal_time: ['Есть ли в моей жизни радость просто так?', 'Умею ли я отдыхать без чувства вины?', 'Когда в последний раз я делала что-то только для удовольствия?'],
    contribution: ['Чувствую ли я, что мои таланты нужны и используются?', 'Есть ли у меня ощущение вклада и смысла?', 'Что я хочу дать миру и с чего могу начать?']
  };
  var GENERIC_Q = ['Что в этой сфере меня сейчас наполняет?', 'Что забирает силы?', 'Какой маленький шаг сделает её чуть лучше?'];

  /* контурные иконки 24×24 */
  var ICON = {
    finance: '<path d="M9.2 4.2h5.6l-1.3 2.4c2.5 1.2 4 3.5 4 6.1 0 3.4-2.5 5.9-5.5 5.9s-5.5-2.5-5.5-5.9c0-2.6 1.5-4.9 4-6.1L9.2 4.2z"/><path d="M12 10.4v5.2M10.4 12c0-.8.7-1.3 1.6-1.3s1.6.5 1.6 1.3-.7 1.1-1.6 1.3-1.6.5-1.6 1.3.7 1.3 1.6 1.3 1.6-.5 1.6-1.3"/>',
    health: '<path d="M5 19c0-8.2 5.2-13.2 14-14.2-.1 9-5.2 14.4-13.2 14.2"/><path d="M5 19c3-5.2 6.2-8.2 10.2-10"/>',
    career: '<path d="M12 3.8l2.4 5 5.4.8-3.9 3.8.9 5.4L12 16.2l-4.8 2.6.9-5.4L4.2 9.6l5.4-.8z"/>',
    partner: '<path d="M9.6 18.6S3.8 15 3.8 10.6A3.3 3.3 0 0 1 9.6 8.8a3.3 3.3 0 0 1 5.8 1.8c0 4.4-5.8 8-5.8 8z" transform="translate(-0.5 -1)"/><path d="M15.6 20.2S11 17.4 11 14a2.7 2.7 0 0 1 4.6-1.9A2.7 2.7 0 0 1 20.2 14c0 3.4-4.6 6.2-4.6 6.2z" transform="translate(0.3 -1)"/>',
    family: '<path d="M3.8 11.4L12 4.6l8.2 6.8"/><path d="M6.2 10.2V19h11.6v-8.8"/><path d="M10 19v-5.2h4V19"/>',
    friends: '<circle cx="8.6" cy="8.4" r="3"/><circle cx="16.2" cy="9.4" r="2.5"/><path d="M3.4 19c.4-3.2 2.5-5 5.2-5s4.8 1.8 5.2 5M14.4 14.4c2.6-.3 5 1.2 5.6 4.6"/>',
    personal_time: '<path d="M5 10.2h11v3.3a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 13.5v-3.3z"/><path d="M16 11.2h1.4a2.1 2.1 0 0 1 0 4.2H16"/><path d="M8.4 6.8c0-1.2 1-1.2 1-2.4M11.6 6.8c0-1.2 1-1.2 1-2.4"/>',
    contribution: '<path d="M12 18.6c-3.6 0-6.2-2.2-6.8-5.6 2.6.2 4.8 1.3 6.8 3.2 2-1.9 4.2-3 6.8-3.2-.6 3.4-3.2 5.6-6.8 5.6z"/><path d="M12 16.2c-2.1-1.3-3.2-3.8-3.2-6.4 2.1.6 3.2 2.4 3.2 4.3 0-1.9 1.1-3.7 3.2-4.3 0 2.6-1.1 5.1-3.2 6.4z"/>',
    heart: '<path d="M12 20S4.6 15.2 4.6 9.7A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.4 2.3C19.4 15.2 12 20 12 20z"/>'
  };

  var card = null, host = null, mo = null, busy = false, lastKey = '', activeId = null, noteTimer = null;

  /* ---------- данные приложения ---------- */
  function areas() { try { if (typeof LIFE_AREAS !== 'undefined' && Array.isArray(LIFE_AREAS) && LIFE_AREAS.length) return LIFE_AREAS; } catch (e) { } return FALLBACK; }
  function st() { try { if (typeof state !== 'undefined' && state) return state; } catch (e) { } return window.state || null; }
  function sc(a) { var s = st(), v = Number(s && s.wheelScores && s.wheelScores[a.id]); return isFinite(v) && v >= 1 ? Math.min(10, Math.round(v)) : 5; }
  function setScore(id, v, final) {
    v = Math.max(1, Math.min(10, Math.round(Number(v) || 1)));
    try { if (typeof setLifeAreaScore === 'function') { setLifeAreaScore(id, v, !!final); return; } } catch (e) { }
    var s = st(); if (!s) return; s.wheelScores = s.wheelScores || {}; s.wheelScores[id] = v;
    try { if (typeof save === 'function') save(); } catch (e) { }
  }

  /* ---------- утилиты ---------- */
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt1 = function (n) { return (Math.round(n * 10) / 10).toFixed(1).replace('.', ','); };
  function rgb(hex) { hex = String(hex || '#d9b9a6').replace('#', ''); if (hex.length === 3) hex = hex.replace(/(.)/g, '$1$1'); var n = parseInt(hex, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(hex, t, to) { var a = rgb(hex), b = rgb(to || '#43302b'); return 'rgb(' + a.map(function (v, i) { return Math.round(v * (1 - t) + b[i] * t); }).join(',') + ')'; }
  function lines(text) {
    var w = String(text).split(' ');
    if (w.length < 2 || text.length <= 11) return [text];
    var best = 1, diff = 1e9; for (var i = 1; i < w.length; i++) { var d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < diff) { diff = d; best = i; } }
    return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
  }
  function icon(id, size, cls) { return '<svg class="' + (cls || 'pb-wr-ico') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[id] || ICON.heart) + '</svg>'; }
  function findCard() {
    var c = document.querySelector('#page-overview .overview-wheel-card');
    if (c) return c;
    var cards = document.querySelectorAll('#page-overview .card');
    for (var i = 0; i < cards.length; i++) { var h = cards[i].querySelector('h3,h2'); if (h && /колесо жизни/i.test(h.textContent)) return cards[i]; }
    return null;
  }
  function getNote() { try { return (JSON.parse(localStorage.getItem(NOTE_KEY) || '{}').text) || ''; } catch (e) { return ''; } }
  function setNote(t) { try { localStorage.setItem(NOTE_KEY, JSON.stringify({ text: t, at: Date.now() })); } catch (e) { } }

  /* ---------- колесо ---------- */
  function chart(A, V) {
    var N = A.length, c = 280, R = 236, r0 = 60, step = 2 * Math.PI / N, g = '';
    var rad = function (v) { return r0 + (R - r0) * v / 10; };
    var P = function (r, a) { return [c + Math.cos(a) * r, c + Math.sin(a) * r]; };
    var pt = function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); };
    var avg = V.reduce(function (s, v) { return s + v; }, 0) / (V.length || 1);
    g += '<defs><radialGradient id="pbwrDisk" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbf8"/><stop offset="1" stop-color="#fcebe5"/></radialGradient>' +
      '<radialGradient id="pbwrHub" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#fffdfb"/><stop offset="1" stop-color="#f7dcd7"/></radialGradient>' +
      '<linearGradient id="pbwrHeart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4b6bd"/><stop offset="1" stop-color="#dc8592"/></linearGradient></defs>';
    g += '<circle cx="' + c + '" cy="' + c + '" r="' + (R + 12) + '" class="pb-wr-rim2"/><circle cx="' + c + '" cy="' + c + '" r="' + (R + 5) + '" fill="url(#pbwrDisk)" class="pb-wr-rim"/>';
    [2, 4, 6, 8, 10].forEach(function (v) { g += '<circle cx="' + c + '" cy="' + c + '" r="' + rad(v) + '" class="pb-wr-ring"/>'; });
    A.forEach(function (a, i) {
      var th = -Math.PI / 2 + i * step, a1 = th - step / 2 + 0.014, a2 = th + step / 2 - 0.014, rs = rad(V[i]);
      var wedge = 'M' + pt(P(r0, a1)) + ' L' + pt(P(rs, a1)) + ' A' + rs + ',' + rs + ' 0 0 1 ' + pt(P(rs, a2)) + ' L' + pt(P(r0, a2)) + ' A' + r0 + ',' + r0 + ' 0 0 0 ' + pt(P(r0, a1)) + ' Z';
      var hit = 'M' + pt(P(r0, a1)) + ' L' + pt(P(R + 5, a1)) + ' A' + (R + 5) + ',' + (R + 5) + ' 0 0 1 ' + pt(P(R + 5, a2)) + ' L' + pt(P(r0, a2)) + ' A' + r0 + ',' + r0 + ' 0 0 0 ' + pt(P(r0, a1)) + ' Z';
      var on = a.id === activeId;
      g += '<g class="pb-wr-sec' + (on ? ' on' : '') + '" data-id="' + a.id + '" tabindex="0" role="button" aria-pressed="' + on + '" aria-label="' + esc(a.name) + ', оценка ' + V[i] + ' из 10">' +
        '<path d="' + hit + '" class="pb-wr-hit"/><path d="' + wedge + '" fill="' + a.color + '" class="pb-wr-wedge"/>';
      var pl = P(R * 0.795, th), pi = P(R * 0.585, th), pv = P(r0 + 34, th);
      var ls = lines(a.short || a.name), y0 = pl[1] - (ls.length - 1) * 9 + 5;
      g += '<text x="' + pl[0].toFixed(1) + '" y="' + (y0 - 20).toFixed(1) + '" text-anchor="middle" class="pb-wr-num" style="fill:' + mix(a.color, 0.62) + '">' + (i + 1) + '</text>';
      g += '<text text-anchor="middle" class="pb-wr-name">' + ls.map(function (t, k) { return '<tspan x="' + pl[0].toFixed(1) + '" y="' + (y0 + k * 18).toFixed(1) + '">' + esc(t) + '</tspan>'; }).join('') + '</text>';
      g += '<g transform="translate(' + (pi[0] - 16).toFixed(1) + ' ' + (pi[1] - 16).toFixed(1) + ') scale(1.33)" class="pb-wr-icon" style="color:' + mix(a.color, 0.55) + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + (ICON[a.id] || ICON.heart) + '</g>';
      g += '<circle cx="' + pv[0].toFixed(1) + '" cy="' + pv[1].toFixed(1) + '" r="14" class="pb-wr-vbg"/><text x="' + pv[0].toFixed(1) + '" y="' + (pv[1] + 5).toFixed(1) + '" text-anchor="middle" class="pb-wr-vt">' + V[i] + '</text></g>';
    });
    A.forEach(function (a, i) { var b = -Math.PI / 2 + i * step - step / 2, p1 = P(r0, b), p2 = P(R + 5, b); g += '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" class="pb-wr-div"/>'; });
    g += '<circle cx="' + c + '" cy="' + c + '" r="' + (r0 - 3) + '" fill="url(#pbwrHub)" class="pb-wr-hub"/><circle cx="' + c + '" cy="' + c + '" r="' + (r0 - 11) + '" class="pb-wr-hub2"/>';
    g += '<g transform="translate(' + (c - 31) + ' ' + (c - 33) + ') scale(2.6)"><path d="M12 20S4.6 15.2 4.6 9.7A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.4 2.3C19.4 15.2 12 20 12 20z" fill="url(#pbwrHeart)" stroke="#fff" stroke-width=".5"/></g>';
    g += '<text x="' + c + '" y="' + (c + 3) + '" text-anchor="middle" class="pb-wr-avg">' + fmt1(avg) + '</text>';
    return '<svg viewBox="0 0 560 560" class="pb-wr-svg" role="group" aria-label="Колесо жизни: оценки сфер">' + g + '</svg>';
  }

  /* ---------- части интерфейса ---------- */
  function rowsHtml(A, V) {
    return A.map(function (a, i) {
      var on = a.id === activeId;
      return '<li class="pb-wr-row' + (on ? ' on' : '') + '" data-id="' + a.id + '">' +
        '<span class="pb-wr-n" style="background:' + a.color + ';color:' + mix(a.color, 0.7) + '">' + (i + 1) + '</span>' +
        '<label for="pbwr-' + a.id + '" title="' + esc(a.name) + '">' + esc(a.name) + '</label>' +
        '<input type="range" id="pbwr-' + a.id + '" min="1" max="10" step="1" value="' + V[i] + '" data-id="' + a.id + '" style="--c:' + mix(a.color, 0.18) + ';--p:' + ((V[i] - 1) / 9 * 100) + '%" aria-label="Оценка: ' + esc(a.name) + '">' +
        '<output>' + V[i] + '</output></li>';
    }).join('');
  }
  function activeHtml(A, V) {
    var i = 0; A.forEach(function (a, k) { if (a.id === activeId) i = k; });
    var a = A[i], q = Q[a.id] || GENERIC_Q, col = mix(a.color, 0.55);
    return '<div class="pb-wr-ahead"><span class="pb-wr-abadge" style="background:' + a.color + ';color:' + mix(a.color, 0.7) + '">' + icon(a.id, 22) + '</span>' +
      '<div class="pb-wr-atitle"><small>Сфера ' + (i + 1) + '</small><b style="color:' + col + '">' + esc(a.name) + '</b></div><div class="pb-wr-ascore"><b>' + V[i] + '</b><span>/10</span></div></div>' +
      (a.description ? '<p class="pb-wr-adesc">' + esc(a.description) + '</p>' : '') +
      '<div class="pb-wr-aq"><small>Вопросы для размышления</small><ul>' + q.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
  }
  function chips(list) { return list.map(function (x) { return '<span class="pb-wr-chip" style="background:' + x.a.color + '">' + esc(x.a.short || x.a.name) + ' · ' + x.v + '</span>'; }).join(''); }
  function dyn(A, V) {
    var arr = A.map(function (a, i) { return { a: a, v: V[i] }; });
    var low = arr.slice().sort(function (x, y) { return x.v - y.v; }).slice(0, 2), high = arr.slice().sort(function (x, y) { return y.v - x.v; }).slice(0, 2);
    return { care: chips(low), support: chips(high) };
  }
  function build() {
    var A = areas(), V = A.map(sc);
    if (!activeId || !A.some(function (a) { return a.id === activeId; })) {
      var lo = 0; V.forEach(function (v, i) { if (v < V[lo]) lo = i; }); activeId = A[lo].id;
      try { var s = sessionStorage.getItem(ACTIVE_KEY); if (s && A.some(function (a) { return a.id === s; })) activeId = s; } catch (e) { }
    }
    var avg = V.reduce(function (s, v) { return s + v; }, 0) / (V.length || 1), d = dyn(A, V);
    host.innerHTML =
      '<p class="pb-wr-lead">Оцени каждую сферу от 1 до 10: <b>1</b> — сфера сильно истощена, <b>10</b> — ощущается наполненной и гармоничной. Нажми на сектор, чтобы прочитать вопросы для размышления.</p>' +
      '<div class="pb-wr-grid">' +
        '<div class="pb-wr-left"><div class="pb-wr-chartbox" data-chart>' + chart(A, V) + '</div>' +
          '<section class="pb-wr-after" aria-label="После практики"><h4>После практики</h4><ul>' +
            '<li><span>Какие сферы сейчас особенно нуждаются в заботе?</span><div class="pb-wr-chips" data-dyn="care">' + d.care + '</div></li>' +
            '<li><span>Где у меня есть опора?</span><div class="pb-wr-chips" data-dyn="support">' + d.support + '</div></li>' +
            '<li><span>Что я могу сделать для себя уже в ближайшую неделю? С какого маленького шага хочу начать?</span>' +
              '<input type="text" class="pb-wr-note" maxlength="200" value="' + esc(getNote()) + '" placeholder="Мой маленький шаг…" data-voice-native aria-label="Мой маленький шаг на ближайшую неделю"></li>' +
          '</ul></section></div>' +
        '<div class="pb-wr-right">' +
          '<div class="pb-wr-score"><div><b data-avg>' + fmt1(avg) + '</b><span>/ 10</span></div><small>Средняя оценка по сферам</small></div>' +
          '<ul class="pb-wr-rows" data-rows>' + rowsHtml(A, V) + '</ul>' +
          '<section class="pb-wr-active" data-active>' + activeHtml(A, V) + '</section>' +
        '</div></div>';
    lastKey = keyOf();
  }
  /* точечное обновление (чтобы не терять фокус ползунка) */
  function patch() {
    var A = areas(), V = A.map(sc), avg = V.reduce(function (s, v) { return s + v; }, 0) / (V.length || 1), d = dyn(A, V);
    host.querySelector('[data-chart]').innerHTML = chart(A, V);
    host.querySelector('[data-avg]').textContent = fmt1(avg);
    host.querySelector('[data-active]').innerHTML = activeHtml(A, V);
    host.querySelector('[data-dyn=care]').innerHTML = d.care; host.querySelector('[data-dyn=support]').innerHTML = d.support;
    A.forEach(function (a, i) {
      var li = host.querySelector('.pb-wr-row[data-id="' + a.id + '"]'); if (!li) return;
      li.classList.toggle('on', a.id === activeId);
      var r = li.querySelector('input'); if (r && r !== document.activeElement) r.value = V[i];
      r.style.setProperty('--p', ((V[i] - 1) / 9 * 100) + '%');
      li.querySelector('output').textContent = V[i];
    });
    lastKey = keyOf();
  }
  function keyOf() { return areas().map(function (a) { return a.id + ':' + sc(a); }).join('|'); }
  function select(id) { activeId = id; try { sessionStorage.setItem(ACTIVE_KEY, id); } catch (e) { } patch(); }

  /* ---------- события ---------- */
  document.addEventListener('click', function (e) {
    if (!host || !host.contains(e.target)) return;
    var sec = e.target.closest('.pb-wr-sec'); if (sec) { select(sec.dataset.id); return; }
    var row = e.target.closest('.pb-wr-row'); if (row && !e.target.closest('input')) select(row.dataset.id);
  });
  document.addEventListener('keydown', function (e) {
    if (!host || !host.contains(e.target)) return;
    var sec = e.target.closest && e.target.closest('.pb-wr-sec');
    if (sec && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(sec.dataset.id); }
  });
  document.addEventListener('input', function (e) {
    var t = e.target; if (!host || !host.contains(t)) return;
    if (t.matches('input[type=range]')) { activeId = t.dataset.id; setScore(t.dataset.id, t.value, false); patch(); }
    else if (t.matches('.pb-wr-note')) { clearTimeout(noteTimer); noteTimer = setTimeout(function () { setNote(t.value.trim()); }, 350); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!host || !host.contains(t)) return;
    if (t.matches('input[type=range]')) { setScore(t.dataset.id, t.value, true); patch(); }
    else if (t.matches('.pb-wr-note')) { clearTimeout(noteTimer); setNote(t.value.trim()); }
  });

  /* размер блока: wide (≥720px), narrow (≤520px); без CSS-containment, чтобы не схлопывался в раскладках с шириной по содержимому */
  var ro = null;
  function setSize() { if (!host) return; var w = host.getBoundingClientRect().width || host.parentNode.getBoundingClientRect().width || 0; host.dataset.size = w >= 720 ? 'wide' : (w <= 520 ? 'narrow' : 'mid'); }
  function watchSize() {
    setSize();
    if (window.ResizeObserver) { if (ro) ro.disconnect(); ro = new ResizeObserver(function () { setSize(); }); ro.observe(host); ro.observe(host.parentNode); }
    else window.addEventListener('resize', setSize);
  }

  /* ---------- монтирование ---------- */
  function mount() {
    if (busy) return; busy = true;
    try {
      var c = findCard(); if (!c) return;
      if (c !== card) { card = c; card.classList.add('pb-wref-card'); host = null; }
      if (!host || !card.contains(host)) {
        host = document.createElement('div'); host.className = 'pb-wref';
        var title = card.querySelector('.card-title'); if (title && title.nextSibling) card.insertBefore(host, title.nextSibling); else card.appendChild(host);
        build(); watchSize(); return;
      }
      if (keyOf() !== lastKey) {
        // оценки изменились где-то ещё (другая страница, другое устройство); поле «шаг» patch() не трогает
        patch();
      }
    } finally { busy = false; }
  }
  function start() {
    mount();
    var po = document.getElementById('page-overview');
    if (po && window.MutationObserver) { var tm; mo = new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(mount, 80); }); mo.observe(po, { childList: true, subtree: false }); if (card) mo.observe(card, { childList: true }); }
    setInterval(mount, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PlansBoardWheelRef = { mount: mount };
})();
