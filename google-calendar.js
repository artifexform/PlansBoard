/* LIFE SPACE · Google Calendar read-only bridge. Remote events and credentials never enter the app state. */
(function(root){
'use strict';
const KEY='life_space_google_calendar_auth_v2';
const validURL=value=>{try {const u=new URL(String(value));return u.protocol==='https:'&&u.hostname==='script.google.com'&&/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname)&&!u.search&&!u.hash?u.href:''} catch{return ''}};
const trustedOrigin=origin=>{try{const u=new URL(origin);return u.protocol==='https:'&&(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('-script.googleusercontent.com'))}catch{return false}};
function sameFrame(source,container){try{for(let i=0;i<8&&source;i++){if(source===container)return true;const next=source.parent;if(next===source)break;source=next}}catch{}return false}
function localValue(value,allDay=false){
 if(typeof value!=='string')return '';
 if(allDay)return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))?value:'';
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(value))return '';
 const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';
 const pad=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
}
function normalise(data){
 if(!data||data.version!==1||!Array.isArray(data.events)||data.events.length>10000)throw Error('Некорректный ответ Google');
 const result=new Map();
 for(const row of data.events){
  if(!row||typeof row.id!=='string'||!row.id||typeof row.title!=='string')continue;
  const start=localValue(row.start,!!row.allDay),end=localValue(row.end,!!row.allDay);if(!start)continue;
  const color=/^#[0-9a-f]{6}$/i.test(row.color)?row.color:'#6787a8';
  result.set(row.id,{id:'google:'+row.id,google:true,title:row.title.slice(0,400)||'Без названия',date:start,start,end,allDay:!!row.allDay,detail:String(row.detail||'').slice(0,10000),location:String(row.location||'').slice(0,1000),target:String(row.calendar||'Google Календарь').slice(0,200),color});
 }
 return [...result.values()].sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id));
}
if(typeof module!=='undefined'&&module.exports){module.exports={normalise,validURL,trustedOrigin,localValue,sameFrame};return}
let events=[],cfg=null,frame=null,popup=null,nonce='',timeout=0,last=0;
try{const candidate=JSON.parse(localStorage.getItem(KEY)||'null');if(candidate&&validURL(candidate.url))cfg=candidate}catch{}
const $=id=>document.getElementById(id);
const status=text=>{if($('googleStatus'))$('googleStatus').textContent=text};
function draw(){if(typeof renderEvents==='function')renderEvents();if(typeof renderTodayEvents==='function')renderTodayEvents();if(typeof renderSmartFocus==='function')renderSmartFocus();if(typeof renderLifeNavigatorSummary==='function')renderLifeNavigatorSummary()}
function show(){for(const id of ['googleRefresh','googleDisconnect','googleSignIn'])if($(id))$(id).hidden=!cfg;if($('googleCalendarConnection'))$('googleCalendarConnection').hidden=!!cfg;}
function newNonce(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')}
function clearFrame(){clearTimeout(timeout);timeout=0;if(frame){frame.remove();frame=null}nonce='';}
function refresh(force=false,manual=false){
 if(!cfg||(!manual&&popup&&!popup.closed&&timeout)||(!force&&(timeout||Date.now()-last<5*60*1000)))return;
 clearFrame();nonce=newNonce();const url=cfg.url+'?nonce='+nonce;status('Обновляю…');
 if(manual){popup=window.open(url,'lifeSpaceGoogleCalendar','popup,width=600,height=720');if(!popup){clearFrame();status('Разреши открытие окна Google');return;}}
 else{frame=document.createElement('iframe');frame.title='Закрытое подключение Google Календаря';frame.style.cssText='position:fixed;width:1px;height:1px;left:-100px;top:-100px;border:0';frame.referrerPolicy='no-referrer';frame.src=url;document.body.appendChild(frame);}
 timeout=setTimeout(()=>{clearFrame();status(events.length?'Нет связи · показана последняя загрузка':manual?'Не получен ответ · вернись в приложение и обнови':'Нужен вход в Google — нажми «Войти в Google»')},manual?180000:25000);
}
window.addEventListener('message',e=>{
 if(!cfg||!nonce||!trustedOrigin(e.origin)||!e.data||e.data.type!=='life-space-google-calendar'||e.data.nonce!==nonce)return;
 if(!sameFrame(e.source,frame?.contentWindow)&&!sameFrame(e.source,popup))return;
 try{if(e.data.data?.error)throw Error('Google');events=normalise(e.data.data);last=Date.now();status('Google: '+events.length+' · '+new Date(last).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}));clearFrame();if(popup){try{popup.close()}catch{}popup=null}draw()}
 catch{clearFrame();status('Не удалось загрузить события')}
});
root.GoogleCalendarSync={events:()=>events.slice(),refresh};
function attach(url){if(!validURL(url))return false;try{localStorage.setItem(KEY,JSON.stringify({url}))}catch{return false}cfg={url};events=[];last=0;show();refresh(true);return true;}
function init(){
 show();status(cfg?'Подключение сохранено':'Не подключён');
 // The setup fragment only contains the owner-only application's URL, not a calendar secret.
 const fragment=location.hash.match(/^#gcal=(.*)$/);if(fragment){try{if(attach(decodeURIComponent(fragment[1]))){history.replaceState(null,'',location.pathname+location.search+'#calendar');if(typeof goto==='function')goto('calendar')}}catch{}}
 $('googleConnectForm')?.addEventListener('submit',e=>{e.preventDefault();if(!attach($('googleEndpoint').value.trim()))status('Проверь адрес подключения');else $('googleConnectForm').reset()});
 $('googleRefresh')?.addEventListener('click',()=>refresh(true));$('googleSignIn')?.addEventListener('click',()=>refresh(true,true));
 $('googleDisconnect')?.addEventListener('click',()=>{if(!confirm('Отключить Google Календарь на этом устройстве? Записи в Google и LIFE SPACE не удалятся.'))return;try{localStorage.removeItem(KEY)}catch{status('Не удалось отключить');return}clearFrame();cfg=null;events=[];last=0;show();status('Не подключён');draw()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});window.addEventListener('online',()=>refresh(true));setInterval(()=>{if(!document.hidden)refresh()},5*60*1000);if(cfg&&!timeout)refresh(true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(typeof window==='undefined'?globalThis:window);
