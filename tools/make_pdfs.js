// Makes the ready-made "Download PDF (with all solutions)" file of every lesson-type page
// (Classic LaTeX look, Srish 15 Nov). Runs on every merge (.github/workflows/rebuild-on-merge.yml).
// Usage, from the repo root: node tools/make_pdfs.js [page.html ...]   (--count: only print how many are out of date)
// Output: pdf/en/<page>.pdf, pdf/de/<page>.pdf and pdf/manifest.json (a hash of each page's <main>),
// so pages whose <main> did not change are skipped. PDFs whose page was deleted are removed.
// Same page set as the PDF button in assets/overlay.js. Fonts: CMU Serif (Computer Modern Unicode,
// SIL OFL) from tools/pdffonts. Maths: the site's own MathJax (assets/mathjax).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve('.') + '/';
const COUNT = process.argv.includes('--count');
const ONLY = process.argv.slice(2).filter(a => !a.startsWith('--'));
const FONTS = path.resolve(__dirname, 'pdffonts') + '/';
const MAKER = 'v1'; // bump to rebuild every PDF (for example after a look change)
const RX = /^(lesson|phys|refresher|serie|linalg|inf)-[a-z0-9]+\.html$/;
const SKIP = new Set(['inf-method.html', 'phys-docs.html', 'phys-plan.html', 'phys-script.html', 'linalg-plan.html', 'linalg-script.html', 'linalg-exams.html']);

const face = (w, s, f) => `@font-face{font-family:"CMU Serif";font-weight:${w};font-style:${s};src:url("http://pdf.local/__fonts/${f}")}`;
const CSS = [
  face(400, 'normal', 'cmu-serif-500-roman.ttf'), face(400, 'italic', 'cmu-serif-500-italic.ttf'),
  face(700, 'normal', 'cmu-serif-700-roman.ttf'), face(700, 'italic', 'cmu-serif-700-italic.ttf'),
  `@font-face{font-family:"CMU Typewriter";src:url("http://pdf.local/__fonts/cmu-typewriter-text-500-roman.ttf")}`,
  `:root,html{--font-body:"CMU Serif",serif!important;--font-display:"CMU Serif",serif!important}`,
  `html,body{font-family:"CMU Serif",serif!important;font-size:10.8pt!important;line-height:1.45!important;background:#fff!important;color:#000!important}`,
  `h1,h2,h3,h4,h5,.eyebrow,summary,strong,b,th,.label,button,input,select,figcaption,.lnum{font-family:"CMU Serif",serif!important;letter-spacing:0!important;text-transform:none!important}`,
  `code,pre,kbd{font-family:"CMU Typewriter",monospace!important}`,
  `h1{font-size:20pt!important;margin:.2em 0 .4em!important}h2{font-size:14.5pt!important;margin-top:1.2em!important}h3{font-size:12pt!important}`,
  `body::before,body::after,.study-shell,.lesson-actions,.sh-ff,.sh-bar,.sh-side,.sh-sidebtn,#sh-tip,.sh-listen,.sh-comments,.sh-progress,.sh-pdf,.badday,footer,nav,nav.toc,iframe,canvas,input[type=range],.sh-suggest,#sh-suggest,.lang-switch,.sh-acct,[data-noprint]{display:none!important}`,
  `main,.wrap,article{max-width:none!important;width:auto!important;margin:0!important;padding:0!important;box-shadow:none!important}`,
  `*{box-shadow:none!important;text-shadow:none!important;animation:none!important;transition:none!important}`,
  `.box,.exam,.story,.frame,.ladder,details,.sp,.sp-row{background:#fff!important;border-color:#999!important;color:#000!important}`,
  `.story{border-left:3px solid #777!important}.exam{border:1px solid #555!important}`,
  `details{border:none!important;padding-left:0!important}details>summary{list-style:none;font-weight:700}details>summary::-webkit-details-marker{display:none}`,
  `a{color:inherit!important;text-decoration:none!important}`,
  `.sp-row,figure,tr,li,mjx-container[display="true"]{break-inside:avoid}h2,h3,h4,summary,.label{break-after:avoid}p{orphans:3;widows:3}`,
  `main *:not(svg):not(svg *):not(mjx-container):not(mjx-container *){font-family:"CMU Serif",serif!important;background-color:transparent!important;background-image:none!important;max-width:none}`,
  `main>*,main header,main header *,main .lead{max-width:none!important;width:auto!important}`,
  `main code,main pre,main kbd{font-family:"CMU Typewriter",monospace!important}`,
  `main *:not(svg *):not(mjx-container *){color:#000!important}`,
  `mjx-container[display="true"]{overflow:visible!important}mjx-container svg g[stroke]{stroke:none!important}`,
  `svg text{font-family:"CMU Serif",serif!important}`,
  `table{border-collapse:collapse}th,td{border-color:#999!important;background:#fff!important;color:#000!important}`,
].join('\n');

function mainHash(html) {
  const m = html.match(/<main[\s\S]*<\/main>/);
  return crypto.createHash('md5').update(MAKER + (m ? m[0] : html)).digest('hex').slice(0, 12);
}

// Serves the repo to the browser as http://pdf.local/..., and nothing from the internet.
async function serveRepo(ctx) {
  await ctx.route('**/*', r => {
    const u = r.request().url();
    if (u.startsWith('http://pdf.local/__fonts/')) return r.fulfill({ path: FONTS + path.basename(u), contentType: 'font/ttf' });
    if (u.startsWith('http://pdf.local/')) {
      const f = ROOT + decodeURIComponent(u.slice(17).split('?')[0].split('#')[0]);
      if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) return r.fulfill({ path: f });
      return r.fulfill({ status: 404, body: '' });
    }
    return r.abort();
  });
}

async function openTypeset(ctx, src) {
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('sh-theme', 'light'); localStorage.setItem('sh-tips-off', '1'); } catch (e) {} });
  await p.goto('http://pdf.local/' + src, { waitUntil: 'load', timeout: 60000 });
  await p.waitForFunction(() => window.MathJax && MathJax.startup && MathJax.startup.promise, null, { timeout: 30000 }).catch(() => {});
  await p.evaluate(() => window.MathJax && MathJax.startup && MathJax.startup.promise).catch(() => {});
  return p;
}

module.exports = { serveRepo, openTypeset, RX, SKIP };

if (require.main === module) (async () => {
  const pages = [];
  for (const lang of ['en', 'de']) {
    const dir = lang === 'en' ? ROOT : ROOT + 'de/';
    for (const f of fs.readdirSync(dir)) if (RX.test(f) && !SKIP.has(f) && (!ONLY.length || ONLY.includes(f))) pages.push([lang, f]);
  }
  const manPath = ROOT + 'pdf/manifest.json';
  const man = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath)) : {};
  let made = 0, kept = 0, gone = 0;
  // Pages that were deleted or left the PDF set: drop their PDFs too.
  if (!ONLY.length) for (const lang of ['en', 'de']) {
    if (COUNT) break;
    const dir = ROOT + 'pdf/' + lang + '/';
    if (!fs.existsSync(dir)) continue;
    for (const pdf of fs.readdirSync(dir)) {
      const html = pdf.replace(/\.pdf$/, '.html');
      if (!RX.test(html)) continue;
      if (!pages.some(([l, f]) => l === lang && f === html)) { fs.unlinkSync(dir + pdf); delete man[lang + '/' + html]; gone++; }
    }
  }
  const todo = pages.filter(([lang, f]) => {
    const h = mainHash(fs.readFileSync(ROOT + (lang === 'en' ? '' : 'de/') + f, 'utf8'));
    const out = ROOT + 'pdf/' + lang + '/' + f.replace(/\.html$/, '.pdf');
    if (man[lang + '/' + f] === h && fs.existsSync(out)) { kept++; return false; }
    return true;
  });
  if (COUNT) {
    let orphans = 0;
    for (const lang of ['en', 'de']) { const dir = ROOT + 'pdf/' + lang + '/'; if (fs.existsSync(dir)) for (const pdf of fs.readdirSync(dir)) { const html = pdf.replace(/\.pdf$/, '.html'); if (RX.test(html) && !pages.some(([l, f]) => l === lang && f === html)) orphans++; } }
    console.log(todo.length + orphans); return;
  }
  if (todo.length) {
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    const ctx = await browser.newContext();
    await serveRepo(ctx);
    for (const [lang, f] of todo) {
      const src = (lang === 'en' ? '' : 'de/') + f;
      const out = ROOT + 'pdf/' + lang + '/' + f.replace(/\.html$/, '.pdf');
      const p = await openTypeset(ctx, src);
      await p.evaluate(css => {
        document.querySelectorAll('details').forEach(d => d.open = true);
        document.documentElement.setAttribute('data-theme', 'light');
        const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      }, CSS);
      await p.evaluate(() => window.MathJax && MathJax.typesetPromise ? MathJax.typesetPromise() : null).catch(() => {});
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(400);
      const title = (await p.title()).replace(/[<>&]/g, '');
      fs.mkdirSync(path.dirname(out), { recursive: true });
      await p.pdf({
        path: out, format: 'A4', printBackground: true,
        margin: { top: '18mm', bottom: '20mm', left: '20mm', right: '20mm' },
        displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate: `<div style="width:100%;font-family:serif;font-size:8pt;color:#666;padding:0 20mm;display:flex;justify-content:space-between"><span>StudyHub · ${title}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
      });
      await p.close();
      man[lang + '/' + f] = mainHash(fs.readFileSync(ROOT + src, 'utf8')); made++;
      process.stdout.write('.');
    }
    await browser.close();
  }
  fs.mkdirSync(ROOT + 'pdf', { recursive: true });
  const sorted = Object.fromEntries(Object.keys(man).sort().map(k => [k, man[k]]));
  fs.writeFileSync(manPath, JSON.stringify(sorted, null, 0));
  console.log(`\npdfs made ${made}, unchanged ${kept}, removed ${gone}`);
})().catch(e => { console.error(e); process.exit(1); });
