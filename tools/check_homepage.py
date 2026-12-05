"""Offline browser regression for the real EN/DE homepages and shared shell.
All account data is synthetic, injected through the existing window.SH boundary.
No authentication requests or production access are allowed.
"""
import argparse
import functools
import http.server
import os
from pathlib import Path
import threading
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

MATRIX = r"""async () => {
  const appearance = window.SHAppearance;
  const original = window.SH;
  const main = document.querySelector('main.study-home');
  const primary = document.getElementById('cockpit-primary');
  const cards = Array.from(main.querySelectorAll('.subject-card'));
  const panel = document.getElementById('course-grid-panel');
  const tools = document.getElementById('cockpit-tools');
  const recent = document.getElementById('cockpit-recent');
  const de = document.documentElement.lang === 'de';
  const base = new URL(de ? '../' : './', location.href);
  const resumes = {
    'analysis-lesson': {href: new URL(de ? 'lesson-11.html#proof-a' : 'de/lesson-11.html#proof-a', base).href,
      title: de ? 'The Climber and the Tide' : 'Die Kletterin und die Gezeiten', at: 2},
    'linalg-lesson': {href: new URL(de ? 'de/linalg-01.html' : 'linalg-01.html', base).href,
      title: 'Synthetic older activity', at: 1},
    'physics-lesson': {href: 'https://invalid.invalid/not-allowed', title: 'Invalid external URL', at: 3}
  };
  const expectedResume = new URL(de ? 'de/lesson-11.html#proof-a' : 'lesson-11.html#proof-a', base).href;
  const expectedTitle = de ? 'Die Kletterin und die Gezeiten' : 'The Climber and the Tide';
  const progress = {'lesson-01.html':{done:true}, 'lesson-02.html':{done:false},
    'lesson-23.html':{done:true}, 'linalg-01.html':{done:true}, 'phys-01.html':{done:true},
    'inf-01.html':{done:true}, 'chemie-01.html':{done:true}, 'refresher-01.html':{done:true}};
  const failures = [], minima = {text:Infinity, button:Infinity, boundary:Infinity, focus:Infinity, progress:Infinity};
  let checks = 0, scenarios = 0, label = 'initial';
  const verify = (condition, message) => {
    checks++;
    if (!condition && failures.length < 50) failures.push(label + ': ' + message);
  };
  const visible = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const state = (name, pending=false) => {
    window.SH = name === 'guest' ? original : {
      ...original, sb:null, user:{id:'offline-homepage-fixture'}, profile:{nickname:'Synthetic student'},
      authPending:false, accountDataPending:pending,
      studySetup:{read:()=>({degree:'math',subjects:['analysis','linalg','physics','informatik','chemie'],weeklyHours:6}),skipped:()=>false},
      resume:{read:kind=>name==='returning' ? resumes[kind]||null : null},
      courseProgress:()=>name==='returning' ? progress : {}
    };
    document.dispatchEvent(new Event('sh-auth'));
  };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  const rgb = c => {
    ctx.clearRect(0,0,1,1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0,0,1,1);
    return Array.from(ctx.getImageData(0,0,1,1).data).map(v=>v/255);
  };
  const over = (top, bottom) => [
    ...[0,1,2].map(i=>top[i]*top[3]+bottom[i]*(1-top[3])), 1
  ];
  function bg(e) {
    const chain = [];
    for(let n=e;n;n=n.parentElement) chain.push(rgb(getComputedStyle(n).backgroundColor));
    return chain.reverse().reduce((b,t)=>over(t,b),[1,1,1,1]);
  }
  const lum = c => c.slice(0,3).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const ratio = (a,b) => (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  function contrast(kind, a, b, threshold, message) {
    const r = ratio(a,b);
    minima[kind]=Math.min(minima[kind],r);
    // Canvas quantizes CSS color() values to 8-bit channels, as rendered by Chromium.
    verify(r >= threshold, message + ' ' + r.toFixed(3) + ':1 (expected ' + threshold + ':1)');
  }
  const apply = (palette, theme) => {
    localStorage.setItem('sh-appearance',JSON.stringify({palette,theme}));
    appearance.reload();
  };
  state('empty',true); await frame();
  verify(cards.every(c=>!visible(c.querySelector('.cockpit-progress'))),'pending account must not show stale progress');
  for(const name of ['guest','empty','returning']) {
    state(name); await frame();
    if(name==='returning') {
      recent.open=true;
      for(let attempt=0;attempt<300 && main.querySelector('#cockpit-heading').textContent!==expectedTitle;attempt++) await frame();
      verify(main.querySelector('#cockpit-heading').textContent===expectedTitle,'localized actual lesson title');
      verify(recent.querySelector('a')?.href.includes('/linalg-01.html'),'older resume retained');
    }
    for(const palette of appearance.palettes) for(const theme of ['light','dark']) {
      label = [name,palette,theme].join('/');
      apply(palette,theme); await frame(); await document.fonts.ready;
      scenarios++;
      verify(appearance.get().palette===palette && appearance.get().theme===theme,'active palette/theme');
      verify(document.documentElement.clientWidth <= innerWidth+1 && Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)<=innerWidth+1,'document overflow');
      verify(main.classList.contains('cockpit-returning')===(name==='returning'),'correct homepage state');
      verify(!visible(main.querySelector('.study-continue')),'old resume panel hidden');
      verify(name==='returning' ? tools.parentElement.id==='cockpit-main' : tools.previousElementSibling===panel,'study tool order');
      verify(name==='returning' ? primary.href===expectedResume : primary.getAttribute('href')==='start.html','primary destination');
      verify(name==='returning' || main.querySelector('#cockpit-start a')?.getAttribute('href')==='#course-grid-panel','subject list link');
      if(name==='returning') verify(main.querySelector('#cockpit-heading').textContent===expectedTitle,'localized title persists through palette change');
      verify(visible(recent)===(name==='returning'),'other resume disclosure');
      verify(name!=='returning'||recent.querySelectorAll('a').length===1,'only valid older resume displayed');
      verify(cards.every(c=>visible(c.querySelector('.cockpit-progress'))===(name!=='guest')),'completion visibility');
      if(name!=='guest') verify(cards.every(c=>c.querySelector('.cockpit-count').textContent.startsWith((name==='returning'?'1':'0')+' / ')),'completion counts');
      for(const e of main.querySelectorAll('h1,h2,h3,p,a,summary,.cockpit-count,.course-icon')) {
        if(!visible(e)) continue;
        const b=bg(e), c=getComputedStyle(e), foreground=over(rgb(c.color),b);
        contrast(e===primary?'button':'text',foreground,b,4.5,(e.id||e.className||e.tagName)+' text');
        const rect=e.getBoundingClientRect();
        verify(rect.left>=-1 && rect.right<=innerWidth+1,'element overflow: '+(e.id||e.tagName));
      }
      for(const e of [primary,...cards.filter(visible).map(c=>c.querySelector('.app-button')),...tools.querySelectorAll('a')]) {
        verify(e.getBoundingClientRect().height>=43.9,'touch target height: '+e.textContent.trim());
      }
      for(const e of [primary,...cards.filter(visible).map(c=>c.querySelector('.app-button'))]) {
        e.focus({preventScroll:true});
        const c=getComputedStyle(e), surround=bg(e.parentElement);
        contrast('boundary',over(rgb(c.borderTopColor),surround),surround,3,'button boundary');
        verify(c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>=2,'keyboard focus outline');
        contrast('focus',over(rgb(c.outlineColor),surround),surround,3,'focus contrast');
        e.blur();
      }
      if(name==='returning') for(const c of cards.filter(visible)){
        const track=c.querySelector('.cockpit-track'), fill=track.firstElementChild;
        contrast('progress',bg(fill),bg(track),3,'progress fill');
        contrast('progress',over(rgb(getComputedStyle(track).borderTopColor),bg(track)),bg(track),3,'progress track boundary');
      }
    }
  }
  state('guest'); await frame();
  label='sign-out';
  verify(primary.getAttribute('href')==='start.html','resume cleared');
  verify(!visible(recent)&&recent.querySelectorAll('a').length===0,'older resumes cleared');
  verify(cards.every(c=>!visible(c.querySelector('.cockpit-progress'))),'account progress cleared');
  const links=[...main.querySelectorAll('.cockpit-tools a,.cockpit-explore a,.subject-card .app-button,#cockpit-start a')].map(a=>a.href);
  return {scenarios, checks, failures, minima, links, palettes:appearance.palettes.length};
}"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def audit_homepage(browser, root):
    """Return failures; never contact a network service outside the local static server."""
    handler = functools.partial(QuietHandler, directory=str(root))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    origin = f'http://127.0.0.1:{server.server_port}'
    failures = []
    scenarios = checks = 0
    minima = {}
    try:
        for path in ('index.html', 'de/index.html'):
            for width in (390, 1280):
                label = f'{path} {width}px'
                context = browser.new_context(viewport={'width':width,'height':844},
                    is_mobile=width==390, has_touch=width==390, reduced_motion='reduce',
                    service_workers='block')
                context.route('**/*', lambda route: route.continue_() if
                    route.request.url.startswith(origin + '/') and route.request.method in ('GET','HEAD')
                    else route.abort())
                page = context.new_page()
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.on('console', lambda msg: errors.append(msg.text) if msg.type=='error'
                    and 'Failed to load resource: net::ERR_' not in msg.text else None)
                try:
                    response = page.goto(origin+'/'+path, wait_until='load', timeout=30000)
                    assert response and response.status == 200
                    page.wait_for_function("window.SHAppearance && window.SH && document.querySelector('.study-continue') && document.querySelector('.cockpit-active')")
                    page.keyboard.press('Tab')
                    result = page.evaluate(MATRIX)
                    scenarios += result['scenarios']
                    checks += result['checks']
                    failures.extend(label+': '+f for f in result['failures'])
                    for key, value in result['minima'].items():
                        minima[key] = min(minima.get(key, float('inf')), value)
                    for href in result['links']:
                        url = urlsplit(href)
                        target = root / unquote(url.path.lstrip('/'))
                        if url.netloc != urlsplit(origin).netloc or not (target.is_file() or (target/'index.html').is_file()):
                            failures.append(label+': missing local destination '+url.path)
                    print(f"Homepage {label}: {result['scenarios']} palette/state scenarios, {result['checks']} checks; {len(result['failures'])} matrix findings.",flush=True)
                except Exception as error:
                    failures.append(label+': '+str(error))
                finally:
                    failures.extend(label+': console/page error: '+error for error in errors)
                    context.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join()
    print(f'Homepage totals: {scenarios} scenarios, {checks} checks; contrast minima: {minima}; {len(failures)} findings.',flush=True)
    for finding in failures:
        print('HOMEPAGE FAIL: '+finding,flush=True)
    return failures


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=ROOT)
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        try:
            raise SystemExit(bool(audit_homepage(browser,args.root)))
        finally:
            browser.close()
