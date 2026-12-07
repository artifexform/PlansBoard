import json,sys,http.server,threading,functools
from playwright.sync_api import sync_playwright
root=sys.argv[1];port=int(sys.argv[2])
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=root);H.log_message=lambda *a,**k:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
fx=open('/home/claude/test/fixture.json').read()
KEY='milana_life_space_v2'
res=[]
def ok(name,cond,info=''):
    res.append((name,bool(cond)));print(('PASS' if cond else 'FAIL'),name,info)
def newpage(b,vp):
    ctx=b.new_context(viewport=vp);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    ctx.add_init_script("if(!sessionStorage.getItem('__fx')){sessionStorage.setItem('__fx','1');localStorage.setItem('"+KEY+"',"+json.dumps(fx)+");}")
    pg.route('**/fonts.g*/**',lambda r:r.abort())
    # count writes to the key
    ctx.add_init_script("window.__w=[];const _s=Storage.prototype.setItem,_r=Storage.prototype.removeItem,_c=Storage.prototype.clear;Storage.prototype.setItem=function(k,v){if(k==='"+KEY+"')window.__w.push('set');return _s.call(this,k,v)};Storage.prototype.removeItem=function(k){if(k==='"+KEY+"')window.__w.push('remove');return _r.call(this,k)};Storage.prototype.clear=function(){window.__w.push('clear');return _c.call(this)};")
    pg.goto(f'http://127.0.0.1:{port}/index.html');pg.wait_for_timeout(1500)
    return ctx,pg,errs
def st(pg): return json.loads(pg.evaluate(f"localStorage.getItem('{KEY}')"))
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx,pg,errs=newpage(b,{'width':1440,'height':900})
    ok('no JS page errors',not errs,errs[:2])
    s0=st(pg);orig=json.loads(fx)
    # data preserved
    ok('quickTasks preserved',[t['title'] for t in s0['quickTasks']]==[t['title'] for t in orig['quickTasks']])
    ok('foci preserved incl. empty entries untouched',s0['operationalDashboard']['foci']==orig['operationalDashboard']['foci'],s0['operationalDashboard']['foci'])
    ok('shopping preserved',[x['name'] for x in s0['shoppingList']]==[x['name'] for x in orig['shoppingList']])
    ok('key never cleared/removed on load',not any(w in('clear','remove') for w in pg.evaluate('window.__w')),pg.evaluate('window.__w'))
    # current tasks
    rows=pg.eval_on_selector_all('#operationalFociList .operational-focus-row input','e=>e.map(x=>x.value)')
    ok('current tasks: exactly 4 real rows',rows==['Посмотреть вакансии','Перенести косметолога','Выздороветь и в гости сходить','В Квин ищу нейронки'],rows)
    ok('current tasks: no empty rows / placeholder',pg.locator('#operationalFociList input[placeholder="Добавить текущую задачу"]').count()==0 and all(r.strip() for r in rows))
    ok('"N задач" counter removed',pg.locator('#currentTasksCount').count()==0 and '4 задачи' not in pg.inner_text('#currentTasksCard'))
    n_before=len(st(pg)['operationalDashboard']['foci'])
    pg.click('#operationalFocusJump');pg.wait_for_timeout(200)
    ok('"+" shows draft row only in UI',pg.locator('[data-current-task-draft]').count()==1 and len(st(pg)['operationalDashboard']['foci'])==n_before)
    pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    ok('Esc on empty draft adds nothing',pg.locator('[data-current-task-draft]').count()==0 and len(st(pg)['operationalDashboard']['foci'])==n_before)
    pg.click('#operationalFocusJump');pg.wait_for_timeout(100);pg.keyboard.type('Новая проверка');pg.keyboard.press('Enter');pg.wait_for_timeout(400)
    s=st(pg)
    ok('typed draft + Enter adds exactly one real task',s['operationalDashboard']['foci'][-1]=='Новая проверка' and len(s['operationalDashboard']['foci'])==n_before+1)
    inp=pg.locator('#operationalFociList [data-operational-focus-sort] input').nth(1);inp.fill('Перенести косметолога!');inp.press('Tab');pg.wait_for_timeout(300)
    ok('edit task persists',any(v=='Перенести косметолога!' for v in st(pg)['operationalDashboard']['foci']))
    pg.locator('#operationalFociList [data-operational-focus-remove-id]').last.click();pg.wait_for_timeout(300)
    ok('delete task works, other tasks kept',('Новая проверка' not in st(pg)['operationalDashboard']['foci']) and 'Посмотреть вакансии' in st(pg)['operationalDashboard']['foci'])
    # focus day
    ft=pg.eval_on_selector_all('#focusDayTaskList .smart-focus-item .smart-focus-title','e=>e.map(x=>x.textContent.trim())')
    goals=pg.eval_on_selector_all('#overviewWeekList .global-goal-row .overview-week-title','e=>e.map(x=>x.textContent.trim())')
    ok('focus day has no global goals',not set(ft)&set(goals),(ft,goals))
    ok('global goals still exist in source blocks and storage',len(goals)>=2 and any(t['title']=='Разобрать документы' for t in st(pg)['quickTasks']))
    ok('focus day: no auto-inherited subtasks',all('Определить размер' not in t for t in ft),ft)
    # shopping
    ok('shopping: single add control while collapsed (no round plus under copy)',pg.locator('#shoppingListForm').evaluate("e=>getComputedStyle(e).display")=='none' and pg.locator('.dashboard-shopping-summary .card-title .section-add-btn').count()==1)
    pg.click('#shoppingListAddToggle');pg.fill('#shoppingListName','Тест-покупка');pg.fill('#shoppingListPrice','120');pg.click('#shoppingListForm button[type=submit]');pg.wait_for_timeout(400)
    ok('shopping: add works',any(x['name']=='Тест-покупка' for x in st(pg)['shoppingList']) and pg.locator('#shoppingListForm').evaluate("e=>getComputedStyle(e).display")=='none')
    pg.locator('[data-shopping-item] [data-shopping-purchased]').first.check();pg.wait_for_timeout(400)
    ok('shopping: check opens expense dialog',pg.evaluate("document.getElementById('financeOperationDialog').open"))
    pg.evaluate("document.getElementById('financeOperationDialog').close()");pg.wait_for_timeout(300)
    cnt=pg.locator('[data-shopping-item]').count()
    pg.locator('[data-shopping-remove]').last.click();pg.wait_for_timeout(300)
    ok('shopping: remove works',pg.locator('[data-shopping-item]').count()==cnt-1)
    geo=pg.evaluate("""()=>[...document.querySelectorAll('.shopping-list-row')].map(r=>{const q=s=>{const e=r.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return b.top+b.height/2};const rb=r.getBoundingClientRect();return {h:rb.height,c:rb.top+rb.height/2,cb:q('input'),nm:q('.shopping-list-name'),x:q('.shopping-list-remove')}})""")
    ok('shopping rows: same height and all items on one horizontal line',len({g['h'] for g in geo})==1 and all(abs(g['cb']-g['c'])<1.5 and abs(g['nm']-g['c'])<1.5 and abs(g['x']-g['c'])<1.5 for g in geo),geo[:2])
    # equal heights
    hs=pg.evaluate("""()=>{const o={};for(const [k,s] of Object.entries({global:'.global-goal-row',shop:'.shopping-list-row',cur:'.operational-focus-row',focus:'.smart-focus-item',act:'.dashboard-activity-item',ev:'.dashboard-today-event'})){o[k]=[...new Set([...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().height>0).map(e=>Math.round(e.getBoundingClientRect().height*10)/10))]}return o}""")
    ok('row height identical across blocks (36px)',all(v==[36] for k,v in hs.items() if k!='ev') and all(h>=36 for h in hs['ev']),hs)
    # key integrity at end
    ok('key still present and valid',st(pg)['quickTasks'] is not None and not any(w in('clear','remove') for w in pg.evaluate('window.__w')))
    ctx.close()
    # mobile
    ctx,pg,errs=newpage(b,{'width':390,'height':844})
    ok('mobile: no JS errors',not errs,errs[:2])
    ok('mobile: no horizontal overflow',pg.evaluate("document.documentElement.scrollWidth<=window.innerWidth+1"),pg.evaluate("[document.documentElement.scrollWidth,window.innerWidth]"))
    vis=pg.evaluate("""()=>{const o={};for(const [k,s] of Object.entries({shop:'#shoppingListItems',cur:'#operationalFociList',goals:'#overviewWeekList',activities:'#dashboardActivityList',fin:'.dashboard-finance-metrics'})){const e=document.querySelector(s);o[k]=e?{sh:e.scrollHeight,ch:e.clientHeight,h:Math.round(e.getBoundingClientRect().height)}:null}return o}""")
    ok('mobile: lists not clipped',all(v and v['sh']<=v['ch']+1 and v['h']>20 for v in vis.values()),vis)
    ok('mobile: top bar items do not overlap',pg.evaluate("""()=>{const bs=[...document.querySelectorAll('.topbar .smart-top-bar>*')].filter(e=>e.getBoundingClientRect().width>0);const r=bs.map(e=>e.getBoundingClientRect());for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],c=r[j];if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)return false}return true}"""))
    ctx.close();b.close()
print('\nSUMMARY',sum(1 for _,c in res if c),'/',len(res),'passed')
