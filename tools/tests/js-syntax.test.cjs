// Every hand-written script in assets/ must parse: a stray bracket breaks the header on every page.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const dir = path.join(__dirname, '../../assets');
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && !/\.min\.js$|^pdf|supabase|^\d/.test(f))) {
  test('assets/' + f + ' parses', () => { assert.doesNotThrow(() => new vm.Script(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f })); });
}
