const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
require('fake-indexeddb/auto');

// Cloud sync must not silently publish restored data; resuming is an explicit manual action.
const syncSource = fs.readFileSync('cloud-sync.js','utf8');
const protectionSource = fs.readFileSync('data-protection.js','utf8');
assert.ok(syncSource.includes("var RESTORE_PENDING_KEY = 'plansboard_sync_restore_pending_v1'"), 'restore pause marker is defined');
assert.ok(syncSource.includes("restorePending() && reason !== 'manual'"), 'automatic reconciliation is paused after restore');
assert.ok(syncSource.includes("restorePending() && reason === 'manual'"), 'manual sync is the only path that clears the pause');
assert.ok(syncSource.includes("if (restorePending()) return;"), 'automatic push is blocked while restore is pending');
assert.ok(syncSource.includes("restorePending() || !cfg.enabled"), 'pagehide push is blocked while restore is pending');
assert.ok(protectionSource.includes("window.PlansBoardSync.markRestorePending()"), 'full restore pauses cloud sync');
assert.ok(protectionSource.includes("before.some((value,index)=>value!==after[index])"), 'legacy import pauses cloud sync only when synced data changed');

// normalizeState() can persist finance migrations, so confirmation must precede it.
const appSource = fs.readFileSync('app.js','utf8');
const legacyImportStart = appSource.indexOf("document.getElementById('fileInput').onchange");
const legacyImportEnd = appSource.indexOf("\n};", legacyImportStart);
const legacyImportSource = appSource.slice(legacyImportStart, legacyImportEnd);
assert.ok(legacyImportStart >= 0 && legacyImportEnd > legacyImportStart, 'legacy import handler exists');
assert.ok(
  legacyImportSource.indexOf("if(!confirm('Полный импорт") < legacyImportSource.indexOf('const imported=normalizeState(parsed)'),
  'legacy import confirmation happens before state normalization and migration side effects'
);

const DB = 'milana-life-space-activity-files-v1';
const STORE = 'files';
const memory = new Map();
let failKey = null;
const localStorage = {
  get length(){ return memory.size; },
  key(i){ return [...memory.keys()][i] ?? null; },
  getItem(k){ return memory.has(k) ? memory.get(k) : null; },
  setItem(k,v){
    if (failKey === k) { failKey = null; throw new Error('injected write failure'); }
    memory.set(String(k), String(v));
  },
  removeItem(k){ memory.delete(k); },
  clear(){ memory.clear(); }
};
const objectUrls = new Map();
let urlId = 0;
const URLMock = {
  createObjectURL(blob){ const id='blob:test-'+(++urlId); objectUrls.set(id,blob); return id; },
  revokeObjectURL(id){ objectUrls.delete(id); }
};
const classList = { add(){}, remove(){}, toggle(){}, contains(){return false;} };
const elements = {};
function element(id){
  if(!elements[id]) elements[id]={id,onclick:null,onchange:null,disabled:false,textContent:'',classList,
    addEventListener(){}, parentNode:{insertBefore(){},appendChild(){}}, click(){if(this.onclick)this.onclick();},
    remove(){}, setAttribute(){}, files:[], value:''};
  return elements[id];
}
const document = {
  readyState:'loading',
  body:{appendChild(){},},
  addEventListener(name,fn){ if(name==='DOMContentLoaded') this.ready=fn; },
  getElementById(id){ return element(id); },
  createElement(tag){ return {tagName:tag,href:'',download:'',className:'',textContent:'',type:'',addEventListener(){},click(){},remove(){}}; }
};
const location={reload(){ location.reloaded=true; },reloaded:false};
let syncPauseCalls=0;
const window={PlansBoardSync:{markRestorePending(){syncPauseCalls++;return true;}}};
const context={
  window,document,localStorage,location,URL:URLMock,Blob,File:global.File,
  indexedDB:global.indexedDB,IDBKeyRange:global.IDBKeyRange,
  console,Date,Math,JSON,Promise,Uint8Array,ArrayBuffer,atob,btoa,
  setTimeout(){ return 1; },clearTimeout(){},
  confirm(){return true;},alert(){},prompt(){return null;}
};
async function openDb(){
  return await new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB,1);
    req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'id'});
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
async function seedAttachment(){
  const db=await openDb();
  await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    tx.objectStore(STORE).put({id:'attachment-1',name:'proof.txt',type:'text/plain',blob:new Blob(['original attachment'],{type:'text/plain'})});
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });
  db.close();
}
async function readAttachment(){
  const db=await openDb();
  const result=await new Promise((resolve,reject)=>{
    const req=db.transaction(STORE,'readonly').objectStore(STORE).get('attachment-1');
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
  db.close(); return result ? await result.blob.text() : null;
}
(async()=>{
  localStorage.setItem('milana_life_space_v2',JSON.stringify({tasks:[{id:'task-1',title:'Контрольная задача'}]}));
  localStorage.setItem('plansboard_finance_table_v1',JSON.stringify({years:[2026],income:[{id:'i1',cat:'Доход',cells:{2026:{m:[100],a:0}}}],expense:[{id:'e1',cat:'Расход',cells:{2026:{m:[25],a:0}}}]}));
  localStorage.setItem('plansboard_finance_ui_v2',JSON.stringify({view:'months',year:2026}));
  localStorage.setItem('plansboard_sync_v1','device-secret-must-not-export');
  await seedAttachment();

  vm.runInNewContext(fs.readFileSync('data-protection.js','utf8'),context,{filename:'data-protection.js'});
  document.ready();
  const api=window.PBLifeSpaceProtection;
  assert.ok(api,'backup module installed');
  assert.equal(api.runCopyTests(),true,'module self-test');

  // Export: capture the actual downloaded JSON produced by exportAll().
  await api.exportAll();
  const download= [...objectUrls.values()].at(-1);
  assert.ok(download,'export created downloadable blob');
  const exported=JSON.parse(await download.text());
  assert.equal(exported.format,'LIFE_SPACE_FULL_BACKUP_V2');
  assert.equal(exported.localStorage.milana_life_space_v2,localStorage.getItem('milana_life_space_v2'));
  assert.equal(exported.localStorage.plansboard_finance_table_v1,localStorage.getItem('plansboard_finance_table_v1'));
  assert.equal(Object.hasOwn(exported.localStorage,'plansboard_sync_v1'),false,'sync secret excluded');
  assert.equal(exported.activityFiles.length,1,'attachment included');
  assert.equal(await (async()=>Buffer.from(exported.activityFiles[0].blob,'base64').toString())(),'original attachment');

  // Mutate current state, then restore exact exported copy.
  localStorage.setItem('milana_life_space_v2','changed');
  localStorage.setItem('plansboard_finance_table_v1','changed');
  localStorage.setItem('extra_key','remove-me');
  const db=await openDb();
  await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).clear();
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  }); db.close();
  await api.applyBackup(exported);
  assert.equal(syncPauseCalls,1,'full restore pauses cloud sync before reload');
  assert.equal(localStorage.getItem('milana_life_space_v2'),exported.localStorage.milana_life_space_v2);
  assert.equal(localStorage.getItem('plansboard_finance_table_v1'),exported.localStorage.plansboard_finance_table_v1);
  assert.equal(localStorage.getItem('extra_key'),null,'restore removes non-secret keys absent in backup');
  assert.equal(localStorage.getItem('plansboard_sync_v1'),'device-secret-must-not-export','device sync config preserved');
  assert.equal(await readAttachment(),'original attachment','attachment restored');

  // Legacy-shaped V2 copy without activityFiles must preserve current attachments.
  const withoutFiles={...exported}; delete withoutFiles.activityFiles;
  await api.applyBackup(withoutFiles);
  assert.equal(syncPauseCalls,2,'legacy full backup without attachments also pauses cloud sync');
  assert.equal(await readAttachment(),'original attachment','omitted attachments are not deleted');

  // Inject a one-shot failure after a new key was written; rollback must restore old state.
  const before=localStorage.getItem('milana_life_space_v2');
  const failurePayload={...exported,localStorage:{...exported.localStorage,injected_during_restore:'must-rollback',break_once:'trigger'}};
  failKey='break_once';
  await assert.rejects(()=>api.applyBackup(failurePayload),/injected write failure/);
  assert.equal(localStorage.getItem('milana_life_space_v2'),before,'rollback restores existing data');
  assert.equal(localStorage.getItem('injected_during_restore'),null,'rollback removes keys created by failed restore');
  assert.equal(await readAttachment(),'original attachment','rollback restores attachments');
  assert.equal(syncPauseCalls,2,'failed restore does not mark sync pause as completed');

  const duplicateAttachmentIds={...exported,activityFiles:[
    {...exported.activityFiles[0]},
    {...exported.activityFiles[0]}
  ]};
  assert.equal(api.validateBackup(duplicateAttachmentIds),false,'duplicate attachment IDs are rejected');
  const malformedAttachment={...exported,activityFiles:[{...exported.activityFiles[0],blob:'%%%'}]};
  assert.equal(api.validateBackup(malformedAttachment),false,'invalid base64 attachment data is rejected');

  // Older browsers without indexedDB.databases(): missing attachment DB is an empty store, not an export failure.
  await new Promise((resolve,reject)=>{const req=indexedDB.deleteDatabase(DB);req.onsuccess=resolve;req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('attachment DB deletion blocked'));});
  const databasesMethod=indexedDB.databases;
  indexedDB.databases=undefined;
  const noAttachmentBackup=await api.capture('no-attachment-db');
  assert.equal(Array.isArray(noAttachmentBackup.activityFiles),true,'missing attachment DB returns an array');
  assert.equal(noAttachmentBackup.activityFiles.length,0,'missing attachment DB is safely represented as empty');
  indexedDB.databases=databasesMethod;

  console.log('PASS: export JSON, finance/state round-trip, secret exclusion, attachment round-trip, omitted-attachment preservation, failure rollback, and legacy IndexedDB fallback');
})().catch(err=>{console.error(err);process.exitCode=1;});
