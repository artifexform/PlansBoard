const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8');
const body={style:{overflow:''},appendChild(d){d.parentElement=this}};
const makeDialog=()=>({parentElement:{id:'hidden-overview'},open:false,style:{setProperty(){}},querySelector:()=>null,showModal(){assert.equal(this.parentElement,body,'modal must leave its hidden ancestor before opening');this.open=true},addEventListener(name,fn){this[name]=fn},close(){this.open=false;this.closeHandler?.()}});
const moon=makeDialog(),weather=makeDialog(),controls={dailyContextOpen:{},dailyContextClose:{},smartWeatherOpen:{},weatherBlock:{}};
for(const el of Object.values(controls))el.addEventListener=(n,f)=>{el[n]=f};
const ctx={document:{body,getElementById:id=>({dailyContextDialog:moon,headerWeatherDialog:weather,...controls}[id]),querySelector:()=>controls.weatherBlock,querySelectorAll:()=>[]},renderDailyContext:()=>{},loadHeaderWeatherForecast:()=>{ctx.loads++},loads:0};
vm.createContext(ctx);
vm.runInContext(source.slice(source.indexOf("// Daily context popup attached"),source.indexOf("function localDateKey")),ctx);
controls.dailyContextOpen.click();assert.equal(moon.open,true);assert.equal(moon.parentElement,body);assert.equal(body.style.overflow,'hidden');
controls.dailyContextOpen.click();assert.equal(moon.open,true);
moon.open=false;moon.close(); // registered close event restores body overflow
assert.equal(body.style.overflow,'');
vm.runInContext(source.slice(source.indexOf('const headerWeatherDialog='),source.indexOf('const HEADER_WEATHER_CODES=')),ctx);
controls.weatherBlock.click({target:{closest:()=>null}});assert.equal(weather.open,true);assert.equal(weather.parentElement,body);assert.equal(ctx.loads,1);
controls.smartWeatherOpen.click();assert.equal(ctx.loads,1);
weather.open=false;controls.smartWeatherOpen.click();assert.equal(ctx.loads,2);
controls.weatherBlock.click({target:{closest:()=>controls.smartWeatherOpen}});assert.equal(ctx.loads,2);
console.log('PASS: both dialogs moved out of hidden sections, weather text opens forecast, no duplicate modal open, scroll lock restored.');
