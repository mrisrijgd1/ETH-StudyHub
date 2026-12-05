"""Offline real-page spotlight regression; no production requests."""
import functools
import http.server
import json
import re
import threading

from check_account import FIXTURE


def audit_tour(browser, root):
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(root)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    origin = f'http://127.0.0.1:{server.server_port}'
    out = root / 'navigation-screenshots'
    out.mkdir(exist_ok=True)
    rows = json.loads(re.search(r'const rows=(\[.*?\]);\s*const core=', (root/'assets/studyhub-tour.js').read_text(), re.S).group(1))
    failures = []
    highlights = fallbacks = 0
    try:
        # Without JS the interactive entry must not flash or be a dead link; the existing guide remains usable.
        nojs=browser.new_context(java_script_enabled=False,viewport={'width':390,'height':844},service_workers='block')
        nojs.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') and r.request.method in ('GET','HEAD') else r.abort())
        try:
            for lang in ('en','de'):
                p=nojs.new_page()
                try:
                    p.goto(origin+('/de/' if lang=='de' else '/')+'start.html',wait_until='load')
                    assert p.locator('[data-tour-start]').count()==1 and not p.locator('[data-tour-start]').is_visible(), 'interactive start visible without JS'
                    assert not p.locator('#sh-tour-entry').is_visible(), 'interactive entry visible without JS'
                    assert p.locator('main h2').count()>=5 and p.locator('main a[href="lesson-01.html"]').is_visible(), 'written guide missing'
                    p.screenshot(path=str(out/f'tour-{lang}-390-no-js.png'))
                    print(f'Tour {lang}: PASS — written guide usable without JavaScript',flush=True)
                except Exception as e:
                    failures.append(f'{lang} / no-JavaScript written guide: {type(e).__name__}: {e}')
                finally:
                    p.close()
        finally:
            nojs.close()
        for lang,width,theme,state in [('en',390,'light','guest'),('de',390,'dark','populated'),('en',1280,'dark','populated'),('de',1280,'light','guest')]:
            tag = f'{lang}-{width}-{theme}-{state}'
            ctx = browser.new_context(viewport={'width':width,'height':844 if width==390 else 800},color_scheme=theme,service_workers='block')
            ctx.route('**/*', lambda r:r.continue_() if r.request.url.startswith(origin+'/') and r.request.method in ('GET','HEAD') else r.abort())
            ctx.add_init_script(script='('+FIXTURE+')('+json.dumps(state)+');')
            ctx.add_init_script(script='localStorage.setItem("sh-appearance",JSON.stringify({theme:'+json.dumps(theme)+'}));')
            ctx.add_init_script(script="""window.tourActions=[];document.addEventListener('submit',()=>window.tourActions.push('submit'),true);document.addEventListener('click',e=>{if(document.querySelector('#sh-tour-dialog[open]')&&!e.target.closest('#sh-tour-dialog'))window.tourActions.push('underlying click')},true);""")
            p = ctx.new_page()
            errors = []
            p.on('pageerror',lambda e:errors.append(str(e)))
            start = origin+('/de/' if lang=='de' else '/')+'start.html'
            d = p.locator('#sh-tour-dialog')
            def btn(en,de):
                return d.get_by_role('button',name=de if lang=='de' else en,exact=True)
            def arrived(i):
                p.wait_for_function("id=>new URL(location.href).searchParams.get('sh-tour')===id && !!document.querySelector('#sh-tour-dialog[open]')",arg=rows[i][0],timeout=15000)
                p.wait_for_function("()=>!!document.querySelector('#sh-tour-dialog[data-spot]')",timeout=12000)
                assert d.locator('progress').get_attribute('value')==str(i+1)
            step = 'initialize Start here'
            try:
                p.goto(start,wait_until='domcontentloaded')
                p.locator('[data-tour-start]').wait_for(state='visible')
                p.locator('#sh-tour-entry a').first.click()
                for i,row in enumerate(rows):
                    step = f'{i+1:02d} {row[0]} — arrival and geometry'
                    arrived(i)
                    p.wait_for_timeout(2700 if row[0] in ('forum','planner','dive','offline','design') else 200)
                    result=p.evaluate("""s=>{const d=document.querySelector('#sh-tour-dialog'),c=d.querySelector('.sh-tour-coach'),h=d.querySelector('.sh-tour-cut'),a=c.getBoundingClientRect(),b=h.getBoundingClientRect();const inside=r=>r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;const real=[...document.querySelectorAll(s)].some(e=>{const t=e.getBoundingClientRect();return t.width>0&&t.height>0&&b.left<=t.left+1&&b.top<=t.top+1&&b.right>=t.right-1&&b.bottom>=t.bottom-1});return {coach:inside(a)&&c.scrollWidth<=c.clientWidth+1,spot:!h.hidden,valid:inside(b)&&real&&(a.bottom<=b.top+1||a.top>=b.bottom-1||a.right<=b.left+1||a.left>=b.right-1),status:d.querySelector('[role=status]').textContent,actions:window.tourActions}}""",row[2])
                    assert result['coach'], f'coach geometry {row[0]}'
                    assert not result['actions'],f'unexpected action {row[0]}'
                    if result['spot']:
                        assert result['valid'],f'not an unobscured real target {row[0]}: {result}'
                        highlights+=1
                    else:
                        assert row[0]!='offline',f'Offline access must be a real unobscured spotlight: {result}'
                        assert result['status'],f'missing fallback {row[0]}'
                        fallbacks+=1
                    print(f'Tour {tag} {row[0]}: '+('real spotlight' if result['spot'] else 'fallback: '+result['status']),flush=True)
                    if i in (0,1,6,7,9,14):
                        p.screenshot(path=str(out/f'tour-{tag}-{row[0]}.png'))
                    if i==0:
                        step = '01 courses — keyboard focus and ArrowRight'
                        for key in ('Tab','Shift+Tab'):
                            p.keyboard.press(key)
                            assert d.evaluate('(e)=>e.contains(document.activeElement)')
                        p.keyboard.press('ArrowRight')
                    elif i==1:
                        step = '02 lesson — Back/Next, reload and browser Back/Forward'
                        btn('Back','Zurück').click()
                        arrived(0)
                        btn('Next','Weiter').click()
                        arrived(1)
                        p.reload(wait_until='domcontentloaded')
                        arrived(1)
                        p.go_back(wait_until='domcontentloaded')
                        arrived(0)
                        p.go_forward(wait_until='domcontentloaded')
                        arrived(1)
                        btn('Next','Weiter').click()
                    else:
                        step = f'{i+1:02d} {row[0]} — '+('Finish' if i==14 else 'Next')
                        btn('Finish','Fertig').click() if i==14 else btn('Next','Weiter').click()
                step = 'Finish — completion state'
                assert d.locator('.sh-tour-progress').inner_text() in ('Tour complete','Tour abgeschlossen'), 'completion label not shown'
                step = 'Replay — return to courses'
                btn('Replay','Neu starten').click()
                arrived(0)
                step = 'Skip chapter — return to Planner'
                btn('Skip chapter','Kapitel überspringen').click()
                arrived(5)
                step = 'Jump menu — Forum'
                d.locator('select').select_option('10')
                arrived(10)
                step = 'Escape — return to Start here'
                p.keyboard.press('Escape')
                p.wait_for_url('**/start.html#sh-tour-entry')
                step = 'Escape — initialized start link regains keyboard focus'
                p.locator('[data-tour-start]').wait_for(state='visible')
                p.wait_for_function("()=>document.activeElement===document.querySelector('[data-tour-start]')",timeout=10000)
                p.screenshot(path=str(out/f'tour-{tag}-escape-focus.png'))
                step = 'Resume — restore Forum'
                p.locator('[data-tour-resume]').click()
                arrived(10)
                step = 'Jump menu — return to courses'
                d.locator('select').select_option('0')
                arrived(0)
                step = 'Use this page — close dialog and restore control focus'
                btn('Use this page','Diese Seite nutzen').click()
                assert not d.count() and 'sh-tour=' not in p.url, 'dialog or tour URL still present'
                assert p.evaluate('(s)=>document.activeElement.matches(s)',rows[0][2]), 'focus did not return to real subject link'
                step = 'Missing target — remove actual subject control'
                p.goto(start,wait_until='domcontentloaded')
                p.locator('[data-tour-start]').click()
                arrived(0)
                p.wait_for_timeout(2800)  # prove fallback still works after initial loading
                p.evaluate('(s)=>document.querySelectorAll(s).forEach(e=>e.remove())',rows[0][2])
                p.wait_for_function("()=>document.querySelector('#sh-tour-dialog').dataset.spot==='none'")
                p.screenshot(path=str(out/f'tour-{tag}-missing.png'))
                step = 'Denied tour storage — reload and continue'
                ctx.add_init_script(script="""for(const n of ['getItem','setItem']){const old=Storage.prototype[n];Storage.prototype[n]=function(k,...args){if(k==='studyhub.tour.v1')throw Error('test denied');return old.call(this,k,...args)}}""")
                p.reload(wait_until='domcontentloaded')
                arrived(0)
                assert any(s in d.locator('.sh-tour-local').inner_text() for s in ('unavailable','nicht verfügbar'))
                btn('Next','Weiter').click()
                arrived(1)
                step = 'Console errors — entire walkthrough'
                assert not errors,f'page errors: {errors[:3]}'
                print(f'Tour {tag}: PASS — all 15 stops and navigation checks',flush=True)
            except Exception as e:
                failures.append(f'{tag} / {step}: {type(e).__name__}: {e!s}')
                try:
                    p.screenshot(path=str(out/f'tour-{tag}-failure.png'))
                except Exception:
                    pass
            finally:
                ctx.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join()
    print(f'Tour: {highlights} real highlights, {fallbacks} fallbacks, {len(failures)} failed journeys',flush=True)
    for failure in failures:
        print(failure,flush=True)
    return failures
