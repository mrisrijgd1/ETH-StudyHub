const test=require('node:test');
const assert=require('node:assert/strict');
const engine=require('../../planner/engine');
const moves=require('../../planner/activities');
const review=require('../../planner/review-schedule');
const programme=require('../../planner/data/hs26-mathphys-bsc-1.json');
const index=require('../../planner/data/flashcard-review-index.json');

const today='2027-01-05';
const exams={B5_inf:'2027-01-10',B5_phy:'2027-01-21',B5_ana:'2027-01-24'};
const make=(a={},c={},o={})=>engine.makePlan(programme,{...exams,...a},c,{today,...o});
const sessions=p=>p.days.flatMap(d=>d.sessions);
const minutes=p=>p.days.reduce((t,d)=>t+d.minutes,0);
const picked=p=>sessions(p).map(s=>[s.k,s.ch,s.kind,s.from,s.to]);
const less=(a,b)=>assert.ok(minutes(a)<minutes(b),minutes(a)+' should be below '+minutes(b));
const firstSubject=p=>sessions(p).find(s=>s.kind!=='mock')?.k;
const base=make();

test('empty answers, invalid dates and passive saved defaults',()=>{
 const def=engine.makePlan(programme,{}, {},{today});
 assert.ok(def.days.length&&sessions(def).length);
 assert.ok(def.exams.every(x=>!x.known&&x.date===programme.exam_session.from));
 assert.ok(def.days.every(d=>d.kind!=='exam'));
 for(const date of ['2027-02-31','garbage','9999-12-31',''])assert.equal(make({B5_phy:date}).exams.find(x=>x.k==='phy').known,false);
 assert.deepEqual(picked(make({B8:programme.subjects.map(s=>s.name)})),picked(base));
 for(const a of [{A3:true},{B1:'Physik BSc, 1st semester'},{B7_ana:'full +0.25'},{I1_txt:'synthetic private note',C3_phy:'private'}])
  assert.deepEqual(picked(make(a)),picked(base));
});
test('explicit priority, confidence and grade break a subject tie within the requested shares',()=>{
 const a={D6:{ana:50,phy:50,inf:0},H2:'one per day'};
 for(const v of [{C2_phy:'6.0'},{C4_phy:1},{B8:['Physik I','Analysis I','Informatik']}]){
  assert.equal(firstSubject(make(a,{},{today:'2026-12-07'})),'ana');assert.equal(firstSubject(make({...a,...v},{},{today:'2026-12-07'})),'phy');
 }
});
test('every struggle option targets a known programme chapter',()=>{
 const map={ana:['epsilon-delta proofs','supremum arguments','sequences and limits','series and convergence tests','Taylor','integration techniques','differential equations'],
  phy:['setting up equations','free-body diagrams','energy and momentum','rotation and moment of inertia','oscillations','thermodynamics','units and estimates'],
  inf:['writing code by hand','tracing code','recursion','pointers and memory','number representation','choosing containers','exam time pressure']};
 for(const [k,opts] of Object.entries(map))for(const value of opts){
  const p=make({['D2_'+k]:[value]});assert.ok(p.coverage.some((c,i)=>c.k===k&&c.need>base.coverage[i].need),value);
 }
});
test('proof scaffolds, previous exercise work, practice habits and selected group work change tasks',()=>{
 const ratings=Object.fromEntries(programme.subjects.flatMap(s=>s.chapters.map((c,i)=>['D1_'+s.k+'_'+i,3])));
 const set={...ratings,H3:'the hardest task',F3:['late morning','early afternoon']};
 const tasks=a=>sessions(make({...set,...a})).flatMap(s=>s.tasks);
 for(const [level,pattern] of [["I can't follow them yet",/hypotheses before/],["I learn them line by line",/individual lines/],["I understand the idea and can rebuild them",/first gap/],["I can write my own",/unaided/]])
   assert.ok(tasks({D3:level}).some(t=>pattern.test(t)),level);
 for(const [k,v] of Object.entries({D4_ana:'few',B4:['computations'],G2:10,G1:['reread notes'],C1:'a top grade'}))
  assert.notDeepEqual(picked(make({...set,[k]:v,B3_ana:'Repeat'})),picked(make(set)),k);
 assert.ok(tasks({G5:'mostly in a group'}).some(t=>t.includes('partner')));
 assert.ok(tasks({G8:['phone','unclear what to do next']}).some(t=>t.includes('phone')));
 assert.ok(tasks({G1:['write summaries']}).some(t=>t.includes('three-line')));
});
test('calendar and voluntary sleep outrank concentration; unsupported or disabled inputs are inert',()=>{
 const a={F5_b:'90',G3:'50 min',A2_ways:true,I1:['shorter blocks'],H2:'one per day'};
 assert.equal(make(a).settings.block,25);assert.equal(make({...a,A2_ways:false}).settings.block,50);
 const wake={F1_w:'10:00',F5_s:'08:00',G6:5};
 assert.equal(make({...wake,A2_sleep:true}).settings.half.am[0],'10:50');
 assert.equal(make({...wake,A2_sleep:false}).settings.half.am[0],'08:20');
 less(make({G7:'under 50 %'}),make({G7:'almost all'}));
 less(make({A2_ways:true,I1:['extra buffer days']}),base);
 for(const rating of [1,2,3,4,5])assert.deepEqual(picked(make({A2_sleep:true,F7:rating})),picked(base));
 assert.deepEqual(picked(make({A2_sleep:false,F7:1})),picked(base));
 assert.ok(sessions(make({F5_s:'18:00',F5_e:'08:00'})).length===0);
});
test('attendance releases the original lecture only; commitments and explicit half-days prevail',()=>{
 const box={id:1,t:'Analysis I lecture',fixed:true,d:0,s:6,e:10,lab:'lecture'};
 const free=a=>engine._.freeTime('2026-12-07',engine._.settings(programme,a),{boxes:[box]},programme);
 assert.ok(free({E3_ana:'script only'}).some(([s,e])=>s<600&&e>=720));
 assert.ok(!free({E3_ana:'attend'}).some(([s,e])=>s<=600&&e>=720));
 box.t='Personal commitment';assert.ok(!free({E3_ana:'recording'}).some(([s,e])=>s<=600&&e>=720));
 const cal={half:{'2027-01-07:am':{subj:['inf']},'2027-01-07:pm':{subj:['inf']}}};
 assert.ok(make({},cal).days.find(d=>d.date==='2027-01-07').sessions.every(s=>s.k==='inf'));
});
test('split mocks use two real gaps, include correction, consume one stock item and respect all caps',()=>{
 const a={F5_s:'08:00',F5_l:'10:00',F5_pm:'14:00',F5_e:'16:00',C7:56,H4:'split when needed'};
 const p=make(a);
 const part=sessions(p).find(s=>s.kind==='mock-continuation');assert.ok(part);
 assert.ok(!sessions(make({...a,H4:'always one sitting'})).some(s=>s.kind==='mock-continuation'));
 const day=p.days.find(d=>d.sessions.includes(part)),first=day.sessions.find(s=>s.kind==='mock'&&s.k===part.k);
 assert.equal(first.min+part.min,programme.subjects.find(s=>s.k===part.k).exam_min+15);
 assert.deepEqual(engine.check(p,programme,{...exams,...a},{}),[]);
});
test('future change preserves prefix, started and completed blocks; repeated save is deterministic',()=>{
 const opts={today:'2027-01-06',now:600,previousPlan:base};const before=base.days[1];
 const after=make({H2:'mixed'}, {},opts);
 assert.deepEqual(after.days[0],base.days[0]);
 for(const s of before.sessions.filter(s=>engine._.toMin(s.from)<=600))assert.ok(after.days[1].sessions.includes(s));
 const affected='2027-01-08',scoped=make({H2:'mixed'},{},{...opts,affectedFrom:affected});
 assert.deepEqual(scoped.days.filter(d=>d.date<affected),base.days.filter(d=>d.date<affected));
 const complete=structuredClone(base);complete.days[2].sessions[0].completed=true;
 assert.ok(make({}, {},{...opts,previousPlan:complete}).days[2].sessions.includes(complete.days[2].sessions[0]));
 assert.deepEqual(make({H2:'mixed'}, {},{...opts,previousPlan:after}).days,after.days);
});
function context(extra={},calendar={}){
 const answers={...exams,C7:10,...extra};
 return {programme,answers,calendar,now:Date.parse(today+'T06:30:00Z'),plan:engine.makePlan(programme,answers,calendar,{today})};
}
const manual={checked:true,sport:'Badminton',centre:'Irchel',name:'Synthetic badminton training',url:'https://asvz.ch/fixture-session',date:'2027-01-07',from:900,to:945,status:'Fixture lottery closed'};
const movement={sports:['Badminton'],centres:['Irchel'],travel:15,session:manual,walk:true};
test('manual ASVZ session, travel, undo, invalid links, duplicate acceptance, collision and crowded fallback',()=>{
 const ctx=context({movement}),get=()=>moves.suggestions(ctx,manual.date).find(x=>x.kind==='asvz');
 const opt=get();assert.ok(opt);assert.deepEqual(ctx.calendar,{});
 assert.ok(moves.accept(ctx,opt));assert.ok(!moves.accept(ctx,opt));
 assert.deepEqual(ctx.calendar.activities.map(x=>[x.from-x.travel,x.from,x.to,x.to+x.travel]),[[885,900,945,960]]);
 const p=engine.makePlan(programme,ctx.answers,ctx.calendar,{today});assert.ok(p.days.find(d=>d.date===manual.date).sessions.every(s=>engine._.toMin(s.to)<=885||engine._.toMin(s.from)>=960));
 ctx.calendar.activities=[];assert.ok(get());
 ctx.calendar.events={[manual.date]:[{all:false,s:15,e:16}]};assert.equal(get(),undefined);assert.ok(!moves.accept(ctx,opt));
 ctx.calendar.events[manual.date]=[{all:true}];assert.deepEqual(moves.suggestions(ctx,manual.date),[]);
 for(const url of ['https://asvz.ch.example.com/x','http://asvz.ch/x','https://schalter.asvz.ch/account/login','https://asvz.ch/x?token=fixture'])assert.equal(moves.manualSession({...manual,url}),null);
});
test('eligibility, exam eve, selected centre, duration, recovery and rescheduling revalidate on Accept',()=>{
 const ctx=context({movement:{...movement,own:[{name:'Winter walking',minutes:35,travel:5,strenuous:true}]}});
 const all=moves.suggestions(ctx,manual.date);
 assert.ok(all.some(x=>x.kind==='own'&&x.to-x.from===35));assert.ok(all.some(x=>x.kind==='walk'));
 assert.ok(moves.suggestions(ctx,'2027-01-09').every(x=>!x.strenuous));
 assert.deepEqual(moves.suggestions(ctx,exams.B5_inf),[]);
 ctx.calendar.rest={[manual.date]:true};assert.deepEqual(moves.suggestions(ctx,manual.date),[]);ctx.calendar.rest={};
 ctx.answers.movement.centres=['Fluntern'];assert.ok(!moves.suggestions(ctx,manual.date).some(x=>x.kind==='asvz'));
 ctx.answers.movement.centres=['Irchel'];assert.ok(moves.accept(ctx,all.find(x=>x.kind==='asvz')));
 const old=ctx.calendar.activities[0];old.remind=true;
 ctx.answers.movement.session={...manual,from:910,to:955};
 const next=moves.suggestions(ctx,manual.date).find(x=>x.replaces);assert.ok(moves.accept(ctx,next));
 assert.equal(ctx.calendar.activities.length,1);assert.equal(ctx.calendar.activities[0].remind,true);
});
test('Zurich start minus 24 elapsed hours across DST; late, disabled, cancelled and expired reminders',()=>{
 for(const [date,expected] of [['2027-03-28','2027-03-27T08:00:00.000Z'],['2027-10-31','2027-10-30T09:00:00.000Z']]){
  const x={...manual,kind:'asvz',from:600,date,remind:true};
  const due=Date.parse(expected);assert.equal(moves.reminder(x,due-1).due,due);
  assert.equal(moves.reminder(x,due-1).phase,'scheduled');assert.equal(moves.reminder({...x,optedAt:due+1},due+1).late,true);
  assert.equal(moves.reminder(x,due+86400000),null);assert.equal(moves.reminder({...x,remind:false},due),null);
 }
 assert.ok(Number.isNaN(moves.zurichInstant('2027-03-28',150)));assert.ok(Number.isNaN(moves.zurichInstant('2027-10-31',150)));
});
test('worked fixture combines an actual-format rating, accepted training with travel, course coverage and a confirmed exam',()=>{
 const card=index.subjects.analysis.decks[0].cards[0].id;
 const now=Date.parse(today+'T06:30:00Z');
 const ratings=JSON.stringify({v:1,users:{example:{cards:{[card]:{h:['a'],last:now}},log:[[now,card,'a']]}}});
 const flashcardReview=review.snapshot(index,programme,'example',key=>key.startsWith('studyhub-analysis')?ratings:null,today,'en',now);
 const ctx=context({movement,PREP_CHECKINS:[{date:today,topics:['ana:0'],confidence:'covered'}]});
 ctx.plan=engine.makePlan(programme,ctx.answers,ctx.calendar,{today,flashcardReview});
 const candidate=moves.suggestions(ctx,manual.date).find(x=>x.kind==='asvz');assert.ok(moves.accept(ctx,candidate));
 const p=engine.makePlan(programme,ctx.answers,ctx.calendar,{today,flashcardReview});
 assert.deepEqual(p.days,ctx.plan.days,'accepting spare time preserves every existing study and retrieval slot');
 const ref=flashcardReview.cards.find(c=>c.key.endsWith(':'+card));assert.equal(ref.due,'2027-01-06');
 assert.ok(!p.days[0].sessions.filter(s=>s.kind==='flashcards').some(s=>s.links.some(l=>l.href===ref.href)));
 assert.equal(engine._.prepCheckins(ctx.answers,[{id:'ana:0',href:'lesson-01.html'}],today)['ana:0'],0.65);
 assert.equal(p.days.find(d=>d.date===exams.B5_inf).kind,'exam');assert.deepEqual(engine.check(p,programme,ctx.answers,ctx.calendar),[]);
});
test('a copied lottery window has a separate opt-in and ends at the stated closing instant',()=>{
 const x=moves.manualSession({...manual,lotteryFrom:'2027-01-05T15:00',lotteryTo:'2027-01-06T14:00'});
 const now=Date.parse('2027-01-05T15:00Z');
 assert.equal(moves.lotteryReminder(x,now),null);x.lotteryOpt=true;
 assert.equal(moves.lotteryReminder(x,now).phase,'due');
 assert.equal(moves.reminder(x,now),null);x.remind=true;
 assert.equal(moves.reminder(x,now).phase,'scheduled');
 assert.equal(moves.lotteryReminder(x,x.lottery.to),null);
 assert.equal(moves.manualSession({...manual,lotteryFrom:'2027-01-07T16:00',lotteryTo:'2027-01-07T15:00'}),null);
});
test('space for each opt-in recovery choice, explicit walk opt-out, and minimum mock targets',()=>{
 const ctx=context({F6:['fresh air','snack or coffee','talk to someone','stretching','music','lying down','phone or social media','short walk'],
  F8:['time outside','friends','music or hobby','cooking'],movement:{walk:false,quiet:false}});
 const opts=moves.suggestions(ctx,manual.date);
 assert.deepEqual(opts.map(o=>o.name),['Fresh air','Snack break','Conversation break','Stretching','Music break','Rest','Phone break','Time with friends','Hobby break','Cooking break']);
 const a={C1:'pass safely'}, all=make({...a,C6:['did all past exams']},{},{today:'2026-12-20'});
 const fewer=make(a,{},{today:'2026-12-20'});assert.ok(all.totals.mocks.ana>fewer.totals.mocks.ana);
 assert.notDeepEqual(picked(make({C6:['all material seen twice']})),picked(base));
});
test('completed mock names do not recur and optional work routines change actual placement',()=>{
 const p=make({D5_ana:['HS 2025','HS 2025']});
 assert.ok(sessions(p).filter(x=>x.kind==='mock'&&x.k==='ana').every(s=>s.paper?s.paper!=='HS 2025':s.tasks[0].includes('Already completed: HS 2025')));
 const cal={events:{[today]:[{all:false,s:3,e:5}]}};
 assert.notDeepEqual(picked(make({A2_ways:true,I1:['fixed routines']},cal)),picked(make({},cal)));
 assert.notDeepEqual(picked(make({A2_ways:true,I1:['fewer choices per day']})),picked(base));
 assert.deepEqual(picked(make({A2_ways:true,I1:['fewer choices per day'],H2:'mixed'})),picked(make({H2:'mixed'})));
});
