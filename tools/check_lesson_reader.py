"""Check Analysis I and Linear Algebra I reading pages in real Chromium, offline.

Uses the actual checked-in lesson, CSS, MathJax SVG engine, fonts and shell.
No production traffic, login, stored records or account writes.
"""
import argparse
import functools
import http.server
import os
import re
from pathlib import Path
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ANALYSIS_PATHS = tuple(f"{prefix}lesson-{n:02d}.html" for n in range(1,23) for prefix in ("","de/"))
LINALG_PATHS = tuple(f"linalg-{n:02d}.html" for n in range(1,22))
FULL_PALETTE_PATHS = {"lesson-11.html", "de/lesson-11.html", "linalg-11.html", "de/linalg-11.html"}


def reader_paths(root):
    # German Linear Algebra is translated separately. Once a lesson is added,
    # require the same reader and browser gates rather than silently skipping it.
    return (*ANALYSIS_PATHS, *LINALG_PATHS,
            *(f"de/{path}" for path in LINALG_PATHS if (root/"de"/path).is_file()))

INSPECT = r"""expected => {
  const main = document.querySelector('main.reader-prototype');
  const outline = document.querySelector('.reader-rail');
  const visible = e => e.getClientRects().length > 0;
  const fail = [], check = (ok, why) => {if(!ok&&fail.length<25)fail.push(why)};
  const formulas = [...main.querySelectorAll('mjx-container[jax="SVG"]')];
  const staticFormulas = expected.explorer ? formulas.filter(m=>!m.closest('#ss-verdict')) : formulas;
  check(staticFormulas.length >= expected.tex, 'missing static equation containers: '+staticFormulas.length+' / '+expected.tex);
  check(staticFormulas.filter(m=>m.getAttribute('display')==='true').length >= expected.display, 'missing display equations');
  check(!main.querySelector('[data-mml-node="merror"],mjx-merror,[data-mjx-error]'), 'MathJax error in lesson');
  check(!outline.querySelector('[data-mml-node="merror"],mjx-merror,[data-mjx-error]'), 'MathJax error in outline');
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  let node;
  while(node=walker.nextNode()){
    if(node.parentElement.closest('style,script,mjx-container,svg,textarea,code,pre'))continue;
    if(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\\\([\s\S]*?\\\)/.test(node.textContent))check(false,'raw TeX: '+node.textContent.slice(0,80));
  }
  const anchors = [...main.querySelectorAll('.reader-toc a[href^="#"]')];
  check(anchors.length===expected.links,'contents link count '+anchors.length+' / '+expected.links);
  check(anchors.every(a=>document.getElementById(decodeURIComponent(a.hash.slice(1)))),'missing contents destination');
  check(main.querySelectorAll('[id^="proof-"]').length===expected.proofs,'proof anchors not all present');
  check(main.querySelectorAll('[id^="ex-"]').length===expected.exercises,'exercise anchors missing');
  const font = getComputedStyle(main).fontFamily;
  for(const e of main.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,th,td,summary,.sp-story,.sp-formal,.label,.examsrc,.legend')){
    // Dynamically generated study/account UI uses its own intentional utility face.
    if(e.closest('.sh-progress,.lesson-actions,.sh-comments,.sh-rail,.sh-low-note,.study-login-prompt,.sh-connector,.sh-my-note'))continue;
    if(e.closest('mjx-container')||!visible(e))continue;
    check(getComputedStyle(e).fontFamily===font,'mixed reading font: '+e.tagName+'.'+e.className+' '+e.textContent.slice(0,45));
  }
  const recap = main.querySelector('[id^="recap-of-lesson-"]')?.closest('.box') || main.querySelector('.box');
  check(!!recap,'recap spacing reference missing');
  if(recap){
    const reference=parseFloat(getComputedStyle(recap).paddingLeft);
    check(reference>=16,'recap padding below 16px');
    for(const box of main.querySelectorAll('dl.meta,.box,.story,.frame,.exam,.ladder,.check,.badday,.sp-formal')){
      if(!visible(box))continue;
      const c=getComputedStyle(box);
      for(const edge of ['paddingLeft','paddingRight','paddingTop','paddingBottom']){
        check(Math.abs(parseFloat(c[edge])-reference)<.5,'box spacing differs from recap: '+box.className+' '+edge+' '+c[edge]+' vs '+reference);
      }
    }
    for(const el of main.querySelectorAll('details:not(.reader-toc):not(.reader-source)>summary,details:not(.reader-toc):not(.reader-source)>div')){
      if(!visible(el))continue;
      check(Math.abs(parseFloat(getComputedStyle(el).paddingLeft)-reference)<.5,'disclosure spacing differs from recap');
      check(Math.abs(parseFloat(getComputedStyle(el).paddingRight)-reference)<.5,'disclosure spacing differs from recap');
    }
  }
  const pageWidth=document.documentElement.clientWidth;
  check(Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)<=pageWidth+1,'document overflow');
  let wide=0, wideTables=0;
  // Test actual reachability, not just the initial viewport position. Wide
  // mathematical tables may scroll, but must fit their wrapper on the page.
  for(const wrapper of main.querySelectorAll('.table-wrap')){
    if(!visible(wrapper))continue;
    const bounds=wrapper.getBoundingClientRect();
    check(bounds.left>=-1&&bounds.right<=pageWidth+1,'table wrapper outside screen');
    const saved=wrapper.scrollLeft;
    wrapper.scrollLeft=0;
    const initial=wrapper.getBoundingClientRect().left+wrapper.clientLeft;
    const range=wrapper.scrollWidth-wrapper.clientWidth;
    if(range>1){
      wideTables++;
      check(wrapper.classList.contains('reader-table-wide'),'scrollable table not marked');
      check(wrapper.tabIndex===0&&!!wrapper.getAttribute('aria-label'),'wide table not keyboard reachable or labelled');
      wrapper.scrollLeft=range;
      check(wrapper.scrollLeft>=range-1,'cannot reach last table column');
      wrapper.scrollLeft=0;
    }
    for(const m of wrapper.querySelectorAll('mjx-container[jax="SVG"]')){
      if(!visible(m))continue;
      const svg=m.querySelector(':scope > svg');
      if(!svg)continue;
      const rect=svg.getBoundingClientRect();
      check(!m.classList.contains('reader-math-scroll'),'nested equation scrolling in table');
      check(Math.abs(rect.width-svg.width.baseVal.value)<=2,'table equation shrunk');
      check(rect.left>=initial-1&&rect.right<=initial+wrapper.scrollWidth+1,
            'table equation not fully reachable: '+rect.left.toFixed(1)+'..'+rect.right.toFixed(1));
    }
    wrapper.scrollLeft=saved;
  }
  for(const m of formulas){
    if(!visible(m))continue;
    const svg=m.querySelector(':scope > svg');
    if(!svg){check(false,'equation has no SVG');continue}
    const b=m.getBoundingClientRect();
    check(b.width>0&&b.height>0,'invisible equation');
    if(m.closest('.table-wrap'))continue; // fully tested within its scroll region above
    if(m.classList.contains('reader-math-wide')){
      wide++;
      check(m.tabIndex===0,'wide equation not keyboard reachable');
      check(m.scrollWidth>=m.clientWidth,'invalid equation scroll area');
      check(Math.abs(svg.getBoundingClientRect().width-svg.width.baseVal.value)<=2,'wide equation shrunk');
      check(b.right<=pageWidth+1&&b.left>=-1,'wide equation outside screen: '+b.left.toFixed(1)+'..'+b.right.toFixed(1)+' '+m.parentElement.tagName+'.'+m.parentElement.className);
    }else if(m.getAttribute('display')==='true'){
      check(Math.abs(svg.getBoundingClientRect().width-svg.width.baseVal.value)<=2,'display equation shrunk');
    }
  }
  return {fail,formulas:formulas.length,display:formulas.filter(m=>m.getAttribute('display')==='true').length,wide,wideTables,font};
}"""

MATRIX = r"""async full => {
 const main=document.querySelector('main.reader-prototype'), app=window.SHAppearance;
 const failures=[];let scenarios=0,checks=0,min=Infinity,label='';
 const check=(ok,why)=>{checks++;if(!ok&&failures.length<60)failures.push(label+': '+why)};
 const frame=()=>new Promise(r=>requestAnimationFrame(r));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const rgb=c=>{ctx.clearRect(0,0,1,1);ctx.fillStyle='#000';ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].map(v=>v/255)};
 const over=(a,b)=>[...[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])),1];
 const bg=e=>{const layers=[];for(let n=e;n;n=n.parentElement)layers.push(rgb(getComputedStyle(n).backgroundColor));return layers.reverse().reduce((b,a)=>over(a,b),[1,1,1,1])};
 const lum=c=>c.slice(0,3).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const samples=[...main.querySelectorAll('header h1,header .lead,h2,h3[id^="proof-"],.frame .label,.sp-story,.sp-formal,.exam .label,.ladder .label,.reader-toc summary')];
 for(const palette of (full?app.palettes:['storybook','clear']))for(const theme of ['light','dark']){
   label=palette+'/'+theme;scenarios++;
   localStorage.setItem('sh-appearance',JSON.stringify({palette,theme}));app.reload();
   await document.fonts.ready;await frame();await frame();
   check(app.get().palette===palette&&app.get().theme===theme,'appearance not applied');
   const w=document.documentElement.clientWidth;
   const scroll=Math.max(document.documentElement.scrollWidth,document.body.scrollWidth);
   let overflow='document overflow: '+scroll+'px / '+w+'px';
   if(scroll>w+1){
     const offenders=[...document.querySelectorAll('body *')].filter(e=>{
       const b=e.getBoundingClientRect();
       if(!b.width||b.right<=w+1)return false;
       for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){
         if(/^(auto|scroll|hidden|clip)$/.test(getComputedStyle(p).overflowX)&&p.getBoundingClientRect().right<=w+1)return false;
       }
       return true;
     }).map(e=>[e.tagName,e.id,e.getAttribute('class'),Math.round(e.getBoundingClientRect().right),e.clientWidth,e.scrollWidth])
       .sort((a,b)=>b[3]-a[3]).slice(0,8);
     overflow+=' '+JSON.stringify(offenders);
   }
   check(scroll<=w+1,overflow);
   const font=getComputedStyle(main).fontFamily;
   for(const e of samples){
     if(!e.getClientRects().length)continue;
     const b=bg(e),a=over(rgb(getComputedStyle(e).color),b),ratio=(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
     min=Math.min(min,ratio);
     check(ratio>=4.5,'text contrast '+e.textContent.trim().slice(0,35)+' '+ratio.toFixed(3));
     check(getComputedStyle(e).fontFamily===font,'mixed reading font');
   }
 }
 return {scenarios,checks,min,failures};
}"""


def audit_subspace_explorer(page):
    select = page.locator("#ss-set")
    verdict = page.locator("#ss-verdict")
    counts = (7, 4, 3, 1, 3, 2, 1, 4)
    assert select.locator("option").count() == len(counts)
    original = select.input_value()
    rendered = r"""expected => {
        const panel = document.querySelector("#ss-verdict");
        return panel.querySelectorAll('mjx-container[jax="SVG"] > svg').length === expected &&
               !panel.querySelector('[data-mml-node="merror"],mjx-merror,[data-mjx-error]') &&
               !/\$[^$]+\$/.test(panel.textContent);
    }"""
    for index, count in enumerate(counts):
        select.select_option(str(index))
        page.wait_for_function(rendered, arg=count, timeout=10000)
        assert verdict.is_visible()
    select.select_option(original)
    page.wait_for_function(rendered, arg=counts[int(original)], timeout=10000)
    print(f"Subspace explorer: {len(counts)}/{len(counts)} formula states rendered.", flush=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def audit_active_outline(page):
    """Reproduce #403's off-screen active link on a short desktop viewport."""
    page.set_viewport_size({"width":1280,"height":480})
    button=page.locator(".reader-all")
    for expanded in (False, True):
        if (button.get_attribute("aria-pressed")=="true") != expanded:
            button.evaluate("(button)=>button.click()")
        for anchor in ("proof-a", "ex-8", "proof-a"):
            # Scroll the actual lesson, not an outline link: Playwright clicking
            # a hidden link would scroll the rail itself and mask the regression.
            y=page.evaluate("""id=>{
                document.getElementById(id).scrollIntoView({block:'start',behavior:'instant'});
                return scrollY;
            }""",anchor)
            page.wait_for_function("""id=>document.querySelector(
                '.reader-rail a[aria-current=location]')?.hash==='#'+id""",arg=anchor)
            geometry=page.evaluate("""()=>{
                const rail=document.querySelector('.reader-rail');
                const link=rail.querySelector('a[aria-current=location]');
                const rr=rail.getBoundingClientRect(), ar=link.getBoundingClientRect();
                const top=rr.top+rail.clientTop;
                return {visible:ar.top>=top-1 && ar.bottom<=top+rail.clientHeight+1,
                        overflow:rail.scrollHeight>rail.clientHeight, y:scrollY};
            }""")
            assert geometry["overflow"], "outline fixture did not overflow"
            assert geometry["visible"], f"active outline link clipped: {anchor}, expanded={expanded}"
            assert abs(geometry["y"]-y)<=1, "outline follow moved the lesson"
    print("Reader active outline: six desktop scroll transitions passed.",flush=True)


def audit_lesson_reader(browser, root, screenshots=None):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root)))
    worker = threading.Thread(target=server.serve_forever, daemon=True)
    worker.start()
    origin = f"http://127.0.0.1:{server.server_port}"
    failures = []
    journeys = scenarios = checks = 0
    minimum = float("inf")
    if screenshots:
        screenshots.mkdir(parents=True, exist_ok=True)
    paths = reader_paths(root)
    try:
        for path in paths:
            source=(root/path).read_text(encoding="utf-8")
            body=re.search(r"<main\b[^>]*>[\s\S]*?</main>",source).group()
            toc=re.search(r'<details\b[^>]*class="[^"]*\btoc\b[^"]*"[^>]*>[\s\S]*?</details>',body).group()
            # Raw script strings do not all render as static lesson text.
            # The Lesson 5 explorer is tested separately for every option.
            static_body=re.sub(r"<(script|style)\b[^>]*>[\s\S]*?</\1>|<!--[\s\S]*?-->", "", body, flags=re.I)
            expected={"tex":len(re.findall(r"\$\$[\s\S]*?\$\$|\$[^$\n]+\$",static_body)),
                      "display":len(re.findall(r"\$\$[\s\S]*?\$\$",static_body)),
                      "explorer":path.endswith("linalg-05.html"),
                      "links":len(re.findall(r'href="#[^"]+"',toc)),
                      "proofs":len(re.findall(r'id="proof-[^"]+"',body)),
                      "exercises":len(re.findall(r'id="ex-[^"]+"',body))}
            for width in (390,1280):
                context = browser.new_context(viewport={"width":width,"height":844}, is_mobile=width==390,
                    has_touch=width==390, service_workers="block", reduced_motion="reduce")
                context.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin+"/")
                              and r.request.method in ("GET","HEAD") else r.abort())
                page = context.new_page()
                errors = []
                page.on("pageerror",lambda e:errors.append(str(e)))
                tag=f"{path} {width}px"
                try:
                    response=page.goto(origin+"/"+path,wait_until="load",timeout=30000)
                    assert response and response.ok
                    page.wait_for_function("document.querySelector('main.reader-prototype')?.dataset.readerMath==='ready' && window.SHAppearance",timeout=30000)
                    page.evaluate("document.fonts.ready")
                    assert page.locator(".reader-rail").count()==1
                    assert page.locator(".reader-toc").count()==1
                    anchor=page.evaluate("""()=>{const links=[...document.querySelectorAll('.reader-toc a[href^="#"]')];return (links.find(a=>a.hash==='#proof-a')||links[Math.min(2,links.length-1)]).hash}""")
                    if width==390:
                        summary=page.locator(".reader-toc>summary")
                        summary.click()
                        page.locator(f".reader-toc a[href='{anchor}']").click()
                        assert not page.locator(".reader-toc").evaluate("(e)=>e.open")
                    else:
                        page.locator(".reader-all").click()
                        page.locator(f".reader-rail a[href='{anchor}']").click()
                    page.wait_for_function("hash=>location.hash===hash",arg=anchor)
                    page.wait_for_function("hash=>document.querySelector('.reader-toc a[aria-current=location]')?.hash===hash",arg=anchor)
                    # All hints, solutions, proof repetitions and source links must render too.
                    page.evaluate("()=>document.querySelectorAll('main.reader-prototype details:not(.reader-toc)').forEach(d=>d.open=true)")
                    page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                    if expected["explorer"]:
                        audit_subspace_explorer(page)
                    result=page.evaluate(INSPECT,expected)
                    failures.extend(tag+": "+s for s in result["fail"])
                    print(f"Reader {tag}: {result['formulas']} equations, {result['display']} displays, {result['wide']} wide equations, {result['wideTables']} wide tables; {len(result['fail'])} content/layout findings.",flush=True)
                    if screenshots and path.endswith('lesson-11.html'):
                        for theme in ("light","dark"):
                            page.evaluate("(theme)=>{localStorage.setItem('sh-appearance',JSON.stringify({palette:'clear',theme}));SHAppearance.reload();}",theme)
                            page.evaluate("document.fonts.ready")
                            for anchor in ("proof-a","proof-b","proof-c","proof-d","ex-8"):
                                page.locator("#"+anchor).scroll_into_view_if_needed()
                                page.screenshot(path=str(screenshots/f"reader-{width}-{'de' if path.startswith('de/') else 'en'}-{theme}-{anchor}.png"))
                    m=page.evaluate(MATRIX,path in FULL_PALETTE_PATHS)
                    scenarios+=m["scenarios"];checks+=m["checks"];minimum=min(minimum,m["min"])
                    failures.extend(tag+": "+s for s in m["failures"])
                    if width==1280 and path.endswith("lesson-11.html"):
                        audit_active_outline(page)
                    journeys+=1
                    print(f"Reader {tag}: {m['scenarios']} appearance scenarios, {m['checks']} checks; {len(m['failures'])} findings.",flush=True)
                except Exception as error:
                    failures.append(tag+": "+str(error)[:450])
                finally:
                    failures.extend(tag+": page error: "+e[:250] for e in errors)
                    context.close()
    finally:
        server.shutdown();server.server_close();worker.join()
    print(f"Reader totals: {journeys}/{len(paths)*2} full-page journeys; {scenarios} appearances; {checks} checks; minimum contrast {minimum:.3f}:1; {len(failures)} findings.",flush=True)
    for failure in failures:print("READER FAIL: "+failure,flush=True)
    return bool(failures)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--screenshots",type=Path)
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        try:
            raise SystemExit(audit_lesson_reader(browser,ROOT,args.screenshots))
        finally:
            browser.close()
