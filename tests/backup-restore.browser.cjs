const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = process.cwd();
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server = http.createServer((req,res)=>{
 const pathname = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
 const file = path.join(root, pathname === '/' ? 'tests/browser-fixture.html' : pathname.slice(1));
 if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
 res.writeHead(200, {'content-type':mime[path.extname(file)]||'application/octet-stream'}); fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve));
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({acceptDownloads:true});
  await page.goto('http://127.0.0.1:4173/');
  const legacyOne=path.join(root,'tests','legacy-import-one.json');
  const legacyTwo=path.join(root,'tests','legacy-import-two.json');
  fs.writeFileSync(legacyOne,JSON.stringify({marker:'first'}));
  fs.writeFileSync(legacyTwo,JSON.stringify({marker:'second'}));
  await page.locator('#fileInput').setInputFiles(legacyOne);
  await page.waitForFunction(()=>window.__legacyImportCount===1);
  assert.equal(await page.evaluate(()=>typeof document.getElementById('fileInput').onchange),'function','legacy import handler remains installed after first import');
  await page.locator('#fileInput').setInputFiles(legacyTwo);
  await page.waitForFunction(()=>window.__legacyImportCount===2);
  assert.equal(await page.evaluate(()=>localStorage.getItem('legacy_import_marker')),'second','a second legacy import is processed');
  assert.equal(await page.evaluate(()=>typeof document.getElementById('fileInput').onchange),'function','legacy import handler remains installed after repeated imports');
  await page.evaluate(()=>{
   localStorage.setItem('milana_life_space_v2',JSON.stringify({tasks:[{id:'keep-me'}],financeConfig:{openingBalance:100}}));
   localStorage.setItem('plansboard_sync_v1','browser-secret');
  });
  const migrationPath=path.join(root,'tests','legacy-finance-migration.json');
  fs.writeFileSync(migrationPath,JSON.stringify({type:'LIFE_SPACE_FINANCE_MIGRATION_V1',financeConfig:{yearlyBalances:{'2025':{openingBalance:900,income:1200,expense:300}}}}));
  await page.locator('#fileInput').setInputFiles(migrationPath);
  await page.waitForFunction(()=>window.__legacyImportCount===3);
  const migrated=await page.evaluate(()=>JSON.parse(localStorage.getItem('milana_life_space_v2')));
  assert.equal(migrated.tasks[0].id,'keep-me','legacy finance migration preserves unrelated LIFE SPACE records');
  assert.equal(migrated.financeConfig.yearlyBalances['2025'].openingBalance,900,'legacy finance migration restores historical balance');
  assert.equal(await page.evaluate(()=>localStorage.getItem('plansboard_sync_restore_pending_v1')),'1','legacy finance migration pauses cloud sync after synced state changes');
  assert.equal(await page.evaluate(()=>Number(sessionStorage.getItem('restorePauseCalls'))),1,'legacy finance migration requests one sync pause');
  const snapshots=await page.evaluate(async()=>{
   const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('life-space-protection-v1');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   const rows=await new Promise((resolve,reject)=>{const r=db.transaction('snapshots').objectStore('snapshots').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});db.close();return rows;
  });
  assert.ok(snapshots.some(row=>row.reason==='before-legacy-import'),'legacy finance migration creates a safety snapshot before import');
  await page.evaluate(()=>sessionStorage.setItem('restorePauseCalls','0'));
  await page.evaluate(async()=>{
   localStorage.clear();
   localStorage.setItem('milana_life_space_v2',JSON.stringify({tasks:[{id:'browser-task',title:'Изолированная задача'}]}));
   localStorage.setItem('plansboard_finance_table_v1',JSON.stringify({version:1,years:[2026],expense:[{id:'e1',cat:'Тестовый расход',cells:{2026:{m:Array(12).fill(0),a:150}}}],income:[{id:'i1',cat:'Тестовый доход',cells:{2026:{m:Array(12).fill(0),a:500}}}],savings:[],notes:[]}));
   localStorage.setItem('plansboard_sync_v1','browser-secret');
   const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('milana-life-space-activity-files-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('files',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put({id:'browser-attachment',name:'browser.txt',type:'text/plain',blob:new Blob(['browser attachment'])});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close();
  });
  const [download] = await Promise.all([page.waitForEvent('download'),page.click('#exportBtn')]);
  const downloadPath=await download.path(); assert.ok(downloadPath,'browser export downloaded file');
  const backup=JSON.parse(fs.readFileSync(downloadPath,'utf8'));
  assert.equal(backup.format,'LIFE_SPACE_FULL_BACKUP_V2');
  assert.equal(backup.activityFiles.length,1);
  assert.equal(Object.hasOwn(backup.localStorage,'plansboard_sync_v1'),false);
  await page.evaluate(()=>{
   localStorage.setItem('milana_life_space_v2','changed');
   localStorage.setItem('plansboard_finance_table_v1','changed');
   localStorage.setItem('unrelated_extra_key','remove');
  });
  const backupPath=path.join(root,'tests','browser-temp-backup.json'); fs.writeFileSync(backupPath,JSON.stringify(backup));
  page.once('dialog',d=>d.accept());
  await Promise.all([
   page.waitForNavigation(),
   page.locator('#fileInput').setInputFiles(backupPath)
  ]);
  await page.waitForFunction(()=>localStorage.getItem('milana_life_space_v2')?.includes('browser-task'));
  assert.ok(await page.evaluate(()=>localStorage.getItem('plansboard_finance_table_v1')?.includes('Тестовый доход')));
  assert.equal(await page.evaluate(()=>localStorage.getItem('unrelated_extra_key')),null);
  assert.equal(await page.evaluate(()=>localStorage.getItem('plansboard_sync_v1')),'browser-secret');
  assert.equal(await page.evaluate(()=>localStorage.getItem('plansboard_sync_restore_pending_v1')),'1','restore pauses cloud sync before reload');
  assert.equal(await page.evaluate(()=>Number(sessionStorage.getItem('restorePauseCalls'))),1,'restore asks sync module to pause exactly once');
  const attachment=await page.evaluate(async()=>{
   const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('milana-life-space-activity-files-v1');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   const row=await new Promise((resolve,reject)=>{const r=db.transaction('files').objectStore('files').get('browser-attachment');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});db.close();return row?await row.blob.text():null;
  });
  assert.equal(attachment,'browser attachment');
  await page.evaluate(()=>{localStorage.setItem('plansboard_finance_table_v1','{broken finance');});
  await page.reload();
  await page.evaluate(()=>window.PlansBoardFinance.open());
  assert.equal(await page.locator('.pb-fin-corruption-warning').count(),1);
  assert.equal(await page.evaluate(()=>localStorage.getItem('plansboard_finance_table_v1')),'{broken finance');
  assert.equal(await page.locator('.pb-fin-readonly').count(),1);
  const malformedFinance='{"version":1,"years":[2026],"expense":[{"cat":"Повреждённая строка","cells":{"2026":{"m":null,"a":0}}}],"income":[]}';
  await page.evaluate(raw=>localStorage.setItem('plansboard_finance_table_v1',raw),malformedFinance);
  await page.reload();
  await page.evaluate(()=>window.PlansBoardFinance.open());
  assert.equal(await page.locator('.pb-fin-corruption-warning').count(),1,'nested malformed month data is rejected');
  assert.equal(await page.evaluate(()=>localStorage.getItem('plansboard_finance_table_v1')),malformedFinance,'nested malformed finance raw value is preserved');
  const malformedSavings=JSON.stringify({version:1,years:[2026],expense:[],income:[],savings:[{id:'jar-bad',name:'Копилка',target:100,saved:'не сумма'}]});
  await page.evaluate(raw=>localStorage.setItem('plansboard_finance_table_v1',raw),malformedSavings);
  await page.reload();
  await page.evaluate(()=>window.PlansBoardFinance.open());
  assert.equal(await page.locator('.pb-fin-corruption-warning').count(),1,'malformed savings records are rejected');
  assert.equal(await page.evaluate(()=>localStorage.getItem('plansboard_finance_table_v1')),malformedSavings,'malformed savings raw value is preserved');
  await page.addInitScript(()=>{
   const original=Storage.prototype.getItem;
   Storage.prototype.__pbOriginalGetItem=original;
   Storage.prototype.getItem=function(key){
    if(key==='plansboard_finance_table_v1')throw new Error('simulated storage access denial');
    return original.call(this,key);
   };
  });
  const pageErrors=[];
  page.on('pageerror',error=>pageErrors.push(error.message));
  await page.reload();
  await page.evaluate(()=>window.PlansBoardFinance.open());
  assert.equal(await page.locator('.pb-fin-corruption-warning').count(),1,'storage access errors produce a finance warning');
  assert.equal(await page.locator('.pb-fin-readonly').count(),1,'finance becomes read-only when storage access fails');
  assert.equal(await page.evaluate(()=>Storage.prototype.__pbOriginalGetItem.call(localStorage,'plansboard_finance_table_v1')),malformedSavings,'storage access failure does not overwrite inaccessible data');
  assert.equal(pageErrors.length,0,'finance open does not crash after storage access failure');
  console.log('PASS: Chromium export/restore, attachments, secret preservation, malformed finance rows/cells/savings, and storage-access failure protection');
 } finally { await browser.close(); server.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});