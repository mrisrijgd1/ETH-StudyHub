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
    return lib.getDocument({data: await file.arrayBuffer(), isEvalSupported: false});
  }

  async function pageCount(file) {
    const task = await pdfTask(file);
    try { return (await task.promise).numPages; }
    finally { await task.destroy(); }
  }

  return {pageRange, overlaps, website, destination, attachment, clearOwner, pdfTask, pageCount, clearGuest: () => temporary.clear()};
});
