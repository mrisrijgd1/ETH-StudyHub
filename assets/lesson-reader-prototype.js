/* Priority 3 prototype: read the existing lesson, never rewrite its mathematical content. */
(function(){
 const main=document.querySelector('main'), toc=main?.querySelector(':scope > details.toc'), list=toc?.querySelector(':scope > ol'), header=main?.querySelector(':scope > header');
 if(!main||!toc||!list||!header||main.classList.contains('reader-prototype'))return;
 const de=document.documentElement.lang==='de', L=(en,ger)=>de?ger:en;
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
 const label=document.createElement('p');label.className='reader-rail-title';label.textContent=L('In this lesson','In dieser Lektion');
 const outline=list.cloneNode(true);const all=document.createElement('button');all.type='button';all.className='reader-all';all.textContent=L('Show all subsections','Alle Unterabschnitte anzeigen');all.setAttribute('aria-pressed','false');
 rail.append(label,outline,all);wrap.insertBefore(rail,main);
 all.onclick=()=>{const open=rail.classList.toggle('reader-all-open');all.setAttribute('aria-pressed',String(open));all.textContent=open?L('Show current chapter only','Nur aktuellen Abschnitt anzeigen'):L('Show all subsections','Alle Unterabschnitte anzeigen');};
 // Fold script citations only. The full objectives and story stay visible.
 const meta=main.querySelector(':scope > dl.meta');
 if(meta){const groups=Array.from(meta.children);const group=groups.find(g=>/^(Script|Skript)/i.test(g.querySelector('dt')?.textContent||''));const dd=group?.querySelector('dd');
  if(dd){const details=document.createElement('details');details.className='reader-source';const s=document.createElement('summary');s.textContent=L('Open script references','Skriptverweise öffnen');const body=document.createElement('div');Array.from(dd.childNodes).forEach(n=>body.append(n));details.append(s,body);dd.append(details);}
 }
 const navs=[list,outline], maps=navs.map(nav=>Array.from(nav.querySelectorAll('a[href^="#"]')).map(a=>{let id;try{id=decodeURIComponent(a.hash.slice(1));}catch(_){return null;}const target=document.getElementById(id);return target?{a,target,id}:null;}).filter(Boolean));
 // The current location follows scrolling, not a fabricated completion percentage.
 let previous=null,queued=false;
 function mark(){queued=false;const threshold=innerWidth<1200?88:Math.min(150,innerHeight*.2);let active=null;
  for(const item of maps[0]){const r=item.target.getBoundingClientRect();if(item.target.getClientRects().length&&r.top<=threshold)active=item.id;}
  if(active===previous)return;previous=active;
  maps.forEach(items=>{items.forEach(item=>{item.a.removeAttribute('aria-current');item.a.closest('li')?.classList.remove('reader-active-branch');});
    const match=items.find(x=>x.id===active);if(!match)return;
    match.a.setAttribute('aria-current','location');for(let li=match.a.closest('li');li&&li.closest('ol');li=li.parentElement?.closest('li'))li.classList.add('reader-active-branch');
  });
  const item=maps[0].find(x=>x.id===active);let top=item?.a.closest('li');while(top?.parentElement?.closest('li'))top=top.parentElement.closest('li');
  current.textContent=top?.querySelector(':scope > a')?.textContent?.trim()||L('Overview','Übersicht');
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(mark);}}
 toc.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))toc.open=false;queue();});
 toc.addEventListener('keydown',e=>{if(e.key==='Escape'&&toc.open){toc.open=false;summary.focus();}});
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('hashchange',queue);
 main.addEventListener('toggle',queue,true);
 let printState=[];addEventListener('beforeprint',()=>{printState=[toc,...main.querySelectorAll('.reader-source')].map(el=>[el,el.open]);printState.forEach(([el])=>el.open=true);});addEventListener('afterprint',()=>printState.forEach(([el,open])=>el.open=open));
 if(window.MathJax?.typesetPromise&&/\$|\\\(/.test(rail.textContent))window.MathJax.typesetPromise([rail]).catch(()=>{});
 queue();
})();
