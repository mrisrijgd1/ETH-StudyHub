// Kindle books: one PDF per course, sized to the Kindle Paperwhite screen (104 x 138 mm), 13 pt Latin Modern,
// every answer and solution moved to the back with links both ways, each section or box kept on one page when it
// fits. Format decided by Mridul (vault: StudyHub/handover-2026-12-01/project-files/handoffs/kindle.md).
// Runs on every merge (.github/workflows/rebuild-on-merge.yml); only courses whose pages changed are rebuilt.
//
// Public, lesson-only edition (StudyHub's own text), from the repo root:
//   node tools/make_kindle.js [course ...]
//   -> ebooks/<course>.pdf + ebooks/index.json [{course,title,file,bytes,updated,format,edition,hash,signed_in?}]
//   ebooks/ is not committed (a book is about 30 MB): the workflow uploads it to study-hub.ch/ebooks/.
// Signed-in edition (adds the official script pages each lesson cites; ETH edu-ID students only, never public):
//   node tools/make_kindle.js --private --scripts <dir with script.pdf ...> --out <dir outside the repo> [course ...]
//   -> <out>/<course>.pdf; the workflow copies it to the server, where api/doc.php?f=ebooks/<course>.pdf serves it.
// Needs: Playwright (Chromium), the Latin Modern fonts (apt: fonts-lmodern), python3 + pypdf (private edition only).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const { serveRepo, openTypeset } = require('./make_pdfs.js');

const ROOT = path.resolve('.') + '/';
const MAKER = 'k1'; // bump to rebuild every book
const LM = ['/usr/share/texmf/fonts/opentype/public/lm/', '/usr/share/fonts/opentype/lmodern/'].find(d => fs.existsSync(d + 'lmroman10-regular.otf'));
const PAGE = { w: 104, h: 138, m: 4, foot: 6 }; // mm; Paperwhite screen, small margins, room for the page number

const COURSES = [
  { id: 'analysis-1', title: 'Analysis I', parts: [['Lessons', /^lesson-\d+\.html$/], ['Refreshers', /^refresher-\d+\.html$/]],
    script: { file: 'script.pdf', page: 'script.html', offset: 15 } },
  { id: 'physics-1', title: 'Physics I', parts: [['Lessons', /^phys-\d+\.html$/]],
    script: { file: 'phys-script.pdf', page: 'phys-script.html', offset: 15 } },
  { id: 'linear-algebra', title: 'Linear Algebra I', parts: [['Lessons', /^linalg-\d+\.html$/]],
    script: { file: 'linalg-script.pdf', page: 'linalg-script.html', offset: 4 } },
  { id: 'informatik', title: 'Informatik', parts: [['Lessons', /^inf-\d+\.html$/]], script: null },
];

const args = process.argv.slice(2);
const PRIVATE = args.includes('--private');
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const SCRIPTS = opt('--scripts'), OUT = path.resolve(opt('--out') || 'ebooks') + '/';
const ONLY = args.filter((a, i) => !a.startsWith('--') && !['--scripts', '--out'].includes(args[i - 1]));
const FORCE = args.includes('--force');
if (PRIVATE && (!SCRIPTS || !opt('--out'))) { console.error('--private needs --scripts <dir> and --out <dir>'); process.exit(2); }
if (PRIVATE && path.resolve(OUT).startsWith(ROOT)) { console.error('--out must be outside the public repo'); process.exit(2); }
if (!LM) { console.error('Latin Modern fonts not found (apt install fonts-lmodern)'); process.exit(2); }

const pagesOf = c => c.parts.map(([name, rx]) => [name, fs.readdirSync(ROOT).filter(f => rx.test(f)).sort()]);
const md5 = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 12);
function courseHash(c) {
  let s = MAKER + fs.readFileSync(__filename, 'utf8');
  for (const [, files] of pagesOf(c)) for (const f of files) {
    const h = fs.readFileSync(ROOT + f, 'utf8'); const m = h.match(/<main[\s\S]*<\/main>/); s += f + (m ? m[0] : h);
  }
  return md5(s);
}

const lmFace = (w, st, f) => `@font-face{font-family:"LM";font-weight:${w};font-style:${st};src:url("http://pdf.local/__lm/${f}")}`;
const BOOK_CSS = `
${lmFace(400, 'normal', 'lmroman10-regular.otf')}${lmFace(400, 'italic', 'lmroman10-italic.otf')}
${lmFace(700, 'normal', 'lmroman10-bold.otf')}${lmFace(700, 'italic', 'lmroman10-bolditalic.otf')}
@font-face{font-family:"LMMono";src:url("http://pdf.local/__lm/lmmono10-regular.otf")}
@page{size:${PAGE.w}mm ${PAGE.h}mm;margin:${PAGE.m}mm ${PAGE.m}mm ${PAGE.m + PAGE.foot}mm ${PAGE.m}mm}
html,body{margin:0;padding:0;background:#fff;color:#000}
body{font-family:"LM",serif;font-size:13pt;line-height:1.35;hyphens:auto;text-align:left}
code,pre,kbd,tt{font-family:"LMMono",monospace;font-size:.92em}
pre{white-space:pre-wrap;word-break:break-word}
h1{font-size:19pt;line-height:1.15;margin:0 0 .3em}
h2{font-size:15pt;line-height:1.2;margin:.9em 0 .3em}
h3{font-size:13.5pt;margin:.8em 0 .25em}
h4{font-size:13pt;margin:.6em 0 .2em}
h1,h2,h3,h4,summary,.label{break-after:avoid}
p,li{orphans:2;widows:2}
p{margin:.35em 0}
ul,ol{padding-left:1.6em;margin:.35em 0}
a{color:inherit;text-decoration:none}
a.xref{text-decoration:underline;text-decoration-thickness:.5px;text-underline-offset:2px}
img,svg:not(mjx-container svg){max-width:100%;height:auto}
figure{margin:.5em 0}
table{border-collapse:collapse;max-width:100%;font-size:.9em}
th,td{border:.5px solid #888;padding:2px 4px;vertical-align:top}
.table-wrap{overflow:visible}
mjx-container[display="true"]{display:block;margin:.4em 0;overflow:visible!important;max-width:100%}
mjx-container[display="true"] svg{max-width:100%;height:auto}
mjx-container svg g[stroke]{stroke:none!important}
mjx-assistive-mml{display:none!important}
.box,.exam,.story,.frame,.ladder,.sp,.hint,.need,.gq,.moves{border:.6px solid #777;border-radius:2px;padding:.3em .45em;margin:.5em 0}
.story,.sp-story{border-left:2.5px solid #777}
.exam{border-width:1px}
.eyebrow{font-size:10pt;letter-spacing:.04em;text-transform:uppercase;color:#333}
.lead{font-style:italic}
.label{font-weight:700}
.keep{break-inside:avoid}
.chapter{break-before:page}
.part{break-before:page;display:flex;flex-direction:column;justify-content:center;min-height:100mm}
.part h1{font-size:22pt}
.cover{min-height:110mm;display:flex;flex-direction:column;justify-content:center}
.cover h1{font-size:26pt}
.cover p{margin:.25em 0}
.toc ol{list-style:none;padding:0}
.toc li{margin:.18em 0}
.toc .pt{font-weight:700;margin-top:.5em}
.ansref{font-size:11pt;margin:.3em 0;padding:.15em .4em;border-left:2px solid #999}
.answers h2{break-before:page}
.ans{margin:.6em 0;padding-top:.3em;border-top:.5px solid #bbb}
.ans>.ah{font-weight:700;break-after:avoid}
.ans .back{font-size:10.5pt}
.scriptpg{break-before:page;height:4mm;margin:0}
.small{font-size:11pt}
`;

// Runs inside each lesson page after MathJax: returns the cleaned <main> with chapter-prefixed ids and links.
function grab({ key, inBook, script }) {
  const main = document.querySelector('main');
  if (!main) return null;
  const m = main.cloneNode(true);
  m.querySelectorAll('script,style,noscript,button,form,input,select,textarea,iframe,canvas,video,audio,object,embed,template,' +
    '.lesson-actions,.sh-pdf,.sh-listen,.sh-comments,.sh-progress,.sh-suggest,#sh-suggest,#sh-tip,.badday,.study-shell,.study-nav,' +
    '.study-utilities,nav.toc,.toc,.fb-link,.lang-switch,[data-noprint],[hidden],mjx-assistive-mml').forEach(e => e.remove());
  m.querySelectorAll('details').forEach(d => d.setAttribute('open', ''));
  const inSvg = e => !!e.closest('svg');
  m.querySelectorAll('[id]').forEach(e => { if (!inSvg(e)) e.id = key + '--' + e.id; });
  m.querySelectorAll('a').forEach(a => {
    if (inSvg(a)) return;
    const href = a.getAttribute('href') || '';
    let to = null, sp;
    if (href.startsWith('#') && href.length > 1) to = '#' + key + '--' + href.slice(1);
    else if ((sp = /^([a-z0-9-]+\.html)(?:#(.*))?$/.exec(href))) {
      if (inBook.includes(sp[1])) to = '#' + sp[1].replace(/\.html$/, '') + '--' + (sp[2] || 'top');
      else if (script && sp[1] === script.page && /^p-?\d+$/.test(sp[2] || '')) to = '#script-' + sp[2];
    }
    if (to) { a.setAttribute('href', to); a.className = 'xref'; [...a.attributes].forEach(x => { if (!['href', 'class', 'id'].includes(x.name)) a.removeAttribute(x.name); }); }
    else { const s = document.createElement('span'); if (a.id) s.id = a.id; while (a.firstChild) s.appendChild(a.firstChild); a.replaceWith(s); }
  });
  m.querySelectorAll('[style]').forEach(e => { if (!inSvg(e) && !e.closest('mjx-container')) e.removeAttribute('style'); });
  const h1 = m.querySelector('h1');
  const defs = [...document.querySelectorAll('#MJX-SVG-global-cache defs>[id]')].map(d => [d.id, d.outerHTML]);
  return { defs, html: m.innerHTML, title: (h1 ? h1.textContent : document.title).trim().replace(/\s+/g, ' '), cited: [...main.querySelectorAll('a[href]')]
    .map(a => script && (/^([a-z0-9-]+\.html)#p(-?\d+)$/.exec(a.getAttribute('href')) || [])).filter(x => x && x[1] === script.page).map(x => +x[2]) };
}

// Runs in the book page: answers to the back, keep-together wrapping.
function finish({ pageHeightPx }) {
  const back = document.getElementById('answers-list');
  document.querySelectorAll('section.chapter').forEach(ch => {
    const label = ch.dataset.short; let n = 0;
    ch.querySelectorAll('details').forEach(d => {
      if (!ch.contains(d) || d.parentElement.closest('details')) return; // nested ones travel with their parent
      n++;
      const id = ch.id.replace(/--top$/, '') + '--ans' + n;
      const sum = d.querySelector(':scope>summary');
      const what = (sum ? sum.textContent : 'Answer').trim().replace(/\s+/g, ' ');
      const ref = document.createElement('p'); ref.className = 'ansref'; ref.id = id + '-q';
      ref.innerHTML = `${what.replace(/</g, '&lt;')} <a class="xref" href="#${id}">→ answer ${label}.${n}</a>`;
      const box = document.createElement('div'); box.className = 'ans'; box.id = id;
      box.innerHTML = `<div class="ah">${label}.${n} · ${what.replace(/</g, '&lt;')}</div>`;
      if (sum) sum.remove();
      while (d.firstChild) box.appendChild(d.firstChild);
      box.querySelectorAll('details>summary').forEach(s => { const b = document.createElement('div'); b.className = 'label'; b.innerHTML = s.innerHTML; s.replaceWith(b); });
      box.querySelectorAll('details').forEach(x => { const div = document.createElement('div'); while (x.firstChild) div.appendChild(x.firstChild); x.replaceWith(div); });
      const bk = document.createElement('p'); bk.className = 'back'; bk.innerHTML = `<a class="xref" href="#${id}-q">↩ back to ${ch.dataset.name.replace(/</g, '&lt;')}</a>`;
      box.appendChild(bk);
      d.replaceWith(ref);
      back.appendChild(box);
    });
  });
  // Keep each h2 section on one page when it fits; otherwise its h3 sections; boxes always when they fit.
  const wrap = (start, stopTags) => {
    const sec = document.createElement('div'); start.before(sec);
    let e = start; while (e && !(e !== start && stopTags.includes(e.tagName))) { const nx = e.nextElementSibling; sec.appendChild(e); e = nx; }
    return sec;
  };
  const fits = el => el.getBoundingClientRect().height < pageHeightPx * 0.97;
  document.querySelectorAll('section.chapter').forEach(ch => {
    const root = ch.querySelector(':scope>.body') || ch;
    [...root.querySelectorAll(':scope>h2')].forEach(h2 => {
      const s = wrap(h2, ['H2']);
      if (fits(s)) { s.className = 'keep'; return; }
      [...s.querySelectorAll(':scope>h3')].forEach(h3 => { const t = wrap(h3, ['H2', 'H3']); if (fits(t)) t.className = 'keep'; });
    });
  });
  document.querySelectorAll('.box,.exam,.story,.frame,.ladder,.sp,.sp-row,.ans,figure,table,mjx-container[display="true"],.hint,.gq')
    .forEach(b => { if (fits(b)) b.classList.add('keep'); });
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function buildCourse(browser, c) {
  const parts = pagesOf(c);
  const inBook = parts.flatMap(([, f]) => f);
  if (!inBook.length) return null;
  const script = PRIVATE ? c.script : null;
  if (script && !fs.existsSync(path.join(SCRIPTS, script.file))) { console.log(`::warning::Kindle ${c.id}: ${script.file} missing, signed-in book skipped`); return null; }
  const ctx = await browser.newContext();
  await serveRepo(ctx);
  await ctx.route('http://pdf.local/__lm/**', r => r.fulfill({ path: LM + path.basename(r.request().url()), contentType: 'font/otf' }));
  const chapters = [], cited = new Set(), defs = new Map();
  for (const [part, files] of parts) for (const f of files) {
    const p = await openTypeset(ctx, f);
    const key = f.replace(/\.html$/, '');
    const g = await p.evaluate(grab, { key, inBook, script });
    await p.close();
    if (!g) continue;
    g.cited.forEach(n => cited.add(n));
    g.defs.forEach(([id, d]) => defs.set(id, d));
    const num = (key.match(/(\d+)$/) || [, ''])[1].replace(/^0/, '');
    const short = (part === 'Refreshers' ? 'R' : '') + num;
    const name = (part === 'Refreshers' ? 'Refresher ' : 'Lesson ') + num;
    chapters.push({ part, key, short, name, title: g.title, html: g.html });
    process.stdout.write('.');
  }
  const date = new Date().toISOString().slice(0, 10);
  const scriptPages = script ? [...cited].sort((a, b) => a - b) : [];
  let toc = '', body = '', lastPart = null;
  for (const ch of chapters) {
    if (ch.part !== lastPart && parts.length > 1) { toc += `<li class="pt">${esc(ch.part)}</li>`; body += `<div class="part"><h1>${esc(ch.part)}</h1></div>`; }
    lastPart = ch.part;
    toc += `<li><a class="xref" href="#${ch.key}--top">${esc(ch.name)} · ${esc(ch.title)}</a></li>`;
    body += `<section class="chapter" id="${ch.key}--top" data-short="${esc(ch.short)}" data-name="${esc(ch.name)}"><div class="body">${ch.html}</div></section>`;
  }
  const scriptPart = scriptPages.length ? `<section class="chapter" id="script--top"><h1>Script pages</h1>
<p class="small">The official course script pages that the lessons cite, in page order. For signed-in ETH students only: do not share.</p>
<p class="small">${scriptPages.map(n => `<a class="xref" href="#script-p${n}">p.&nbsp;${n}</a>`).join(', ')}</p></section>
${scriptPages.map(n => `<div class="scriptpg" id="script-p${n}"></div>`).join('\n')}` : '';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>StudyHub ${esc(c.title)}</title><style>${BOOK_CSS}</style></head><body>
<svg id="MJX-SVG-global-cache" xmlns="http://www.w3.org/2000/svg" style="display:none"><defs>${[...defs.values()].join('')}</defs></svg>
<div class="cover"><p class="eyebrow">StudyHub · ETH Zurich, first semester</p><h1>${esc(c.title)}</h1>
<p>${PRIVATE ? 'Kindle edition with script pages (signed-in ETH students only)' : 'Kindle edition'} · ${chapters.length} chapters</p>
<p class="small">Built ${date} from study-hub.ch. Answers and solutions are at the back of the book; each one links back to its exercise.</p></div>
<section class="toc chapter" id="contents"><h1>Contents</h1><ol>${toc}<li class="pt"><a class="xref" href="#answers">Answers and solutions</a></li>${scriptPages.length ? '<li class="pt"><a class="xref" href="#script--top">Script pages</a></li>' : ''}</ol></section>
${body}
<section class="chapter answers" id="answers"><h1>Answers and solutions</h1><div id="answers-list"></div></section>
${scriptPart}
</body></html>`;
  if (process.env.KINDLE_DEBUG) fs.writeFileSync(process.env.KINDLE_DEBUG + '/' + c.id + '.html', html);
  const bp = await ctx.newPage();
  await bp.route('http://pdf.local/__book.html', r => r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' }));
  const mm = 96 / 25.4;
  await bp.setViewportSize({ width: Math.round((PAGE.w - 2 * PAGE.m) * mm), height: 800 });
  await bp.goto('http://pdf.local/__book.html', { waitUntil: 'load', timeout: 120000 });
  await bp.evaluate(() => document.fonts.ready);
  await bp.evaluate(finish, { pageHeightPx: (PAGE.h - 2 * PAGE.m - PAGE.foot) * mm });
  fs.mkdirSync(OUT, { recursive: true });
  const out = OUT + c.id + '.pdf';
  await bp.pdf({
    path: out, width: PAGE.w + 'mm', height: PAGE.h + 'mm', preferCSSPageSize: true, printBackground: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;font-size:7pt;color:#777;text-align:center;font-family:serif"><span class="pageNumber"></span></div>`,
  });
  await ctx.close();
  if (scriptPages.length) {
    try {
      execFileSync('python3', [path.join(__dirname, 'kindle_script_pages.py'), out, path.join(SCRIPTS, script.file), String(script.offset), ...scriptPages.map(String)], { stdio: 'inherit' });
    } catch (e) { console.log(`::warning::Kindle ${c.id}: script pages could not be placed, signed-in book not published`); fs.unlinkSync(out); return null; }
  }
  const bytes = fs.statSync(out).size;
  if (bytes >= 50 * 1024 * 1024) { console.log(`::warning::Kindle ${c.id}: ${(bytes / 1048576).toFixed(1)} MB is over the 50 MB limit, not published`); fs.unlinkSync(out); return null; }
  console.log(` ${c.id}: ${chapters.length} chapters, ${scriptPages.length} script pages, ${(bytes / 1048576).toFixed(1)} MB`);
  return { bytes, updated: date };
}

(async () => {
  const idxPath = OUT + 'index.json';
  const idx = fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath, 'utf8')) : [];
  const want = COURSES.filter(c => (!ONLY.length || ONLY.includes(c.id)) && (!PRIVATE || c.script));
  const todo = want.filter(c => {
    const e = idx.find(x => x.course === c.id);
    return FORCE || !e || e.hash !== courseHash(c) || !fs.existsSync(OUT + c.id + '.pdf');
  });
  console.log(`kindle (${PRIVATE ? 'signed-in' : 'public'}): rebuild ${todo.map(c => c.id).join(', ') || 'nothing'}`);
  if (!todo.length) return;
  const browser = await chromium.launch();
  for (const c of todo) {
    const r = await buildCourse(browser, c);
    const rest = idx.filter(x => x.course !== c.id);
    if (r) rest.push({ course: c.id, title: `StudyHub ${c.title}`, file: `ebooks/${c.id}.pdf`,
      bytes: r.bytes, updated: r.updated, format: 'pdf-kindle-104x138', edition: PRIVATE ? 'signed-in' : 'public', hash: courseHash(c),
      ...(!PRIVATE && c.script ? { signed_in: `api/doc.php?f=ebooks/${c.id}.pdf` } : {}) });
    idx.splice(0, idx.length, ...rest.sort((a, b) => COURSES.findIndex(c => c.id === a.course) - COURSES.findIndex(c => c.id === b.course)));
  }
  await browser.close();
  fs.writeFileSync(idxPath, JSON.stringify(idx, null, 1) + '\n');
  // For the workflow: which courses were rebuilt.
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `rebuilt=${todo.map(c => c.id).join(' ')}\n`);
})().catch(e => { console.error(e); process.exit(1); });
