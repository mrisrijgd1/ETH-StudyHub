// Run with node --test tools/tests/planner-sources.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const sources = require('../../planner/sources.js');
const engine = require('../../planner/engine.js');
const programme = require('../../planner/data/hs26-mathphys-bsc-1.json');

test('PDF ranges are inclusive, bounded and checked for overlap', () => {
  assert.deepEqual(sources.pageRange(' 2 – 4 ', 4), {from: 2, to: 4});
  assert.deepEqual(sources.pageRange('1', 4), {from: 1, to: 1});
  for (const value of ['3–5', '4-3', '0', '2, 3', '2.5', '']) assert.equal(sources.pageRange(value, 4), null);
  assert.ok(sources.overlaps({from: 2, to: 4}, {from: 4, to: 5}));
  assert.ok(!sources.overlaps({from: 2, to: 4}, {from: 5, to: 6}));
});

test('public anchors work and restricted destinations stay out of sync', () => {
  const site = sources.website('https://example.org/notes#reading');
  assert.equal(site.canSync, true);
  assert.equal(sources.destination(site.href, '#next'), 'https://example.org/notes#next');
  for (const value of ['javascript:alert(0)', 'https://user:pass@example.org/', '//example.org/', 'https://example.org/a b']) {
    assert.equal(sources.website(value), null);
  }
  for (const value of ['https://example.org/?token=synthetic', 'https://moodle.example.org/lesson',
    'https://example.org/login', 'https://127.0.0.1/', 'https://example.org/#:~:text=sample']) {
    assert.equal(sources.website(value).restricted, true);
    assert.equal(sources.website(value).canSync, false);
  }
  assert.equal(sources.website('http://example.org/#reading').canSync, false);
});

const answers = {E6: '8 h', C7: '42', F5_b: '25', B5_ana: '2027-01-27', B5_phy: '2027-02-03', B5_inf: '2027-02-10'};
const imported = {id: 'p', type: 'pdf', k: 'ana', name: 'Practice', pages: 12,
  items: [{id: 'part', from: 4, to: 10, min: 80}]};
const opts = {today: '2026-12-21'};
const planWith = (SRC, options = {}) => engine.makePlan(programme, {...answers, SRC}, {}, {...opts, ...options});
const selectedParts = plan => plan.days.flatMap(day => day.sessions.flatMap(session => session.sources || []));

test('selected ranges continue across real blocks and use the normal schedule caps', () => {
  const plan = planWith([imported]);
  const parts = selectedParts(plan);
  assert.ok(parts.length > 1);
  assert.equal(parts[0].from, 4);
  assert.equal(parts.at(-1).to, 10);
  assert.equal(parts.reduce((sum, part) => sum + part.min, 0), 96);
  assert.ok(parts.slice(0, -1).every(part => part.more));
  assert.ok(parts.every(part => part.from >= 4 && part.to <= 10 && part.min <= 25));
  assert.deepEqual(engine.check(plan, programme, answers, {}), []);
});

test('confirming an edit preserves dated and started blocks and avoids replaying selected minutes', () => {
  const before = planWith([imported]);
  const today = '2026-12-22';
  const now = 600;
  const revised = {...imported, items: [{...imported.items[0], min: 100}]};
  const after = planWith([revised], {today, now, previousPlan: before});
  const past = before.days.filter(day => day.date < today);
  const started = before.days.find(day => day.date === today).sessions.filter(s => engine._.toMin(s.from) <= now);
  assert.deepEqual(after.days.slice(0, past.length), past);
  assert.deepEqual(after.days.find(day => day.date === today).sessions.filter(s => engine._.toMin(s.from) <= now), started);
  const parts = selectedParts(after);
  assert.equal(parts.reduce((sum, part) => sum + part.min, 0), 120);
  assert.deepEqual(engine.check(after, programme, answers, {}), []);
});

test('web section links are held separately from the generated blocks', () => {
  const plan = planWith([{id: 'web', type: 'web', k: 'ana', name: 'Notes', url: 'https://example.org/notes',
    items: [{id: 'chain', min: 15, label: 'Chain rule', anchor: '#chain-rule'}]}]);
  assert.equal(selectedParts(plan)[0].label, 'Chain rule');
  assert.doesNotMatch(JSON.stringify(plan), /example\.org|#chain-rule/);
  const late = planWith([imported], {today: '2027-01-25'});
  assert.deepEqual(selectedParts(late), []);
  assert.deepEqual(late.sourceShortfalls, [{name: 'Practice', min: 96}]);
});

test('uneven PDF sections are intersected with the selected pages only', () => {
  const chapters=programme.subjects.find(subject=>subject.k==='ana').chapters;
  const parts=sources.proposeSections([{from:2,to:4},{from:7,to:11}],[
    {page:1,title:'Chapter 1 Quantifiers'},
    {page:4,title:'Chapter 2 Taylor approximation'},
    {page:9,title:'Kapitel 3 Differentialgleichungen'}
  ],new Map(),chapters);
  assert.deepEqual(parts.map(({from,to,chapter})=>[from,to,chapter]),[
    [2,3,'lesson-01.html'],[4,4,'lesson-21.html'],[7,8,'lesson-21.html'],[9,11,'lesson-22.html']
  ]);
});

test('rough content can match and scans or ambiguous passages stay manual', () => {
  const chapters=programme.subjects.find(subject=>subject.k==='ana').chapters;
  const parts=sources.proposeSections([{from:4,to:4},{from:8,to:8},{from:12,to:12}],[],new Map([
    [4,{text:'A worked example studies Taylor approximation and estimates its remainder.'}],
    [8,{text:'Topics include Taylor approximation and differential equations.'}]
  ]),chapters);
  assert.deepEqual(parts.map(({chapter,basis})=>[chapter,basis]),[['lesson-21.html','text'],['','text'],['','none']]);
  assert.match(parts[0].excerpt,/Taylor approximation/);
});

test('approved topic reading follows regular syllabus work and remains before the exam', () => {
  const reader={...imported,items:[{id:'first',from:1,to:2,min:30,chapter:'lesson-09.html'},
    {id:'second',from:8,to:12,min:20,chapter:'lesson-01.html'}]};
  const plan=planWith([reader]);
  const schedule=plan.days.flatMap(day=>day.sessions.map(session=>({...session,date:day.date})));
  const topic=schedule.find(session=>session.ch==='ana:8');
  const pdf=schedule.find(session=>session.sources?.some(item=>item.topic==='lesson-09.html'));
  assert.ok(topic&&pdf&&pdf.date+' '+pdf.from>topic.date+' '+topic.from);
  const parts=selectedParts(plan);
  assert.ok(parts.findIndex(part=>part.item==='second')>parts.findLastIndex(part=>part.item==='first'));
  assert.ok(parts.every(part=>part.item==='first'?part.from>=1&&part.to<=2:part.from>=8&&part.to<=12));
  assert.ok(schedule.filter(session=>session.sources).every(session=>session.date<'2027-01-27'));
  assert.deepEqual(engine.check(plan,programme,answers,{}),[]);
});

test('adding a website keeps an approved low-weight PDF schedulable after replanning', () => {
  const profile = {...answers, F5_b:'50'};
  const pdf = {...imported, items:[{id:'q',from:2,to:3,min:10,chapter:'lesson-01.html'}]};
  const web = {id:'site',type:'web',k:'ana',name:'Notes',items:[{id:'note',label:'Chain rule',min:30}]};
  const original = engine.makePlan(programme, profile, {}, {today:'2026-12-20'});
  const options = {...opts, now:480, previousPlan:original};
  const first = engine.makePlan(programme, {...profile,SRC:[pdf]}, {}, options);
  const next = engine.makePlan(programme, {...profile,SRC:[pdf,web]}, {}, {...options,previousPlan:first});
  assert.deepEqual(next.days[0], original.days[0]);
  assert.deepEqual(new Set(selectedParts(next).map(part=>part.id)), new Set(['p','site']));
  assert.deepEqual(next.sourceShortfalls, []);
});
