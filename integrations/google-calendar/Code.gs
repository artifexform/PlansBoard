// Private Google Apps Script: deploy with access ONLY to the owner, never Anyone.
function doGet(e){
 const nonce=String(e&&e.parameter&&e.parameter.nonce||'');
 const safeNonce=/^[a-f0-9]{32}$/.test(nonce)?nonce:'';
 const target='https://artifexform.github.io';
 const html='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:15px system-ui;padding:20px;color:#294a44}h1{font-size:20px}</style><h1>Google Календарь · LIFE SPACE</h1><p id="status">Проверяю доступ Google…</p><script>const nonce='+JSON.stringify(safeNonce)+',target='+JSON.stringify(target)+';function send(data){document.getElementById("status").textContent=data.error?"Не удалось загрузить календарь":"Google Календарь доступен. Вернитесь в LIFE SPACE.";if(nonce){window.top.postMessage({type:"life-space-google-calendar",nonce,data},target);try{if(window.top.opener)window.top.opener.postMessage({type:"life-space-google-calendar",nonce,data},target)}catch(e){}}}google.script.run.withSuccessHandler(send).withFailureHandler(()=>send({version:1,error:"access"})).getCalendarEvents();</script>';
 return HtmlService.createHtmlOutput(html).setTitle('LIFE SPACE — Google Календарь').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function getCalendarEvents(){try{
 function sha256_(text){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(text),Utilities.Charset.UTF_8).map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');}
  const now=new Date(),start=new Date(now.getTime()-7*86400000),end=new Date(now.getTime()+366*86400000);
  const palette={'1':'#a4bdfc','2':'#7ae7bf','3':'#dbadff','4':'#ff887c','5':'#fbd75b','6':'#ffb878','7':'#46d6db','8':'#e1e1e1','9':'#5484ed','10':'#51b749','11':'#dc2127'};
  const events=[];
  for(const cal of CalendarApp.getAllCalendars()){
   if(!cal.isSelected())continue;
   const calendarColor=cal.getColor(),calendarName=cal.getName();
   for(const event of cal.getEvents(start,end)){
    const allDay=event.isAllDayEvent(),from=allDay?Utilities.formatDate(event.getAllDayStartDate(),Session.getScriptTimeZone(),'yyyy-MM-dd'):event.getStartTime().toISOString(),to=allDay?Utilities.formatDate(event.getAllDayEndDate(),Session.getScriptTimeZone(),'yyyy-MM-dd'):event.getEndTime().toISOString();
    const eventId=sha256_(cal.getId()+'\u0000'+event.getId()+'\u0000'+from);
    events.push({id:eventId,title:event.getTitle()||'Без названия',start:from,end:to,allDay:allDay,calendar:calendarName,color:palette[event.getColor()]||calendarColor,detail:event.getDescription()||'',location:event.getLocation()||''});
    if(events.length>10000)return {version:1,error:'Too many events'};
   }
  }
  return {version:1,events:events};
 }catch(err){return {version:1,error:'Request failed'};}
}
