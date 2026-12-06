// Real plan.html and programme, synthetic sign-in and my_items. All external requests are blocked.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs/promises');
const root=path.resolve(__dirname,'../..');
const engine=require('../../planner/engine'),prog=require('../../planner/data/hs26-mathphys-bsc-1.json');
const review=require('../../planner/review-schedule'),index=require('../../planner/data/flashcard-review-index.json');
const now=new Date('2027-01-05T06:30:00Z'),today='2027-01-05';
const base={A1:true,C7:10,B5_inf:'2027-01-10',B5_ana:'2027-01-24',B5_phy:'2027-01-21',H1:'ordered task list',
 H5:'07:15',H8:'once a day',H7:'encouraging',G4:['I study best at home'],B9_ana:'yes',A2_ways:true,I1:['visual timer']};
const calendar={tt:prog.id,done:true,boxes:[],events:{},skips:{},rest:{}};
const origin='http://studyhub.test';
const account=`
window.fixtureLogin=id=>{
 window.SH={user:id?{id}:null,sb:{from(table){return {
 select(){return table==='progress'?Promise.resolve({data:[]}):{in:()=>Promise.resolve({data:[]})};},
 upsert(row){return Promise.resolve({error:row.user_id===id?null:new Error('owner mismatch')});}
 };}}};
 document.dispatchEvent(new Event('sh-auth'));
};
window.fixtureLogin('alpha');`;
async function exercise(browser,width,de){
 const context=await browser.newContext({viewport:{width,height:900},timezoneId:'Europe/Zurich'});
 const errors=[],outside=[];
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin){outside.push(url.origin);return route.abort();}
  if(url.pathname==='/assets/account.js')return route.fulfill({contentType:'application/javascript',body:account});
  if(url.pathname.startsWith('/assets/')||url.pathname.startsWith('/planner/focus-hike'))
   return route.fulfill({body:'',contentType:url.pathname.endsWith('.css')?'text/css':'application/javascript'});
  try{const file=path.join(root,url.pathname);const bytes=await fs.readFile(file);
   return route.fulfill({body:bytes,contentType:({'.html':'text/html','.js':'application/javascript','.json':'application/json'})[path.extname(file)]});
  }catch{return route.fulfill({status:404,body:''});}
 });
 const page=await context.newPage();await page.clock.install({time:now});
 await page.addInitScript(({base,calendar,theme})=>{
  if(!localStorage.getItem('sh-planner:v1:alpha'))localStorage.setItem('sh-planner:v1:alpha',JSON.stringify({a:base,cal:calendar,visits:{}}));
  localStorage.setItem('sh-appearance',JSON.stringify({theme}));
 },{base,calendar,theme:de?'dark':'light'});
 page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(6500);
 const t=(en,german)=>de?german:en;
 const btn=name=>page.getByRole('button',{name,exact:true});
 const field=name=>page.getByLabel(name,{exact:true});
 const local=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sh-planner:v1:alpha')));
 const open=()=>page.goto(origin+'/plan.html'+(de?'?lang=de':''));
 await open();await btn('Start').click();await btn('Next').click();await btn('Next').click();await btn('Next').click();await btn('Next').click();
 await page.getByRole('heading',{name:t('Movement and recovery','Bewegung und Erholung')}).waitFor();
 await btn('Badminton').click();await btn('Irchel').click();
 await field(t('Activity name','Name der Aktivität')).fill('Synthetic winter walk');
 await field(t('Duration in minutes','Dauer in Minuten')).fill('25');await btn(t('Add preference','Vorliebe hinzufügen')).click();
 await page.getByText(t('Copy a session from the ASVZ timetable','Angebot aus dem ASVZ-Sportfahrplan übernehmen'),{exact:true}).click();
 await field(t('Centre','Sportanlage')).selectOption('Irchel');
 await field(t('Official session name','Offizieller Angebotsname')).fill('Synthetic ASVZ training');
 await field(t('Official session or signup link','Offizieller Angebots- oder Einschreibelink')).fill('https://asvz.ch/example-fixture');
 await field(t('Date','Datum')).fill('2027-01-06');await field(t('Starts (Zurich)','Beginn (Zürich)')).fill('15:00');await field(t('Ends (Zurich)','Ende (Zürich)')).fill('15:45');
 await field(t('Signup status or lottery window shown (optional)','Angezeigter Einschreibestatus oder Lotteriezeitraum (optional)')).fill('Fixture lottery closed');
 await field(t('I checked this session on ASVZ','Ich habe dieses Angebot beim ASVZ geprüft')).check();
 await btn(t('Save verified session','Geprüftes Angebot speichern')).click();await btn('Next').click();
 assert.equal((await local()).cal.activities,undefined);
 await page.locator('#questionnaire-calendar').click();await btn('Day').click();
 await field(t('Suggestion date','Datum für Vorschläge')).fill('2027-01-06');
 await page.locator('.tip').filter({hasText:'Synthetic ASVZ training'}).getByRole('button',{name:t('Accept','Annehmen'),exact:true}).click();
 assert.deepEqual((await local()).cal.activities.map(x=>[x.name,x.from,x.to,x.travel,x.remind]),[['Synthetic ASVZ training',900,945,15,false]]);
 const reminder=t('In-app reminder 24 hours before the start','Erinnerung im Planer 24 Stunden vor Beginn');
 await field(reminder).check();await btn('Week').click();
 await page.clock.runFor(100);
 await page.waitForFunction(()=>[...document.querySelectorAll('.evbox')].filter(x=>x.textContent.includes('Synthetic ASVZ training')).length===3);
 await btn('Close').click();
 for(let i=0;i<5;i++)await btn('Next').click();
 await btn('Make my plan').click();
 await page.getByRole('heading',{name:'Your plan',exact:true}).waitFor();
 assert.equal(await page.locator('#app').evaluate(e=>e.classList.contains('ordered-plan')),true);
 assert.ok((await page.locator('#psec-today').innerText()).includes(t('at home','zu Hause')));
 assert.ok((await page.locator('#study-prompt').innerText()).includes(t('One finished step','Ein abgeschlossener Schritt')));
 await page.clock.fastForward(8*3600000);assert.equal(await page.locator('#activity-reminders a').count(),1);
 await page.reload();await page.locator('#activity-reminders a').waitFor();
 assert.equal(await page.locator('#activity-reminders a').getAttribute('href'),'https://asvz.ch/example-fixture');
 const before=(await local()).plan,card=before.days.find(d=>d.date===today)?.sessions.find(s=>s.kind==='flashcards')?.links[0];
 if(!card)throw Error('No review fixture slot');
 const second=await context.newPage();await second.goto(origin+'/planner/data/flashcard-review-index.json');
 const key=card.href.includes('/analysis/')?'studyhub-analysis-flashcards-v1':'studyhub-physik-flashcards-v1';
 const cardId=decodeURIComponent(card.href.split('/').at(-1));
 await second.evaluate(({key,cardId,ms})=>{localStorage.setItem(key,JSON.stringify({v:1,users:{alpha:{cards:{[cardId]:{h:['a'],last:ms}},log:[[ms,cardId,'a']]}}}));},{key,cardId,ms:now.getTime()});
 await page.clock.runFor(150);await page.waitForFunction(()=>/1 reviewed today|1 heute wiederholt/.test(document.querySelector('#planner-review-status')?.textContent));
 assert.equal(await page.locator('[data-review-day="'+today+'"] a').evaluateAll((els,href)=>els.some(e=>e.getAttribute('href')===href),card.href),false);
 assert.deepEqual((await local()).plan,before);await second.close();
 await page.locator('#plan-calendar').click();await btn('Day').click();
 await field(t('Suggestion date','Datum für Vorschläge')).fill('2027-01-06');await field(reminder).uncheck();await btn('Close').click();
 assert.equal(await page.locator('#activity-reminders a').count(),0);
 await page.locator('#plan-calendar').click();await btn('Day').click();await field(t('Suggestion date','Datum für Vorschläge')).fill('2027-01-06');
 await btn(t('Undo acceptance','Annahme rückgängig machen')).click();assert.equal((await local()).cal.activities.length,0);
 await page.evaluate(()=>window.fixtureLogin('beta'));await page.getByRole('button',{name:'Start',exact:true}).waitFor();
 assert.equal(await page.locator('#sheet').isVisible(),false);assert.ok(!(await page.locator('body').innerText()).includes('Synthetic ASVZ training'));
 await page.evaluate(()=>window.fixtureLogin('alpha'));await page.getByRole('heading',{name:'Your plan',exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
 await context.close();console.log(width+' px '+(de?'DE':'EN')+' questionnaire, calendar, reminders, two-tab review and identity switch passed');
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});try{await exercise(browser,390,true);await exercise(browser,1280,false);}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
