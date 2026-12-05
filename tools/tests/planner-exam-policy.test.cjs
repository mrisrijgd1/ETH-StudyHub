// Focused regression tests for confirmed exam-window and Prep-course check-ins.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const E = require(path.join(__dirname, '../../planner/engine.js'));
const P = require(path.join(__dirname, '../../planner/data/hs26-mathphys-bsc-1.json'));
const base = {
  E6: '8 h', C7: '44', F5_s: '08:30', F5_e: '18:30', F5_l: '12:30', F5_b: '50',
  F3: ['late morning'], F4: 'early afternoon', D6: { ana: 40, phy: 40, inf: 20 },
  B5_ana: '2027-02-03', B5_phy: '2027-02-05', B5_inf: '2027-01-10'
};
const make = (answers) => E.makePlan(P, Object.assign({}, base, answers || {}), { boxes: [], events: {}, skips: {}, rest: {} }, { today: '2027-01-01' });

test('confirmed Informatik-before-Physics/Analysis creates a capped seven-day window', () => {
  const p = make();
  const flagged = p.days.filter(d => d.practiceWindow).map(d => d.date);
  assert.deepEqual(flagged, ['2027-01-11','2027-01-12','2027-01-13','2027-01-14','2027-01-15','2027-01-16','2027-01-17']);
  const windowDays = p.days.filter(d => d.practiceWindow);
  assert.ok(windowDays.some(d => d.sessions.some(s => s.kind === 'mock')), 'remaining Physics/Analysis mocks use available exam-window time');
  for (let i = 0; i < windowDays.length; i++) {
    const d = windowDays[i];
    for (const s of d.sessions.filter(s => s.kind === 'mock')) assert.ok(['ana','phy'].includes(s.k));
    const practice = d.sessions.filter(s => ['exam-questions','concept-review'].includes(s.kind));
    const newWork = d.sessions.filter(s => s.kind === 'targeted-learning');
    assert.equal(d.sessions.length, d.sessions.filter(s=>s.kind==='mock').length+practice.length+newWork.length);
    assert.ok(newWork.length <= 1 && newWork.every(s => s.min <= 30), 'sparse fresh learning only');
    if (i % 2 === 1 || d.light) assert.equal(newWork.length, 0);
  }
  assert.ok(windowDays.some(d=>d.sessions.some(s=>['concept-review','exam-questions'].includes(s.kind))));
  assert.deepEqual(E.check(p, P, base, { boxes: [], events: {}, skips: {}, rest: {} }), []);
});

test('no special window without all three confirmed exam dates or when Informatik is later', () => {
  assert.equal(make({ B5_ana: '', B5_phy: '' }).days.some(d => d.practiceWindow), false);
  assert.equal(make({ B5_inf: '2027-02-10' }).days.some(d => d.practiceWindow), false);
  assert.equal(make({ B5_inf: '2027-02-31' }).days.some(d => d.practiceWindow), false);
});

test('Prep check-ins reduce, but never erase, chapter priority and ignore future/invalid topics', () => {
  const chapter = { id: 'ana:0', href: '/analysis-lesson-1.html', k: 'ana', i: 0, w: 1, gap: 3, struggle: true, done: 0, need: 100 };
  const before = E._.priority(chapter);
  const factor = (items, day) => E._.prepCheckins({ PREP_CHECKINS: items }, [chapter], day)[chapter.id];
  const covered = factor([{ date: '2027-01-02', topics: ['ana:0'], confidence: 'covered' }], '2027-01-03');
  const confident = factor([{ date: '2027-01-02', topics: ['/analysis-lesson-1.html'], confidence: 'confident' }], '2027-01-03');
  assert.ok(covered > 0 && covered < 1);
  assert.ok(confident > 0 && confident < covered);
  assert.ok(E._.priority(Object.assign({}, chapter, { prepFactor: covered })) < before);
  assert.ok(E._.priority(Object.assign({}, chapter, { prepFactor: covered })) > 0);
  assert.equal(factor([{ date: '2027-01-04', topics: ['ana:0'], confidence: 'covered' }], '2027-01-03'), undefined);
  assert.equal(factor([{ date: '2027-02-30', topics: ['ana:0'], confidence: 'covered' }], '2027-03-01'), undefined);
  assert.equal(factor([{ date: '2027-01-02', topics: ['unknown'], confidence: 'covered' }], '2027-01-03'), undefined);
  assert.equal(factor([{ date: '2027-01-02', topics: ['ana:0'], confidence: 'bogus' }], '2027-01-03'), undefined);
});
