"""Offline Chromium checks for subject continuity and intention navigation.
Real checked-in pages and assets; no production network or real student data.
"""
import functools
import http.server
import threading
from pathlib import Path
import os
from urllib.parse import urlsplit, parse_qs

FC = 'FlashcardsAnalysis_designspace/Analysis_Lerplatform/'
SUBJECTS = {
    'analysis': ('analysis.html', FC+'analysis/index.html', 'moves.html'),
    'linalg': ('linalg.html', FC+'linalg/index.html', 'linalg-moves.html'),
    'physics': ('physics.html', FC+'physik/index.html', 'phys-moves.html'),
    'informatik': ('informatik.html', 'flashcards.html', 'inf-method.html'),
    'chemie': ('chemie.html', 'chemie/', 'chemie/'),  # course home since Dec 2026; the app keeps cards, exams, library
}

MATRIX = r"""async () => {
  const failures = []; let scenarios=0, checks=0, minimum=Infinity, label='';
  const verify=(ok,msg)=>{checks++; if(!ok&&failures.length<60) failures.push(label+': '+msg)};
  const shell=document.querySelector('.study-shell');
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=1;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  function rgb(c){ctx.clearRect(0,0,1,1);ctx.fillStyle='#000';ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data).map(v=>v/255)}
  const over=(a,b)=>[...[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])),1];
  function bg(e){let layers=[];for(let n=e;n;n=n.parentElement)layers.push(rgb(getComputedStyle(n).backgroundColor));return layers.reverse().reduce((b,a)=>over(a,b),[1,1,1,1])}
  const lum=c=>c.slice(0,3).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  function contrast(e){let b=bg(e),a=over(rgb(getComputedStyle(e).color),b);return (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)}
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
  const frame=()=>new Promise(r=>requestAnimationFrame(r));
  const original=window.SH;
  const panels=[...shell.querySelectorAll('.study-nav .study-pop-button,.study-modes .study-pop-button')];
  for(const account of ['guest','synthetic']) {
    if(account==='synthetic'){
      window.SH={...original,sb:null,user:{id:'offline-navigation-fixture'},profile:{nickname:'Synthetic student'},authPending:false,accountDataPending:false,
        studySetup:{read:()=>({degree:'math',subjects:['analysis','linalg','physics','informatik','chemie'],weeklyHours:6}),skipped:()=>false},
        resume:{read:()=>null,write:()=>{}},courseProgress:()=>({})};
      document.dispatchEvent(new Event('sh-auth')); await frame();
    }
    for(const palette of SHAppearance.palettes) for(const theme of ['light','dark']){
      label=[account,palette,theme].join('/');scenarios++;
      localStorage.setItem('sh-appearance',JSON.stringify({palette,theme}));SHAppearance.reload();await frame();
      verify(SHAppearance.get().palette===palette&&SHAppearance.get().theme===theme,'appearance applied');
      function inspect(){
        for(const e of shell.querySelectorAll('.study-nav-item,.study-modes>a,.study-mode-button,.study-pop-panel a,.study-pop-note,.study-pop-label')){
          if(!visible(e))continue;
          const r=e.getBoundingClientRect(), ratio=contrast(e);
          minimum=Math.min(minimum,ratio);
          verify(ratio>=4.5,'text contrast '+e.textContent.trim().slice(0,45)+' '+ratio.toFixed(3));
          verify(r.left>=-1&&r.right<=innerWidth+1,'horizontal overflow '+e.textContent.trim().slice(0,45));
          if(e.matches('a,button'))verify(r.height>=43.9,'touch target '+e.textContent.trim().slice(0,45));
          if(e.matches('.study-nav-item'))verify(e.scrollWidth<=e.clientWidth+1,'clipped label '+e.textContent.trim());
        }
      }
      inspect();
      for(const button of panels){
        button.click();await frame();
        verify(button.getAttribute('aria-expanded')==='true','disclosure opens');
        inspect();
        document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await frame();
        verify(button.getAttribute('aria-expanded')==='false'&&document.activeElement===button,'Escape closes and restores focus');
      }
      verify(Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)<=innerWidth+1,'document width');
    }
  }
  window.SH=original;document.dispatchEvent(new Event('sh-auth'));
  return {scenarios,checks,minimum,failures};
}"""


def audit_navigation(browser, root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
    worker = threading.Thread(target=server.serve_forever,daemon=True)
    worker.start()
    origin = f'http://127.0.0.1:{server.server_port}'
    failures = []
    journeys = scenarios = checks = 0
    minimum = float('inf')

    def check(condition, message):
        nonlocal checks
        checks += 1
        if not condition:
            raise AssertionError(message)

    def ready(page, subject=None):
        page.wait_for_selector('.study-nav .study-nav-item', timeout=25000)
        page.wait_for_function("() => !!document.getElementById('study-subjects-button') && !!window.SHAppearance",timeout=25000)
        if subject:
            page.wait_for_function("(id) => document.body.dataset.subject === id",arg=subject,timeout=15000)
            check(page.locator('.study-modes').count()==1,'missing contextual modes')

    def load(page, path, subject=None):
        response=page.goto(origin+'/'+path,wait_until='domcontentloaded',timeout=25000)
        check(response is not None and response.ok, 'not loaded: '+path)
        ready(page,subject)

    def follow(page, selector, subject):
        link=page.locator(selector).first
        href=link.get_attribute('href')
        check(href is not None and href.startswith(origin+'/'),'non-local link: '+str(href))
        # A real click, including same-document hash changes.
        link.click(timeout=15000)
        page.wait_for_url(href,wait_until='domcontentloaded',timeout=25000)
        ready(page,subject)
        return urlsplit(page.url)

    def local_url(path, de):
        return ('de/'+path) if de and (root/'de'/path).is_file() else path+('?lang=de' if de else '')

    try:
        for width in (390,1280):
            for de in (False,True):
                lang='de' if de else 'en'
                context=browser.new_context(viewport={'width':width,'height':844},is_mobile=width==390,has_touch=width==390,service_workers='block')
                context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') and route.request.method in ('GET','HEAD') else route.abort())
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda error:errors.append(str(error)[:250]))
                try:
                    for subject,(hub,deck,resource) in SUBJECTS.items():
                        tag=f'{width}/{lang}/{subject}'
                        try:
                            errors.clear()
                            load(page,local_url('index.html',de))
                            page.locator('#study-subjects-button').click()
                            chooser=page.locator('#study-subjects-panel a')
                            link=chooser.filter(has_text={'analysis':'Analysis I','linalg':'Lineare Algebra I' if de else 'Linear Algebra I','physics':'Physik I' if de else 'Physics I','informatik':'Informatik','chemie':'Chemie I (PC)'}[subject]).first
                            link.click()
                            ready(page,subject)
                            check(urlsplit(page.url).path.endswith('/'+hub),'wrong learn destination')
                            hub_url=page.url
                            page.locator('#study-review-button').click()
                            check(page.locator('#study-review-panel').is_visible(),'review disclosure not visible')
                            review=follow(page,'#study-review-panel a',subject)
                            check(review.path.endswith('/'+deck),'wrong review destination')
                            check(parse_qs(review.query).get('lang')==[lang],'review language lost')
                            if subject=='informatik':
                                check(review.fragment=='i1-14','legacy Informatik deck lost')
                            if subject=='chemie':
                                check(review.fragment=='review','Chemie review route lost')
                            practice=follow(page,'.study-nav>a.study-nav-item',subject)
                            if subject=='chemie':
                                check(practice.fragment=='exams','Chemie exam route lost')
                            else:
                                check(practice.path.endswith('/practice.html') and practice.fragment==subject,'wrong practice destination')
                                check(page.locator('#'+subject).count()==1,'missing practice anchor')
                            page.locator('#study-resources-'+subject+'-button').click()
                            panel=page.locator('#study-resources-'+subject+'-panel')
                            check(panel.is_visible(),'resource disclosure not visible')
                            resource_link=panel.locator('a').filter(has_text='Library' if subject=='chemie' and not de else 'Bibliothek' if subject=='chemie' else 'Proof moves' if subject=='analysis' and not de else 'Beweiskniffe' if subject=='analysis' else 'Proof techniques' if subject=='linalg' and not de else 'Beweistechnik' if subject=='linalg' else 'Script' if subject=='physics' and not de else 'Skript' if subject=='physics' else 'Task method' if not de else 'Aufgabenmethode').first
                            # Physics has a script resource, not a fabricated moves link.
                            resource_href=resource_link.get_attribute('href')
                            check(resource_href is not None and resource_href.startswith(origin+'/'),'resource not local')
                            resource_link.click()
                            page.wait_for_url(resource_href,wait_until='domcontentloaded',timeout=25000)
                            ready(page,subject)
                            if subject=='chemie':
                                check(urlsplit(page.url).fragment=='library','Chemie library route lost')
                            else:
                                page.locator('#study-resources-'+subject+'-button').click()
                                exam=page.locator('#study-resources-'+subject+'-panel a').filter(has_text='Probeprüfungen' if de else 'Timed mocks').first
                                exam.click()
                                ready(page,subject)
                                page.wait_for_selector('input[name=subj]:checked',timeout=20000)
                                check(page.locator('input[name=subj]:checked').get_attribute('value')==subject,'exam selected wrong subject')
                                check(parse_qs(urlsplit(page.url).query).get('s')==[subject],'exam query lost')
                                # Language link keeps actual exam choice.
                                target=page.locator('.study-guest-language').get_attribute('href')
                                check(parse_qs(urlsplit(target).query).get('s')==[subject],'exam language switch loses subject')
                                page.locator('.study-guest-language').click()
                                page.wait_for_url(target,wait_until='domcontentloaded',timeout=25000)
                                ready(page,subject)
                                page.wait_for_selector('input[name=subj]:checked',timeout=20000)
                                check(page.locator('input[name=subj]:checked').get_attribute('value')==subject,'switched-language exam subject')
                                alternate='physics' if subject!='physics' else 'linalg'
                                page.locator('input[name=subj][value='+alternate+']').check()
                                ready(page,alternate)
                                check(parse_qs(urlsplit(page.url).query).get('s')==[alternate],'radio change did not update URL')
                                page.reload(wait_until='domcontentloaded')
                                ready(page,alternate)
                                page.wait_for_selector('input[name=subj]:checked',timeout=20000)
                                check(page.locator('input[name=subj]:checked').get_attribute('value')==alternate,'reload lost exam subject')
                            # Exercise browser history on same-document practice transitions.
                            load(page,local_url('practice.html',de)+'#analysis','analysis')
                            page.evaluate("location.hash='#physics'")
                            ready(page,'physics')
                            page.go_back(wait_until='domcontentloaded')
                            ready(page,'analysis')
                            check(not errors,'page errors: '+repr(errors[:3]))
                            journeys+=1
                            print('Navigation journey passed '+tag,flush=True)
                        except Exception as exc:
                            failures.append(tag+': '+str(exc)[:500])
                    # Palette/account checks on a representative real subject page.
                    try:
                        load(page,local_url('linalg.html',de),'linalg')
                        result=page.evaluate(MATRIX)
                        scenarios+=result['scenarios']; checks+=result['checks']
                        minimum=min(minimum,result['minimum'])
                        failures.extend(f'{width}/{lang}: '+f for f in result['failures'])
                        print(f"Navigation matrix {width}/{lang}: {result['scenarios']} scenarios, {result['checks']} checks, {len(result['failures'])} findings",flush=True)
                        # Real browser captures of the checked-in header, using synthetic auth only.
                        output = Path(os.environ.get('SH_NAV_SCREENSHOTS', str(root / 'navigation-screenshots')))
                        output.mkdir(parents=True, exist_ok=True)
                        page.evaluate("""() => {
                          window.SH={...window.SH,sb:null,user:{id:'offline-navigation-fixture'},
                            profile:{nickname:'Synthetic student'},authPending:false,accountDataPending:false,
                            studySetup:{read:()=>({degree:'math',subjects:['analysis','linalg','physics','informatik','chemie'],weeklyHours:6}),skipped:()=>false},
                            resume:{read:()=>null,write:()=>{}},courseProgress:()=>({}),signOut:async()=>({})};
                          document.dispatchEvent(new Event('sh-auth'));
                        }""")
                        for theme in ('light','dark'):
                            page.evaluate("(theme)=>{localStorage.setItem('sh-appearance',JSON.stringify({palette:'storybook',theme}));SHAppearance.reload()}",theme)
                            for menu,selector in [('learn','#study-subjects-button'),('review','#study-review-button'),('more','#study-about-button'),('profile','.study-design>summary')]:
                                page.locator(selector).click()
                                page.screenshot(path=str(output/f'{width}-{lang}-{theme}-{menu}.png'),animations='disabled',timeout=15000)
                                page.keyboard.press('Escape')
                        # Confirm every nav item is visible, including More on narrow phones.
                        for item in page.locator('.study-nav .study-nav-item').all():
                            rect=item.bounding_box()
                            check(rect is not None and rect['x'] >= -1 and rect['x']+rect['width'] <= width+1,'navigation item outside viewport: '+item.inner_text())
                        # Exercise the relocated picker and real click handlers, not only CSS token application.
                        page.locator('#study-about-button').click()
                        page.locator('.study-design-entry .study-profile-appearance > summary').click()
                        chooser=page.locator('.study-design-entry .design-chooser')
                        check(chooser.is_visible(),'relocated design chooser not visible')
                        chooser.locator('[data-theme-choice="light"]').click()
                        check(page.evaluate("SHAppearance.get().theme")=='light','theme click not applied')
                        chooser.locator('[data-palette="skymint"]').click()
                        check(page.evaluate("SHAppearance.get().palette")=='skymint','palette click not applied')
                        chooser.locator('[data-theme-choice="dark"]').click()
                        check(page.evaluate("SHAppearance.get().theme")=='dark','dark mode click not applied')
                        page.keyboard.press('Escape')
                        page.reload(wait_until='domcontentloaded')
                        ready(page,'linalg')
                        check(page.evaluate("SHAppearance.get().palette")=='skymint' and page.evaluate("SHAppearance.get().theme")=='dark','appearance not retained after reload')
                    except Exception as exc:
                        failures.append(f'matrix {width}/{lang}: '+str(exc)[:500])
                finally:
                    context.close()
    finally:
        server.shutdown(); server.server_close(); worker.join()
    for item in failures: print('NAVIGATION FAIL: '+item,flush=True)
    print(f'Navigation totals: {journeys}/20 journeys; {scenarios} palette/account scenarios; {checks} checks; minimum text contrast {minimum:.3f}:1; {len(failures)} findings',flush=True)
    return bool(failures)
