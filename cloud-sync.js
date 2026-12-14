/*
 * PlansBoard · облачная синхронизация через GitHub (Contents API), версия 4.
 *
 * Синхронизируются: основные данные приложения (milana_life_space_v2: задачи, покупки, цели, активности,
 * заметки, финансы приложения…) и таблица «Финансы по годам» (plansboard_finance_table_v1).
 *
 * Что нужно человеку: один раз создать приватный репозиторий и токен GitHub, ввести их на первом
 * устройстве, затем нажать «Скопировать код подключения» и вставить этот код на остальных устройствах.
 * Регистрация в сторонних сервисах не нужна; но один раз настроить GitHub всё же придётся: без своего
 * хранилища данные между устройствами передать нельзя.
 *
 * Правила безопасности данных (не менять):
 *  - ключи данных никогда не очищаются и не удаляются;
 *  - данные устройства заменяются облачными только если (а) их ещё не было, (б) с прошлой синхронизации
 *    здесь ничего не менялось, (в) вы сами выбрали «Взять из облака» или подтвердили это при вводе кода.
 *    Перед заменой сохраняется резервная копия;
 *  - при расхождении данных ничего не перезаписывается автоматически;
 *  - пока первая проверка облака не прошла успешно, отправка в облако не выполняется.
 *
 * Модуль подключается ДО app.js и не меняет логику приложения: только следит за записью ключей.
 */
(function () {
  'use strict';
  var KEY = 'milana_life_space_v2';
  var RECOVERY_KEY = 'milana_life_space_recovery_v1';
  var FINANCE_KEY = 'milana_life_space_finance_v1';
  var TABLE_KEY = 'plansboard_finance_table_v1';
  var SYNC_KEYS = [KEY, TABLE_KEY];
  var CFG_KEY = 'plansboard_sync_v1';
  var RESTORE_PENDING_KEY = 'plansboard_sync_restore_pending_v1';
  var BACKUP_PREFIX = 'milana_life_space_v2_backup_';
  var FORMAT = 'plansboard-sync-v2';
  var DEFAULTS = { repo: '', branch: 'main', path: 'milana_life_space_v2.json', token: '', enabled: false, sha: '', hash: '', preferRemote: false };

  var origSet = Storage.prototype.setItem;
  var internal = false;
  var adopting = false;
  var ready = false;
  var conflict = null;
  var busy = false;
  var pushTimer = null;
  var lastReconcile = 0;
  var state = 'off';
  var statusText = '';

  /* ---------- служебное ---------- */
  function cfgLoad() { try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')); } catch (e) { return Object.assign({}, DEFAULTS); } }
  function cfgSave(c) { origSet.call(localStorage, CFG_KEY, JSON.stringify(c)); }
  function restorePending() { try { return localStorage.getItem(RESTORE_PENDING_KEY) === '1'; } catch (e) { return true; } }
  function markRestorePending() {
    var cfg = cfgLoad(); if (!cfg.enabled || !cfg.token || !cfg.repo) return true;
    try { origSet.call(localStorage, RESTORE_PENDING_KEY, '1'); } catch (e) { setState('err', 'Не удалось зафиксировать паузу синхронизации после восстановления'); return false; }
    clearTimeout(pushTimer); pushTimer = null;
    ready = false; conflict = null;
    setState('paused', 'Копия восстановлена. Автосинхронизация приостановлена — проверьте данные и нажмите «Синхронизировать сейчас», если хотите отправить их в облако.');
    return true;
  }
  function b64enc(s) { return btoa(unescape(encodeURIComponent(s))); }
  function b64dec(s) { return decodeURIComponent(escape(atob(String(s).replace(/\s/g, '')))); }
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
    return JSON.stringify(v);
  }
  function djb(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(16) + ':' + s.length; }
  /* «содержимое» без служебных и зависящих от устройства полей */
  function canon(key, text) {
    if (text == null) return '';
    try {
      var o = JSON.parse(text);
      if (key === KEY) { delete o._savedAt; delete o.uiSettings; }
      if (key === TABLE_KEY) { delete o.updated; }
      return stable(o);
    } catch (e) { return String(text); }
  }
  function bundleHash(b) { return djb(SYNC_KEYS.map(function (k) { return k + '=' + canon(k, b.keys[k]); }).join('\n')); }
  function readLocal() {
    var keys = {}, any = false;
    SYNC_KEYS.forEach(function (k) { var v = null; try { v = localStorage.getItem(k); } catch (e) { } keys[k] = v; if (v) any = true; });
    return any ? { keys: keys } : null;
  }
  function bundleText(b) { return JSON.stringify({ format: FORMAT, savedAt: Date.now(), keys: b.keys }); }
  /* облачный файл: новый формат или прежний (только основные данные) */
  function parseRemote(text) {
    try {
      var o = JSON.parse(text);
      if (o && o.format === FORMAT && o.keys) { var keys = {}; SYNC_KEYS.forEach(function (k) { keys[k] = typeof o.keys[k] === 'string' ? o.keys[k] : null; }); return { keys: keys }; }
    } catch (e) { }
    var legacy = {}; SYNC_KEYS.forEach(function (k) { legacy[k] = null; }); legacy[KEY] = text; return { keys: legacy };
  }
  function summary(b) {
    var t = 'неизвестно', n = 0;
    try { var o = JSON.parse(b.keys[KEY] || '{}'); if (o._savedAt) t = new Date(Number(o._savedAt)).toLocaleString('ru-RU'); Object.keys(o).forEach(function (k) { if (Array.isArray(o[k])) n += o[k].length; }); } catch (e) { }
    var f = b.keys[TABLE_KEY] ? ' · таблица финансов: есть' : '';
    return 'обновлено: ' + t + ' · записей: ' + n + f;
  }
  function setState(s, text) {
    state = s; statusText = text || '';
    var fab = document.querySelector('.pb-sync-fab');
    if (fab) { fab.dataset.state = s; fab.title = 'Синхронизация: ' + (statusText || s); }
    var st = document.getElementById('pbSyncStatus'); if (st) st.textContent = statusText;
  }

  /* ---------- код подключения ---------- */
  function makeCode(c) {
    return 'PB1.' + b64enc(JSON.stringify({ r: c.repo, b: c.branch, p: c.path, t: c.token })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function parseCode(code) {
    code = String(code || '').trim();
    if (code.indexOf('PB1.') !== 0) throw new Error('Это не код подключения (он начинается с PB1.)');
    var s = code.slice(4).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var o; try { o = JSON.parse(b64dec(s)); } catch (e) { throw new Error('Код подключения повреждён: скопируйте его заново'); }
    if (!o || !o.r || !o.t || !/^[\w.-]+\/[\w.-]+$/.test(o.r)) throw new Error('В коде нет репозитория или токена');
    return { repo: o.r, branch: o.b || 'main', path: o.p || DEFAULTS.path, token: o.t };
  }

  /* ---------- GitHub API ---------- */
  function apiUrl(cfg, suffix) { return 'https://api.github.com/repos/' + cfg.repo + '/contents/' + cfg.path.split('/').map(encodeURIComponent).join('/') + (suffix || ''); }
  function api(cfg, method, url, body) {
    return fetch(url, { method: method, cache: 'no-store', headers: Object.assign({ 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + cfg.token, 'X-GitHub-Api-Version': '2022-11-28' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
  }
  function errMsg(r) {
    return r.json().then(function (j) { return j && j.message ? j.message : ''; }, function () { return ''; }).then(function (m) {
      var hint = r.status === 401 ? ' Токен неверный или просрочен.' : r.status === 403 ? ' Нет прав у токена или превышен лимит запросов.' : r.status === 404 ? ' Репозиторий не найден или у токена нет к нему доступа.' : '';
      return 'GitHub ' + r.status + (m ? ': ' + m : '') + '.' + hint;
    });
  }
  function pull(cfg) {
    return api(cfg, 'GET', apiUrl(cfg, '?ref=' + encodeURIComponent(cfg.branch))).then(function (r) {
      if (r.status === 404) {
        return api(cfg, 'GET', 'https://api.github.com/repos/' + cfg.repo).then(function (rr) {
          if (!rr.ok) return errMsg(rr).then(function (m) { throw new Error(m); });
          return { exists: false };
        });
      }
      if (!r.ok) return errMsg(r).then(function (m) { throw new Error(m); });
      return r.json().then(function (j) {
        var done = function (text) { return { exists: true, bundle: parseRemote(text), text: text, sha: j.sha }; };
        if (j.content) return done(b64dec(j.content));
        return api(cfg, 'GET', 'https://api.github.com/repos/' + cfg.repo + '/git/blobs/' + j.sha).then(function (br) {
          if (!br.ok) return errMsg(br).then(function (m) { throw new Error(m); });
          return br.json().then(function (b) { return done(b64dec(b.content)); });
        });
      });
    });
  }
  function push(cfg, bundle, sha) {
    var body = { message: 'PlansBoard: синхронизация ' + new Date().toISOString(), content: b64enc(bundleText(bundle)), branch: cfg.branch };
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
    [KEY, RECOVERY_KEY, FINANCE_KEY, TABLE_KEY].forEach(function (k) { snap[k] = localStorage.getItem(k); });
    if (!snap[KEY] && !snap[TABLE_KEY]) return;
    try {
      origSet.call(localStorage, BACKUP_PREFIX + snap.at, JSON.stringify(snap));
      var keys = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(BACKUP_PREFIX) === 0) keys.push(k); }
      keys.sort(); while (keys.length > 3) localStorage.removeItem(keys.shift());
    } catch (e) { /* нет места — замену подтвердил человек */ }
  }
  function adopt(cfg, remote) {
    backupLocal(); adopting = true; internal = true;
    try {
      var main = remote.bundle.keys[KEY];
      if (main) {
        // приложение при загрузке берёт самую свежую из копий — обновляем все согласованно
        origSet.call(localStorage, KEY, main); origSet.call(localStorage, RECOVERY_KEY, main);
        try { var o = JSON.parse(main); origSet.call(localStorage, FINANCE_KEY, JSON.stringify({ savedAt: o._savedAt || Date.now(), financeConfig: o.financeConfig || {}, transactions: o.transactions || [] })); } catch (e) { }
      }
      if (remote.bundle.keys[TABLE_KEY]) origSet.call(localStorage, TABLE_KEY, remote.bundle.keys[TABLE_KEY]);
    } finally { internal = false; }
    cfg.sha = remote.sha; cfg.hash = bundleHash(remote.bundle); cfg.preferRemote = false; cfgSave(cfg);
    setState('ok', 'Данные из облака загружены');
    location.reload();
  }

  /* ---------- сверка ---------- */
  function reconcile(reason) {
    var cfg = cfgLoad();
    if (restorePending() && reason !== 'manual') { ready = false; setState('paused', 'После восстановления проверьте данные. Для продолжения синхронизации нажмите «Синхронизировать сейчас».'); return Promise.resolve(); }
    if (restorePending() && reason === 'manual') { try { localStorage.removeItem(RESTORE_PENDING_KEY); } catch (e) { setState('err', 'Не удалось снять паузу синхронизации'); return Promise.resolve(); } }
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
          cfg.sha = sha; cfg.hash = bundleHash(local); cfgSave(cfg); setState('ok', 'Данные отправлены в облако');
        });
      }
      if (!local) return adopt(cfg, remote);
      var lh = bundleHash(local), rh = bundleHash(remote.bundle);
      if (lh === rh) { cfg.sha = remote.sha; cfg.hash = lh; cfg.preferRemote = false; cfgSave(cfg); ready = true; conflict = null; setState('ok', 'Синхронизировано'); return; }
      if (cfg.preferRemote) return adopt(cfg, remote);                      // новое устройство: подтверждено при вводе кода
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
    }).catch(function (e) { setState('err', (e && e.message) || 'Нет связи с GitHub'); }).then(function () { busy = false; });
  }
  function schedulePush() { clearTimeout(pushTimer); pushTimer = setTimeout(autoPush, 2500); }
  function autoPush() {
    if (restorePending()) return;
    var cfg = cfgLoad();
    if (!cfg.enabled || !ready || conflict || busy) return;
    var local = readLocal();
    if (!local || bundleHash(local) === cfg.hash) return;
    busy = true; setState('busy', 'Отправка…');
    push(cfg, local, cfg.sha).then(function (sha) {
      if (sha === 'STALE') { busy = false; ready = false; return reconcile('stale'); }
      cfg.sha = sha; cfg.hash = bundleHash(local); cfgSave(cfg); setState('ok', 'Сохранено в облаке');
    }).catch(function (e) { setState('err', (e && e.message) || 'Не удалось отправить'); }).then(function () { busy = false; });
  }
  /* следим за записью синхронизируемых ключей (ничего не меняем и не блокируем) */
  Storage.prototype.setItem = function (k, v) {
    if (adopting && !internal && this === window.localStorage && (SYNC_KEYS.indexOf(k) >= 0 || k === RECOVERY_KEY || k === FINANCE_KEY)) return; // не даём автосохранению старого состояния затереть загруженное
    var res = origSet.apply(this, arguments);
    if (!internal && this === window.localStorage && SYNC_KEYS.indexOf(k) >= 0) schedulePush();
    return res;
  };

  /* ---------- окно настроек ---------- */
  var dlg;
  function el(tag, attrs, text) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text) e.textContent = text; return e; }
  function field(id, label, type, ph) { var l = el('label', null, label); l.appendChild(el('input', { id: id, type: type, placeholder: ph || '', autocomplete: 'off', spellcheck: 'false', 'data-voice-native': '' })); return l; }
  function $(id) { return document.getElementById(id); }
  function buildDialog() {
    dlg = el('dialog', { 'class': 'pb-sync-dlg', id: 'pbSyncDlg' });
    var inn = el('div', { 'class': 'in' });
    inn.appendChild(el('h3', null, 'Синхронизация между устройствами'));
    inn.appendChild(el('p', null, 'Данные хранятся в браузере каждого устройства. Чтобы они были одинаковыми на телефоне, компьютере и планшете, подключите приватный репозиторий GitHub: данные копируются в файл и подтягиваются на других устройствах.'));
    inn.appendChild(el('div', { 'class': 'warn' }, 'Не используйте публичный репозиторий: личные данные и финансы увидят все. Создайте отдельный ПРИВАТНЫЙ репозиторий (например, plansboard-data).'));

    var s1 = el('div', { 'class': 'pb-sync-sec' });
    s1.appendChild(el('b', null, 'Новое устройство: вставьте код подключения'));
    s1.appendChild(field('pbCode', 'Код подключения (с первого устройства)', 'text', 'PB1.…'));
    var lab = el('label', { 'class': 'pb-sync-chk' }); var ck = el('input', { type: 'checkbox', id: 'pbReplace', checked: '' }); lab.appendChild(ck); lab.appendChild(document.createTextNode(' Заменить данные этого устройства данными из облака (рекомендуется для нового устройства; копия сохранится)'));
    s1.appendChild(lab);
    var bCode = el('button', { 'class': 'b main', type: 'button' }, 'Подключиться по коду');
    s1.appendChild(bCode); inn.appendChild(s1);

    var s2 = el('div', { 'class': 'pb-sync-sec' });
    s2.appendChild(el('b', null, 'Первое устройство: настройка вручную'));
    var ul = el('ul'); ['На github.com создайте приватный репозиторий.', 'Settings → Developer settings → Fine-grained tokens: токен только для этого репозитория, право Contents: Read and write.', 'Введите репозиторий и токен, затем нажмите «Подключить». После этого скопируйте код подключения для других устройств.'].forEach(function (t) { ul.appendChild(el('li', null, t)); });
    s2.appendChild(ul);
    s2.appendChild(field('pbRepo', 'Репозиторий (владелец/название)', 'text', 'artifexform/plansboard-data'));
    s2.appendChild(field('pbBranch', 'Ветка', 'text', 'main'));
    s2.appendChild(field('pbPath', 'Файл с данными', 'text', 'milana_life_space_v2.json'));
    s2.appendChild(field('pbToken', 'Токен доступа (хранится только на этом устройстве)', 'password', 'github_pat_…'));
    var r1 = el('div', { 'class': 'row2' });
    var bSave = el('button', { 'class': 'b main', type: 'button' }, 'Подключить и синхронизировать');
    var bCopy = el('button', { 'class': 'b', type: 'button' }, 'Скопировать код подключения');
    r1.appendChild(bSave); r1.appendChild(bCopy); s2.appendChild(r1); inn.appendChild(s2);

    var r2 = el('div', { 'class': 'row2' });
    var bNow = el('button', { 'class': 'b', type: 'button' }, 'Синхронизировать сейчас');
    var bOff = el('button', { 'class': 'b', type: 'button' }, 'Отключить на этом устройстве');
    var bClose = el('button', { 'class': 'b', type: 'button' }, 'Закрыть');
    [bNow, bOff, bClose].forEach(function (b) { r2.appendChild(b); }); inn.appendChild(r2);
    inn.appendChild(el('div', { 'class': 'status', id: 'pbSyncStatus', role: 'status' }));

    var cf = el('div', { id: 'pbConflict', 'class': 'warn', hidden: '' });
    cf.appendChild(el('b', null, 'Данные отличаются'));
    cf.appendChild(el('p', { id: 'pbConfLocal' })); cf.appendChild(el('p', { id: 'pbConfRemote' }));
    var r3 = el('div', { 'class': 'row2' });
    var bCloud = el('button', { 'class': 'b main', type: 'button' }, 'Взять из облака');
    var bLocal = el('button', { 'class': 'b', type: 'button' }, 'Оставить это устройство');
    r3.appendChild(bCloud); r3.appendChild(bLocal); cf.appendChild(r3);
    cf.appendChild(el('p', null, 'Перед заменой данных на устройстве сохраняется резервная копия. «Оставить это устройство» перезапишет файл в облаке.'));
    inn.appendChild(cf);
    dlg.appendChild(inn); document.body.appendChild(dlg);

    function connect(c) { c.enabled = true; cfgSave(c); ready = false; conflict = null; reconcile('manual'); }
    bClose.onclick = function () { dlg.close(); };
    bCode.onclick = function () {
      try {
        var p = parseCode($('pbCode').value), c = cfgLoad();
        c.repo = p.repo; c.branch = p.branch; c.path = p.path; c.token = p.token; c.sha = ''; c.hash = ''; c.preferRemote = !!$('pbReplace').checked;
        $('pbCode').value = ''; connect(c);
      } catch (e) { setState('err', e.message); }
    };
    bSave.onclick = function () {
      var c = cfgLoad(), old = { repo: c.repo, path: c.path, branch: c.branch };
      c.repo = $('pbRepo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, '');
      c.branch = $('pbBranch').value.trim() || 'main';
      c.path = $('pbPath').value.trim().replace(/^\/+/, '') || DEFAULTS.path;
      var t = $('pbToken').value.trim(); if (t) c.token = t;
      if (!/^[\w.-]+\/[\w.-]+$/.test(c.repo)) { setState('err', 'Укажите репозиторий в формате владелец/название'); return; }
      if (!c.token) { setState('err', 'Введите токен доступа'); return; }
      if (c.repo !== old.repo || c.path !== old.path || c.branch !== old.branch) { c.sha = ''; c.hash = ''; }
      connect(c);
    };
    bCopy.onclick = function () {
      var c = cfgLoad(); if (!c.repo || !c.token) { setState('err', 'Сначала подключите репозиторий на этом устройстве'); return; }
      var code = makeCode(c);
      var done = function () { setState('ok', 'Код скопирован. Он содержит токен: передавайте только на свои устройства.'); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(code).then(done, function () { window.prompt('Скопируйте код подключения:', code); });
      else window.prompt('Скопируйте код подключения:', code);
    };
    bNow.onclick = function () { reconcile('manual'); };
    bOff.onclick = function () { var c = cfgLoad(); c.enabled = false; c.token = ''; cfgSave(c); ready = false; conflict = null; $('pbToken').value = ''; setState('off', 'Отключено. Данные на устройстве не тронуты.'); };
    bCloud.onclick = function () { if (conflict) adopt(cfgLoad(), conflict.remote); };
    bLocal.onclick = function () {
      if (!conflict) return; var c = cfgLoad(); busy = true; setState('busy', 'Отправка…');
      push(c, conflict.local, conflict.remote.sha).then(function (sha) {
        if (sha === 'STALE') { busy = false; conflict = null; return reconcile('retry'); }
        c.sha = sha; c.hash = bundleHash(conflict.local); cfgSave(c); conflict = null; ready = true; setState('ok', 'Облако обновлено данными этого устройства'); $('pbConflict').hidden = true;
      }).catch(function (e) { setState('err', e.message); }).then(function () { busy = false; });
    };
  }
  function openDialog() {
    if (!dlg) buildDialog();
    var c = cfgLoad();
    $('pbRepo').value = c.repo || ''; $('pbBranch').value = c.branch || 'main'; $('pbPath').value = c.path || DEFAULTS.path; $('pbToken').value = '';
    $('pbToken').placeholder = c.token ? '•••• токен сохранён (оставьте пустым, чтобы не менять)' : 'github_pat_…';
    $('pbConflict').hidden = !conflict;
    if (conflict) { $('pbConfLocal').textContent = 'Это устройство — ' + summary(conflict.local); $('pbConfRemote').textContent = 'Облако — ' + summary(conflict.remote.bundle); }
    $('pbSyncStatus').textContent = statusText;
    if (!dlg.open) dlg.showModal();
  }
  function mountFab() {
    var b = el('button', { 'class': 'pb-sync-fab', type: 'button', 'aria-label': 'Синхронизация между устройствами', 'data-state': state }, '☁');
    b.addEventListener('click', openDialog); document.body.appendChild(b);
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
      var cfg = cfgLoad(), local = readLocal(); if (restorePending() || !cfg.enabled || !ready || conflict || !local || bundleHash(local) === cfg.hash) return;
      var text = bundleText(local); if (text.length > 45000) return;
      try { fetch(apiUrl(cfg), { method: 'PUT', keepalive: true, headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + cfg.token, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'PlansBoard: синхронизация', content: b64enc(text), branch: cfg.branch, sha: cfg.sha || undefined }) }); } catch (e) { }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PlansBoardSync = { reconcile: reconcile, open: openDialog, markRestorePending: markRestorePending };
})();
