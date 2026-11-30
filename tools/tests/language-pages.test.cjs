// The list of German pages in assets/studyhub.js must match the de/ folder, or the EN / DE switch and German-mode links
// send people to missing pages (or to English pages that do have a German version).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', '..');
const source = fs.readFileSync(path.join(root, 'assets', 'studyhub.js'), 'utf8');
test('dePages in studyhub.js matches de/*.html', () => {
  const start = source.indexOf('  const range = ');
  const end = source.indexOf('  const topLevel = ');
  const dePages = new Function(source.slice(start, end) + '\nreturn dePages;')();
  const folder = fs.readdirSync(path.join(root, 'de')).filter(f => f.endsWith('.html'));
  assert.deepStrictEqual([...dePages].sort(), folder.sort());
});
