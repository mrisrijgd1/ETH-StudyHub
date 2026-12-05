"""Offline Chromium regression for the real My StudyHub EN/DE pages.

The authentication and database boundary is replaced in the browser with disposable
in-memory/session fixtures. No production accounts, requests or writes are used.
"""
import functools
import http.server
import json
import threading
from urllib.parse import urlsplit

FIXTURE = r"""(state) => {
  const key = 'offline-account-test:' + state;
  const populated = state === 'populated';
  const now = '2026-12-01T12:00:00.000Z';
  const record = (key,content) => ({key,content,updated_at:now});
  const seed = {
    profiles:[{id:'synthetic-student',nickname:'Synthetic learner',leaderboard:false}],
    progress:populated ? [{page:'lesson-01.html',done:true,rating:3,note:'Synthetic progress',updated_at:now}] : [],
    my_items:[record('study_setup',{degree:'math',subjects:['analysis','linalg','physics','informatik'],weeklyHours:6,completedAt:1}),
      record('notes',populated?[{id:'n1',text:'Synthetic note',created:now}]:[]),
      record('questions',populated?[{id:'q1',text:'Synthetic question',status:'open'}]:[]),
      record('flashcards',populated?[{id:'c1',front:'Synthetic prompt',back:'Synthetic answer',box:0}]:[]),
      record('plan',{text:populated?'Synthetic plan':''}),record('memory',[])],
    results:populated?[{item_id:'lesson-01',kind:'exercise',score:7,max_score:10,summary:'Synthetic feedback',mistakes:[{type:'missing assumptions'}],created_at:now}]:[],
    mocks:populated?[{exam_id:'synthetic-analysis-exam',score:5,max_score:10,started_at:now,submitted_at:now,minutes:60}]:[],
    my_versions:[],suggestions:[],app_state:[]
  };
  const clone=x=>JSON.parse(JSON.stringify(x));
  const store=JSON.parse(sessionStorage.getItem(key)||'null')||seed;
  const persist=()=>sessionStorage.setItem(key,JSON.stringify(store));
  let signed=sessionStorage.getItem(key+':signed');
  signed=signed===null?!['guest','feedback-student-gate'].includes(state):signed==='true';
  const student={id:state==='feedback-team'?'synthetic-team':state==='feedback-other'?'synthetic-other':'synthetic-student',email:'synthetic@example.invalid',app_metadata:{provider:'custom:eduid'}};
  const session=()=>signed?{user:student,access_token:'synthetic-'+student.id}:null;
  let onChange=null;
  const auth={
    getSession:()=>Promise.resolve({data:{session:session()}}),
    onAuthStateChange:fn=>{onChange=fn;return {data:{subscription:{unsubscribe(){}}}};},
    signOut:()=>{signed=false;sessionStorage.setItem(key+':signed','false');onChange?.('SIGNED_OUT',null);return Promise.resolve({});},
    signInWithOAuth:()=>{signed=true;sessionStorage.setItem(key+':signed','true');onChange?.('SIGNED_IN',session());return Promise.resolve({});}
  };
  function from(table){
    const filters=[];let single=false,operation='read',payload,limit=Infinity;
    const query={
      select(){return query},eq(k,v){filters.push([k,v]);return query},order(){return query},
      limit(n){limit=n;return query},maybeSingle(){single=true;return query},single(){single=true;return query},
      upsert(v){operation='upsert';payload=v;return query},insert(v){operation='upsert';payload=v;return query},
      delete(){operation='delete';return query},
      then(resolve,reject){
        const run=()=>{
          if(!store[table])store[table]=[];
          if(window.__accountFixture.fail===table&&operation==='read')return {data:null,error:{message:'synthetic failure'}};
          const matches=row=>filters.every(([k,v])=>row[k]===v);
          if(operation==='delete'){store[table]=store[table].filter(r=>!matches(r));persist();return {data:null,error:null}}
          if(operation==='upsert'){
            for(const row of [].concat(payload)){
              const field=table==='my_items'?'key':table==='progress'?'page':table==='app_state'?'app':'id';
              const i=store[table].findIndex(r=>r[field]===row[field]);
              if(i<0)store[table].push(clone(row));else store[table][i]={...store[table][i],...clone(row)};
            }
            persist();return {data:null,error:null};
          }
          const rows=clone(store[table].filter(matches).slice(0,limit));
          return {data:single?(rows[0]||null):rows,error:null};
        };
        return Promise.resolve().then(run).then(resolve,reject);
      }
    };return query;
  }
  const client={auth,from,rpc:(name,args={})=>{
    if(name.startsWith('feedback_')&&state.startsWith('feedback-'))
      return fetch('/__feedback_rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args,uid:student.id})}).then(r=>r.json());
    return Promise.resolve({data:name==='is_admin'?state==='feedback-team':[],error:null});
  }};
  window.__accountFixture={store,fail:null};
  window.supabase={createClient:()=>client};
  window.SHDB={wrap:()=>client};
}"""

MATRIX = r"""async () => {
  const appearance=window.SHAppearance, hub=document.querySelector('.account-hub');
  const failures=[];let scenarios=0,checks=0,minimum=Infinity,label='';
  const check=(ok,msg)=>{checks++;if(!ok&&failures.length<70)failures.push(label+': '+msg)};
  const frame=()=>new Promise(r=>requestAnimationFrame(r));
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  function rgb(c){ctx.clearRect(0,0,1,1);ctx.fillStyle='#000';ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data).map(v=>v/255)}
  const over=(a,b)=>[...[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])),1];
  function bg(e){const layers=[];for(let n=e;n;n=n.parentElement)layers.push(rgb(getComputedStyle(n).backgroundColor));return layers.reverse().reduce((b,a)=>over(a,b),[1,1,1,1])}
  const lum=c=>c.slice(0,3).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
  for(const tab of hub.querySelectorAll('[data-account-tab]')){
    tab.click();await frame();
    for(const d of hub.querySelectorAll('[data-account-panel]:not([hidden]) details'))d.open=true;
    await frame();
    for(const palette of appearance.palettes)for(const theme of ['light','dark']){
      label=[tab.dataset.accountTab,palette,theme].join('/');scenarios++;
      localStorage.setItem('sh-appearance',JSON.stringify({palette,theme}));appearance.reload();await frame();
      check(appearance.get().palette===palette&&appearance.get().theme===theme,'appearance applied');
      check(document.querySelectorAll('.account-nav [aria-current=page]').length===1,'one active section');
      check([...hub.querySelectorAll('[data-account-panel]')].every(p=>p.hidden===(p.dataset.accountPanel!==tab.dataset.accountTab)),'inactive content hidden');
      const width=Math.max(document.documentElement.scrollWidth,document.body.scrollWidth);
      if(width>innerWidth+1){
        const offenders=[...document.querySelectorAll('body *')].filter(e=>visible(e)&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.tagName+'#'+e.id+'.'+String(e.className).slice(0,60)+':'+Math.round(e.getBoundingClientRect().right)).slice(0,12);
        check(false,'document width '+width+' / '+innerWidth+'; '+offenders.join(', '));
      }else check(true,'document width');
      for(const e of hub.querySelectorAll('h1,h2,h3,.lead,.account-status span,.account-nav a,.account-list a,.account-list button,.account-action,.shs-lab,.shs-num,summary,#sh-my .account-input-label span,.account-mistakes li span,.account-result-counts strong')){
        if(!visible(e))continue;
        const b=bg(e),a=over(rgb(getComputedStyle(e).color),b),ratio=(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
        minimum=Math.min(minimum,ratio);check(ratio>=4.5,'contrast '+e.textContent.trim().slice(0,45)+' '+ratio.toFixed(3));
        const r=e.getBoundingClientRect();check(r.left>=-1&&r.right<=innerWidth+1,'element width '+e.textContent.trim().slice(0,45));
        if(e.matches('.account-nav a,.account-list a,.account-list button,.account-action,summary'))check(r.height>=43.9,'touch target '+e.textContent.trim().slice(0,45));
      }
    }
  }
  return {scenarios,checks,minimum,failures};
}"""


def audit_account(browser, root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
    worker = threading.Thread(target=server.serve_forever,daemon=True)
    worker.start()
    origin=f'http://127.0.0.1:{server.server_port}'
    failures=[]; cases=scenarios=checks=0; minimum=float('inf')
    def select(page, view):
        page.locator(f'[data-account-tab="{view}"]').click()
        assert page.locator(f'[data-account-tab="{view}"]').get_attribute('aria-current')=='page'
        assert page.locator(f'[data-account-panel="{view}"]:visible').count()>=1
    def wait_account(page,state):
        page.wait_for_function("s=>!!window.SH && !SH.authPending && !SH.accountDataPending && (!!SH.user)===(s!=='guest')",arg=state,timeout=15000)
        page.wait_for_selector('#sh-summary .shs',state='attached',timeout=15000)
        page.wait_for_selector('#my-design',state='attached',timeout=15000)
    try:
        for width in (390,1280):
            for de in (False,True):
                path=('de/' if de else '')+'account.html'
                for state in ('guest','empty','populated'):
                    tag=f'{path} {width}px {state}'
                    context=browser.new_context(viewport={'width':width,'height':844},is_mobile=width==390,has_touch=width==390,service_workers='block',reduced_motion='reduce')
                    context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') and route.request.method in ('GET','HEAD') else route.abort())
                    context.add_init_script(script='('+FIXTURE+')('+json.dumps(state)+');')
                    page=context.new_page();errors=[]
                    page.on('pageerror',lambda error:errors.append(str(error)))
                    try:
                        response=page.goto(origin+'/'+path,wait_until='load',timeout=30000)
                        assert response and response.ok
                        wait_account(page,state)
                        assert page.locator('[data-account-tab="progress"]').get_attribute('aria-current')=='page'
                        assert page.locator('#sh-summary').is_visible()
                        select(page,'results')
                        if state=='populated':
                            page.wait_for_selector('.account-result-counts',timeout=15000)
                            assert page.locator('.account-mistakes').inner_text().find('missing assumptions')>=0
                            assert page.locator('#sh-perf table').count()==2
                        elif state=='empty':
                            page.wait_for_selector('#sh-perf a[href="mock.html"]',timeout=15000)
                        else:
                            assert page.locator('#sh-perf a[href="#account"]').is_visible()
                        select(page,'workspace')
                        assert page.locator('#sh-my [data-account-panel="workspace"]').is_visible()
                        if state!='guest':
                            page.locator('#my-notes summary').click()
                            page.locator('#my-notes-in').fill('Offline regression note')
                            page.locator('[data-add="notes"]').click()
                            page.wait_for_function("()=>document.querySelector('#my-notes').textContent.includes('Offline regression note')")
                            assert page.locator('#my-notes-in').is_visible(),'disclosure lost after save'
                            select(page,'settings')
                            assert page.locator('.sh-del').count()==1 and not page.locator('.sh-del').is_visible()
                            page.locator('.account-danger summary').click()
                            assert page.locator('.sh-del').is_visible()
                            page.locator('.account-danger summary').click()
                            assert page.locator('.sh-save').is_visible()
                            page.locator('#sh-account input[type=text]').fill('Synthetic updated')
                            page.locator('.sh-save').click()
                            page.wait_for_function("()=>__accountFixture.store.profiles[0].nickname==='Synthetic updated'")
                        else:
                            assert page.locator('#my-signin').is_visible()
                            select(page,'settings')
                            assert page.locator('#sh-account .sh-google').is_visible()
                        assert page.locator('#sh-io .sh-export').count()==1
                        assert page.locator('#sh-offline').count()==1
                        assert page.locator('#my-design').is_visible()
                        assert page.locator('.study-guest-language').get_attribute('href').endswith('#account'),'language link loses section'
                        page.goto(origin+'/'+path+'#my-design',wait_until='domcontentloaded')
                        wait_account(page,state)
                        page.wait_for_selector('#dz-save',timeout=15000)
                        assert page.locator('#my-design details').get_attribute('open') is not None
                        if state!='guest':
                            page.goto(origin+'/'+path+'#my-notes',wait_until='domcontentloaded')
                            page.reload(wait_until='domcontentloaded')
                            wait_account(page,state)
                            page.wait_for_selector('#my-notes-in',timeout=15000)
                            assert 'Offline regression note' in page.locator('#my-notes').inner_text(),'saved note lost after reload'
                            select(page,'settings')
                            page.locator('.sh-out').click()
                            wait_account(page,'guest')
                            select(page,'workspace')
                            assert page.locator('#my-signin').is_visible()
                            assert not page.locator('#my-notes').count(),'signed-out note remains'
                            page.locator('#my-signin').click()
                            wait_account(page,state)
                            page.wait_for_selector('#my-notes',state='attached')
                            assert 'Offline regression note' in page.locator('#my-notes').text_content()
                        select(page,'progress')
                        select(page,'results')
                        page.go_back(wait_until='domcontentloaded')
                        assert page.locator('[data-account-tab="progress"]').get_attribute('aria-current')=='page'
                        result=page.evaluate(MATRIX)
                        scenarios+=result['scenarios'];checks+=result['checks'];minimum=min(minimum,result['minimum'])
                        failures.extend(tag+': '+f for f in result['failures'])
                        cases+=1
                        print(f"Account {tag}: {result['scenarios']} appearance scenarios, {result['checks']} checks, {len(result['failures'])} findings",flush=True)
                    except Exception as error:
                        failures.append(tag+': '+str(error)[:600])
                    finally:
                        failures.extend(tag+': page error: '+e[:250] for e in errors)
                        context.close()
    finally:
        server.shutdown();server.server_close();worker.join()
    print(f'Account totals: {cases}/12 journeys; {scenarios} appearance scenarios; {checks} checks; minimum text contrast {minimum:.3f}:1; {len(failures)} findings',flush=True)
    for finding in failures:print('ACCOUNT FAIL: '+finding,flush=True)
    from check_feedback import audit_feedback
    return bool(failures) or audit_feedback(browser, root)
