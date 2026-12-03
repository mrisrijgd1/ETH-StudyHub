/* Fixed owner-only catalogue. No custom code, external embeds or automatic third-party requests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else api.start(root);})(typeof window!=='undefined'?window:null, function catalogueFactory(){
  'use strict';
  const types=['note','link','kindle','page','deck'], courses=['analysis-1','physics-1','linear-algebra','informatik'];
  function context(path){
    const m=/^\/(?:de\/)?([a-z0-9-]+)\.html$/.exec(path); if(!m)return null;
    const page=m[1]; let course='';
    if(page==='account'||page==='my')return {page:'my',course:'',account:true};
    if(/^(lesson-\d{2}|refresher-\d{2}|serie-a\d{2}|analysis)$/.test(page))course='analysis-1';
    if(/^(phys-\d{2}|serie-p\d{2}|physics)$/.test(page))course='physics-1';
    if(/^(linalg-\d{2}|serie-l\d{2}|linalg)$/.test(page))course='linear-algebra';
    if(/^(inf-\d{2}|serie-i(?:c)?\d{1,2}|informatik)$/.test(page))course='informatik';
    return course?{page,course,account:false}:null;
  }
  function str(v,max){return typeof v==='string'&&!!v.trim()&&v.length<=max;}
  function url(v){
    if(!str(v,2048)||!/^https:\/\//i.test(v)||/[\u0000-\u0020\u007f\\]/.test(v))return null;
    try{const u=new URL(v);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password&&(!u.port||u.port==='443')?u.href:null;}catch(_){return null;}
  }
  function valid(a){
    if(!a||typeof a!=='object'||!types.includes(a.type)||typeof a.id!=='string'||!/^[a-z0-9-]{1,40}$/.test(a.id)||!str(a.name,100)||typeof a.on!=='boolean'||!Array.isArray(a.pages)||!a.pages.length||a.pages.length>30||new Set(a.pages).size!==a.pages.length||a.pages.some(p=>typeof p!=='string'||!/^(?:\*|[a-z][a-z0-9-]{0,59})$/.test(p)))return false;
    const keys=['id','type','name','on','pages'].concat({note:['text'],link:['url'],kindle:[],page:['markdown'],deck:['cards']}[a.type]);
    if(Object.keys(a).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(a,k)))return false;
    if(a.type==='note')return str(a.text,5000);
    if(a.type==='link')return !!url(a.url);
    if(a.type==='page')return str(a.markdown,20000);
    if(a.type==='deck')return Array.isArray(a.cards)&&a.cards.length>0&&a.cards.length<=100&&a.cards.every(c=>c&&Object.keys(c).length===2&&str(c.front,1000)&&str(c.back,3000));
    return true;
  }
  function select(value,ctx){
    if(!ctx||!value||!Array.isArray(value.items)||value.items.length>30)return [];
    const seen=new Set();return value.items.filter(a=>{if(!valid(a)||seen.has(a.id))return false;seen.add(a.id);return ctx.account||(a.on&&((a.pages.includes('*')&&/^(lesson|phys|linalg|inf|chemie)-\d+$/.test(ctx.page))||a.pages.includes(ctx.page)));});
  }
  function books(index,course){
    if(!Array.isArray(index))return [];
    return index.filter(b=>b&&courses.includes(b.course)&&(!course||b.course===course)&&b.edition==='public'&&!b.signed_in&&(b.file==='ebooks/'+b.course+'.pdf'||b.file==='ebooks/'+b.course+'.epub')&&str(b.title,160)).slice(0,4);
  }
  const macros=new Set('frac sqrt sum prod int lim sin cos tan log ln exp min max sup inf infty pi theta alpha beta gamma delta epsilon varepsilon lambda mu sigma phi omega mathbb mathrm mathbf cdot times div pm mp le leq ge geq ne neq approx equiv to rightarrow leftarrow iff implies in notin subset subseteq cup cap forall exists neg land lor partial nabla overline vec hat bar left right ldots cdots dots'.split(' '));
  function safeMath(s){
    if(typeof s!=='string'||!s.length||s.length>400||!/^[A-Za-z0-9\\{}()[\]_^+\-=.,:;!|/ *<>]+$/.test(s))return false;
    let depth=0,commands=0;
    for(let i=0;i<s.length;i++){
      if(s[i]==='{'){if(++depth>8)return false;}
      else if(s[i]==='}'){if(--depth<0)return false;}
      else if(s[i]==='\\'){const m=/^[A-Za-z]+/.exec(s.slice(i+1));if(!m||!macros.has(m[0])||++commands>35)return false;i+=m[0].length;}
    }return depth===0;
  }
  function start(w){
    const d=w.document,ctx=context(w.location.pathname);if(!ctx||w.SHAddonCatalogueStarted)return;w.SHAddonCatalogueStarted=true;
    const L=(en,de)=>d.documentElement.lang==='de'?de:en;
    let generation=0,owner=null,active=false,panel=null,pending=false,style=null,suspended=false;
    function current(){const s=w.SH;return !suspended&&s&&!s.authPending&&!s.accountDataPending&&s.sb&&s.user?s:null;}
    function live(id,epoch){const s=current();return !!s&&s.user.id===id&&owner===id&&generation===epoch;}
    function el(tag,text,cls){const e=d.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
    function clear(){if(panel)panel.remove();panel=null;}
    function cleanup(){clear();if(style)style.remove();style=null;}
    function installStyle(){
      if(style)return;
      style=el('style');style.textContent='.sh-catalogue{margin:1.4rem 0;min-width:0;max-width:100%;overflow-wrap:anywhere}.sh-catalogue>details{border:1px solid var(--rule,#999);border-radius:10px;padding:.7rem .85rem;margin:.65rem 0;background:var(--surface,transparent);min-width:0}.sh-catalogue summary{cursor:pointer;font-weight:600}.sh-catalogue p{margin:.55rem 0;white-space:pre-wrap}.sh-catalogue .cat-actions{display:flex;gap:.65rem;flex-wrap:wrap;align-items:center}.sh-catalogue button,.sh-catalogue .cat-button{font:inherit;padding:.4rem .8rem;border:1px solid var(--accent,currentColor);border-radius:999px;background:var(--surface,transparent);color:var(--accent,currentColor);cursor:pointer;max-width:100%;white-space:normal}.sh-catalogue button:disabled{opacity:.65;cursor:default}.sh-catalogue button:focus-visible,.sh-catalogue a:focus-visible,.sh-catalogue summary:focus-visible{outline:2px solid var(--accent,currentColor);outline-offset:3px}.sh-catalogue code{white-space:pre-wrap;overflow-wrap:anywhere}.sh-catalogue .cat-math{display:inline-block;max-width:100%;overflow:auto;vertical-align:middle}.sh-catalogue .cat-meta{font-size:.9em;color:var(--muted,currentColor)}';d.head.appendChild(style);
    }
    function link(text,href,download){const a=el('a',text,'cat-button');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';if(download){a.download='';a.removeAttribute('target');}return a;}
    function inline(p,text,id,epoch){
      const re=/(\*\*[^*\n]{1,200}\*\*|\x60[^\x60]{1,200}\x60|\$[^$\n]{1,400}\$)/g;let last=0,m;
      while((m=re.exec(text))){
        p.appendChild(d.createTextNode(text.slice(last,m.index)));const token=m[0];
        if(token.startsWith('**'))p.appendChild(el('strong',token.slice(2,-2)));
        else if(token.charCodeAt(0)===96)p.appendChild(el('code',token.slice(1,-1)));
        else{
          const tex=token.slice(1,-1),span=el('span',undefined,'cat-math');span.appendChild(el('code',token));p.appendChild(span);
          if(safeMath(tex))Promise.resolve(w.MathJax?.startup?.promise).then(()=>{
            if(!live(id,epoch)||!span.isConnected||!w.MathJax||typeof w.MathJax.tex2svgPromise!=='function')return null;
            return w.MathJax.tex2svgPromise(tex,{display:false});
          }).then(node=>{if(node&&live(id,epoch)&&span.isConnected)span.replaceChildren(node);}).catch(()=>{});
        }last=re.lastIndex;
      }p.appendChild(d.createTextNode(text.slice(last)));
    }
    function markdown(parent,source,id,epoch){
      let ul=null;
      source.split(/\r?\n/).forEach(line=>{
        if(!line.trim()){ul=null;return;}
        const m=/^(#{1,3})\s+(.+)$/.exec(line),li=/^[-*]\s+(.+)$/.exec(line);let p;
        if(li){if(!ul){ul=el('ul');parent.appendChild(ul);}p=el('li');ul.appendChild(p);inline(p,li[1],id,epoch);}
        else{ul=null;p=el(m?'h'+(m[1].length+2):'p');parent.appendChild(p);inline(p,m?m[2]:line,id,epoch);}
      });
    }
    function kindle(parent,id,epoch){
      const button=el('button',L('Choose public Kindle book','Öffentliches Kindle-Buch auswählen')),result=el('div');button.type='button';result.setAttribute('aria-live','polite');parent.append(button,result);
      button.onclick=()=>{
        if(!live(id,epoch))return;button.disabled=true;result.replaceChildren(el('p',L('Loading books…','Bücher werden geladen …')));
        w.fetch('/ebooks/index.json',{credentials:'omit',cache:'no-store',redirect:'error'}).then(r=>{if(!r.ok)throw Error('book index');return r.json();}).then(index=>{
          if(!live(id,epoch))return;const list=books(index,ctx.course);result.replaceChildren();
          if(!list.length){result.appendChild(el('p',L('No public book is available for this course yet.','Für diesen Kurs ist noch kein öffentliches Buch verfügbar.')));return;}
          result.appendChild(el('p',L('Download the lesson-only book, then upload it to Send to Kindle.','Lade das Buch mit den Lektionen herunter und lade es dann bei Send to Kindle hoch.')));
          const actions=el('div',undefined,'cat-actions');list.forEach(b=>actions.appendChild(link(b.title,'/'+b.file,true)));actions.appendChild(link(L('Open Send to Kindle','Send to Kindle öffnen'),'https://www.amazon.com/sendtokindle',false));result.appendChild(actions);
        }).catch(()=>{if(live(id,epoch))result.replaceChildren(el('p',L('Book list unavailable. Try again.','Buchliste nicht verfügbar. Versuche es erneut.')));}).finally(()=>{if(live(id,epoch))button.disabled=false;});
      };
    }
    function deck(parent,cards,id,epoch){
      let i=0;const front=el('p'),count=el('p',undefined,'cat-meta'),answer=el('details'),back=el('p'),controls=el('div',undefined,'cat-actions'),prev=el('button',L('Previous card','Vorherige Karte')),next=el('button',L('Next card','Nächste Karte'));
      answer.append(el('summary',L('Show answer','Antwort anzeigen')),back);prev.type=next.type='button';
      function draw(){if(!live(id,epoch))return;count.textContent=L('Card ','Karte ')+(i+1)+' / '+cards.length;front.textContent=cards[i].front;back.textContent=cards[i].back;answer.open=false;prev.disabled=i===0;next.disabled=i===cards.length-1;}
      prev.onclick=()=>{if(i>0){i--;draw();}};next.onclick=()=>{if(i+1<cards.length){i++;draw();}};controls.append(prev,next);parent.append(count,front,answer,controls);draw();
    }
    function render(items,id,epoch){
      clear();if(!items.length||!live(id,epoch))return;
      const target=ctx.account?(d.querySelector('[data-account-panel="workspace"]')||d.querySelector('main')):d.querySelector('main');if(!target)return;
      installStyle();panel=el('section',undefined,'sh-catalogue mathjax_ignore');panel.setAttribute('aria-label',L('Your add-ons','Deine Add-ons'));panel.appendChild(el('h2',L('Your add-ons','Deine Add-ons')));
      if(ctx.account)panel.appendChild(el('p',L('Ask your connected AI to change or remove these add-ons. Use version history to undo changes.','Bitte deine verbundene KI, diese Add-ons zu ändern oder zu entfernen. Änderungen kannst du im Versionsverlauf rückgängig machen.'),'cat-meta'));
      items.forEach(a=>{
        const box=el('details');box.appendChild(el('summary',a.name));
        if(ctx.account)box.appendChild(el('p',L('Pages: ','Seiten: ')+a.pages.join(', ')+' · '+(a.on?L('On','An'):L('Off','Aus')),'cat-meta'));
        if(a.on)box.addEventListener('toggle',function open(){
          if(!box.open||!live(id,epoch))return;box.removeEventListener('toggle',open);
          if(a.type==='note')box.appendChild(el('p',a.text));if(a.type==='link')box.appendChild(link(L('Open link','Link öffnen'),url(a.url),false));if(a.type==='kindle')kindle(box,id,epoch);if(a.type==='page')markdown(box,a.markdown,id,epoch);if(a.type==='deck')deck(box,a.cards,id,epoch);
        });
        panel.appendChild(box);
      });target.appendChild(panel);
    }
    function load(force){
      const s=current(),next=s?s.user.id:null;
      if(next!==owner){generation++;owner=next;active=false;pending=false;cleanup();}
      if(!s||pending||(!force&&active))return;
      const id=next,epoch=++generation;pending=true;active=false;clear();
      s.sb.from('my_items').select('content').eq('key','addons').eq('user_id',id).maybeSingle().then(r=>{
        if(!live(id,epoch))return;pending=false;if(r.error){cleanup();return;}active=true;const items=select(r.data&&r.data.content,ctx);if(!items.length){cleanup();return;}render(items,id,epoch);
      }).catch(()=>{if(live(id,epoch)){pending=false;cleanup();}});
    }
    d.addEventListener('sh-addons-reset',()=>{suspended=true;generation++;owner=null;active=false;pending=false;cleanup();});
    d.addEventListener('sh-auth',()=>{suspended=false;load(false);});d.addEventListener('visibilitychange',()=>{if(d.visibilityState==='visible')load(true);});
    w.addEventListener('pagehide',()=>{generation++;owner=null;active=false;pending=false;cleanup();});w.addEventListener('pageshow',e=>{if(e.persisted)load(true);});load(false);
  }
  return {context,url,select,books,safeMath,start};
});
