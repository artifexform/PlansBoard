/*
 * PlansBoard · недельный прогноз погоды (Open-Meteo, без ключа).
 * Заменяет встроенную страницу Gismeteo в окне погоды: данные запрашиваются прямо из API.
 * Диалог #headerWeatherDialog и кнопка #smartWeatherOpen берутся из index.html; если диалога нет — создаётся свой.
 */
(function () {
  'use strict';
  var LAT = 43.1155, LON = 131.8855, TZ = 'Asia/Vladivostok', CITY = 'Владивосток';
  var CACHE = 'pb_week_forecast_v1', TTL = 20 * 60 * 1000;
  var WX = { 0: ['☀️', 'Ясно'], 1: ['🌤️', 'Малооблачно'], 2: ['⛅', 'Облачно'], 3: ['☁️', 'Пасмурно'], 45: ['🌫️', 'Туман'], 48: ['🌫️', 'Изморозь'], 51: ['🌦️', 'Морось'], 53: ['🌦️', 'Морось'], 55: ['🌧️', 'Сильная морось'], 56: ['🌧️', 'Ледяная морось'], 57: ['🌧️', 'Ледяная морось'], 61: ['🌧️', 'Дождь'], 63: ['🌧️', 'Дождь'], 65: ['🌧️', 'Сильный дождь'], 66: ['🌧️', 'Ледяной дождь'], 67: ['🌧️', 'Ледяной дождь'], 71: ['🌨️', 'Снег'], 73: ['🌨️', 'Снег'], 75: ['❄️', 'Сильный снег'], 77: ['🌨️', 'Снежная крупа'], 80: ['🌦️', 'Ливень'], 81: ['🌧️', 'Ливень'], 82: ['⛈️', 'Сильный ливень'], 85: ['🌨️', 'Снегопад'], 86: ['❄️', 'Сильный снегопад'], 95: ['⛈️', 'Гроза'], 96: ['⛈️', 'Гроза с градом'], 99: ['⛈️', 'Гроза с градом'] };
  var host = null, dlg = null, own = false, inflight = null;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var sign = function (n) { n = Math.round(n); return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + '°'; };

  function url() {
    return 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max' +
      '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&wind_speed_unit=ms&timezone=' + encodeURIComponent(TZ) + '&forecast_days=7';
  }
  function fetchWeek(force) {
    if (!force) { try { var c = JSON.parse(sessionStorage.getItem(CACHE) || 'null'); if (c && Date.now() - c.at < TTL) return Promise.resolve(c.data); } catch (e) { } }
    if (inflight) return inflight;
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    inflight = fetch(url(), ctl ? { signal: ctl.signal } : undefined).then(function (r) {
      if (!r.ok) throw new Error('Open-Meteo: ошибка ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || !j.daily || !Array.isArray(j.daily.time) || !j.daily.time.length) throw new Error('Open-Meteo вернул неполные данные');
      try { sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), data: j })); } catch (e) { }
      return j;
    }).then(function (j) { clearTimeout(to); inflight = null; return j; }, function (e) { clearTimeout(to); inflight = null; throw e; });
    return inflight;
  }
  function render(j) {
    var d = j.daily, today = new Date().toLocaleDateString('sv-SE', { timeZone: TZ });
    var tmin = Math.min.apply(null, d.temperature_2m_min), tmax = Math.max.apply(null, d.temperature_2m_max), span = Math.max(1, tmax - tmin);
    var cur = j.current ? '<div class="pb-wk-now"><span class="pb-wk-ico">' + (WX[j.current.weather_code] || ['☁️'])[0] + '</span><div><b>' + sign(j.current.temperature_2m) + '</b><small>' + esc((WX[j.current.weather_code] || ['', 'Сейчас'])[1]) + ' · ощущается ' + sign(j.current.apparent_temperature) + ' · ветер ' + Math.round(j.current.wind_speed_10m) + ' м/с</small></div></div>' : '';
    var rows = d.time.map(function (iso, i) {
      var dt = new Date(iso + 'T12:00:00'), w = WX[d.weather_code[i]] || ['☁️', '—'];
      var lo = d.temperature_2m_min[i], hi = d.temperature_2m_max[i];
      var left = (lo - tmin) / span * 100, width = Math.max(6, (hi - lo) / span * 100);
      var pp = d.precipitation_probability_max ? d.precipitation_probability_max[i] : null, ps = d.precipitation_sum ? d.precipitation_sum[i] : 0;
      return '<li class="pb-wk-row' + (iso === today ? ' today' : '') + '">' +
        '<div class="pb-wk-day"><b>' + (iso === today ? 'Сегодня' : dt.toLocaleDateString('ru-RU', { weekday: 'short' })) + '</b><small>' + dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) + '</small></div>' +
        '<div class="pb-wk-ico" title="' + esc(w[1]) + '">' + w[0] + '</div>' +
        '<div class="pb-wk-txt">' + esc(w[1]) + '<small>' + (pp != null ? 'осадки ' + pp + '%' : '') + (ps > 0 ? ' · ' + (Math.round(ps * 10) / 10) + ' мм' : '') + ' · ветер до ' + Math.round(d.wind_speed_10m_max[i]) + ' м/с</small></div>' +
        '<div class="pb-wk-temp"><span>' + sign(lo) + '</span><i class="pb-wk-bar"><em style="left:' + left + '%;width:' + width + '%"></em></i><span>' + sign(hi) + '</span></div></li>';
    }).join('');
    host.innerHTML = cur + '<ul class="pb-wk-list">' + rows + '</ul><p class="pb-wk-src">' + CITY + ' · Open-Meteo · обновлено ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) + ' <button type="button" class="pb-link" data-wk="refresh">Обновить</button></p>';
  }
  function showError(msg) {
    host.innerHTML = '<div class="pb-wk-err"><b>Не удалось загрузить прогноз</b><p>' + esc(msg || 'Нет связи с сервисом погоды.') + '</p><button type="button" class="pb-btn" data-wk="refresh">Повторить</button></div>';
  }
  function load(force) {
    if (!host) return;
    host.innerHTML = '<div class="pb-wk-load">Загружаю прогноз на 7 дней…</div>';
    fetchWeek(force).then(render, function (e) { showError(e && e.message); });
  }
  function ownDialog() {
    var d = document.createElement('dialog'); d.id = 'pbWeatherDlg'; d.className = 'pb-dlg pb-wk-dlg';
    d.innerHTML = '<div class="pb-fin-in"><div class="pb-dlg-top"><div><div class="pb-eyebrow">ПРОГНОЗ НА 7 ДНЕЙ</div><h2>Погода во Владивостоке</h2></div><button type="button" class="pb-sq" data-wk="close" aria-label="Закрыть">×</button></div><div id="pbWeekForecast"></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    return d;
  }
  function start() {
    dlg = document.getElementById('headerWeatherDialog');
    var btn = document.getElementById('smartWeatherOpen');
    if (dlg) {
      [].forEach.call(dlg.querySelectorAll('iframe'), function (f) { f.remove(); });
      [].forEach.call(dlg.querySelectorAll('p'), function (p) { if (/gismeteo/i.test(p.textContent)) p.remove(); });
      host = dlg.querySelector('#pbWeekForecast');
      if (!host) { host = document.createElement('div'); host.id = 'pbWeekForecast'; var top = dlg.querySelector('.header-dialog-top'); if (top && top.parentNode) top.parentNode.insertBefore(host, top.nextSibling); else dlg.appendChild(host); }
      var act = dlg.querySelector('.header-dialog-actions'); if (act) act.remove();   // ссылка на стороннюю страницу больше не нужна
    } else { own = true; dlg = ownDialog(); host = dlg.querySelector('#pbWeekForecast'); }
    host.classList.add('pb-wk');
    if (btn) {
      if (own) btn.addEventListener('click', function (e) { e.stopImmediatePropagation(); e.preventDefault(); dlg.showModal(); load(false); }, true);
      else btn.addEventListener('click', function () { load(false); });
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-wk]'); if (!b) return;
      if (b.dataset.wk === 'refresh') load(true); else if (b.dataset.wk === 'close') dlg.close();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PlansBoardWeather = { load: load, fetchWeek: fetchWeek };
})();
