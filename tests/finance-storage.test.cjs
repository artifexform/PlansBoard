const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('finance-table.js', 'utf8');
const key = 'plansboard_finance_table_v1';
const seed = {years: [2026], income: [], expense: []};

function start(raw) {
  const values = new Map(raw == null ? [] : [[key, raw]]);
  const localStorage = {
    getItem: k => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, String(v))
  };
  const window = {PB_FINANCE_SEED: seed};
  const document = {readyState: 'loading', addEventListener() {}};
  vm.runInNewContext(source, {window, document, localStorage});
  return {values, read: () => JSON.parse(JSON.stringify(window.PlansBoardFinance.data))};
}

const valid = {
  version: 1, years: [2025, 2026],
  income: [{id: 'i1', cat: 'Test income', note: 'saved note', hidden: true,
    cells: {2025: {m: Array(12).fill(1), a: 10}, 2026: {m: Array(12).fill(2), a: 100}}}],
  expense: [{id: 'e1', cat: 'Test expense', note: '', hidden: false,
    cells: {2026: {m: Array(12).fill(3), a: 0}}}],
  savings: [{id: 'jar', name: 'Test savings', target: 200, saved: 50}],
  notes: []
};
const saved = JSON.stringify(valid);
let app = start(saved);
assert.deepEqual(app.read(), valid, 'valid saved years, notes, hidden categories and savings survive reload');
assert.equal(app.values.get(key), saved, 'opening does not overwrite existing data');
assert.equal(app.values.size, 1, 'valid data is not falsely marked corrupt');
app = start(app.values.get(key));
assert.deepEqual(app.read(), valid, 'second page load still reads the same financial data');

for (const bad of ['{broken', JSON.stringify({...valid, income: [{...valid.income[0], cells: {'wrong': {m: Array(12).fill(0), a: 0}}}]})]) {
  const broken = start(bad);
  broken.read();
  assert.equal(broken.values.get(key), bad, 'corrupt original is preserved');
  assert.ok([...broken.values.keys()].some(k => k.startsWith('plansboard_finance_table_backup_corrupt-')), 'corrupt input is backed up');
}

console.log('PASS: valid finance data survives reload; corrupt input is preserved and backed up.');
