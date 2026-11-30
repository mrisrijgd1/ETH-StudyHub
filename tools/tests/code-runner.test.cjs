// Informatik code runner (assets/inf-run.js, F11): every runnable example and task on the lesson and Serie
// pages is valid, and still compiles with GCC (the compiler the runner asks for). Needs g++ (present on GitHub's runners).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.join(__dirname, '../..');
const pages = fs.readdirSync(root).filter(f => /^(inf-\d\d|serie-i[c0-9]+)\.html$/.test(f)).sort();
const ENT = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ' };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? m));
const blocks = [];
for (const f of pages) {
  const html = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of html.matchAll(/<pre class="code"([^>]*\bdata-(run|tests)\b[^>]*)>\s*<code[^>]*>([\s\S]*?)<\/code>/g)) {
    const attr = n => { const a = m[1].match(new RegExp('\\bdata-' + n + '="([^"]*)"')); return a ? decode(a[1]) : null; };
    blocks.push({ f, kind: m[2], tests: attr('tests'), code: decode(m[3].replace(/<[^>]+>/g, '')) });
  }
}

test('lessons and Serien have runnable code', () => {
  assert.ok(pages.length >= 24, 'pages: ' + pages.length);
  assert.ok(blocks.length >= 100, 'blocks: ' + blocks.length);
  assert.ok(blocks.some(b => b.kind === 'tests'), 'at least one task with tests');
});

test('every task has well-formed tests', () => {
  for (const b of blocks.filter(b => b.kind === 'tests')) {
    const t = JSON.parse(b.tests);   // the runner does the same; bad JSON would silently give a task with no tests
    assert.ok(Array.isArray(t) && t.length > 0, b.f + ': tests empty');
    for (const x of t) assert.ok(typeof x.in === 'string' && typeof x.out === 'string', b.f + ': test needs in and out');
  }
});

test('the runner sends code to godbolt only, and the privacy page says so', () => {
  const js = fs.readFileSync(path.join(root, 'assets/inf-run.js'), 'utf8');
  const hosts = new Set([...js.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)].map(m => m[1]));
  assert.deepEqual([...hosts], ['godbolt.org']);
  for (const p of ['privacy.html', 'de/privacy.html']) assert.ok(/godbolt/i.test(fs.readFileSync(path.join(root, p), 'utf8')), p);
});

const gpp = spawnSync('g++', ['--version']).status === 0;
test('every runnable example compiles', { skip: !gpp && 'g++ not installed' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inf-'));
  const bad = [];
  blocks.filter(b => b.kind === 'run').forEach((b, i) => {
    const src = path.join(dir, 'x' + i + '.cpp');
    fs.writeFileSync(src, b.code);
    const r = spawnSync('g++', ['-std=c++20', '-fsyntax-only', src], { encoding: 'utf8' });
    if (r.status !== 0) bad.push(b.f + ' #' + i + ': ' + r.stderr.split('\n').find(l => /error/.test(l)));
  });
  assert.deepEqual(bad, []);
});
