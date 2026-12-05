const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const script = fs.readFileSync(path.join(__dirname, '../../assets/tips.js'), 'utf8');
for (const pathname of ['/analysis.html', '/de/physics.html', '/plan.html', '/tree.html', '/lesson-01.html']) {
  test('no unsolicited tip on ' + pathname, () => {
    vm.runInNewContext(script, { location: { pathname }, document: { documentElement: { lang: 'en' }, getElementById: () => null } });
  });
}
