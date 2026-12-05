/* Local study sources. Keep files, private destinations and viewer state out of the plan. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PlannerSources = factory();
})(typeof self === 'undefined' ? globalThis : self, function () {
  'use strict';

  function pageRange(value, pages) {
    const match = /^(\d{1,6})(?:\s*[-–]\s*(\d{1,6}))?$/.exec(value.trim());
    if (!match) return null;
    const from = Number(match[1]);
    const to = Number(match[2] || match[1]);
    return from >= 1 && from <= to && to <= pages ? {from, to} : null;
  }

  function overlaps(a, b) {
    return a.from <= b.to && b.from <= a.to;
  }

  function website(value) {
    const input = value.trim();
    if (!input || /[\x00-\x20\x7f\\]/.test(input)) return null;
    let url;
    try { url = new URL(input); } catch (_) { return null; }
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return null;
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    const privateHost = !host.includes('.') || /^\d[\d.]*$/.test(host) || host.includes(':') ||
      /(^|\.)(moodle|intranet|login|sso|auth|local|localhost|internal|test)(\.|$)/.test(host);
    const restrictedPath = /(?:^|\/)(?:login|signin|sign-in|auth|oauth|sso|private|restricted|token|invite|share)(?:[./_-]|$)/i;
    // Keep token-like fragments and query parameters on this device.
    const publicAnchor = !url.hash || /^#[\p{L}\p{N}_][\p{L}\p{N}_.-]{0,79}$/u.test(decodeFragment(url.hash));
    const opaqueSegment = /(?:^|\/)[a-z0-9_-]{32,}(?:\/|$)/i;
    const restricted = !!url.search || privateHost || !publicAnchor ||
      restrictedPath.test(decodeFragment(url.pathname)) || opaqueSegment.test(url.pathname) || opaqueSegment.test(url.hash.slice(1));
    return {href: url.href, restricted, canSync: !restricted && url.protocol === 'https:' && !url.port};
  }

  function decodeFragment(value) {
    try { return decodeURIComponent(value); } catch (_) { return ''; }
  }

  function destination(value, anchor) {
    const url = new URL(value);
    if (anchor) url.hash = anchor;
    return url.href;
  }

  const temporary = new Map();
  let database;
  function openDatabase() {
    if (!database) database = new Promise((resolve, reject) => {
      const request = indexedDB.open('studyhub-planner-sources', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('attachments');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch(error => { database = null; throw error; });
    return database;
  }

  async function attachment(owner, id, value) {
    if (!owner) {
      if (value === undefined) return temporary.get(id);
      if (value === null) temporary.delete(id);
      else temporary.set(id, value);
      return;
    }
    const db = await openDatabase();
    const transaction = db.transaction('attachments', value === undefined ? 'readonly' : 'readwrite');
    const store = transaction.objectStore('attachments');
    const key = [owner, id];
    const request = value === undefined ? store.get(key) : value === null ? store.delete(key) : store.put(value, key);
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  async function clearOwner(owner) {
    if (!owner) { temporary.clear(); return; }
    const db = await openDatabase();
    const transaction = db.transaction('attachments', 'readwrite');
    transaction.objectStore('attachments').delete(IDBKeyRange.bound([owner, ''], [owner, '\uffff']));
    return new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onabort = () => reject(transaction.error);
    });
  }

  let library;
  function pdfLibrary() {
    if (!library) library = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/pdf.min.js';
      script.onload = () => {
        const lib = window['pdfjs-dist/build/pdf'] || window.pdfjsLib;
        if (!lib) { reject(new Error('PDF.js did not load')); return; }
        lib.GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.min.js';
        resolve(lib);
      };
      script.onerror = reject;
      document.head.append(script);
    }).catch(error => { library = null; throw error; });
    return library;
  }

  async function pdfTask(file) {
    if (file.size > 30 * 1024 * 1024) throw new Error('pdf-size');
    if (!(await file.slice(0, 1024).text()).includes('%PDF-')) throw new Error('pdf-format');
    const lib = await pdfLibrary();
    return lib.getDocument({data: await file.arrayBuffer(), isEvalSupported: false, enableXfa: false, maxImageSize: 20000000});
  }

  async function pageCount(file) {
    const task = await pdfTask(file);
    try { return (await task.promise).numPages; }
    finally { await task.destroy(); }
  }


  const uploadLimit = 20 * 1024 * 1024;

  function isFileId(id) { return typeof id === 'string' && /^[a-f0-9]{16}$/.test(id); }

  async function pdfRequest(account, query, body) {
    if (!account?.id || !account.auth || account.signal.aborted) throw new Error('pdf-auth');
    const result = await account.auth.getSession();
    const session = result.data?.session;
    if (result.error || session?.user?.id !== account.id || !session.access_token || account.signal.aborted) {
      throw new Error('pdf-auth');
    }
    return fetch('api/upload.php' + query, {
      method: body ? 'POST' : 'GET',
      headers: {Authorization: 'Bearer ' + session.access_token},
      body, credentials: 'omit', cache: 'no-store', redirect: 'error', signal: account.signal
    });
  }

  async function uploadPDF(account, file, name, subject) {
    if (file.size > uploadLimit) throw new Error('pdf-size');
    const form = new FormData();
    form.append('file', file, 'document.pdf');
    form.append('name', name);
    form.append('subject', {ana:'analysis',phy:'physics',inf:'informatik',lin:'linalg'}[subject] || '');
    const response = await pdfRequest(account, '', form);
    const result = await response.json().catch(() => ({}));
    if (response.ok && isFileId(result.file?.id)) return result.file.id;
    if (response.status === 409) {
      if (result.duplicate?.kind === 'own' && isFileId(result.duplicate.id)) return result.duplicate.id;
      if (result.duplicate?.kind === 'official') throw new Error('pdf-official');
    }
    if (response.status === 401 || response.status === 403) throw new Error('pdf-auth');
    if (response.status === 413) throw new Error('pdf-size');
    throw new Error('pdf-upload');
  }

  async function readPDF(account, id) {
    if (!isFileId(id)) throw new Error('pdf-missing');
    const response = await pdfRequest(account, '?f=' + id);
    if (response.status === 401 || response.status === 403) throw new Error('pdf-auth');
    if (response.status === 404) throw new Error('pdf-missing');
    if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/pdf') {
      throw new Error('pdf-read');
    }
    const file = await response.blob();
    if (file.size > uploadLimit) throw new Error('pdf-size');
    return file;
  }

  const topicAliases = {
    'lesson-07.html': ['stetigkeit', 'zwischenwertsatz'],
    'lesson-09.html': ['riemann integral', 'riemannintegral'],
    'lesson-11.html': ['monotone folgen', 'einschliessungslemma', 'sandwich theorem'],
    'lesson-12.html': ['cauchy folgen'], 'lesson-13.html': ['grenzwerte von funktionen'],
    'lesson-14.html': ['unendliche reihen', 'infinite series'], 'lesson-15.html': ['konvergenzkriterien'],
    'lesson-16.html': ['potenzreihen'], 'lesson-17.html': ['ableitungen', 'ableitung', 'differentiation'],
    'lesson-19.html': ['hauptsatz der differential und integralrechnung'],
    'lesson-20.html': ['uneigentliche integrale'], 'lesson-21.html': ['taylorentwicklung', 'taylor polynomial', 'taylorpolynom'],
    'lesson-22.html': ['differentialgleichungen'], 'phys-01.html': ['kinematik'],
    'phys-02.html': ['newtonsche gesetze', 'impuls'], 'phys-03.html': ['reibung'],
    'phys-08.html': ['stosse', 'kollisionen'], 'phys-11.html': ['tragheitsmoment', 'massentragheitsmoment'],
    'phys-12.html': ['harmonischer oszillator'], 'phys-13.html': ['erzwungene schwingungen', 'resonanz'],
    'inf-03.html': ['kontrollfluss'], 'inf-07.html': ['rekursion'],
    'inf-10.html': ['klassen'], 'inf-12.html': ['verkettete listen', 'zeiger'],
    'inf-13.html': ['speicherverwaltung'], 'inf-14.html': ['dynamische arrays']
  };
  const ignoredWords = new Set(['the','and','of','s','a','in','und','der','des','die','von','zur','im','chapter','kapitel','section','abschnitt']);
  function words(value) {
    return String(value || '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
      .replace(/ß/g,'ss').match(/[a-z0-9]+/g)?.filter(word => !ignoredWords.has(word) && !/^\d+$/.test(word)) || [];
  }

  function chapterMatch(chapters, heading, excerpt) {
    const title = ' ' + words(heading).join(' ') + ' ';
    const body = ' ' + words(excerpt).join(' ') + ' ';
    const scores = chapters.map(chapter => {
      const aliases = [chapter.n, ...chapter.n.split(/[,;]+/), ...(topicAliases[chapter.href] || [])];
      const phrases = [...new Set(aliases.map(value => words(value).join(' ')).filter(Boolean))];
      let score = 0;
      for (const phrase of phrases) {
        const exact = ' ' + phrase + ' ';
        const weight = phrase.includes(' ') ? 2 : 0;
        if (title === exact) score = Math.max(score, 8 + weight);
        else if (title.includes(exact)) score = Math.max(score, 5 + weight);
        else if (body.includes(exact)) score = Math.max(score, weight ? 5 : 1);
      }
      const titleWords = new Set(words(chapter.n));
      const distinctHits = [...titleWords].filter(word => word.length >= 4 && body.includes(' ' + word + ' '));
      if (distinctHits.length >= 2) score = Math.max(score, 4 + Math.min(distinctHits.length, 3));
      return {chapter:chapter.href, score};
    }).sort((a,b) => b.score - a.score);
    const best = scores[0];
    return best && best.score >= 5 && best.score - (scores[1]?.score || 0) >= 2 ? best.chapter : '';
  }

  // Intersect every boundary with the ranges the student actually selected.
  function proposeSections(ranges, outline, pageText, chapters) {
    const byPage = new Map();
    for (const entry of outline) if (!byPage.has(entry.page)) byPage.set(entry.page, entry.title);
    for (const [page, data] of pageText) if (data.heading && !byPage.has(page)) byPage.set(page, data.heading);
    const boundaries = [...byPage.keys()].sort((a,b) => a - b);
    return ranges.flatMap(range => {
      const starts = [range.from, ...boundaries.filter(page => range.from < page && page <= range.to)];
      return starts.map((from,index) => {
        const to = (starts[index+1] || range.to+1)-1;
        const first = pageText.get(from);
        const heading = byPage.get(from) || outline.findLast(entry => entry.page <= from)?.title || first?.heading || '';
        const excerpt = [first?.text, to !== from ? pageText.get(to)?.text : ''].filter(Boolean).join(' ').slice(0,420);
        const chapter = chapterMatch(chapters, heading, excerpt);
        return {from,to,chapter,heading:heading.slice(0,120),excerpt:excerpt.slice(0,160),
          basis:heading ? 'heading' : excerpt ? 'text' : 'none'};
      });
    });
  }

  async function outlineSections(pdf, signal) {
    const pending = [...((await pdf.getOutline()) || [])];
    const result = [];
    for (let visited = 0; pending.length && visited < 100 && !signal.aborted; visited++) {
      const node = pending.shift();
      pending.unshift(...(node.items || []).slice(0,100));
      if (!node.dest || !node.title) continue;
      try {
        const destination = typeof node.dest === 'string' ? await pdf.getDestination(node.dest) : node.dest;
        const ref = destination?.[0];
        if (ref == null) continue;
        const page = (Number.isInteger(ref) ? ref : await pdf.getPageIndex(ref)) + 1;
        if (page >= 1 && page <= pdf.numPages) result.push({page,title:node.title.trim().slice(0,120)});
      } catch (_) { /* Some outlines have destinations outside this PDF. */ }
    }
    return result.sort((a,b) => a.page - b.page);
  }

  async function inspectPDF(file, ranges, chapters, signal) {
    const task = await pdfTask(file);
    const abort = () => { task.destroy().catch(() => {}); };
    signal.addEventListener('abort', abort, {once:true});
    try {
      signal.throwIfAborted();
      const pdf = await task.promise;
      const outline = await outlineSections(pdf,signal).catch(() => []);
      const pageText = new Map();
      const pages = new Set();
      // Sample each selected range and any selected outline starts before spending the rest of the budget.
      for (const range of ranges) { pages.add(range.from); pages.add(range.to); }
      for (const entry of outline) if (ranges.some(range => range.from <= entry.page && entry.page <= range.to)) pages.add(entry.page);
      for (const range of ranges) for (let page = range.from; page <= range.to && pages.size < 60; page++) pages.add(page);
      for (const number of [...pages].slice(0,60)) {
        signal.throwIfAborted();
        const page = await pdf.getPage(number);
        try {
          const content = await page.getTextContent({disableNormalization:false});
          const lines = [];
          let line = '';
          for (const item of content.items.slice(0,150)) {
            if (typeof item.str !== 'string') continue;
            line += (line ? ' ' : '') + item.str.slice(0,180);
            if (item.hasEOL) { lines.push(line.trim()); line = ''; }
          }
          if (line) lines.push(line.trim());
          const heading = lines.slice(0,5).find(text => text.length <= 120 &&
            /^(?:chapter|kapitel|section|abschnitt)\s+\d+|\b\d+(?:\.\d+)+\s+\p{L}/iu.test(text)) || '';
          pageText.set(number,{heading,text:lines.join(' ').slice(0,500)});
        } finally { page.cleanup(); }
      }
      return proposeSections(ranges, outline, pageText, chapters);
    } finally {
      signal.removeEventListener('abort', abort);
      await task.destroy().catch(() => {});
    }
  }

  return {uploadLimit,isFileId,uploadPDF,readPDF,proposeSections,inspectPDF,pageRange, overlaps, website, destination, attachment, clearOwner, pdfTask, pageCount, clearGuest: () => temporary.clear()};
});
