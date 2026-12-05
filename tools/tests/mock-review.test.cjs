// Tests the actual helper functions from the shared EN/DE mock script.
const fs = require('node:fs'), vm = require('node:vm'), test = require('node:test'), assert = require('node:assert/strict');
const path = require('node:path');
const root = path.join(__dirname, '../..');
const js = fs.readFileSync(path.join(root, 'assets/mock.js'), 'utf8');
const exams = JSON.parse(fs.readFileSync(path.join(root, 'assets/mock-exams.json'), 'utf8'));
// The live list is empty since the VMP request (Dec 2026); the helpers are tested on a made-up exam record.
const FIXTURE = [{id: 'fixture-exam', s: 'linalg', t: 'Fixture exam', tasks: [['1', 10], ['2', 16]], review: {'2': ['linalg-15.html']}}];
function helpers(de) {
  const context = vm.createContext({DE: de, L: (en, german) => de ? german : en,
    exam: id => FIXTURE.find(e => e.id === id),
    esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')});
  vm.runInContext(js.slice(js.indexOf('  function missedTasks('), js.indexOf('  function hist()')), context);
  return context;
}
test('only explicitly scored valid missed tasks', () => {
  const h = helpers(false);
  const rows = [{lab:'1', got:'0', max:'3'}, {lab:'2', got:'3', max:'3'}, {lab:'3', got:'', max:'3'}, {lab:'4', got:'-1', max:'3'}, {lab:'5', got:'2.5', max:'3'}];
  assert.deepEqual(Array.from(h.missedTasks(rows)), ['1','5']);
});
test('mapped lesson links, no fabricated mapping, old history supported', () => {
  const h = helpers(false), de = helpers(true);
  const record = {id:'fixture-exam', s:'linalg', missed:['2','999','<script>']};
  assert.match(h.reviewLinks(record), /linalg-15\.html/);
  assert.match(h.reviewLinks(record), /No verified lesson mapping yet/);
  assert.doesNotMatch(h.reviewLinks(record), /<script>/);
  assert.match(de.reviewLinks(record), /Aufgabe 2/);
  assert.equal(h.reviewLinks({id:record.id}), '');
});
test('all mapped lessons exist and task labels match the exam list', () => {
  for (const e of exams.filter(e => e.review)) {
    for (const [label, links] of Object.entries(e.review)) {
      assert.ok(e.tasks.some(t => t[0] === label), e.id + ' task ' + label);
      for (const file of links) assert.ok(fs.existsSync(path.join(root, file)), file);
    }
  }
});
