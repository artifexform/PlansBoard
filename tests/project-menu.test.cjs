const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');
const source=fs.readFileSync('project-menu.js','utf8');
const importer=source.slice(source.indexOf('function importProjectMenuFromHash(){'),source.indexOf("if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',importProjectMenuFromHash"));
const state={lifeActivities:{customCards:[{id:'old',title:'Existing sample'}],old:{notes:'Original note',status:'inactive',links:[],files:[]}},transactions:[{id:'unchanged'}]};
let saved=0,opened=0,allow=true,saveOkay=true;
const location={hash:'',pathname:'/',search:''};const ctx={state,activityItems:()=>state.lifeActivities.customCards,activityStorage:id=>state.lifeActivities[id],location,history:{replaceState(){location.hash='#my-projects'}},window:{confirm(){return allow}},structuredClone,URL,save(){saved++;return saveOkay},openActivityDialog(){opened++},toast(){},activityFilter:'',console};vm.createContext(ctx);vm.runInContext(importer,ctx);
function run(rows){location.hash='#project-menu='+encodeURIComponent(JSON.stringify(rows));vm.runInContext('importProjectMenuFromHash()',ctx)}
const rows=[{title:'Synthetic active project',icon:'✦',caption:'Test',notes:'Two steps',url:'https://example.com'},{title:' Existing sample '}];
run(rows);assert.equal(saved,1);assert.equal(opened,1);assert.equal(state.lifeActivities.customCards.length,2);
assert.equal(state.lifeActivities.old.notes,'Original note');assert.equal(state.lifeActivities.old.status,'inactive');assert.equal(state.transactions[0].id,'unchanged');
const card=state.lifeActivities.customCards[0];assert.equal(card.title,'Synthetic active project');assert.equal(state.lifeActivities[card.id].notes,'Two steps');assert.equal(state.lifeActivities[card.id].links[0].url,'https://example.com/');assert.equal(location.hash,'#my-projects');
run(rows);assert.equal(saved,1);assert.equal(state.lifeActivities.customCards.length,2);
run([{title:'Existing sample',links:[{title:'New material',url:'https://example.org' }]}]);assert.equal(state.lifeActivities.old.links.length,1);assert.equal(state.lifeActivities.old.notes,'Original note');assert.equal(state.lifeActivities.old.status,'inactive');
run([{title:'Existing sample',links:[{title:'New material',url:'https://example.org'}]}]);assert.equal(state.lifeActivities.old.links.length,1);
allow=false;run([{title:'Canceled'}]);assert.equal(state.lifeActivities.customCards.length,2);
allow=true;saveOkay=false;run([{title:'Failed'}]);assert.equal(state.lifeActivities.customCards.length,2);
assert.match(source,/!isActiveProject\(card.dataset.activityOpen\)/);assert.match(source,/generalIdeaIds=new Set\(\['ai-art','ai-stories'\]\)/);
console.log('PASS: import adds missing project cards only, preserves notes and transactions, no repeat duplicates, handles cancel and storage failure.');
