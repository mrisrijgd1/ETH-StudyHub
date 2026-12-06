// Run with Playwright, Chromium, pdf-lib, and PHP with mbstring installed.
// Set PHP_BIN and PHP_MBSTRING if the PHP runtime and extension are outside PATH.
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {setTimeout: delay} = require('node:timers/promises');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const os = require('node:os');
const {spawn} = require('node:child_process');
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
const sb = {auth:{getSession:async()=>({data:{session:account?{user:{id:account},access_token:'fixture-'+account}:null}})},from() {return {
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

let phpPort;
async function uploadFixture(){
  const home=await fs.mkdtemp(path.join(os.tmpdir(),'studyhub-upload-fixture-'));
  const publicRoot=path.join(home,'public');
  const api=path.join(publicRoot,'api');
  await fs.mkdir(path.join(api,'lib'),{recursive:true});
  await fs.copyFile(path.join(root,'api/upload.php'),path.join(api,'upload.php'));
  await fs.copyFile(path.join(root,'api/lib/upload-lib.php'),path.join(api,'lib/upload-lib.php'));
  // Replace only identity lookup and the data directory. Upload, duplicate detection,
  // validation, ownership by directory, reads, and deletes use the checked-in PHP.
  await fs.writeFile(path.join(api,'lib/shdb.php'),`<?php
function sh_user_from_token(string $token): ?array {
    if (!in_array($token, ['fixture-alpha', 'fixture-beta'], true)) return null;
    return ['id' => substr($token, 8)];
}
function sh_data_dir(string $name): string {
    $dir = dirname(__DIR__, 3) . '/data/' . $name;
    if (!is_dir($dir)) mkdir($dir, 0700, true);
    return $dir;
}
`);
  const reserved=http.createServer();
  reserved.listen(0,'127.0.0.1');
  await once(reserved,'listening');
  phpPort=reserved.address().port;
  await new Promise(resolve=>reserved.close(resolve));
  const args=process.env.PHP_MBSTRING?['-n','-d','extension='+process.env.PHP_MBSTRING]:[];
  const runtime=spawn(process.env.PHP_BIN||'php',[...args,'-d','upload_max_filesize=20M','-d','post_max_size=22M','-S','127.0.0.1:'+phpPort,'-t',publicRoot],{stdio:['ignore','ignore','pipe']});
  let diagnostic='';
  runtime.stderr.on('data',data=>{diagnostic=(diagnostic+data).slice(-2000);});
  runtime.on('error',error=>{diagnostic=error.message;});
  async function stop(){
    if(runtime.pid&&runtime.exitCode===null){runtime.kill();await once(runtime,'exit');}
    await fs.rm(home,{recursive:true,force:true});
  }
  for(let attempt=0;attempt<50;attempt++){
    if(await fetch('http://127.0.0.1:'+phpPort+'/api/upload.php').then(r=>r.status===401).catch(()=>false))return {home,stop};
    await delay(100);
  }
  await stop();
  throw new Error('Could not start the local PHP upload fixture: '+diagnostic);
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const reply = data => {response.setHeader('Content-Type','application/json');response.end(JSON.stringify(data));};
  if(url.pathname==='/api/upload.php'){
    const backend=http.request({host:'127.0.0.1',port:phpPort,path:url.pathname+url.search,
      method:request.method,headers:request.headers},upstream=>{
      response.writeHead(upstream.statusCode,upstream.headers);upstream.pipe(response);
    });
    backend.on('error',()=>{response.writeHead(502);response.end();});
    request.pipe(backend);
    return;
  }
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
  for (let i=1;i<=5;i++){
    const page=pdf.addPage();
    if(i<5)page.drawText(i===2?'Chapter 1 Quantifiers':'Synthetic page '+i,{x:50,y:650});
  }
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
  const synthetic=await fixturePdf();
  await field('Local PDF','Lokales PDF').setInputFiles(synthetic);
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
  await click('Suggest syllabus chapters','Lehrplan-Kapitel vorschlagen');
  await page.getByText(/Chapter 1 Quantifiers/).waitFor();
  await page.getByText(german?/kein lesbarer Text/:/No readable text here/).waitFor();
  assert.equal(await field('Syllabus chapter','Kapitel im Lehrplan').first().inputValue(),'lesson-01.html');
  await review();
  await confirm();
  await page.getByText(german?/Bestätige den privaten Upload/:/Confirm private upload before/).waitFor();
  await field('Upload to my private StudyHub files','In meine privaten StudyHub-Dateien hochladen').check();
  await review();
  await page.locator('.source-review').getByText(/2–3.*10 min/).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
  await confirm();
  const openPdf=page.getByRole('button',{name:label('Open PDF','PDF öffnen'),exact:true});
  try{await page.getByRole('heading',{name:'Your plan',exact:true}).waitFor();}
  catch(error){throw new Error('PDF confirmation did not return to the plan: '+await page.locator('.source-form [role="status"]').allTextContents(),{cause:error});}
  if(!await openPdf.count())await page.getByRole('button',{name:'Show all days to the exams',exact:true}).click();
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
  assert.doesNotMatch(JSON.stringify([...saved]),/fixture-do-not-sync|Synthetic page|synthetic-private|Chapter 1 Quantifiers/);
  const savedPdf=saved.get('planner_profile').answers.SRC.find(source=>source.type==='pdf');
  assert.match(savedPdf.fileId,/^[a-f0-9]{16}$/);
  assert.equal(savedPdf.items[0].chapter,'lesson-01.html');
  await assertPrivateUpload(origin,savedPdf.fileId,synthetic);
  assert.match(JSON.stringify(saved.get('planner_profile')),/#chain-rule/);

  await page.reload();
  await page.getByRole('heading',{name:'Your plan',exact:true}).waitFor();
  if(!await openPdf.count())await page.getByRole('button',{name:'Show all days to the exams',exact:true}).click();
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
    await fresh.page.getByRole('heading',{name:'Your plan',exact:true}).waitFor();
    const savedButton=fresh.page.getByRole('button',{name:label('Open PDF','PDF öffnen'),exact:true});
    if(!await savedButton.count())await fresh.page.getByRole('button',{name:'Show all days to the exams',exact:true}).click();
    await savedButton.first().click();
    await fresh.page.locator('.source-viewer [role="status"]').getByText(/2–3|(?:pp\. |S\. )2$/).waitFor();
    assert.equal(await fresh.page.getByLabel(label('Attach original PDF again','Ursprüngliches PDF erneut auswählen'),{exact:true}).count(),0);
    assert.deepEqual(fresh.errors,[]);
  } finally {await fresh.context.close();}

  await page.getByRole('button',{name:'Change my answers',exact:true}).click();
  await page.getByRole('button',{name:/Module G:/}).click();
  await page.getByRole('button',{name:'+ Add material',exact:true}).click();
  const manual=page.getByLabel('List of items',{exact:true}).last();
  await manual.fill('Synthetic manual item (10 min)');
  assert.match(await manual.inputValue(),/Synthetic manual item/);
  await page.getByRole('button',{name:'+ Add material',exact:true}).click();
  await page.getByLabel('Link',{exact:true}).last().fill('https://www.youtube.com/watch?v=example-id');
  await page.getByRole('button',{name:'Get the videos from YouTube',exact:true}).last().click();
  await page.waitForFunction(()=>[...document.querySelectorAll('textarea')].some(node=>node.value.includes('Synthetic video')));
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(width+' px '+(german?'DE':'EN')+': selected ranges, website anchor, saved plan, reload, sign-out/in, account switch, second-browser private read, cross-account read/delete denial, manual and mocked YouTube');
}

async function assertPrivateUpload(origin,id,synthetic){
  const base=origin+'/api/upload.php';
  const alpha={Authorization:'Bearer fixture-alpha'};
  const beta={Authorization:'Bearer fixture-beta'};
  const file=base+'?f='+id;
  const anonymous=await fetch(file);
  assert.equal(anonymous.status,401);
  await anonymous.body.cancel();
  const unauthorized=await fetch(file,{headers:beta});
  assert.equal(unauthorized.status,404);
  await unauthorized.body.cancel();
  const forbidden=await fetch(base+'?delete='+id,{method:'POST',headers:beta});
  assert.equal(forbidden.status,404);
  await forbidden.body.cancel();
  const owner=await fetch(file,{headers:alpha});
  assert.equal(owner.status,200);
  assert.deepEqual(Buffer.from(await owner.arrayBuffer()),synthetic.buffer);
  const form=new FormData();
  form.append('file',new Blob([synthetic.buffer],{type:'application/pdf'}),'another-name.pdf');
  form.append('subject','physics');
  form.append('name','Name that must not replace the original');
  const duplicate=await fetch(base,{method:'POST',headers:alpha,body:form});
  assert.equal(duplicate.status,409);
  const result=await duplicate.json();
  assert.equal(result.duplicate.kind,'own');
  assert.equal(result.duplicate.id,id);
  assert.equal(result.duplicate.subject,'analysis');
}


async function exerciseLegacy(browser,origin){
  const synthetic=await fixturePdf();
  const source={id:'legacy-source',name:'Saved local PDF',k:'ana',type:'pdf',pages:5,
    items:[{id:'legacy-pages',from:2,to:3,min:10,label:''}]};
  const withSource={...answers,SRC:[source]};
  seed();
  records.get('alpha').set('planner_profile',{answers:withSource,visits:{G:1,J:1}});
  records.get('alpha').set('planner_plan',engine.makePlan(programme,withSource,calendar,{today:'2026-12-21'}));
  const {page,context,errors}=await screen(browser,1280,origin);
  const button=name=>page.getByRole('button',{name,exact:true}).first();
  let posts=0;
  page.on('request',request=>{
    if(request.url().endsWith('/api/upload.php')&&request.method()==='POST')posts++;
  });
  try{
    await page.getByRole('heading',{name:'Your plan',exact:true}).waitFor();
    await page.evaluate(bytes=>window.PlannerSources.attachment('alpha','legacy-source',{
      file:new File([new Uint8Array(bytes)],'synthetic-legacy.pdf',{type:'application/pdf'})
    }),[...synthetic.buffer]);
    await page.reload();
    await button('Open PDF').click();
    await page.locator('.source-viewer [role="status"]').getByText(/pp\. 2$/).waitFor();
    await button('Close PDF').click();
    await button('Edit PDFs and websites').click();
    await button('Edit selection').click();
    await page.getByText(/PDF pages available on this device/).waitFor();
    assert.equal(await page.getByLabel('Upload to my private StudyHub files',{exact:true}).isChecked(),false);
    await button('Review selections').click();
    await button('Confirm and update upcoming blocks').click();
    await button('Open PDF').waitFor();
    assert.equal(posts,0);
    await button('Edit PDFs and websites').click();
    await button('Edit selection').click();
    await page.getByText(/PDF pages available on this device/).waitFor();
    await page.getByLabel('Upload to my private StudyHub files',{exact:true}).check();
    await button('Review selections').click();
    await button('Confirm and update upcoming blocks').click();
    let id;
    for(let attempt=0;attempt<60&&!id;attempt++){
      id=records.get('alpha').get('planner_profile').answers.SRC?.[0]?.fileId;
      await delay(100);
    }
    assert.ok(id);
    assert.equal(posts,1);
    await button('Edit PDFs and websites').click();
    await button('Remove selection').click();
    await button('Remove and update upcoming blocks').click();
    await button('Edit PDFs and websites').waitFor();
    const retained=await fetch(origin+'/api/upload.php?f='+id,{headers:{Authorization:'Bearer fixture-alpha'}});
    assert.equal(retained.status,200);
    await retained.body.cancel();
    assert.deepEqual(errors,[]);
    console.log('Legacy PDF: stayed local without consent, uploaded only after explicit confirmation, and remained in Focus after removal from Planner');
  }finally{await context.close();}
}

(async ()=>{
  const api=await uploadFixture();
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
    await exercise(browser,390,origin,true);
    await exercise(browser,1280,origin,false);
    await exerciseLegacy(browser,origin);
  }finally{
    await browser?.close();
    server.closeAllConnections();
    server.close();
    await api.stop();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
