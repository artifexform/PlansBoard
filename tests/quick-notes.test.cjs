const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync('app.js', 'utf8');
const state = {notes:[{text:'original'}],quickTasks:[]};
let submit, writable = false;
const input = {value:'pending'};
const status = {};
const destination = {value:'note'};
const ctx = {
  state, headerNoteDestination:destination, headerNoteRecognition:null,
  headerNotesDialog:{close(){}}, renderAll(){}, toast(){}, localISODate:()=> '2026-12-21',
  save:()=>writable, collectTaskHubItems:()=>state.quickTasks.map(task=>({source:'quick',title:task.title,task})),
  document:{getElementById(id){
    if(id==='headerQuickNoteForm')return {addEventListener(_,fn){submit=()=>fn({preventDefault(){}})}};
    return id==='headerQuickNoteText'?input:status;
  }}
};
vm.runInNewContext(source.slice(source.indexOf('function existingPersonalTask('),
  source.indexOf("document.getElementById('headerQuickExpenseForm')?.addEventListener")),ctx);
submit();
assert.equal(input.value,'pending');
assert.equal(state.notes.length,1);
writable=true;
submit();
assert.equal(input.value,'');
assert.equal(state.notes[0].text,'pending');
assert.equal(state.notes[1].text,'original');
destination.value='task';
input.value='Test task';
submit();
input.value=' test  TASK ';
submit();
assert.equal(state.quickTasks.length,1);
assert.ok(input.value);
