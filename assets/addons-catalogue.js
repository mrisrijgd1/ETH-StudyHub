/* Fixed personal catalogue. No HTML, user scripts, iframes, storage cache or automatic external requests. */
(function (root) {
  'use strict';
  const doc = root.document;
  const TYPES = ['note', 'link', 'kindle', 'page', 'deck'];
  const LESSON = /^(lesson|phys|linalg|inf|chemie)-\d+$/;
  const BOOK = /^ebooks\/(analysis-1|physics-1|linear-algebra|informatik)\.(pdf|epub)$/;
  const COMMANDS = new Set(('frac dfrac tfrac sqrt sum prod int lim infty cdot times div pm mp le leq ge geq neq approx equiv to mapsto left right alpha beta gamma delta epsilon varepsilon theta lambda mu pi rho sigma tau phi varphi omega Gamma Delta Theta Lambda Pi Sigma Phi Omega mathbb mathbf mathrm mathcal sin cos tan log ln exp min max sup inf forall exists in notin subset subseteq cup cap emptyset ldots cdots dots overline hat vec partial nabla text quad qquad lvert rvert vert').split(' '));
  function safeTex(s) {
    if (typeof s !== 'string' || !s || s.length > 300 || /[<>%&#\x00-\x1f\x7f]/.test(s)) return false;
    let depth = 0;
    for (const c of s) {
      if (c === '{' && ++depth > 12) return false;
      if (c === '}' && --depth < 0) return false;
    }
    if (depth !== 0) return false;
    return [...s.matchAll(/\\([A-Za-z]+|.)/g)].every(m => COMMANDS.has(m[1]) || /^[,;! {}|]$/.test(m[1])) && !s.endsWith('\\');
  }
  function safeLink(s) {
    if (typeof s !== 'string' || s.length > 2048 || /[\x00-\x20\x7f\\]/.test(s)) return null;
    try { const u = new URL(s); return u.protocol === 'https:' && u.hostname && !u.username && !u.password ? u.href : null; } catch (_) { return null; }
  }
  const textOK = (s, max) => typeof s === 'string' && s.trim() && s.length <= max;
  function valid(a) {
    if (!a || !TYPES.includes(a.type) || !/^[a-z0-9-]{1,40}$/.test(a.id || '') || !textOK(a.name,100) ||
        typeof a.on !== 'boolean' || !Array.isArray(a.pages) || !a.pages.length || a.pages.length > 30 ||
        a.pages.some(p => typeof p !== 'string' || !/^(?:\*|[a-z][a-z0-9-]{0,59})$/.test(p))) return false;
    const extra = {note:['text'],link:['url'],kindle:[],page:['markdown'],deck:['cards']}[a.type];
    if (Object.keys(a).sort().join(',') !== ['id','type','name','on','pages',...extra].sort().join(',')) return false;
    if (a.type === 'note') return !!textOK(a.text,5000);
    if (a.type === 'link') return !!safeLink(a.url);
    if (a.type === 'page') return !!textOK(a.markdown,20000);
    if (a.type === 'deck') return Array.isArray(a.cards) && a.cards.length > 0 && a.cards.length <= 100 &&
      a.cards.every(c => c && Object.keys(c).sort().join(',') === 'back,front' && textOK(c.front,1000) && textOK(c.back,3000));
    return true;
  }
  function choose(value, page, account) {
    if (!value || !Array.isArray(value.items) || value.items.length > 30) return [];
    const seen = new Set();
    return value.items.filter(a => {
      if (!valid(a) || seen.has(a.id)) return false;
      seen.add(a.id);
      return account || (a.on && (a.pages.includes(page) || (a.pages.includes('*') && LESSON.test(page))));
    });
  }
  function publicBooks(value) {
    return Array.isArray(value) ? value.filter(b => b && b.edition === 'public' && !b.signed_in &&
      typeof b.file === 'string' && BOOK.test(b.file) && b.file.split('/')[1].split('.')[0] === b.course &&
      textOK(b.title,200)) : [];
  }
  // Pure policy helpers are exported only in Node for synthetic tests.
  if (typeof module !== 'undefined' && module.exports) { module.exports = {safeTex,safeLink,choose,publicBooks}; return; }
  const base = new URL('../', doc.currentScript.src);
  const page = (root.location.pathname.split('/').pop() || 'index.html').replace(/\.html$/,'');
  const account = page === 'account' || page === 'my';
  const de = doc.documentElement.lang === 'de';
  const L = (en, german) => de ? german : en;
  let serial = 0, owner = null, mount = null, pending = false;
  function node(tag, text, parent) {
    const el = doc.createElement(tag);
    if (text != null) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  }
  function button(label, parent, fn) {
    const b = node('button',label,parent); b.type = 'button'; b.className = 'sh-addon-action'; b.addEventListener('click',fn); return b;
  }
  function link(label, url, parent, external) {
    const a = node('a',label,parent); a.href = url; a.className = 'sh-addon-action';
    if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; a.referrerPolicy = 'no-referrer'; }
    return a;
  }
  function clear() { serial++; owner = null; pending = false; if (mount) mount.remove(); mount = null; }
  function current(id, ticket) { return serial === ticket && owner === id && root.SH?.user?.id === id && !root.SH.authPending; }
  function math(text, host, ticket, id) {
    const s = node('span', text, host); // plain fallback; no auto-TeX scanning of personal content
    const input = text.slice(1,-1);
    if (!safeTex(input) || !root.MathJax?.startup?.promise) return;
    root.MathJax.startup.promise.then(() => {
      if (!current(id,ticket) || !s.isConnected || typeof root.MathJax.tex2svgPromise !== 'function') return null;
      return root.MathJax.tex2svgPromise(input,{display:false});
    }).then(svg => {
      if (svg && current(id,ticket) && s.isConnected) s.replaceChildren(svg);
    }).catch(() => {});
  }
  function inline(text, host, ticket, id) {
    // Deliberately restricted Markdown: no raw HTML, links, images, embedded objects or executable macros.
    const rx = /(\$[^$\n]{1,300}\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\x60[^\x60\n]+\x60)/g;
    let last = 0;
    for (const m of text.matchAll(rx)) {
      host.appendChild(doc.createTextNode(text.slice(last,m.index)));
      const t = m[0];
      if (t[0] === '$') math(t,host,ticket,id);
      else if (t.startsWith('**')) node('strong',t.slice(2,-2),host);
      else if (t[0] === '*') node('em',t.slice(1,-1),host);
      else node('code',t.slice(1,-1),host);
      last = m.index + t.length;
    }
    host.appendChild(doc.createTextNode(text.slice(last)));
  }
  function markdown(text, host, ticket, id) {
    let list = null, count = 0;
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) { list = null; continue; }
      if (++count > 300) { node('p',L('More text is available through your connector.','Weiterer Text ist über deinen Connector verfügbar.'),host); break; }
      const heading = /^(#{1,4})\s+(.+)$/.exec(line), bullet = /^[-*]\s+(.+)$/.exec(line);
      if (bullet) { if (!list) list = node('ul',null,host); inline(bullet[1],node('li',null,list),ticket,id); continue; }
      list = null;
      inline(heading ? heading[2] : line,node(heading ? 'h4' : 'p',null,host),ticket,id);
    }
  }
  function deck(a, host) {
    let i = 0;
    const count = node('p',null,host); count.setAttribute('aria-live','polite');
    const front = node('p',null,host), answer = node('details',null,host);
    node('summary',L('Show answer','Antwort zeigen'),answer);
    const back = node('p',null,answer);
    function show() { count.textContent = (i+1)+' / '+a.cards.length; front.textContent = a.cards[i].front; back.textContent = a.cards[i].back; answer.open = false; }
    const controls = node('div',null,host); controls.className = 'sh-addon-controls';
    button(L('Previous card','Vorherige Karte'),controls,() => { i = (i+a.cards.length-1)%a.cards.length; show(); });
    button(L('Next card','Nächste Karte'),controls,() => { i = (i+1)%a.cards.length; show(); });
    show();
  }
  function kindle(host, ticket, id) {
    const b = button(L('Find public Kindle books','Öffentliche Kindle-Bücher finden'),host,async () => {
      if (!current(id,ticket)) return;
      b.disabled = true; status.textContent = L('Loading…','Wird geladen …');
      try {
        const response = await root.fetch(new URL('ebooks/index.json',base),{credentials:'omit',redirect:'error'});
        if (!response.ok) throw Error('unavailable');
        const books = publicBooks(await response.json());
        if (!current(id,ticket) || !host.isConnected) return;
        if (!books.length) throw Error('unavailable');
        status.textContent = L('Download a public book, then open Send to Kindle to upload it.','Lade ein öffentliches Buch herunter und öffne danach Send to Kindle zum Hochladen.');
        const ul = node('ul',null,host);
        books.forEach(book => { const a = link(book.title,new URL(book.file,base).href,node('li',null,ul),false); a.download = ''; });
        link('Send to Kindle (Amazon)', 'https://www.amazon.com/sendtokindle',host,true);
        b.remove();
      } catch (_) {
        if (current(id,ticket) && host.isConnected) { status.textContent = L('Books could not be loaded. Try again.','Bücher konnten nicht geladen werden. Versuche es erneut.'); b.disabled = false; }
      }
    });
    const status = node('p',null,host); status.setAttribute('role','status');
  }
  function render(items,ticket,id) {
    if (!items.length || !current(id,ticket)) return;
    const target = account ? (doc.querySelector('main section[data-account-panel="workspace"]') || doc.querySelector('main')) : doc.querySelector('main');
    if (!target) return;
    mount = node('section',null,target);
    mount.id = 'sh-personal-addons'; mount.className = 'sh-personal-addons mathjax_ignore';
    mount.setAttribute('aria-label',L('Your add-ons','Deine Add-ons'));
    // The ignore class is MathJax's default; user input is never passed to its document scanner.
    const group = node('details',null,mount); group.open = account;
    node('summary',L('Your add-ons','Deine Add-ons'),group);
    if (account) node('p',L('Ask your AI through the connector to change or undo an add-on.','Bitte deine KI über den Connector, ein Add-on zu ändern oder rückgängig zu machen.'),group);
    for (const a of items) {
      const item = node('details',null,group);
      node('summary',a.name,item);
      if (!a.on) { node('p',L('Turned off','Deaktiviert'),item); continue; }
      // Defer content and math until the owner opens it. No user content above the lesson.
      item.addEventListener('toggle',function open() {
        if (!item.open || !current(id,ticket)) return;
        item.removeEventListener('toggle',open);
        const body = node('div',null,item); body.className = 'sh-addon-body';
        if (a.type === 'note') node('p',a.text,body);
        else if (a.type === 'link') link(L('Open link','Link öffnen'),safeLink(a.url),body,true);
        else if (a.type === 'page') markdown(a.markdown,body,ticket,id);
        else if (a.type === 'deck') deck(a,body);
        else if (a.type === 'kindle') kindle(body,ticket,id);
      });
    }
  }
  function refresh(force) {
    const S = root.SH;
    const id = S && !S.authPending && S.sb && S.user && S.user.id;
    if (!id) { clear(); return; }
    if (id === owner && (pending || !force)) return;
    clear(); owner = id; pending = true;
    const ticket = serial;
    // Explicit owner filter is defence in depth if a token changes during a request.
    Promise.resolve(S.sb.from('my_items').select('content').eq('user_id',id).eq('key','addons').maybeSingle())
      .then(r => { if (current(id,ticket) && !r.error) render(choose(r.data?.content,page,account),ticket,id); })
      .catch(() => {}).finally(() => { if (current(id,ticket)) pending = false; });
  }
  const style = node('style',null,doc.head);
  style.textContent = '.sh-personal-addons{min-width:0;max-width:100%;overflow-wrap:anywhere;margin-block:1rem;color:var(--design-ink,var(--ink))}.sh-personal-addons details{min-width:0;max-width:100%;box-sizing:border-box}.sh-personal-addons>details{border-top:1px solid var(--design-line,var(--rule));padding-top:.7rem}.sh-personal-addons details details{margin:.5rem 0;padding:.35rem .5rem;background:var(--design-soft,var(--surface));border-radius:8px}.sh-personal-addons summary{cursor:pointer;min-height:44px;display:list-item;align-content:center;font-weight:600}.sh-addon-body{display:grid;gap:.65rem;padding:.5rem;min-width:0}.sh-addon-body p{white-space:pre-wrap;margin:0}.sh-addon-body h4{margin:.5rem 0 0}.sh-addon-controls{display:flex;flex-wrap:wrap;gap:.5rem}.sh-addon-action{display:inline-flex;align-items:center;justify-content:center;min-height:44px;max-width:100%;box-sizing:border-box;padding:.45rem .75rem;color:var(--design-ink,var(--ink));background:var(--design-soft,var(--surface));border:1px solid var(--design-line,var(--rule));border-radius:8px;font:inherit;text-align:center;overflow-wrap:anywhere;cursor:pointer}.sh-addon-action:focus-visible,.sh-personal-addons summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px}.sh-addon-body mjx-container{max-width:100%;overflow-x:auto;display:inline-block!important;vertical-align:middle}.sh-addon-body svg{max-width:100%;height:auto}';
  doc.addEventListener('sh-addons-reset',clear);
  doc.addEventListener('sh-auth',() => refresh(false));
  root.addEventListener('focus',() => refresh(true));
  root.addEventListener('pagehide',clear);
  root.addEventListener('pageshow',() => refresh(true));
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded',() => refresh(true),{once:true});
  else refresh(true);
})(typeof window === 'undefined' ? globalThis : window);
