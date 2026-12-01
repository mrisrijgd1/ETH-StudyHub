// Timed mocks: every exam in the list opens through api/doc.php and its subject is in the picker.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../..');
const exams = JSON.parse(fs.readFileSync(path.join(root, 'assets/mock-exams.json'), 'utf8'));
const js = fs.readFileSync(path.join(root, 'assets/mock.js'), 'utf8');
const lib = path.join(root, '../ETH-StudyHub-library/site-official/docs'); // private library clone, if it sits beside this one

test('every exam has a doc id api/doc.php accepts and a subject the picker offers', () => {
  const subjects = js.match(/s=\(([a-z|]+)\)/)[1].split('|');
  for (const e of exams) {
    for (const id of [e.id, e.sol, e.solde].filter(Boolean)) assert.match(id, /^[a-z0-9-]+$/, id);
    assert.ok(subjects.includes(e.s), e.id + ': subject ' + e.s);
    assert.ok(js.includes('value="' + e.s + '"'), 'radio button for ' + e.s);
    if (e.tasks) for (const [, pts] of e.tasks) assert.ok(pts > 0, e.id);
  }
});

test('Informatik: 10 real exams, the PDFs exist in the private library', { skip: !fs.existsSync(lib) && 'library clone not beside this repo' }, () => {
  const inf = exams.filter(e => e.s === 'informatik');
  assert.equal(inf.length, 10);
  for (const e of inf) for (const id of [e.id, e.sol].filter(Boolean)) assert.ok(fs.existsSync(path.join(lib, id + '.pdf')), id);
});

test('Physics: Rupp practice exam + 10 real exams, 180 min, points match the cover pages', () => {
  const ph = exams.filter(e => e.s === 'physics');
  assert.equal(ph.length, 11);
  assert.ok(ph[0].own && ph[0].sol, 'practice exam first, with its worked solution');
  assert.deepEqual(ph.filter(e => e.own).map(e => e.id.split('-')[1]), ['hs26', 'fs26', 'hs25']);
  const total = { fs26: 60, hs25: 60, fs25: 60, fs24: 60, hs23: 60, fs23: 117, fs21: 58, hs20: 60, fs20: 62, hs19: 58 };
  for (const e of ph.slice(1)) {
    const k = e.id.split('-')[1];
    assert.equal(e.min, 180, e.id);
    assert.equal(e.tasks.reduce((s, t) => s + t[1], 0), total[k], e.id);
    assert.ok(e.t.includes(total[k] + ' points'), e.id);
    if (e.own) assert.ok(e.sol === e.id + '-solutions' && e.solde === e.id + '-solutions-de', e.id + ': StudyHub solution EN + DE');
  }
  if (fs.existsSync(lib)) for (const e of ph) for (const id of [e.id, e.sol, e.solde].filter(Boolean)) assert.ok(fs.existsSync(path.join(lib, id + '.pdf')), id);
});
