const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync('app.js','utf8');
const read=(start,end)=>src.slice(src.indexOf('function '+start+'('),src.indexOf('function '+end+'('));
let yes=false,ok=true;
const state={quickTasks:[{id:'one',title:'Test'}],operationalDashboard:{foci:['Daily'],fociIds:['one']},goalPlan:{effects:{'daily:one':{links:{'quick:one':'plus'}}},areas:{'quick:one':'root-test'},roots:[{id:'root-test',title:'Test root'}]}};
const noop=()=>{};
const {shelfAction,collectTaskHubItems,shelfItems}=require('node:vm').runInNewContext(read('collectTaskHubItems','taskRelationForRef')+read('shelfItems','attachShelf')+read('deleteTaskHubItem','renderEventTaskOptions')+';({shelfAction,collectTaskHubItems,shelfItems})',{state,structuredClone,confirm:()=>yes,save:()=>ok,renderOperationalFoci:noop,renderArchive:noop,renderTasks:noop,renderOverview:noop,renderMap:noop,renderProjects:noop,renderEvents:noop,toast:noop});
for(const key of ['root-test','quick:one','daily:one']){
 assert(shelfAction(key,'archive'));assert.equal(shelfItems().length,1);
 if(key!=='daily:one')assert.equal(collectTaskHubItems().length,0);
 assert(shelfAction(key,'restore'));assert.equal(shelfItems().length,0);
 assert.equal(collectTaskHubItems().length,1);
 assert.equal(state.goalPlan.effects['daily:one'].links['quick:one'],'plus');
 assert(!shelfAction(key,'delete'));
}
ok=false;assert(!shelfAction('quick:one','archive'));assert.equal(shelfItems().length,0);
ok=true;yes=true;assert(shelfAction('quick:one','delete'));assert.equal(collectTaskHubItems().length,0);
assert(!state.goalPlan.effects['daily:one'].links['quick:one']);
assert(shelfAction('daily:one','delete'));assert.equal(state.operationalDashboard.foci.length,0);
