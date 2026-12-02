// Informatik flashcards: every lesson 1-14 has cards, each with a question and an answer,
// and studyhub.js keeps flashcards.html#i... on this page instead of sending it to the Analysis app.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../..');
const page = fs.readFileSync(path.join(root, 'flashcards.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'assets/studyhub.js'), 'utf8');

test('Informatik cards cover lessons 1 to 14', () => {
  const cards = [...page.matchAll(/<div class="fc" data-s="i" data-t="(def|thm)" data-l="(\d+)"><div class="q">.+?<\/div><div class="a">.+?<\/div><\/div>/g)];
  assert.ok(cards.length >= 50, 'cards: ' + cards.length);
  const lessons = new Set(cards.map(m => +m[2]));
  for (let l = 1; l <= 14; l++) assert.ok(lessons.has(l), 'lesson ' + l);
  assert.ok(page.includes('<option value="i">Informatik</option>'));
});

test('#i hashes stay on flashcards.html in both languages', () => {
  const helpers = js.slice(js.indexOf('// BEGIN SUBJECT ROUTING'), js.indexOf('// END SUBJECT ROUTING'));
  const guard = js.match(/const physCards = ([^;]+);/);
  assert.ok(guard, 'legacy card redirect guard');
  const legacyRoute = new Function('path', 'hash', 'search', 'returnHash',
    helpers + '\n' +
    "const fcApp = false, file = 'flashcards.html', fcAppPath = 'FlashcardsAnalysis_designspace/Analysis_Lerplatform/';" +
    "const subject = resolveStudySubject(path, hash, search, returnHash);" +
    'return {subject, keep: ' + guard[1] + '};');
  for (const query of ['', '?lang=de']) {
    assert.deepEqual(legacyRoute('flashcards.html', '#i1-14', query, ''), {subject:'informatik', keep:true});
    assert.deepEqual(legacyRoute('flashcards.html', '#p1-16', query, ''), {subject:'physics', keep:true});
    assert.deepEqual(legacyRoute('flashcards.html', '#access_token=synthetic', query, '#i1-14'), {subject:'informatik', keep:true});
    assert.deepEqual(legacyRoute('flashcards.html', '', query, ''), {subject:'analysis', keep:false});
  }
});
