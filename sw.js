/* StudyHub service worker: makes visited pages (and, on request, all lessons) work offline.
   - Pages (HTML): network first, saved copy when offline, offline.html as last resort.
   - Shared UI assets: revalidate online, saved copy offline. Other versioned files: saved copy first.
   - MathJax (jsDelivr) and Google Fonts: saved on first use.
   - Never saved: PDFs and the docs/ folder (too big), /api/ (signed-in data and official PDFs), Supabase (accounts), analytics. */
const VERSION = 'sw-2026-12-05-signin-gate';
// New cache names with the sign-in gate: activate deletes every older copy, so protected pages saved before
// the gate are gone; new copies are only made while signed in (account.js clears them again on sign-out).
const PAGES = 'sh-pages-g1', FILES = 'sh-files-g1', EXT = 'sh-ext-g1';
const CORE = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'assets/icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(PAGES).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => ![PAGES, FILES, EXT].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const skip = u => /\/api\//.test(u.pathname) ||/\.pdf($|\?)/i.test(u.pathname) || /\/docs\//.test(u.pathname) || /\/pdf\//.test(u.pathname) || /\/assets\/pdf[._]/.test(u.pathname);
const isPage = (req, u) => req.mode === 'navigate' || /\.html$|\/$/.test(u.pathname);
const extOk = u => /(^|\.)cdn\.jsdelivr\.net$/.test(u.hostname) && /mathjax/.test(u.pathname);

// Shared UI is released independently of existing lesson HTML, whose ?v= can stay unchanged.
const sharedUI = u => /\/assets\/(?:tips\.js|studyhub\.(?:js|css)|account\.js|my\.js|account-hub\.(?:js|css)|appearance\.css|learning-app\.css|overlay\.js)$/.test(u.pathname);

async function netFirst(req, name, page, revalidate = false) {
  const c = await caches.open(name);
  try {
    const res = await fetch(req, revalidate ? { cache: 'no-cache' } : undefined);
    // A redirect (e.g. to the sign-in page) is never stored under the address that was asked for.
    if (res && res.ok && !res.redirected) await c.put(req, res.clone()).catch(() => {});
    return res;
  } catch (e) {
    const alt = new URL(req.url); alt.search = ''; if (alt.pathname.endsWith('/')) alt.pathname += 'index.html';
    const hit = (await c.match(req)) || (await c.match(req, { ignoreSearch: true })) || (await caches.match(req, { ignoreSearch: true })) || (await caches.match(alt.href));
    if (hit) return hit;
    return page ? (await caches.match('offline.html', { ignoreSearch: true })) : new Response('', { status: 504 });
  }
}
async function fileSWR(req, name) {
  const c = await caches.open(name);
  const versioned = new URL(req.url).searchParams.has('v');
  // A new version must not silently receive an older cached script or stylesheet.
  const hit = await c.match(req) || (!versioned && await c.match(req, { ignoreSearch: true }));
  const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => null);
  const response = hit || (await net);
  if (response) return response;
  // A previous version is still useful when the device is genuinely offline.
  return (await c.match(req, { ignoreSearch: true })) || new Response('', { status: 504 });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (skip(u)) return;
    // Shared UI must be current online even when a lesson still references an old version token.
    e.respondWith(isPage(req, u) ? netFirst(req, PAGES, true) : sharedUI(u) ? netFirst(req, FILES, false, true) : /[?&]v=/.test(u.search) ? fileSWR(req, FILES) : netFirst(req, FILES, false));
  } else if (extOk(u)) {
    e.respondWith(fileSWR(req, EXT));
  }
});

/* "Save for offline" on My StudyHub: page posts {type:'save', urls:[...]}, we report progress. */
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'save' || !Array.isArray(d.urls)) return;
  const port = e.ports && e.ports[0];
  e.waitUntil((async () => {
    const pc = await caches.open(PAGES), fc = await caches.open(FILES), xc = await caches.open(EXT);
    let done = 0, failed = 0;
    for (const url of d.urls) {
      try {
        const u = new URL(url, self.registration.scope);
        const ext = u.origin !== location.origin;
        // The explicit offline download must obey the same URL exclusions as normal fetches.
        if (ext ? u.protocol !== 'https:' || !extOk(u) : skip(u)) throw 0;
        // Same-origin files need the sign-in cookie; a redirect means signed out, so nothing is saved.
        const res = await fetch(u.href, ext ? { mode: 'no-cors', credentials: 'omit' } : { credentials: 'same-origin' });
        if (res.redirected) throw 0;
        if (/\b(?:private|no-store)\b/i.test(res.headers.get('Cache-Control') || '')) throw 0;
        if (res.url) {
          const final = new URL(res.url);
          if (final.origin === location.origin ? skip(final) : final.protocol !== 'https:' || !extOk(final)) throw 0;
        }
        if (!(res.ok || res.type === 'opaque')) throw 0;
        await (ext ? xc : /\.html$|\/$/.test(u.pathname) ? pc : fc).put(u.href, res);
      } catch (err) { failed++; }
      done++;
      if (port && (done % 10 === 0 || done === d.urls.length)) port.postMessage({ done, failed, total: d.urls.length });
    }
  })());
});
