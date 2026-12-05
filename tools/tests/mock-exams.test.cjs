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

test('no old exams are listed (VMP request, Dec 2026): mocks come back only with StudyHub-written or permitted exams', () => {
  assert.deepEqual(exams, []);
});
