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
            try:
                p.goto(start,wait_until='domcontentloaded')
                p.locator('#sh-tour-entry a').first.click()
                for i,row in enumerate(rows):
                    arrived(i)
                    p.wait_for_timeout(2700 if row[0] in ('forum','planner','dive','offline','design') else 200)
                    result=p.evaluate("""s=>{const d=document.querySelector('#sh-tour-dialog'),c=d.querySelector('.sh-tour-coach'),h=d.querySelector('.sh-tour-cut'),a=c.getBoundingClientRect(),b=h.getBoundingClientRect();const inside=r=>r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;const real=[...document.querySelectorAll(s)].some(e=>{const t=e.getBoundingClientRect();return t.width>0&&t.height>0&&b.left<=t.left+1&&b.top<=t.top+1&&b.right>=t.right-1&&b.bottom>=t.bottom-1});return {coach:inside(a)&&c.scrollWidth<=c.clientWidth+1,spot:!h.hidden,valid:inside(b)&&real&&(a.bottom<=b.top+1||a.top>=b.bottom-1||a.right<=b.left+1||a.left>=b.right-1),status:d.querySelector('[role=status]').textContent,actions:window.tourActions}}""",row[2])
                    assert result['coach'], f'coach geometry {row[0]}'
                    assert not result['actions'],f'unexpected action {row[0]}'
                    if result['spot']:
                        assert result['valid'],f'not an unobscured real target {row[0]}'
                        highlights+=1
                    else:
                        assert result['status'],f'missing fallback {row[0]}'
                        fallbacks+=1
                    print(f'Tour {tag} {row[0]}: '+('real spotlight' if result['spot'] else 'fallback: '+result['status']),flush=True)
                    if i in (0,1,7,9,14):
                        p.screenshot(path=str(out/f'tour-{tag}-{row[0]}.png'))
                    if i==0:
                        for key in ('Tab','Shift+Tab'):
                            p.keyboard.press(key)
                            assert d.evaluate('(e)=>e.contains(document.activeElement)')
                        p.keyboard.press('ArrowRight')
                    elif i==1:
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
                        btn('Finish','Fertig').click() if i==14 else btn('Next','Weiter').click()
                assert d.locator('.sh-tour-progress').inner_text() in ('Tour complete','Tour abgeschlossen')
                btn('Replay','Neu starten').click()
                arrived(0)
                btn('Skip chapter','Kapitel überspringen').click()
                arrived(5)
                d.locator('select').select_option('10')
                arrived(10)
                p.keyboard.press('Escape')
                p.wait_for_url('**/start.html#sh-tour-entry')
                assert p.locator('#sh-tour-entry a').first.evaluate('(e)=>e===document.activeElement')
                p.locator('[data-tour-resume]').click()
                arrived(10)
                d.locator('select').select_option('0')
                arrived(0)
                btn('Use this page','Diese Seite nutzen').click()
                assert not d.count() and 'sh-tour=' not in p.url
                assert p.evaluate('(s)=>document.activeElement.matches(s)',rows[0][2])
                p.goto(start,wait_until='domcontentloaded')
                p.locator('#sh-tour-entry a').first.click()
                arrived(0)
                p.evaluate('(s)=>document.querySelectorAll(s).forEach(e=>e.remove())',rows[0][2])
                p.wait_for_function("()=>document.querySelector('#sh-tour-dialog').dataset.spot==='none'")
                p.screenshot(path=str(out/f'tour-{tag}-missing.png'))
                ctx.add_init_script(script="""for(const n of ['getItem','setItem']){const old=Storage.prototype[n];Storage.prototype[n]=function(k,...args){if(k==='studyhub.tour.v1')throw Error('test denied');return old.call(this,k,...args)}}""")
                p.reload(wait_until='domcontentloaded')
                arrived(0)
                assert any(s in d.locator('.sh-tour-local').inner_text() for s in ('unavailable','nicht verfügbar'))
                btn('Next','Weiter').click()
                arrived(1)
                assert not errors,f'page errors: {errors[:3]}'
            except Exception as e:
                failures.append(f'{tag}: {e}')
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
