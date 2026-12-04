const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../../assets/tips.js'), 'utf8');

function render(lang, archive, instant, script = source) {
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [instant])); }
    static now() { return Date.parse(instant); }
  }
  const elements = archive
    ? { 'sh-tips-page': { querySelectorAll: () => [] }, 'sh-tg': {} }
    : { 'sh-news': { hidden: true }, 'sh-updates-button': { textContent: 'Updates', querySelector: () => ({}), setAttribute() {} } };
  const storage = new Map();
  const timers = [];
  vm.runInNewContext(script, {
    Date: Clock, window: { addEventListener() {} },
    location: { pathname: archive ? '/tips.html' : '/' },
    document: {
      addEventListener() {}, documentElement: { lang },
      getElementById: id => elements[id],
      createElement: () => ({}),
      head: { appendChild() {} }
    },
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    setTimeout: callback => timers.push(callback)
  });
  return { html: elements[archive ? 'sh-tips-page' : 'sh-news'].innerHTML, timers };
}

for (const lang of ['en', 'de']) {
  test(lang + ' homepage keeps a release through day 14 in Zurich', () => {
    // Isolate the calendar boundary from the newest-three limit as the real archive grows.
    const fixture = [{ id: 'release', d: '2026-11-20', en: 'test release', de: 'test release' }];
    const script = source.replace(/var NEWS = \[[\s\S]*?\n  \];/, 'var NEWS = ' + JSON.stringify(fixture) + ';');
    assert.notEqual(script, source);
    const homeAt = instant => render(lang, false, instant, script);
    assert.doesNotMatch(homeAt('2026-11-19T22:59:59Z').html, /test release/);
    assert.match(homeAt('2026-11-19T23:00:00Z').html, /test release/);
    assert.match(homeAt('2026-12-04T22:59:59Z').html, /test release/);
    const expired = homeAt('2026-12-04T23:00:00Z');
    assert.doesNotMatch(expired.html, /test release/);
    assert.equal(expired.timers.length, 0);
  });

  test(lang + ' homepage expires quietly while All tips keeps news and evergreen tips', () => {
    const instant = '2999-01-04T12:00:00Z';
    const home = render(lang, false, instant);
    assert.doesNotMatch(home.html, /<li>|<ul/);
    assert.match(home.html, /href="tips\.html"/);
    assert.equal(home.timers.length, 0);
    const archive = render(lang, true, instant);
    for (const href of ['tree.html', 'serie-p01.html', 'account.html#performance', 'phys-02.html', 'moves.html']) {
      assert.ok(archive.html.includes('href="' + href + '"'), href);
    }
  });
}
