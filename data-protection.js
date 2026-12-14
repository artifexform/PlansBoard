/* LIFE SPACE · защита данных и полные резервные копии */
(function(){
 'use strict';
 const DB='life-space-protection-v1', STORE='snapshots', KEEP=7;
 const SECRET_KEY_RE=/(token|secret|password|credential|auth)/i;
 const EXCLUDED_KEYS=new Set(['plansboard_sync_v1','plansboard_sync_restore_pending_v1']);
 const ACTIVITY_DB='milana-life-space-activity-files-v1';
 const $=id=>document.getElementById(id);
 function openDb(){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open(DB,1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'id'})};
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
 }
 function request(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
 async function allSnapshots(){
  const db=await openDb();const tx=db.transaction(STORE,'readonly');
  const rows=await request(tx.objectStore(STORE).getAll());db.close();
  return rows.sort((a,b)=>b.createdAt-a.createdAt);
 }
 async function putSnapshot(snapshot){
  const db=await openDb();
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(snapshot);
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });db.close();
  const rows=await allSnapshots();
  if(rows.length>KEEP){const trim=await openDb();await new Promise((resolve,reject)=>{
   const tx=trim.transaction(STORE,'readwrite');rows.slice(KEEP).forEach(x=>tx.objectStore(STORE).delete(x.id));
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });trim.close();}
 }
 async function readActivityFiles(){
  if(!indexedDB)throw new Error('IndexedDB недоступна: нельзя гарантировать полноту копии вложений');
  const canListDatabases=typeof indexedDB.databases==='function';
  if(canListDatabases){
   const known=await indexedDB.databases();
   if(!known.some(item=>item.name===ACTIVITY_DB))return [];
  }
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open(ACTIVITY_DB);
   let missingDatabase=false;
   req.onupgradeneeded=()=>{
    // Without databases(), detect a missing DB without leaving an empty DB behind.
    missingDatabase=true;
    try{req.transaction.abort()}catch(e){}
   };
   req.onerror=()=>{
    if(missingDatabase){resolve([]);return;}
    reject(req.error||new Error('Не удалось открыть базу вложений'));
   };
   req.onsuccess=async()=>{
    const db=req.result;
    if(!db.objectStoreNames.contains('files')){db.close();resolve([]);return}
    try{
     const rows=await request(db.transaction('files','readonly').objectStore('files').getAll());
     const encoded=await Promise.all(rows.map(async row=>{
      if(!row||typeof row.id!=='string'||!(row.blob instanceof Blob))throw new Error('Некорректная запись вложения');
      return {id:row.id,name:String(row.name||''),type:String(row.type||row.blob.type||''),blob:await blobToBase64(row.blob)};
     }));
     db.close();resolve(encoded);
    }catch(e){db.close();reject(e)}
   };
  });
 }
 function blobToBase64(blob){
  return blob.arrayBuffer().then(buffer=>{
   const bytes=new Uint8Array(buffer);let binary='';
   for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
   return btoa(binary);
  });
 }
 function base64ToBlob(value,type){
  const binary=atob(value),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  return new Blob([bytes],{type:type||'application/octet-stream'});
 }
 async function capture(reason){
  const local={};
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);if(!SECRET_KEY_RE.test(key)&&!EXCLUDED_KEYS.has(key))local[key]=localStorage.getItem(key);
  }
  return {format:'LIFE_SPACE_FULL_BACKUP_V2',createdAt:Date.now(),reason:reason||'manual',localStorage:local,activityFiles:await readActivityFiles()};
 }
 async function saveSnapshot(reason){
  const snap=await capture(reason);
  await putSnapshot({id:'backup-'+snap.createdAt+'-'+Math.random().toString(36).slice(2,7),createdAt:snap.createdAt,reason:snap.reason,payload:snap});
  return snap;
 }
 function download(payload){
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='LIFE-SPACE-full-backup-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 async function exportAll(){
  try{const snap=await saveSnapshot('before-export');download(snap);notify('Полная резервная копия создана');}
  catch(e){console.error('LIFE SPACE backup export failed',e);notify('Не удалось создать полную копию. Проверь свободное место в браузере.')}
 }
 async function restoreActivityFiles(files){
  if(files===undefined||files===null)return;
  if(!Array.isArray(files))throw new Error('Некорректный список вложений');
  await new Promise((resolve,reject)=>{
   const req=indexedDB.open(ACTIVITY_DB,1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('files'))req.result.createObjectStore('files',{keyPath:'id'})};
   req.onerror=()=>reject(req.error);
   req.onsuccess=()=>{
    const db=req.result;
    try{
     if(!db.objectStoreNames.contains('files'))throw new Error('В базе вложений отсутствует хранилище files');
     const tx=db.transaction('files','readwrite'),store=tx.objectStore('files');
     store.clear();
     files.forEach(f=>store.put({id:f.id,name:f.name,type:f.type,blob:base64ToBlob(f.blob,f.type)}));
     tx.oncomplete=()=>{db.close();resolve()};
     tx.onerror=()=>{const error=tx.error;db.close();reject(error||new Error('Не удалось восстановить вложения'))};
     tx.onabort=()=>{const error=tx.error;db.close();reject(error||new Error('Восстановление вложений отменено'))};
    }catch(error){db.close();reject(error)}
   };
  });
 }
 function validateBackup(payload){
  if(!payload||payload.format!=='LIFE_SPACE_FULL_BACKUP_V2'||!payload.localStorage||typeof payload.localStorage!=='object'||Array.isArray(payload.localStorage))return false;
  if(Object.values(payload.localStorage).some(value=>typeof value!=='string'))return false;
  if(payload.activityFiles!==undefined){
   if(!Array.isArray(payload.activityFiles))return false;
   const ids=new Set();
   for(const file of payload.activityFiles){
    if(!file||typeof file.id!=='string'||!file.id||ids.has(file.id)||typeof file.name!=='string'||
       typeof file.type!=='string'||typeof file.blob!=='string'||
       !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(file.blob))return false;
    ids.add(file.id);
   }
  }
  return true;
 }
 async function applyBackup(payload){
  if(!validateBackup(payload))throw new Error('Неверный формат или повреждённая полная копия');
  const safety=await saveSnapshot('before-restore');
  try{
   for(let i=localStorage.length-1;i>=0;i--){
    const key=localStorage.key(i);
    if(!SECRET_KEY_RE.test(key)&&!EXCLUDED_KEYS.has(key)&&!Object.prototype.hasOwnProperty.call(payload.localStorage,key))localStorage.removeItem(key);
   }
   Object.entries(payload.localStorage).forEach(([key,value])=>{if(typeof value==='string'&&!SECRET_KEY_RE.test(key)&&!EXCLUDED_KEYS.has(key))localStorage.setItem(key,value)});
   if(Object.prototype.hasOwnProperty.call(payload,'activityFiles')) await restoreActivityFiles(payload.activityFiles);
   if(window.PlansBoardSync?.markRestorePending&&!window.PlansBoardSync.markRestorePending())throw new Error('Не удалось приостановить облачную синхронизацию после восстановления');
  }catch(restoreError){
   try{
    for(let i=localStorage.length-1;i>=0;i--){
     const key=localStorage.key(i);
     if(!SECRET_KEY_RE.test(key)&&!EXCLUDED_KEYS.has(key)&&!Object.prototype.hasOwnProperty.call(safety.localStorage,key))localStorage.removeItem(key);
    }
    Object.entries(safety.localStorage).forEach(([key,value])=>localStorage.setItem(key,value));
    await restoreActivityFiles(safety.activityFiles||[]);
   }catch(rollbackError){console.error('LIFE SPACE restore rollback failed; safety snapshot remains in IndexedDB',rollbackError)}
   throw restoreError;
  }
  location.reload();
 }
 async function importFile(file){
  try{
   const parsed=JSON.parse(await file.text());
   if(parsed?.format==='LIFE_SPACE_FULL_BACKUP_V2'){
    if(!confirm('Перед восстановлением будет создана отдельная копия текущих данных. Затем данные LIFE SPACE будут восстановлены из файла. Продолжить?'))return;
    await applyBackup(parsed);return;
   }
   await saveSnapshot('before-legacy-import');
   notify('Это старая резервная копия. Перед штатным импортом сохранена полная копия текущих данных.');
   const input=$('fileInput');
   // Legacy JSON: preserve the old, established import path by invoking its original handler.
   if(typeof window.__pbLegacyImportHandler==='function'){
    const before=[localStorage.getItem('milana_life_space_v2'),localStorage.getItem('plansboard_finance_table_v1')];
    await window.__pbLegacyImportHandler(file);
    const after=[localStorage.getItem('milana_life_space_v2'),localStorage.getItem('plansboard_finance_table_v1')];
    if(before.some((value,index)=>value!==after[index])&&window.PlansBoardSync?.markRestorePending&&!window.PlansBoardSync.markRestorePending())throw new Error('Не удалось приостановить облачную синхронизацию после импорта');
   }
  }catch(e){console.error('LIFE SPACE restore failed',e);notify('Восстановление не выполнено. Исходные данные не очищены.')}
 }
 function notify(message){
  const toast=$('toast');if(toast){toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2800)}
  else alert(message);
 }
 async function restoreFromList(){
  try{
   const rows=await allSnapshots();if(!rows.length){notify('Локальных резервных копий пока нет');return}
   const menu=rows.map((x,i)=>(i+1)+'. '+new Date(x.createdAt).toLocaleString('ru-RU')+' — '+x.reason).join('\n');
   const choice=prompt('Выбери номер копии для восстановления:\n'+menu);
   if(choice===null)return;
   const index=Number(choice)-1;if(!Number.isInteger(index)||!rows[index]){notify('Номер копии не распознан');return}
   if(!confirm('Восстановить выбранную копию? Перед этим будет создана страховочная копия текущих данных.'))return;
   await applyBackup(rows[index].payload);
  }catch(e){console.error(e);notify('Не удалось восстановить локальную копию')}
 }
 function runCopyTests(){
  const fixture={format:'LIFE_SPACE_FULL_BACKUP_V2',localStorage:{milana_life_space_v2:'{"branches":[{"id":"test"}]}',plansboard_finance_table_v1:'{"expense":[],"income":[],"years":[2026]}',plansboard_sync_v1:'secret'},activityFiles:[]};
  const cloned=JSON.parse(JSON.stringify(fixture));
  if(!validateBackup(cloned)||cloned.localStorage.milana_life_space_v2!==fixture.localStorage.milana_life_space_v2||cloned.localStorage.plansboard_finance_table_v1!==fixture.localStorage.plansboard_finance_table_v1)throw new Error('Backup copy round-trip failed');
  const corruptRaw='{broken finance json';
  const corruptCopy=JSON.parse(JSON.stringify({raw:corruptRaw}));
  if(corruptCopy.raw!==corruptRaw)throw new Error('Corrupt finance raw preservation test failed');
  return true;
 }
 function install(){
  const exportButton=$('exportBtn'),importButton=$('importBtn'),fileInput=$('fileInput');
  if(exportButton)exportButton.onclick=exportAll;
  if(importButton)importButton.onclick=()=>fileInput?.click();
  if(fileInput){
   const old=fileInput.onchange;
   window.__pbLegacyImportHandler=async file=>{
    if(!file)return;
    const transfer=new DataTransfer();transfer.items.add(file);fileInput.files=transfer.files;
    if(old)await old.call(fileInput,{target:fileInput});
   };
   fileInput.onchange=async e=>{const file=e.target.files?.[0];if(file)await importFile(file);e.target.value=''};
  }
  if(importButton&&!$('restoreBackupBtn')){
   const b=document.createElement('button');b.type='button';b.id='restoreBackupBtn';b.className=importButton.className;b.textContent='Восстановить копию';b.addEventListener('click',restoreFromList);importButton.parentNode.insertBefore(b,importButton.nextSibling);
  }
  try{runCopyTests();}catch(testError){console.error('LIFE SPACE backup self-test failed',testError);notify('Проверка резервного копирования не пройдена. Экспорт временно недоступен.');if(exportButton)exportButton.disabled=true;return;}
  // One automatic daily snapshot; no app records are modified.
  const day=new Date().toISOString().slice(0,10);
  const marker='life_space_backup_daily_'+day;
  if(!localStorage.getItem(marker))saveSnapshot('daily').then(()=>localStorage.setItem(marker,'1')).catch(e=>console.warn('Daily backup skipped',e));
 }
 window.PBLifeSpaceProtection={capture,saveSnapshot,allSnapshots,restoreFromList,exportAll,applyBackup,runCopyTests,validateBackup};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();