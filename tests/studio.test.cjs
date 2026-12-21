const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('app.js','utf8'),js=fs.readFileSync('workbench.js','utf8'),html=fs.readFileSync('index.html','utf8');
const line=name=>src.split('\n').find(l=>l.startsWith('function '+name+'('));
test('All original sections and profile tabs remain in markup',()=>{
 for(const id of 'overview map inner projects tasks calendar finance notes wishes journal stats archive about relationships health'.split(' '))assert.equal(html.split('id="page-'+id+'"').length,2,id);
 for(const id of 'career character style relationshipsProfile values life interests vision genealogy projects relationships health inner'.split(' '))assert.ok(html.includes('data-about="'+id+'"'),id);
 for(const id of ['eventTitle','eventStart','eventsList','calendarEventForm','aboutTabs','journalList','notesList','exportBtn','importBtn'])assert.ok(html.includes('id="'+id+'"'));
});
test('Day grid groups without mutating events and supports leap years',()=>{
 const make=()=>({dataset:{},style:{},children:[],classList:{toggle(){}},setAttribute(){},append(e){this.children.push(e)},replaceChildren(){this.children=[]}});
 const grid=make(),items=make(),state={events:[{start:'2024-02-29T14:00',title:'B'},{date:'2024-02-29',allDay:true,title:'A'}]};
 const ctx={state,document:{createElement:make},board:{querySelector:s=>s==='.monthGrid'?grid:s==='.dayItems'?items:make()}};
 vm.runInNewContext(line('localISODate')+'\n'+line('smartItemDate')+'\n'+js.slice(js.indexOf('  let selected=localISODate()'),js.indexOf('  const [back,next,now]')),ctx);
 ctx.paintMonth('2024-02-29');assert.equal(grid.children.length,36);assert.equal(items.children.length,2);assert.ok(items.children[0].textContent.endsWith('A'));assert.equal(state.events[0].title,'B');
 ctx.paintMonth('2026-02-01');assert.equal(grid.children.length,35);assert.equal(grid.children[7].style.gridColumnStart,7);
});
test('Journal orders both old dates and quick notes with timestamps',()=>{
 const ctx={};vm.runInNewContext(line('smartItemDate')+'\n'+src.slice(src.indexOf('function journalStamp('),src.indexOf('function renderJournal(')),ctx);
 assert.ok(ctx.journalStamp({date:'21.12.2026'})>ctx.journalStamp({date:'2026-12-20'}));
 assert.equal(ctx.journalStamp({createdAt:567}),567);
});
test('Failed note write keeps the text and rolls back only new item',()=>{
 const nodes={saveNote:{},noteInput:{value:'Draft',dataset:{}}},state={notes:[{text:'Existing'}]};
 const ctx={document:{getElementById:id=>nodes[id]},state,save:()=>false,renderNotes(){},toast(){}};
 vm.runInNewContext(src.split('\n').find(l=>l.startsWith("document.getElementById('saveNote').onclick")),ctx);
 nodes.saveNote.onclick();assert.equal(nodes.noteInput.value,'Draft');assert.equal(state.notes.length,1);
 ctx.save=()=>true;nodes.saveNote.onclick();assert.equal(state.notes[0].text,'Draft');assert.equal(state.notes.length,2);
});
