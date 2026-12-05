const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../../sw.js'), 'utf8');
test('explicit offline saves never fetch protected paths or arbitrary external origins', async () => {
  const origin = 'https://example.test', fetched = [], stored = [], handlers = {};
  const cache = { async put(url) { stored.push(url); } };
  const context = { URL, Response, Request, location: new URL(origin),
    self: { registration: { scope: origin + '/' }, addEventListener(n, fn) { handlers[n] = fn; } },
    caches: { async open() { return cache; } },
    fetch: async (url, opts) => {
      fetched.push({url, opts});
      return new Response('fixture', {headers: url.endsWith('/private.html') ? {'Cache-Control':'private, no-store'} : {}});
    }
  };
  vm.runInNewContext(source, context);
  let done, report;
  handlers.message({ data: {type:'save', urls:[
    'lesson-01.html', 'api/doc.php?f=docs/x.pdf', 'docs/x.pdf',
    'pdf/en/lesson.pdf', 'https://other.test/anything.js', 'private.html'
  ]}, ports:[{postMessage(r){report=r;}}], waitUntil(p){done=p;} });
  await done;
  assert.deepEqual(fetched.map(x=>x.url), [origin+'/lesson-01.html',origin+'/private.html']);
  // Same-origin saves send the sign-in cookie (the server gate decides); nothing else is fetched.
  assert.ok(fetched.every(x=>x.opts.credentials==='same-origin'));
  assert.deepEqual(stored,[origin+'/lesson-01.html']);
  assert.equal(report.failed,5);
  assert.equal(report.done,6);
});
