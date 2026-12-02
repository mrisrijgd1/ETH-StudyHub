'use strict';
// StudyHub bilingual validation: source-level, advisory for legacy content.
function inspect(html,page){
  const decode=s=>s.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(a,k)=>{if(k[0]==='#'){let n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):Number(k.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):a;}return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[k.toLowerCase()]||a;});
  const clean=s=>s.replace(/\s+/g,' ').trim();
  const root={tag:'root',a:{},children:[]},stack=[root],voids=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
  // Source tokenizer, not a browser DOM; handles quoted attributes and raw script/style.
  const token=/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][\w:-]*(?:\s+(?:"[^"]*"|'[^']*'|[^'"<>])*)?\s*\/?>|[^<]+|</g;
  let m;
  while((m=token.exec(html))){
    const t=m[0],parent=stack[stack.length-1];if(t.startsWith('<!'))continue;
    const end=t.match(/^<\/([\w:-]+)/);
    if(end){for(let i=stack.length-1;i>0;i--)if(stack[i].tag===end[1].toLowerCase()){stack.length=i;break;}continue;}
    const start=t.match(/^<([a-zA-Z][\w:-]*)/);if(!start){parent.children.push(decode(t));continue;}
    const tag=start[1].toLowerCase(),a={},attr=/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;let q;
    const tail=t.slice(start[0].length,-1);while((q=attr.exec(tail)))a[q[1].toLowerCase()]=decode(q[2]??q[3]??q[4]??'');
    const node={tag,a,children:[]};parent.children.push(node);
    if(['script','style'].includes(tag)){const close=new RegExp('</'+tag+'\\s*>','ig');close.lastIndex=token.lastIndex;const match=close.exec(html);node.children.push(html.slice(token.lastIndex,match?match.index:html.length));token.lastIndex=match?close.lastIndex:html.length;}
    else if(!voids.has(tag)&&!t.endsWith('/>'))stack.push(node);
  }
  const nodes=n=>typeof n==='string'?[]:[n,...n.children.flatMap(nodes)],all=nodes(root),scope=all.find(n=>n.tag==='main')||all.find(n=>n.tag==='body')||root;
  const cls=(n,c)=>(n.a.class||'').split(/\s+/).includes(c);
  const plain=n=>typeof n==='string'?n:['script','style'].includes(n.tag)?'':n.children.map(plain).join('');
  const mathRe=/(?<!\\)\$\$([\s\S]*?)(?<!\\)\$\$|(?<![\\$])\$(?!\$)([\s\S]*?)(?<![\\$])\$(?!\$)|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g;
  const math=s=>Array.from(s.matchAll(mathRe),m=>[m[1]!==undefined||m[3]!==undefined?'display':'inline',clean(m[1]??m[2]??m[3]??m[4])]);
  const headings=[],ids=[],sections=Object.create(null),glossary=[],prose=[],englishLabels=[];
  let section='@start',pendingGlossary=false,glossaryTable;
  const get=()=>sections[section]??={math:[],code:[],details:[],links:[],points:[],structure:[],scoring:[],paragraphs:0};get();
  function link(href){
    if(!href)return href;
    let h=href.replace(/^https?:\/\/study-hub\.ch(?=\/|$)/i,'');
    if(/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(h))return href;
    const match=h.match(/^([^?#]*)(?:\?([^#]*))?(#.*)?$/);if(!match)return href;
    let p=match[1];if(!p)p=page;else if(!p.startsWith('/'))p=page.split('/').slice(0,-1).concat(p).join('/');
    const parts=[];for(const x of p.split('/')){if(x==='..')parts.pop();else if(x&&x!=='.')parts.push(x);}
    p='/'+parts.join('/');p=p.replace(/^\/de\/(?=[^/]+\.html$)/,'/');
    const query=(match[2]||'').split('&').filter(x=>x&&!/^lang=/.test(x)&&!(p==='/pdf.html'&&/^t=/.test(x))).sort().join('&');
    return p+(query?'?'+query:'')+(match[3]||'');
  }
  const blocks=new Set('address article aside blockquote div dl dt dd details summary fieldset figure figcaption footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section table tbody td th thead tr ul'.split(' '));
  const skip=['script','style','svg','template'];
  const inline=x=>typeof x==='string'?x:blocks.has(x.tag)||skip.includes(x.tag)||['code','textarea'].includes(x.tag)?'\u0000':x.children.map(inline).join('');
  function walk(n,inGlossary=false,inCode=false){
    if(typeof n==='string')return;const {tag,a}=n;if(skip.includes(tag))return;
    if(/^h[1-6]$/.test(tag)){const key=a.id||tag+':'+headings.length;headings.push([tag,key]);section=key;get();pendingGlossary=/glossary|fachbegriffe|words-for-this-lesson/i.test(a.id||'');}
    if(a.id)ids.push(a.id);
    for(const c of ['frame','ladder','exam','task','story','sol','hint'])if(cls(n,c))get().structure.push(c);
    if(tag==='p')get().paragraphs++;
    if((tag==='summary'||cls(n,'label'))&&!inGlossary){
      const label=clean(plain(n));
      if(/^(contents|answer(s)?|solution(s)?|hint(\s+\d+)?|check|the proof in one piece|the program in one piece|the derivation in one piece|what the definitions force(?: \(before any idea\))?|what the contract forces(?: \(before any idea\))?)$/i.test(label))englishLabels.push({section,text:label});
    }
    if(tag==='p'&&/^(scoring yourself|selbstbewertung|selbstbeurteilung|eigene bewertung)\s*:/i.test(clean(plain(n)))){
      get().scoring.push(Array.from(plain(n).matchAll(/\d+(?:[.,]\d+)?/g),m=>m[0].replace(',','.')));
    }
    if(tag==='table'&&pendingGlossary){glossaryTable=n;pendingGlossary=false;}
    inGlossary=inGlossary||n===glossaryTable;
    if(n===glossaryTable){
      const rows=nodes(n).filter(x=>x.tag==='tr').map(r=>r.children.filter(x=>typeof x!=='string'&&['th','td'].includes(x.tag)).map(x=>clean(plain(x))));
      const header=rows.shift()||[],en=header.findIndex(x=>/english|englisch/i.test(x)),de=header.findIndex(x=>/deutsch|german/i.test(x));
      if(en>=0&&de>=0)for(const r of rows)glossary.push([r[en]||'',r[de]||'']);else glossary.push(['@unrecognised-header',header.join(' | ')]);
    }
    if(['pre','code','textarea'].includes(tag)&&!inCode&&!inGlossary){get().code.push([tag,plain(n).replace(/\r\n/g,'\n'),Object.entries(a).filter(([k])=>k.startsWith('data-')).sort()]);inCode=true;}
    if(tag==='details'){
      const summary=n.children.find(x=>typeof x!=='string'&&x.tag==='summary'),s=summary?clean(plain(summary)):'';
      const kind=cls(n,'sol')||/^(solution|lösung|loesung|musterlösung)\b/i.test(s)?'solution':/^(hint|hinweis|tipp)\b/i.test(s)?'hint':/^(the (proof|program|derivation) in one piece|der beweis am stück|das programm am stück|die herleitung am stück)/i.test(s)?'complete':cls(n,'toc')?'toc':'other';
      get().details.push([kind,!!summary,n.children.some(x=>x!==summary&&!!clean(plain(x)))]);
    }
    if(tag==='a'&&a.href!==undefined)get().links.push(link(a.href));
    if(!inGlossary&&!inCode&&(blocks.has(tag)||n===scope)){
      for(const run of n.children.map(inline).join('').split('\u0000')){
        get().math.push(...math(run));
        const s=clean(run.replace(mathRe,' ').replace(/[^\p{L}\p{N}\s'’-]/gu,' '));
        if(s.split(/\s+/).length>=6)prose.push({section,text:s});
        if(/^h[1-6]$/.test(tag)||cls(n,'score')||cls(n,'scoring'))for(const p of run.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:points?|punkte?n?)\b/gi))get().points.push(p[1].replace(',','.'));
      }
    }
    for(const child of n.children)walk(child,inGlossary,inCode);
  }
  walk(scope);return {lang:all.find(n=>n.tag==='html')?.a.lang,headings,ids,sections,glossary,prose,englishLabels};
}

function compare(en,de){
  const issues=[],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),add=(severity,code,section,message)=>issues.push({severity,code,section,message});
  if(de.lang!=='de')add('error','LANG','@page','Expected html lang="de"');
  if(!same(en.headings,de.headings))add('error','HEADINGS','@page','Missing, changed or reordered heading IDs/levels');
  if(!same(en.ids,de.ids))add('error','IDS','@page','Missing, added or reordered content IDs');
  for(const id of new Set([...Object.keys(en.sections),...Object.keys(de.sections)])){
    const a=en.sections[id],b=de.sections[id];if(!a||!b){add('error','SECTION',id,'Section absent in one language');continue;}
    for(const k of ['math','code','details','links','points','structure','scoring']){
      if(same(a[k],b[k]))continue;let i=0;while(i<Math.min(a[k].length,b[k].length)&&same(a[k][i],b[k][i]))i++;
      const code={math:'FORMULA',code:'CODE',details:'FOLD_OR_SOLUTION',links:'LINK',points:'POINTS',structure:'PROOF_STRUCTURE',scoring:'SCORING'}[k];
      add(['points','scoring'].includes(k)?'warning':'error',code,id,`${k}: EN ${a[k].length}, DE ${b[k].length}; first difference at item ${i+1}: ${JSON.stringify(a[k][i]??null).slice(0,180)} -> ${JSON.stringify(b[k][i]??null).slice(0,180)}`);
    }
    if(a.paragraphs!==b.paragraphs)add('warning','PARAGRAPHS',id,'Paragraph count: EN '+a.paragraphs+', DE '+b.paragraphs);
  }
  for(const p of de.englishLabels)add('warning','ENGLISH_LABEL',p.section,p.text);
  for(const [term,german] of de.glossary)if(!term||!german)add('warning','GLOSSARY_EMPTY','@glossary','Empty glossary cell: '+term+' | '+german);
  if(!same(en.glossary,de.glossary))add('warning','GLOSSARY','@glossary','Missing, reordered, changed or unrecognised bilingual glossary rows (EN '+en.glossary.length+', DE '+de.glossary.length+')');
  const original=new Set(en.prose.map(p=>p.text.toLowerCase())),seen=new Set();
  for(const p of de.prose){const s=p.text.toLowerCase();if(original.has(s)&&!seen.has(s)){seen.add(s);add('warning','UNCHANGED_PROSE',p.section,p.text.slice(0,150));}}
  return issues;
}

function freshness(record,enSha,deSha){
  if(!record)return 'untracked';
  if(record.schema!==1||!/^([0-9a-f]{40})$/.test(record.sourceBlob||'')||!/^([0-9a-f]{40})$/.test(record.translationBlob||''))return 'invalid';
  if(record.sourceBlob!==enSha)return 'stale-source';
  if(record.translationBlob!==deSha)return 'changed-translation';
  return 'current';
}

module.exports = {inspect, compare, freshness};
