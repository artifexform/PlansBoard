import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('app.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const serviceWorker = fs.readFileSync('sw.js', 'utf8');
const diagnostic = fs.readFileSync('diagnostic.html', 'utf8');
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));

const ids = [...html.matchAll(/id="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'HTML must not contain duplicate IDs');

const navPages = [...html.matchAll(/data-page="([^"]+)"/g)].map(match => match[1]);
const expectedNav = ['overview','map','calendar','finance','notes','journal','about'];
assert.deepEqual(navPages, expectedNav, 'Primary navigation must match current app destinations');
for (const page of expectedNav) {
  assert.ok(html.includes('id="page-' + page + '"'), 'Navigation page missing: ' + page);
}

for (const id of ['page-overview','page-tasks','page-calendar','page-finance','page-map','lifeMapWheel','lifeMapAreas','mindMapBranches','wheelPanel']) {
  assert.ok(html.includes('id="' + id + '"'), 'Required application section/control missing: ' + id);
}
for (const token of ['function renderMindMap()', 'function renderTasks()', 'function collectTaskHubItems(', 'function renderOverview()', 'function taskRelationForRef(']) {
  assert.ok(js.includes(token), 'Core application behavior missing: ' + token);
}
assert.ok(css.includes('.life-map-layout{') && css.includes('.life-map-wheel-wrap{') && css.includes('.life-area-goal-tasks{'), 'Life map and goal styles missing');
assert.ok(css.includes('LIFE MAP — compact layout') && css.includes('.life-area-goal-tasks{max-height:190px;overflow-y:auto'), 'Compact goal-list overrides must be present');
assert.ok(html.includes('style.css?v=life-20261203-lifeplan-spheres-finance3'), 'HTML must request the refreshed compact stylesheet');
assert.ok(html.includes('app.js?v=life-20261203-lifeplan-spheres-finance3'), 'HTML must request the current app script version');
assert.ok(html.includes("navigator.serviceWorker.register('./sw.js?v=life-20261203-lifeplan-spheres-finance3'") && html.includes('registration.update()'), 'HTML must register and force-update the current service worker');
assert.ok(serviceWorker.includes("const CACHE_NAME = 'life-os-v1014'"), 'Service worker cache must be refreshed');
assert.ok(serviceWorker.includes("style.css?v=life-20261203-lifeplan-spheres-finance3") && serviceWorker.includes("app.js?v=life-20261203-lifeplan-spheres-finance3"), 'Service worker must precache the current versioned assets');
assert.ok(diagnostic.includes('КОМПАКТНАЯ ВЕРСИЯ ПОДТВЕРЖДЕНА!') && diagnostic.includes("fetch('./index.html?") && diagnostic.includes("fetch('./style.css?v=life-20261203-lifeplan-spheres-finance3"), 'Diagnostic page must verify the published HTML and app script');
assert.equal(manifest.short_name, 'Навигатор', 'PWA manifest must use the Russian app name');
assert.ok(!/Владивосток|@milana|159 см/.test(html + js), 'Public source contains personal profile or location data');
assert.ok(!js.includes('679611'), 'Public source contains a personal financial balance');

console.log('LIFE SPACE structural smoke checks passed.');
