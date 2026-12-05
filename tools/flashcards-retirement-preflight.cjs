#!/usr/bin/env node
'use strict';

// A6 inventory only. Never edits files or authorizes a cutover.
const LEGACY = new Set(['flashcards.html', 'de/flashcards.html']);
const RULES = [
  ['legacy-url', /(?:^|[^a-zA-Z0-9_-])flashcards\.html\b/i],
  ['physics-checkpoint', /\bphysics-cards\b/],
  ['legacy-selection', /\bfc-range(?:-[pi])?\b|\bfc-subj\b/],
  ['legacy-pool', /\bfc-pool\b/]
];
const TEXT = /\.(?:html?|[cm]?js|ts|tsx|jsx|json|php|py|css|xml|ya?ml|md|txt|sql|sh|htaccess|toml|webmanifest|svg)$/i;
const SELF = 'tools/flashcards-retirement-preflight.cjs';
const DOC = 'handoff/flashcards-a6-retirement.md';

function inspect(path, source) {
  const kind = LEGACY.has(path) ? 'legacy-page' :
    /\.(?:md|txt)$/i.test(path) ? 'documentation' :
    /(^|\/)tests?\//.test(path) || /\.test\.[cm]?js$/.test(path) ? 'test' :
    'source';
  const hits = [];
  for (const [index, line] of source.split(/\r?\n/).entries()) {
    for (const [rule, pattern] of RULES) {
      if (pattern.test(line)) hits.push({ line: index + 1, rule });
    }
  }
  return { path, kind, hits };
}

function inventory(entries, unreadable = []) {
  const files = entries.filter(e => e.path !== SELF && e.path !== DOC)
    .map(e => inspect(e.path, e.source))
    .filter(e => e.hits.length || LEGACY.has(e.path))
    .sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  const blockers = files.filter(e => e.kind !== 'documentation' && e.hits.some(h =>
    e.kind !== 'legacy-page' || h.rule !== 'legacy-url'));
  return {
    status: blockers.length || unreadable.length ? 'dependencies-remain' : 'manual-review-required',
    files,
    blockerFiles: blockers.map(e => e.path),
    unreadable: [...unreadable].sort(),
    automaticRetirementApproval: false
  };
}

function selfTest() {
  let count = 0;
  function check(condition, label) {
    if (!condition) throw new Error('FAIL: ' + label);
    count++;
  }
  const sample = [
    {path:'de/refresher-02.html', source:'<a href="../flashcards.html#l4-6">Cards</a>'},
    {path:'assets/studyhub.js', source:"const source = 'flashcards.html';\nconst checkpoint = 'physics-cards';"},
    {path:'offline-list.json', source:'["flashcards.html"]'},
    {path:'de/flashcards.html', source:'<link href="flashcards.html">\n<div id="fc-pool">'},
    {path:'flashcards.html', source:'<link href="flashcards.html">\nvar key = "fc-range-p";'},
    {path:'tools/tests/cards.test.cjs', source:"const p = 'flashcards.html';"},
    {path:'handoff/old.md', source:'flashcards.html'},
    {path:'connector/build/build_content.py', source:"if f == 'flashcards.html': pass"},
    {path:'unrelated.js', source:'my-flashcards.html\nphysics-cards-extra'},
    {path:SELF, source:'flashcards.html'},
    {path:DOC, source:'flashcards.html'}
  ];
  const r = inventory(sample);
  check(r.status === 'dependencies-remain', 'blocked when dependencies remain');
  check(r.blockerFiles.includes('de/refresher-02.html'), 'relative href with hash');
  check(r.blockerFiles.includes('assets/studyhub.js'), 'shared code');
  check(r.blockerFiles.includes('offline-list.json'), 'generated offline manifest');
  check(r.blockerFiles.includes('connector/build/build_content.py'), 'connector code');
  check(r.blockerFiles.includes('tools/tests/cards.test.cjs'), 'old tests need review');
  check(r.blockerFiles.includes('de/flashcards.html'), 'German card pool');
  check(r.blockerFiles.includes('flashcards.html'), 'legacy range storage');
  check(!r.blockerFiles.includes('handoff/old.md'), 'historical documentation advisory');
  check(r.files.some(x => x.path === 'handoff/old.md'), 'documentation remains visible');
  check(!r.files.some(x => x.path === SELF || x.path === DOC), 'own files excluded');
  check(!inspect('x.js', 'my-flashcards.html').hits.length, 'not a different filename');
  check(inspect('x.js', 'x\r\n"https://study-hub.ch/de/flashcards.html?resume=1#p1-16"').hits[0].line === 2, 'line numbers and full URLs');
  check(inspect('x.js', "'fc-range-i'").hits[0].rule === 'legacy-selection', 'Informatik selection');
  check(inventory([{path:'flashcards.html',source:'<link href="flashcards.html">'}]).status === 'manual-review-required', 'canonical link alone not proof of dependency');
  check(inventory([], ['missing.js']).status === 'dependencies-remain', 'unreadable file fails closed');
  check(inventory([]).automaticRetirementApproval === false, 'zero matches never authorizes retirement');
  check(JSON.stringify(inventory(sample)) === JSON.stringify(inventory([...sample].reverse())), 'deterministic ordering');
  return count;
}

function main(args) {
  if (args.length === 1 && args[0] === '--self-test') {
    console.log(selfTest() + ' preflight assertions passed');
    return 0;
  }
  if (args.some(a => a !== '--check') || args.length > 1) {
    console.error('Usage: node tools/flashcards-retirement-preflight.cjs [--check|--self-test]');
    return 2;
  }
  const fs = require('node:fs');
  const path = require('node:path');
  const {execFileSync} = require('node:child_process');
  const root = path.resolve(__dirname, '..');
  const tracked = execFileSync('git', ['ls-files', '-z'], {cwd:root, encoding:'utf8', maxBuffer:32*1024*1024})
    .split('\0').filter(Boolean);
  const entries = [], unreadable = [];
  for (const file of new Set(tracked)) {
    if (file === SELF || file === DOC || !TEXT.test(file)) continue;
    const absolute = path.join(root, file);
    try {
      // No traversal through tracked symlinks, no untracked files, no network.
      if (!fs.lstatSync(absolute).isFile()) throw new Error('not a regular file');
      const bytes = fs.readFileSync(absolute);
      if (bytes.includes(0)) throw new Error('unexpected binary data');
      entries.push({path:file, source:new TextDecoder('utf-8', {fatal:true}).decode(bytes)});
    } catch (_) { unreadable.push(file); }
  }
  const result = inventory(entries, unreadable);
  console.log(JSON.stringify({...result, scannedTextFiles:entries.length}, null, 2));
  return args.includes('--check') && result.status === 'dependencies-remain' ? 1 : 0;
}
module.exports = {inspect, inventory, selfTest};
if (require.main === module) process.exitCode = main(process.argv.slice(2));
