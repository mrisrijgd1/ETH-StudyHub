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
