import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('app.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], 'HTML must not contain duplicate IDs');

const pages = new Set([...html.matchAll(/<section\b[^>]*class="page[^"]*"[^>]*\bid="page-([^"]+)"/g)].map(match => match[1]));
const navPages = [...html.matchAll(/\bdata-page="([^"]+)"/g)].map(match => match[1]);
for (const page of navPages) assert.ok(pages.has(page), 'Navigation points to missing page: ' + page);

for (const id of ['page-overview','page-tasks','page-calendar','page-finance','page-map']) {
  assert.ok(html.includes('id="' + id + '"'), 'Required page missing: ' + id);
}
for (const id of ['taskHubForm','taskHubInput','taskHubList','taskHubSearch','taskHubSummary']) {
  assert.ok(html.includes('id="' + id + '"'), 'Task hub control missing: ' + id);
}
for (const token of ['function collectTaskHubItems()', 'function renderTasks()', "taskHubFilter='active'", "renderTasks();renderOverview()"]) {
  assert.ok(js.includes(token), 'Task hub implementation missing: ' + token);
}
assert.ok(js.includes("document.getElementById('taskHubList')?.addEventListener('change'"), 'Task completion handler missing');
assert.ok(css.includes('.task-hub-row') && css.includes('@media(max-width:620px)'), 'Responsive task hub styles missing');
assert.ok(html.includes('<script src="app.js" defer></script>'), 'App script must load after document parsing');

console.log('LIFE SPACE structural smoke checks passed.');
