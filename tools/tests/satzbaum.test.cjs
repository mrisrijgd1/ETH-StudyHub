const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const graph = require('../../assets/satzbaum/graph.js');
const reader = require('../../assets/satzbaum/reading.js');
const root = path.resolve(__dirname, '../..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

test('every theorem has a proof sketch, its own flashcard and an existing StudyHub lesson target', () => {
  graph.validate();
  const deck = 'FlashcardsAnalysis_designspace/Analysis_Lerplatform/analysis';
  const cardIds = new Set();
  for (const file of fs.readdirSync(path.join(root, deck)).filter(name => /^data_kapitel\d+\.js$/.test(name))) {
    for (const match of read(deck + '/' + file).matchAll(/\bid:\s*["']([^"']+)["']/g)) cardIds.add(match[1]);
  }
  const lessons = new Map();
  for (const entry of graph.nodes) {
    const detail = reader.data[entry.id];
    if (!/^(Axiom|Definition)/.test(entry.ref)) assert.ok(detail.steps?.length || detail.sketch?.length, entry.ref);
    if (detail.cardId) assert.ok(cardIds.has(detail.cardId), detail.cardId);
    else assert.ok(read('assets/satzbaum/karten/' + entry.id + '.html').includes('tree.html#' + entry.id + '/beweis'), entry.ref);
    const url = new URL(detail.lesson.url);
    if (!lessons.has(url.pathname)) lessons.set(url.pathname, read(url.pathname.slice(1)));
    if (url.hash) assert.ok(lessons.get(url.pathname).includes('id="' + url.hash.slice(1) + '"'), detail.lesson.url);
  }
});
