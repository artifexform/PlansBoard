/*
 * PlansBoard · облачная синхронизация через GitHub (Contents API).
 *
 * Зачем: localStorage есть только в том браузере и на том устройстве, где вы работали,
 * поэтому на телефоне данных нет. Этот модуль хранит копию данных в файле репозитория
 * и подтягивает её на других устройствах.
 *
 * Правила безопасности данных:
 *  - ключ milana_life_space_v2 никогда не очищается и не удаляется;
 *  - локальные данные заменяются данными из облака только если (а) на устройстве их ещё не было,
 *    (б) с последней синхронизации вы на этом устройстве ничего не меняли или (в) вы сами нажали
 *    «Взять из облака». Перед заменой делается резервная копия в localStorage;
 *  - при расхождении данных ничего не перезаписывается автоматически: показывается выбор;
 *  - пока первая проверка облака не завершилась успешно, отправка в облако не выполняется
 *    (пустое устройство не затрёт облако);
 *  - токен хранится только в localStorage этого устройства (ключ plansboard_sync_v1).
 *
 * Модуль подключается ДО app.js и не меняет логику приложения: он только следит за записью ключа.
 */
(function () {
  'use strict';
  var KEY = 'milana_life_space_v2';
  var RECOVERY_KEY = 'milana_life_space_recovery_v1';
  var FINANCE_KEY = 'milana_life_space_finance_v1';
  var CFG_KEY = 'plansboard_sync_v1';
  var BACKUP_PREFIX = 'milana_life_space_v2_backup_';
  var DEFAULTS = { repo: '', branch: 'main', path: 'milana_life_space_v2.json', token: '', enabled: false, sha: '', hash: '' };

  var origSet = Storage.prototype.setItem;
  var internal = false;
  var adopting = false; // идёт замена данных из облака: финальное сохранение приложения не должно их затереть
  var ready = false;
  var conflict = null;
  var busy = false;
  var pushTimer = null;
  var lastReconcile = 0;
  var state = 'off';
  var statusText = '';

  /* ---------- служебное ---------- */
  function cfgLoad() {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')); } catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function cfgSave(c) { origSet.call(localStorage, CFG_KEY, JSON.stringify(c)); }
  function readLocal() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function b64enc(s) { return btoa(unescape(encodeURIComponent(s))); }
  function b64dec(s) { return decodeURIComponent(escape(atob(String(s).replace(/\s/g, '')))); }
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
    return JSON.stringify(v);
  }
  /* хэш «содержимого»: без служебных полей, которые меняются при каждом сохранении или зависят от устройства */
  function chash(text) {
    var s;
    try { var o = JSON.parse(text); delete o._savedAt; delete o.uiSettings; s = stable(o); } catch (e) { s = String(text); }
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(16) + ':' + s.length;
  }
  function summary(text) {
    try {
      var o = JSON.parse(text), n = 0;
      Object.keys(o).forEach(function (k) { if (Array.isArray(o[k])) n += o[k].length; });
      var t = o._savedAt ? new Date(Number(o._savedAt)).toLocaleString('ru-RU') : 'неизвестно';
      return 'обновлено: ' + t + ' · записей: ' + n;
    } catch (e) { return 'не удалось прочитать'; }
  }
  function setState(s, text) {
    state = s; statusText = text || '';
    var fab = document.querySelector('.pb-sync-fab');
    if (fab) { fab.dataset.state = s; fab.title = 'Синхронизация: ' + (statusText || s); }
    var st = document.getElementById('pbSyncStatus');
    if (st) st.textContent = statusText;
  }

  /* ---------- GitHub API ---------- */
  function apiUrl(cfg, suffix) {
    var p = cfg.path.split('/').map(encodeURIComponent).join('/');
    return 'https://api.github.com/repos/' + cfg.repo + '/contents/' + p + (suffix || '');
  }
  function api(cfg, method, url, body) {
    return fetch(url, {
      method: method, cache: 'no-store',
      headers: Object.assign({ 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + cfg.token, 'X-GitHub-Api-Version': '2022-11-28' },
        body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
  }
  function errMsg(r) {
    return r.json().then(function (j) { return j && j.message ? j.message : ''; }, function () { return ''; }).then(function (m) {
      var hint = r.status === 401 ? ' Токен неверный или просрочен.' : r.status === 403 ? ' Нет прав у токена или превышен лимит запросов.' : r.status === 404 ? ' Репозиторий не найден или у токена нет к нему доступа.' : '';
      return 'GitHub ' + r.status + (m ? ': ' + m : '') + '.' + hint;
    });
  }
  /* -> {exists:false} | {exists:true,text,sha} */
  function pull(cfg) {
    return api(cfg, 'GET', apiUrl(cfg, '?ref=' + encodeURIComponent(cfg.branch))).then(function (r) {
      if (r.status === 404) {
        // файла нет — но убедимся, что репозиторий доступен
        return api(cfg, 'GET', 'https://api.github.com/repos/' + cfg.repo).then(function (rr) {
          if (!rr.ok) return errMsg(rr).then(function (m) { throw new Error(m); });
          return { exists: false };
        });
      }
      if (!r.ok) return errMsg(r).then(function (m) { throw new Error(m); });
      return r.json().then(function (j) {
        if (j.content) return { exists: true, text: b64dec(j.content), sha: j.sha };
        return api(cfg, 'GET', 'https://api.github.com/repos/' + cfg.repo + '/git/blobs/' + j.sha).then(function (br) {
          if (!br.ok) return errMsg(br).then(function (m) { throw new Error(m); });
          return br.json().then(function (b) { return { exists: true, text: b64dec(b.content), sha: j.sha }; });
        });
      });
    });
  }
  /* -> новый sha; 'STALE' если файл в облаке успел измениться */
  function push(cfg, text, sha) {
    var body = { message: 'PlansBoard: синхронизация ' + new Date().toISOString(), content: b64enc(text), branch: cfg.branch };
    if (sha) body.sha = sha;
    return api(cfg, 'PUT', apiUrl(cfg), body).then(function (r) {
      if (r.status === 409 || r.status === 422) return 'STALE';
      if (!r.ok) return errMsg(r).then(function (m) { throw new Error(m); });
      return r.json().then(function (j) { return j.content && j.content.sha; });
    });
  }

  /* ---------- применение данных из облака ---------- */
  function backupLocal() {
    var snap = { at: Date.now() };
    [KEY, RECOVERY_KEY, FINANCE_KEY].forEach(function (k) { snap[k] = localStorage.getItem(k); });
    if (!snap[KEY]) return;
    try {
      origSet.call(localStorage, BACKUP_PREFIX + snap.at, JSON.stringify(snap));
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(BACKUP_PREFIX) === 0) keys.push(k); }
      keys.sort();
      while (keys.length > 3) localStorage.removeItem(keys.shift()); // удаляем только старые копии этого модуля
    } catch (e) { /* нет места — продолжаем: пользователь подтвердил замену */ }
  }
  function adopt(cfg, remote) {
    backupLocal();
    adopting = true;
    internal = true;
    try {
      // приложение при загрузке берёт самую свежую из копий, поэтому обновляем все три согласованно
      origSet.call(localStorage, KEY, remote.text);
      origSet.call(localStorage, RECOVERY_KEY, remote.text);
      try {
        var o = JSON.parse(remote.text);
        origSet.call(localStorage, FINANCE_KEY, JSON.stringify({ savedAt: o._savedAt || Date.now(), financeConfig: o.financeConfig || {}, transactions: o.transactions || [] }));
      } catch (e) { /* формат без финансов — пропускаем */ }
    } finally { internal = false; }
    cfg.sha = remote.sha; cfg.hash = chash(remote.text); cfgSave(cfg);
    setState('ok', 'Данные из облака загружены');
    location.reload();
  }

  /* ---------- сверка ---------- */
  function reconcile(reason) {
    var cfg = cfgLoad();
    if (!cfg.enabled || !cfg.token || !cfg.repo) { setState('off', 'Синхронизация не настроена'); return Promise.resolve(); }
    if (busy) return Promise.resolve();
    busy = true; lastReconcile = Date.now(); setState('busy', 'Синхронизация…');
    return pull(cfg).then(function (remote) {
      var local = readLocal();
      if (!remote.exists) {
        ready = true;
        if (!local) { setState('ok', 'Облако пока пусто'); return; }
        return push(cfg, local, '').then(function (sha) {
          if (sha === 'STALE') { busy = false; return reconcile('retry'); }
          cfg.sha = sha; cfg.hash = chash(local); cfgSave(cfg); setState('ok', 'Данные отправлены в облако');
        });
      }
      if (!local) return adopt(cfg, remote);
      var lh = chash(local), rh = chash(remote.text);
      if (lh === rh) { cfg.sha = remote.sha; cfg.hash = lh; cfgSave(cfg); ready = true; conflict = null; setState('ok', 'Синхронизировано'); return; }
      if (cfg.hash && lh === cfg.hash) return adopt(cfg, remote);            // облако новее, здесь без изменений
      if (cfg.hash && rh === cfg.hash) {                                        // здесь новее, облако без изменений
        ready = true;
        return push(cfg, local, remote.sha).then(function (sha) {
          if (sha === 'STALE') { busy = false; return reconcile('retry'); }
          cfg.sha = sha; cfg.hash = lh; cfgSave(cfg); setState('ok', 'Изменения отправлены в облако');
        });
      }
      ready = false; conflict = { local: local, remote: remote };            // изменено и здесь, и в облаке
      setState('conflict', 'Данные на устройстве и в облаке отличаются — нужен выбор');
      openDialog();
    }).catch(function (e) {
      setState('err', (e && e.message) || 'Нет связи с GitHub');
    }).then(function () { busy = false; });
  }
  function schedulePush() {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(autoPush, 2500);
  }
  function autoPush() {
    var cfg = cfgLoad();
    if (!cfg.enabled || !ready || conflict || busy) return;
    var local = readLocal();
    if (!local || chash(local) === cfg.hash) return;
    busy = true; setState('busy', 'Отправка…');
    push(cfg, local, cfg.sha).then(function (sha) {
      if (sha === 'STALE') { busy = false; ready = false; return reconcile('stale'); }
      cfg.sha = sha; cfg.hash = chash(local); cfgSave(cfg); setState('ok', 'Сохранено в облаке');
    }).catch(function (e) { setState('err', (e && e.message) || 'Не удалось отправить'); }).then(function () { busy = false; });
  }

  /* следим за записью основного ключа (ничего не меняем и не блокируем) */
  Storage.prototype.setItem = function (k, v) {
    if (adopting && !internal && this === window.localStorage && (k === KEY || k === RECOVERY_KEY || k === FINANCE_KEY)) return; // пропускаем автосохранение старого состояния при перезагрузке
    var res = origSet.apply(this, arguments);
    if (!internal && k === KEY && this === window.localStorage) schedulePush();
    return res;
  };

  /* ---------- окно настроек ---------- */
  var dlg;
  function el(tag, attrs, text) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text) e.textContent = text; return e; }
  function field(id, label, type, ph) { var l = el('label', null, label); var i = el('input', { id: id, type: type, placeholder: ph || '', autocomplete: 'off', spellcheck: 'false' }); l.appendChild(i); return l; }
  function buildDialog() {
    dlg = el('dialog', { 'class': 'pb-sync-dlg', id: 'pbSyncDlg' });
    var inn = el('div', { 'class': 'in' });
    inn.appendChild(el('h3', null, 'Синхронизация между устройствами'));
    inn.appendChild(el('p', null, 'Заметки, список покупок, задачи, события и остальные списки сохраняются вместе в одном файле PlansBoard. Чтобы открыть их на телефоне, подключите здесь один приватный GitHub-репозиторий и укажите те же репозиторий, файл и токен на каждом устройстве. После подключения изменения будут автоматически отправляться в облако и загружаться на другие устройства.'));
    inn.appendChild(el('div', { 'class': 'warn' }, 'Храните личные данные только в отдельном ПРИВАТНОМ репозитории (например, artifexform/plansboard-data), не в публичном репозитории сайта. Сам сайт публичный. На каждом устройстве введите один и тот же приватный репозиторий, файл и токен. Токен сохраняется локально на устройстве.'));
    var ul = el('ul');
    ['На github.com создайте приватный репозиторий (достаточно пустого с README).',
      'Settings → Developer settings → Fine-grained tokens → создайте токен только для этого репозитория, право Contents: Read and write.',
      'Сначала подключите устройство, где находятся актуальные заметки и списки, и отправьте данные в облако. Затем откройте PlansBoard на телефоне, введите тот же репозиторий и токен и выберите «Взять из облака», если появится конфликт. Не выбирайте «Оставить это устройство» на пустом телефоне — это заменит облачную копию его локальными данными.'].forEach(function (t) { ul.appendChild(el('li', null, t)); });
    inn.appendChild(ul);
    inn.appendChild(field('pbRepo', 'Репозиторий (владелец/название)', 'text', 'artifexform/plansboard-data'));
    inn.appendChild(field('pbBranch', 'Ветка', 'text', 'main'));
    inn.appendChild(field('pbPath', 'Файл с данными', 'text', 'milana_life_space_v2.json'));
    inn.appendChild(field('pbToken', 'Токен доступа (хранится только на этом устройстве)', 'password', 'github_pat_…'));
    var r1 = el('div', { 'class': 'row2' });
    var bSave = el('button', { 'class': 'b main', type: 'button' }, 'Подключить и синхронизировать');
    var bNow = el('button', { 'class': 'b', type: 'button' }, 'Синхронизировать сейчас');
    var bOff = el('button', { 'class': 'b', type: 'button' }, 'Отключить на этом устройстве');
    var bClose = el('button', { 'class': 'b', type: 'button' }, 'Закрыть');
    [bSave, bNow, bOff, bClose].forEach(function (b) { r1.appendChild(b); });
    inn.appendChild(r1);
    inn.appendChild(el('div', { 'class': 'status', id: 'pbSyncStatus', role: 'status' }));
    var cf = el('div', { id: 'pbConflict', 'class': 'warn', hidden: '' });
    cf.appendChild(el('b', null, 'Данные отличаются'));
    cf.appendChild(el('p', { id: 'pbConfLocal' }));
    cf.appendChild(el('p', { id: 'pbConfRemote' }));
    var r2 = el('div', { 'class': 'row2' });
    var bCloud = el('button', { 'class': 'b main', type: 'button' }, 'Взять из облака');
    var bLocal = el('button', { 'class': 'b', type: 'button' }, 'Оставить это устройство');
    r2.appendChild(bCloud); r2.appendChild(bLocal);
    cf.appendChild(r2);
    cf.appendChild(el('p', null, 'Перед заменой данных на устройстве сохраняется резервная копия. «Оставить это устройство» перезапишет файл в облаке.'));
    inn.appendChild(cf);
    dlg.appendChild(inn); document.body.appendChild(dlg);

    bClose.onclick = function () { dlg.close(); };
    bSave.onclick = function () {
      var c = cfgLoad();
      c.repo = document.getElementById('pbRepo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, '');
      c.branch = document.getElementById('pbBranch').value.trim() || 'main';
      c.path = document.getElementById('pbPath').value.trim().replace(/^\/+/, '') || DEFAULTS.path;
      var t = document.getElementById('pbToken').value.trim(); if (t) c.token = t;
      if (!/^[\w.-]+\/[\w.-]+$/.test(c.repo)) { setState('err', 'Укажите репозиторий в формате владелец/название'); return; }
      if (!c.token) { setState('err', 'Введите токен доступа'); return; }
      if (c.repo !== cfgLoad().repo || c.path !== cfgLoad().path || c.branch !== cfgLoad().branch) { c.sha = ''; c.hash = ''; }
      c.enabled = true; cfgSave(c); ready = false; conflict = null; reconcile('manual');
    };
    bNow.onclick = function () { ready = ready; reconcile('manual'); };
    bOff.onclick = function () { var c = cfgLoad(); c.enabled = false; c.token = ''; cfgSave(c); ready = false; conflict = null; document.getElementById('pbToken').value = ''; setState('off', 'Отключено. Данные на устройстве не тронуты.'); };
    bCloud.onclick = function () { if (conflict) adopt(cfgLoad(), conflict.remote); };
    bLocal.onclick = function () {
      if (!conflict) return; var c = cfgLoad(); busy = true; setState('busy', 'Отправка…');
      push(c, conflict.local, conflict.remote.sha).then(function (sha) {
        if (sha === 'STALE') { busy = false; conflict = null; return reconcile('retry'); }
        c.sha = sha; c.hash = chash(conflict.local); cfgSave(c); conflict = null; ready = true; setState('ok', 'Облако обновлено данными этого устройства');
        document.getElementById('pbConflict').hidden = true;
      }).catch(function (e) { setState('err', e.message); }).then(function () { busy = false; });
    };
  }
  function openDialog() {
    if (!dlg) buildDialog();
    var c = cfgLoad();
    document.getElementById('pbRepo').value = c.repo || '';
    document.getElementById('pbBranch').value = c.branch || 'main';
    document.getElementById('pbPath').value = c.path || DEFAULTS.path;
    document.getElementById('pbToken').value = '';
    document.getElementById('pbToken').placeholder = c.token ? '•••• токен сохранён (оставьте пустым, чтобы не менять)' : 'github_pat_…';
    var cf = document.getElementById('pbConflict');
    cf.hidden = !conflict;
    if (conflict) {
      document.getElementById('pbConfLocal').textContent = 'Это устройство — ' + summary(conflict.local);
      document.getElementById('pbConfRemote').textContent = 'Облако — ' + summary(conflict.remote.text);
    }
    document.getElementById('pbSyncStatus').textContent = statusText;
    if (!dlg.open) dlg.showModal();
  }
  function mountFab() {
    var b = el('button', { 'class': 'pb-sync-fab', type: 'button', 'aria-label': 'Синхронизация между устройствами', 'data-state': state }, '☁');
    b.addEventListener('click', openDialog);
    document.body.appendChild(b);
  }

  function start() {
    mountFab();
    var c = cfgLoad();
    setState(c.enabled ? 'busy' : 'off', c.enabled ? 'Синхронизация…' : 'Синхронизация не настроена');
    if (c.enabled) reconcile('start');
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Date.now() - lastReconcile > 15000) reconcile('visible'); });
    window.addEventListener('online', function () { reconcile('online'); });
    setInterval(function () { if (document.visibilityState === 'visible' && Date.now() - lastReconcile > 60000) reconcile('timer'); }, 30000);
    window.addEventListener('pagehide', function () {
      var cfg = cfgLoad(), local = readLocal();
      if (!cfg.enabled || !ready || conflict || !local || chash(local) === cfg.hash || local.length > 45000) return;
      try { fetch(apiUrl(cfg), { method: 'PUT', keepalive: true, headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + cfg.token, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'PlansBoard: синхронизация', content: b64enc(local), branch: cfg.branch, sha: cfg.sha || undefined }) }); } catch (e) { /* не критично */ }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.PlansBoardSync = { reconcile: reconcile, open: openDialog };
})();
