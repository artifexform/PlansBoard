const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));

const htmlAssets = [...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)]
  .map(match => match[1])
  .filter(asset => !/^https?:/.test(asset) && !asset.startsWith('//'))
  .map(asset => asset.startsWith('./') ? asset : './' + asset);

const swAssets = [...sw.matchAll(/['"](\.\/?[^'"]+\.(?:js|css)(?:\?[^'"]*)?)['"]/g)]
  .map(match => match[1]);

for (const asset of htmlAssets) {
  assert.ok(swAssets.includes(asset), `Service Worker precache must use the exact index.html asset URL: ${asset}`);
}

assert.match(sw, /const CACHE_NAME = ['"]life-os-v1282['"]/);
assert.match(sw, /data-protection\.js\?v=backup-v2-20261214/);
assert.match(sw, /pb-addons\.css\?v=finance-model-preserved-20261214/);
assert.doesNotMatch(sw, /pb-addons\.css\?v=unified-close-20261214/);
assert.match(sw, /await cache\.addAll\(CORE_ASSETS\)/);
assert.match(sw, /Promise\.allSettled\(OPTIONAL_ASSETS\.map\(asset => cache\.add\(asset\)\)\)/);
assert.match(sw, /url\.pathname\.endsWith\('\/data-protection\.js'\)/);

console.log(`PASS: Service Worker precache matches all ${htmlAssets.length} local CSS/JS URLs in index.html; core and optional cache policies verified.`);
