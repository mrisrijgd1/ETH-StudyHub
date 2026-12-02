const test = require('node:test');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
test('lesson 11: actual German checker', () => {
  const result = execFileSync('python3', ['tools/check_page_de.py', 'linalg-11.html', 'de/linalg-11.html'], {cwd: path.join(__dirname, '../..'), encoding: 'utf8'});
  assert.match(result, /^OK/);
  console.log(result.trim());
});
