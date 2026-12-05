/* Analysis reading layout: preserve existing lesson content and anchors. */
(function(){
 /* Shared reader for every lesson-type page since Dec 2026: lessons, refreshers, Serien and method pages of all subjects. */
 const main=document.querySelector('main'), header=main?.querySelector(':scope > header');
 let toc=main?.querySelector(':scope > details.toc'), list=toc?.querySelector(':scope > ol');
 const de=document.documentElement.lang==='de', L=(en,ger)=>de?ger:en;
 // Pages without a contents list (most Serien, some refreshers): build one from the section headings.
 if(main&&header&&!toc){
  const hs=Array.from(main.querySelectorAll('h2[id]')).filter(h=>!h.closest('aside,.sh-progress,nav'));
  if(hs.length>=2){
   toc=document.createElement('details');toc.className='toc';
   const s=document.createElement('summary');s.textContent=L('Contents','Inhalt');
   list=document.createElement('ol');
   hs.forEach(h=>{const li=document.createElement('li'),a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent.replace(/\s+/g,' ').trim();li.append(a);list.append(li);});
   toc.append(s,list);header.after(toc);
  }
 }
 if(!main||!toc||!list||!header||main.classList.contains('reader-prototype'))return;
 const page=(location.pathname.split('/').pop()||'');
 const railTitle=/^serie-/.test(page)?L('On this sheet','Auf diesem Blatt'):/refresher/.test(page)?L('In this unit','In dieser Einheit'):/method/.test(page)?L('On this page','Auf dieser Seite'):L('In this lesson','In dieser Lektion');
 main.classList.add('reader-prototype');
 const summary=toc.querySelector(':scope > summary'); if(!summary)return;
 toc.classList.add('reader-toc');toc.open=false;
 const current=document.createElement('span');current.className='reader-current';current.textContent=L('Overview','Übersicht');
 summary.append(current);
 // The existing lists contain ol siblings after li; nest them under the owning chapter.
 function normalize(ol){
  let owner=null;
  Array.from(ol.children).forEach(el=>{
   if(el.tagName==='LI'){owner=el;Array.from(el.children).filter(x=>x.tagName==='OL').forEach(normalize);}
   else if(el.tagName==='OL'&&owner){owner.append(el);normalize(el);}
  });
 }
 normalize(list);
 // Reuse the existing wrapper if overlay.js has already run, otherwise establish it first.
 let wrap=main.closest('.sh-read');if(!wrap){wrap=document.createElement('div');wrap.className='sh-read';main.before(wrap);wrap.append(main);}
 wrap.classList.add('reader-wrap');document.documentElement.classList.add('sh-has-rail');
 wrap.querySelector(':scope > .sh-rail')?.remove();
 const rail=document.createElement('nav');rail.className='sh-rail reader-rail';rail.setAttribute('aria-label',L('Lesson outline','Lektionsübersicht'));
 const label=document.createElement('p');label.className='reader-rail-title';label.textContent=railTitle;
 const outline=list.cloneNode(true);const all=document.createElement('button');all.type='button';all.className='reader-all';all.textContent=L('Show all subsections','Alle Unterabschnitte anzeigen');all.setAttribute('aria-pressed','false');
 rail.append(label,outline,all);if(!outline.querySelector('ol'))all.hidden=true;wrap.insertBefore(rail,main);
 all.onclick=()=>{const open=rail.classList.toggle('reader-all-open');all.setAttribute('aria-pressed',String(open));all.textContent=open?L('Show current chapter only','Nur aktuellen Abschnitt anzeigen'):L('Show all subsections','Alle Unterabschnitte anzeigen');};
 // Fold script citations only. The full objectives and story stay visible.
 const meta=main.querySelector(':scope > dl.meta');
 if(meta){const groups=Array.from(meta.children);const group=groups.find(g=>/^(Script|Skript)/i.test(g.querySelector('dt')?.textContent||''));const dd=group?.querySelector('dd');
  if(dd){const details=document.createElement('details');details.className='reader-source';const s=document.createElement('summary');s.textContent=L('Open script references','Skriptverweise öffnen');const body=document.createElement('div');Array.from(dd.childNodes).forEach(n=>body.append(n));details.append(s,body);dd.append(details);}
 }
 const navs=[list,outline], maps=navs.map(nav=>Array.from(nav.querySelectorAll('a[href^="#"]')).map(a=>{let id;try{id=decodeURIComponent(a.hash.slice(1));}catch(_){return null;}const target=document.getElementById(id);return target?{a,target,id}:null;}).filter(Boolean));
 // The current location follows scrolling, not a fabricated completion percentage.
 let previous=null,queued=false;
 maps[0].forEach(item=>item.target.classList.add('reader-anchor'));
 // Move only the desktop rail, after its active branch has expanded.
 // Avoid scrollIntoView here: it can scroll the lesson itself or steal the
 // reader's chosen position. Leave manual rail scrolling alone until the
 // active section changes.
 function revealRailLink(link){
  if(!link||!rail.clientHeight||!link.getClientRects().length)return;
  const rr=rail.getBoundingClientRect(), ar=link.getBoundingClientRect();
  const top=rr.top+rail.clientTop, bottom=top+rail.clientHeight;
  if(ar.top<top||ar.height>rail.clientHeight){
   if(ar.top<top||ar.bottom>bottom)rail.scrollTop+=ar.top-top;
  }else if(ar.bottom>bottom)rail.scrollTop+=ar.bottom-bottom;
 }
 function mark(){queued=false;let active=null;
  const mobile=innerWidth<1200;
  const control=mobile?summary.getBoundingClientRect().height:0;
  for(const item of maps[0]){const r=item.target.getBoundingClientRect();const margin=parseFloat(getComputedStyle(item.target).scrollMarginTop)||0;const threshold=mobile?Math.max(control,margin)+12:Math.max(margin+12,Math.min(150,innerHeight*.2));if(item.target.getClientRects().length&&r.top<=threshold)active=item.id;}
  if(active===previous)return;previous=active;
  maps.forEach(items=>{items.forEach(item=>{item.a.removeAttribute('aria-current');item.a.closest('li')?.classList.remove('reader-active-branch');});
    const match=items.find(x=>x.id===active);if(!match)return;
    match.a.setAttribute('aria-current','location');for(let li=match.a.closest('li');li&&li.closest('ol');li=li.parentElement?.closest('li'))li.classList.add('reader-active-branch');
  });
  if(!mobile)revealRailLink(maps[1].find(x=>x.id===active)?.a);
  const item=maps[0].find(x=>x.id===active);let top=item?.a.closest('li');while(top?.parentElement?.closest('li'))top=top.parentElement.closest('li');
  current.textContent=top?.querySelector(':scope > a')?.textContent?.trim()||L('Overview','Übersicht');
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(mark);}}
 toc.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const item=maps[0].find(x=>x.a===link);
  if(!item)return;
  toc.open=false;
  // Let the native hash navigation/history run, then align after the contents
  // disclosure collapses. Focus follows the destination for keyboard readers.
  requestAnimationFrame(()=>{
   for(let p=item.target.parentElement;p&&p!==main;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
   if(!item.target.hasAttribute('tabindex'))item.target.setAttribute('tabindex','-1');
   item.target.focus({preventScroll:true});
   item.target.scrollIntoView({block:'start',behavior:'instant'});
   queue();
  });
 });
 toc.addEventListener('keydown',e=>{if(e.key==='Escape'&&toc.open){toc.open=false;summary.focus();}});
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('hashchange',queue);
 main.addEventListener('toggle',queue,true);
 let printState=[];addEventListener('beforeprint',()=>{printState=[toc,...main.querySelectorAll('.reader-source')].map(el=>[el,el.open]);printState.forEach(([el])=>el.open=true);});addEventListener('afterprint',()=>printState.forEach(([el,open])=>el.open=open));
 // Wait for the site's real MathJax engine, including equations in folded answers.
 // For unusually wide equations use their intrinsic size instead of crushing
 // fractions and subscripts. Each scrollable equation is keyboard reachable.
 let mathQueued=false;
 function fitEquations(){
  mathQueued=false;
  for(const m of main.querySelectorAll('mjx-container[jax="SVG"]')){
   const svg=m.querySelector(':scope > svg');
   if(!svg||!m.getClientRects().length)continue;
   // A mathematical table is a single scroll region. Never create a nested
   // equation scroller or compress a formula inside a table cell.
   if(m.closest('.table-wrap')){
    m.classList.remove('reader-math-scroll','reader-math-wide');
    if(m.classList.contains('reader-math-managed')){
     m.removeAttribute('tabindex');m.removeAttribute('title');
     m.classList.remove('reader-math-managed');
    }
    continue;
   }
   const display=m.getAttribute('display')==='true';
   let p=m.parentElement;
   while(p&&p!==main&&(!p.clientWidth||getComputedStyle(p).display==='inline'))p=p.parentElement;
   if(!p)continue;
   const cs=getComputedStyle(p), available=p.clientWidth-parseFloat(cs.paddingLeft||0)-parseFloat(cs.paddingRight||0);
   // SVG's width attribute is MathJax's intrinsic ex measure, unaffected by CSS max-width.
   const natural=svg.width?.baseVal?.value || svg.getBoundingClientRect().width;
   const wide=available>0&&natural>available+1;
   m.classList.toggle('reader-math-scroll',wide&&!display);
   m.classList.toggle('reader-math-wide',wide);
   if(wide){
    m.setAttribute('tabindex','0');
    m.setAttribute('title',L('Scroll to read the complete equation','Scrollen, um die ganze Formel zu lesen'));
   }else if(m.classList.contains('reader-math-managed')){
    m.removeAttribute('tabindex');m.removeAttribute('title');
   }
   if(wide)m.classList.add('reader-math-managed');
  }
  for(const table of main.querySelectorAll('.table-wrap')){
   if(!table.getClientRects().length)continue;
   const wide=table.scrollWidth>table.clientWidth+1;
   table.classList.toggle('reader-table-wide',wide);
   if(wide){
    if(!table.hasAttribute('tabindex')){
     table.setAttribute('tabindex','0');
     table.dataset.readerTableManaged='true';
    }
    if(!table.hasAttribute('aria-label')){
     const label=L('Table — scroll horizontally to read all columns','Tabelle – horizontal scrollen, um alle Spalten zu lesen');
     table.setAttribute('aria-label',label);
     table.setAttribute('role','region');
     table.dataset.readerTableLabel='true';
    }
   }else{
    if(table.dataset.readerTableManaged){table.removeAttribute('tabindex');delete table.dataset.readerTableManaged;}
    if(table.dataset.readerTableLabel){table.removeAttribute('aria-label');table.removeAttribute('role');delete table.dataset.readerTableLabel;}
   }
  }
 }
 function queueMath(){if(!mathQueued){mathQueued=true;requestAnimationFrame(fitEquations);}}
 addEventListener('resize',queueMath,{passive:true});
 main.addEventListener('toggle',queueMath,true);
 document.addEventListener('sh-appearance',queueMath);
 const rootObserver=new MutationObserver(queueMath);
 rootObserver.observe(document.documentElement,{attributes:true,attributeFilter:['style','data-theme','data-appearance-theme','data-appearance-palette']});
 function finishMath(){
  if(!window.MathJax?.startup?.promise){main.dataset.readerMath='unavailable';return;}
  MathJax.startup.promise.then(async()=>{
   // The rail may have been copied just before or just after typesetting.
   // MathJax skips already-rendered containers, and processes any raw TeX.
   if(/\$|\\\(/.test(rail.textContent))await MathJax.typesetPromise([rail]);
   await document.fonts.ready;
   queueMath();queue();
   main.dataset.readerMath='ready';
  }).catch(()=>{main.dataset.readerMath='error';});
 }
 if(window.MathJax?.startup?.promise)finishMath();
 else addEventListener('load',finishMath,{once:true});
 queue();
})();
