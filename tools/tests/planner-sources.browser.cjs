// Run against the local checkout with Playwright, Chromium and pdf-lib installed.
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {setTimeout: delay} = require('node:timers/promises');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');
const {PDFDocument} = require('pdf-lib');
const engine = require('../../planner/engine.js');
const programme = require('../../planner/data/hs26-mathphys-bsc-1.json');

const root = path.resolve(__dirname, '../..');
const clock = new Date('2026-12-21T07:00:00Z');
const answers = {A1: true, E6: '8 h', C7: '42', F5_b: '50',
  B5_ana: '2027-01-27', B5_phy: '2027-02-03', B5_inf: '2027-02-10'};
const calendar = {tt: programme.id, boxes: [], skips: {}, events: {}, rest: {}};
const plan = engine.makePlan(programme, answers, calendar, {today: '2026-12-20'});
const records = new Map();
const mime = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png'};

const accountFixture = `
let account = 'alpha';
const sb = {from() {return {
  select() {return {in() {return fetch('/test/planner?account='+account).then(r=>r.json());}};},
  upsert(row) {return fetch('/test/planner?account='+account,{method:'POST',body:JSON.stringify(row)}).then(r=>r.json());}
};}};
window.fixtureAccount = next => {
  account = next;
  window.SH = {sb,user:account?{id:account}:null,studySetup:{read:()=>null,skipped:()=>true},courseProgress:()=>({})};
  document.dispatchEvent(new Event('sh-auth'));
};
window.fixtureAccount(account);`;

function seed() {
  records.clear();
  records.set('alpha', new Map([
    ['planner_profile', {answers, visits: {G: 1, J: 1}}],
    ['planner_calendar', calendar],
    ['planner_plan', plan]
  ]));
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const reply = data => {response.setHeader('Content-Type','application/json');response.end(JSON.stringify(data));};
  if (url.pathname === '/test/planner') {
    const account = url.searchParams.get('account');
    if (!records.has(account)) records.set(account, new Map());
    if (request.method === 'POST') {
      let body = '';
      for await (const chunk of request) body += chunk;
      const row = JSON.parse(body);
      if (row.user_id !== account) return reply({error: {message: 'Wrong fixture account'}});
      records.get(account).set(row.key,row.content);
      return reply({error: null});
    }
    return reply({data:[...records.get(account)].map(([key,content])=>({key,content}))});
  }
  if (url.pathname === '/assets/account.js') {
    response.setHeader('Content-Type', 'text/javascript');return response.end(accountFixture);
  }
  if (url.pathname === '/api/youtube.php') {
    return reply({kind:'video', title:'Synthetic video', items:[{t:'Synthetic video',min:14,href:'https://youtu.be/example-id'}]});
  }
  const filename = path.join(root, url.pathname);
  try {
    const data = await fs.readFile(filename);
    response.setHeader('Content-Type',mime[path.extname(filename)]||'application/octet-stream');response.end(data);
  } catch (_) {
    response.writeHead(404);response.end();
  }
});

async function fixturePdf() {
  const pdf = await PDFDocument.create();
  for (let i=1;i<=5;i++) pdf.addPage().drawText('Synthetic page '+i,{x:50,y:650});
  return {name:'fixture-do-not-sync.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())};
}

async function screen(browser, width, origin, de = false) {
  const context = await browser.newContext({viewport:{width,height:900},timezoneId:'UTC',isMobile:width===390,hasTouch:width===390});
  const page = await context.newPage();
  await page.clock.install({time:clock});
  page.setDefaultTimeout(9000);
  await page.addInitScript(theme=>localStorage.setItem('sh-appearance',JSON.stringify({theme})),de?'dark':'light');
  const errors=[];
  page.on('pageerror', error=>errors.push(error.message));
  await page.route('**/*', route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  await page.goto(origin+'/plan.html'+(de?'?lang=de':''));
  return {page,context,errors};
}

async function exercise(browser, width, origin, german) {
  seed();
  const {page,context,errors}=await screen(browser,width,origin,german);
  const label=(en,de)=>german?de:en;
  const click=(en,de)=>page.getByRole('button',{name:label(en,de),exact:true}).click();
  const field=(en,de)=>page.getByLabel(label(en,de),{exact:true});
  const edit=()=>click('Edit PDFs and websites','PDFs und Websites bearbeiten');
  const confirm=()=>click('Confirm and update upcoming blocks','Bestätigen und kommende Blöcke aktualisieren');
  const review=()=>click('Review selections','Auswahl prüfen');
  await page.getByRole('heading',{name:'Your plan',exact:true}).waitFor();
  await edit();
  await click('Choose a PDF','PDF auswählen');
  await field('Local PDF','Lokales PDF').setInputFiles(await fixturePdf());
  await page.getByText(german?/5 PDF-Seiten. Zähle/:/5 PDF pages. Use/).waitFor();
  await click('Preview pages','Seiten ansehen');
  await page.locator('.source-viewer [role="status"]').getByText(/(?:pp\. |S\. )1$/).waitFor();
  await click('Close PDF','PDF schliessen');
  await field('Name in your plan (optional)','Name im Lernplan (optional)').fill('Local synthetic PDF');
  await field('PDF page or range','PDF-Seite oder Bereich').fill('4–6');
  await review();
  await page.getByText(german?/gültige PDF-Seite/:/valid PDF page or range/).waitFor();
  await field('PDF page or range','PDF-Seite oder Bereich').fill('2–3');
  await click('Add page range','Seitenbereich hinzufügen');
  await field('PDF page or range','PDF-Seite oder Bereich').last().fill('3–4');
  await review();
  await page.getByText(german?/überlappende Seiten/:/overlapping pages/).waitFor();
  await field('PDF page or range','PDF-Seite oder Bereich').last().fill('5');
  await review();
  await page.locator('.source-review').getByText(/2–3.*10 min/).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
  await confirm();
  const openPdf=page.getByRole('button',{name:label('Open PDF','PDF öffnen'),exact:true});
  await openPdf.first().click();
  await page.locator('.source-viewer canvas[aria-label]').waitFor();
  await page.getByRole('button',{name:label('Next page','Nächste Seite'),exact:true}).click();
  await page.locator('.source-viewer canvas[aria-label$="3"]').waitFor();
  await click('Close PDF','PDF schliessen');
  await edit();
  await click('Add a website','Website hinzufügen');
  const link=field('Website link (optional)','Website-Link (optional)');
  await link.fill('https://example.org/notes?token=synthetic-private');
  await field('Heading or section label','Überschrift oder Abschnittstitel').fill('Chain rule examples');
  await review();
  await page.getByText(german?/Link wirkt privat/:/link looks private/).waitFor();
  await link.fill('https://example.org/notes#chain-rule');
  await field('Sync this public link with my plan','Diesen öffentlichen Link mit meinem Lernplan synchronisieren').check();
  await review();await confirm();
  const openWeb=page.getByRole('link',{name:label('Open website','Website öffnen'),exact:true}).first();
  assert.equal(await openWeb.getAttribute('href'),'https://example.org/notes#chain-rule');

  await edit();
  await page.getByRole('button',{name:label('Edit selection','Auswahl bearbeiten'),exact:true}).first().click();
  await field('Estimated minutes','Geschätzte Minuten').first().fill('21');
  await review();
  await click('Cancel','Abbrechen');
  await page.locator('.source-summary').getByText(/2–3.*10 min/).waitFor();
  await click('Back to my plan','Zurück zu meinem Lernplan');
  const saved=records.get('alpha');
  const websiteSaved=()=>saved.get('planner_profile').answers.SRC?.some(source=>source.type==='web')&&
    saved.get('planner_plan').days.some(day=>day.sessions.some(session=>session.sources?.some(part=>part.type==='web')));
  for(let attempt=0;attempt<60&&!websiteSaved();attempt++)await delay(100);
  assert.ok(websiteSaved(),'website selection and its scheduled block reached the fixture server');
  assert.deepEqual(saved.get('planner_plan').days[0],plan.days[0]);
  assert.doesNotMatch(JSON.stringify([...saved]),/fixture-do-not-sync|Synthetic page|synthetic-private/);
  assert.match(JSON.stringify(saved.get('planner_profile')),/#chain-rule/);

  await page.reload();
  await openPdf.first().waitFor();
  assert.equal(await openWeb.getAttribute('href'),'https://example.org/notes#chain-rule');
  await page.evaluate(()=>fixtureAccount(null));
  await page.getByRole('heading',{name:'Your plan',exact:true}).waitFor({state:'hidden'});
  await page.evaluate(()=>fixtureAccount('beta'));
  await page.waitForFunction(()=>!!document.querySelector('#app h1'));
  assert.equal(await openPdf.count(),0);
  await page.evaluate(()=>fixtureAccount('alpha'));
  await openPdf.first().waitFor();
  const fresh=await screen(browser,width,origin,german);
  try {
    const reattach=fresh.page.getByLabel(label('Attach original PDF again','Ursprüngliches PDF erneut auswählen'),{exact:true});
    await reattach.first().waitFor();
    assert.equal(await fresh.page.getByRole('button',{name:label('Open PDF','PDF öffnen'),exact:true}).count(),0);
    await reattach.first().setInputFiles(await fixturePdf());
    await fresh.page.locator('.source-viewer canvas[aria-label]').waitFor();
    assert.deepEqual(fresh.errors,[]);
  } finally {await fresh.context.close();}

  await page.getByRole('button',{name:'Change my answers',exact:true}).click();
  await page.getByRole('button',{name:/Module G:/}).click();
  await page.getByRole('button',{name:'+ Add material',exact:true}).click();
  const manual=page.getByLabel('List of items',{exact:true}).last();
  await manual.fill('Synthetic manual item (10 min)');
  await page.getByLabel('Link',{exact:true}).last().fill('https://www.youtube.com/watch?v=example-id');
  await page.getByRole('button',{name:'Get the videos from YouTube',exact:true}).last().click();
  await page.waitForFunction(()=>[...document.querySelectorAll('textarea')].some(node=>node.value.includes('Synthetic video')));
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(width+' px '+(german?'DE':'EN')+': selected ranges, website anchor, saved plan, reload, sign-out/in, account switch, second-device reattach, manual and mocked YouTube');
}

(async ()=>{
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
    await exercise(browser,390,origin,true);
    await exercise(browser,1280,origin,false);
  }finally{
    await browser?.close();
    server.closeAllConnections();
    server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
