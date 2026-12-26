const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class El {
 constructor(tag='div'){this.tag=tag;this.children=[];this.parent=null;this.className='';this.id='';this.dataset={};this.attr={};this.style={setProperty(){}};this.classList={add:(c)=>this.className+=' '+c};this.hidden=false;this.textContent=''}
 detach(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}}
 append(...kids){for(const k of kids){if(!(k instanceof El))continue;k.detach();k.parent=this;this.children.push(k)}}
 prepend(k){k.detach();k.parent=this;this.children.unshift(k)}
 before(k){const p=this.parent;k.detach();k.parent=p;p.children.splice(p.children.indexOf(this),0,k)}
 after(k){const p=this.parent;k.detach();k.parent=p;p.children.splice(p.children.indexOf(this)+1,0,k)}
 replaceWith(k){this.before(k);this.detach()}
 replaceChildren(...kids){for(const k of this.children)k.parent=null;this.children=[];this.append(...kids)}
 contains(k){return k===this||this.children.some(c=>c.contains(k))}
 setAttribute(k,v){this.attr[k]=v}
 matches(sel){if(sel[0]==='#')return this.id===sel.slice(1);if(sel[0]==='.')return this.className.split(/\s+/).includes(sel.slice(1));if(sel==='[data-open-event]')return this.dataset.openEvent!==undefined;return false}
 closest(sel){return this.matches(sel)?this:this.parent?.closest(sel)}
 querySelectorAll(sel){return this.children.flatMap(c=>[...(c.matches(sel)?[c]:[]),...c.querySelectorAll(sel)])}
 querySelector(sel){return this.querySelectorAll(sel)[0]}
}
const create=(id='',cls='')=>{let e=new El();e.id=id;e.className=cls;return e};
const page=create('page-calendar'),add=create('addEvent'),editor=create('calendarEventEditor'),listCard=create('','card'),list=create('eventsList'),count=create('calendarCount');listCard.append(count,list);page.append(add,editor,listCard);
const key=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const today=key(),tomorrow=key(new Date(Date.now()+86400000));
const events=[{id:'p',title:'Личное',date:today,start:today+'T10:00'}, {id:'b',title:'ДР',date:tomorrow,google:true,target:'Дни рождения — личные'}, {id:'a',title:'Бесплатное',date:tomorrow,google:true,target:'Афиша Владивостока · Бесплатные'},{id:'a2',title:'Платное',date:tomorrow,google:true,target:'Афиша Владивостока · Платные'}, {id:'h',title:'Праздник',date:tomorrow,google:true,target:'Праздники России'}];
const original=JSON.stringify(events);let opened=-1;
function render(){list.replaceChildren(...events.map((e,i)=>{const row=create('','calendar-event-row'),b=create();b.dataset.openEvent=i;row.append(b);return row}));}
render();
const ctx={document:{getElementById:id=>id===page.id?page:null,createElement:t=>new El(t)},displayedEvents:()=>events.slice(),localISODate:key,openEventDetail:i=>opened=i,renderEvents:render,Date,console};vm.createContext(ctx);
const code=fs.readFileSync('workbench.js','utf8');
vm.runInContext(code.slice(code.indexOf('/* Календарь: сегодня'),code.indexOf('/* Дневник: удаление записей */')),ctx);
const box=page.querySelector('#calBoard'),filter=page.querySelector('#cbFilters');
const buttons=()=>filter.querySelectorAll('.cb-filter');
const tap=v=>buttons().find(b=>b.dataset.value===v).onclick();
const visible=()=>list.children.filter(r=>!r.hidden).map(r=>events[r.children[0].dataset.openEvent].id);
assert.deepEqual(box.children.map(e=>e.id||e.className),['cb-card cb-today','cb-card cb-cal','calendarEventEditor','card cb-list-card','cb-card cb-plan']);
assert.deepEqual(visible(),['p','b','a','a2','h']);
tap('birthday');assert.deepEqual(visible(),['b']);
tap('afisha');assert.deepEqual(visible(),['a','a2']);
tap('personal');assert.deepEqual(visible(),['p']);
tap('holiday');assert.deepEqual(visible(),['h']);
tap('all');assert.equal(visible().length,5);
page.querySelector('.cb-grid').querySelector('.on').onclick();assert.deepEqual(visible(),['p']);
tap('upcoming');assert.equal(visible().length,5);
page.querySelector('.cb-today').querySelector('.cb-event').onclick();assert.equal(opened,0);
ctx.renderEvents();assert.equal(visible().length,5);
assert.equal(JSON.stringify(events),original);
const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('unified-navigation.css','utf8'),app=fs.readFileSync('app.js','utf8');
assert.match(html,/<details class="card panel" id="calendarEventEditor">/);
assert.match(css,/#calendarEventEditor:not\(\[open\]\)\{display:none!important\}/);
assert.match(app,/function openCalendarEventEditor\(\).*editor\.open=true/);
assert.match(app,/editor\.open=false/);
assert.match(css,/header-clock-pair .header-clock-btn\{display:flex!important;flex-direction:row!important/);
console.log('PASS: original calendar renderer, five source filters, day/upcoming, event detail, stable layout order, no event mutations, compact editor and clocks.');
