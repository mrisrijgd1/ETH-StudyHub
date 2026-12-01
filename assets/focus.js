/* Focus area (Fokusbereich): one folder per subject with its documents, and a full-screen reader with highlighters.
   - Folder view: document tiles (icon, name, share already gone through) and the main settings on top
     (highlighter colours and their meaning, focus timer on/off, background behind the PDF).
   - Reader: pdf.js full screen; every highlight goes straight into the student's notes (My StudyHub, key "notes",
     tagged #Markierungen), with document, page and position, so it can be drawn again and found from the notes.
   - Settings and reading progress live in my_items key "focus". Signed out (or on the test site without login),
     everything stays in this browser (localStorage) and the page says so.
   Official PDFs come from api/doc.php behind the ETH login (assets/officialdoc.js); there is no public file URL.
   No AI here: the "mark and ask" chat comes later. */
(function () {
  'use strict';
  var root = document.getElementById('fx'); if (!root) return;
  var DE = (document.documentElement.lang || '').slice(0, 2) === 'de' || new URLSearchParams(location.search).get('lang') === 'de';
  function L(en, de) { return DE ? de : en; }
  var BASE = root.getAttribute('data-base') || '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nid() { return Math.random().toString(36).slice(2, 10); }
  var PROD = /(^|\.)study-hub\.ch$/.test(location.hostname) && !/^test\./.test(location.hostname);

  /* ---------- documents per subject (titles in the document's own language) ---------- */
  var SUBJECTS = [
    { id: 'analysis', name: 'Analysis I', home: 'analysis.html' },
    { id: 'physics', name: L('Physics I', 'Physik I'), home: 'physics.html' },
    { id: 'linalg', name: L('Linear Algebra I', 'Lineare Algebra I'), home: 'linalg.html' },
    { id: 'informatik', name: 'Informatik', home: 'informatik.html' }
  ];
  function lb(n) { return { id: 'lb' + n, file: 'lernblatt/analysis-lernblatt-woche-' + n + '.pdf', title: 'Lernblatt Woche ' + Number(n), kind: 'week', off: 0, tag: 'Analysis-Lernblatt-W' + Number(n) }; }
  var DOCS = {
    analysis: [
      { id: 'script', file: 'script.pdf', title: 'Analysis I und II (Einsiedler, Wieser)', kind: 'script', off: 15, tag: 'Analysis-Skript' },
      lb('01'), lb('02'), lb('03'), lb('04'), lb('05'), lb('06'), lb('08'), lb('09'), lb('10'),
      { id: 'formulas', file: 'docs/analysis-i-ii-formula-sheet-hs26-official-pages-1-3-are-analysis-i.pdf', title: 'Formelblatt HS26 (S. 1–3: Analysis I)', kind: 'sheet', off: 0, tag: 'Analysis-Formelblatt' },
      { id: 'pvk25', file: 'docs/pvk-hs25-pvk-notes-hs25.pdf', title: 'PVK notes HS25', kind: 'summary', off: 0, tag: 'Analysis-PVK-HS25' },
      { id: 'pvk24', file: 'docs/pvk-hs24-pvk-skript.pdf', title: 'PVK-Skript HS24', kind: 'summary', off: 0, tag: 'Analysis-PVK-HS24' },
      { id: 'michaels', file: 'docs/analysis-michaels-analysis-1.pdf', title: 'Analysis 1 (Thomas C. T. Michaels, 2. Auflage)', kind: 'script', off: 2, tag: 'Analysis-Michaels' }
    ],
    physics: [
      { id: 'script', file: 'phys-script.pdf', title: 'Physik I Skript', kind: 'script', off: 15, tag: 'Physik-Skript' },
      { id: 'formulas', file: 'docs/physics-i-formula-sheet-hs26-official.pdf', title: 'Physik I Formelsammlung HS26', kind: 'sheet', off: 0, tag: 'Physik-Formelsammlung' },
      { id: 'sander', file: 'docs/physics-summary-by-paul-sander-2024.pdf', title: 'Physics summary (Paul Sander, 2024)', kind: 'summary', off: 0, tag: 'Physik-Zusammenfassung-Sander' }
    ],
    linalg: [
      { id: 'script', file: 'linalg-script.pdf', title: 'Lineare Algebra Skript', kind: 'script', off: 4, tag: 'LineareAlgebra-Skript' },
      { id: 'stammbach', file: 'docs/linalg-stammbach-skript.pdf', title: 'Stammbach Skript', kind: 'script', off: 0, tag: 'LineareAlgebra-Stammbach' }
    ],
    informatik: [
      { id: 'weekly', file: 'docs/informatik-weekly-summaries.pdf', title: 'Wochen-Zusammenfassungen Woche 1–11 (Programmier-Befehle)', kind: 'week', off: 0, tag: 'Informatik-Wochen' }
    ]
  };
  // documents that moved to another subject: old address -> new one (highlights and progress move with them)
  var MOVED = { 'physics/pvk25': ['analysis', 'pvk25', 'Physik-PVK-HS25', 'Analysis-PVK-HS25'], 'physics/pvk24': ['analysis', 'pvk24', 'Physik-PVK-HS24', 'Analysis-PVK-HS24'] };
  function movedNote(n) { return n && n.hl && MOVED[n.hl.s + '/' + n.hl.d]; }
  function moveNote(n) {
    var m = movedNote(n); if (!m) return;
    n.hl.s = m[0]; n.hl.d = m[1];
    if (Array.isArray(n.tags)) n.tags = n.tags.map(function (t) { return t === m[2] ? m[3] : t; });
    if (n.title) n.title = n.title.split('#' + m[2]).join('#' + m[3]);
    if (typeof n.page === 'string') n.page = n.page.replace(/([?&]s=)[a-z]+/, '$1' + m[0]);
  }
  function migrateMoved() {
    Object.keys(MOVED).forEach(function (k) {
      var m = MOVED[k], nk = m[0] + '/' + m[1];
      if (state.progress[k] && !state.progress[nk]) { state.progress[nk] = state.progress[k]; delete state.progress[k]; saveState(); }
    });
    if (notes.some(movedNote)) {
      notes.forEach(moveNote);
      changeNotes(function (list) { list.forEach(moveNote); });
    }
  }
  // The test site has no official files: a made-up demo document lets everyone try the reader there.
  if (!PROD) Object.keys(DOCS).forEach(function (s) {
    DOCS[s].unshift({ id: 'demo', url: BASE + 'assets/focus/demo.pdf', title: L('Demo document (test site only)', 'Demo-Dokument (nur Testseite)'), kind: 'demo', off: 0, tag: 'Demo' });
  });
  var KIND = {
    script: L('Script', 'Skript'), week: L('Weekly summary', 'Wochen-Zusammenfassung'), sheet: L('Formula sheet', 'Formelblatt'),
    summary: L('Summary by students or TAs', 'Zusammenfassung von Studierenden / Hilfsassistierenden'), demo: L('Demo, made-up text', 'Demo, erfundener Text'), own: L('Your own document', 'Eigenes Dokument')
  };
  var EMPTY = {};   // subject id -> a note shown while it has no documents

  /* ---------- settings ---------- */
  var DEFAULT_PENS = [
    { c: '#ffd54a', m: L('Important', 'Wichtig') },
    { c: '#7ed99a', m: L('Definition or theorem', 'Definition oder Satz') },
    { c: '#7cc0ff', m: L('Example', 'Beispiel') },
    { c: '#ff8a8a', m: L('Not clear yet', 'Noch unklar') }
  ];
  var TIMER_MODES = { '25': [25, 5], '50': [50, 10], '90': [90, 20] };
  var BGS = [['#000000', L('Black', 'Schwarz')], ['#2b2b2b', L('Dark grey', 'Dunkelgrau')], ['#6b6b6b', L('Grey', 'Grau')], ['#f3efe6', L('Paper', 'Papier')], ['#ffffff', L('White', 'Weiss')]];
  function defaults() { return { pens: DEFAULT_PENS.map(function (p) { return { c: p.c, m: p.m }; }), timer: { on: false, mode: '25' }, bg: '#000000', layout: 'v', arrows: true, snap: true, ink: { t: 'f', c: '#1a1a1a', w: 1 } }; }
  var INK_TOOLS = { f: L('Fountain pen', 'Füller'), b: L('Ballpoint', 'Kugelschreiber'), e: L('Eraser', 'Radierer') };
  var INK_COLOURS = [['#1a1a1a', L('Black', 'Schwarz')], ['#1f4fbf', L('Blue', 'Blau')], ['#c62828', L('Red', 'Rot')], ['#2e7d32', L('Green', 'Grün')], ['#7b1fa2', L('Purple', 'Violett')]];
  var INK_WIDTHS = [L('fine', 'fein'), L('medium', 'mittel'), L('thick', 'dick')];
  var LAYOUTS = { v: L('Top to bottom', 'Von oben nach unten'), h: L('Left to right', 'Von links nach rechts'), p: L('One page at a time', 'Seite für Seite') };

  /* ---------- storage: server (my_items) when signed in, else this browser ---------- */
  var S = null, state = { settings: defaults(), progress: {} }, notes = [], remote = false, remoteFocus = false;
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function whenAuth() {
    return new Promise(function (resolve) {
      var done = false, t;
      function check() { if (!done && window.SH && !window.SH.authPending) { done = true; clearTimeout(t); document.removeEventListener('sh-auth', check); resolve(window.SH); } }
      document.addEventListener('sh-auth', check);
      t = setTimeout(function () { if (!done) { done = true; resolve(window.SH || null); } }, 8000);
      check();
    });
  }
  function clean(st) {
    var d = defaults(); st = st && typeof st === 'object' ? st : {};
    var s = st.settings || {};
    var pens = Array.isArray(s.pens) && s.pens.length ? s.pens.filter(function (p) { return p && /^#[0-9a-f]{6}$/i.test(p.c); }).slice(0, 6) : d.pens;
    return {
      settings: { pens: pens.length ? pens : d.pens, timer: { on: !!(s.timer && s.timer.on), mode: s.timer && TIMER_MODES[s.timer.mode] ? s.timer.mode : '25' }, bg: /^#[0-9a-f]{6}$/i.test(s.bg || '') ? s.bg : d.bg,
        layout: LAYOUTS[s.layout] ? s.layout : d.layout, arrows: s.arrows !== false, snap: s.snap !== false,
        ink: { t: s.ink && INK_TOOLS[s.ink.t] ? s.ink.t : 'f', c: s.ink && /^#[0-9a-f]{6}$/i.test(s.ink.c || '') ? s.ink.c : '#1a1a1a', w: s.ink && [0, 1, 2].indexOf(s.ink.w) >= 0 ? s.ink.w : 1 } },
      progress: st.progress && typeof st.progress === 'object' ? st.progress : {}
    };
  }
  function loadAll() {
    return whenAuth().then(function (sh) {
      S = sh;
      var local = clean(lsGet('sh-focus', null));
      if (!S || !S.user || !S.sb) { remote = false; state = local; notes = lsGet('sh-focus-notes', []); return; }
      remote = true;
      return S.sb.from('my_items').select('key,content').in('key', ['focus', 'notes']).then(function (r) {
        if (r.error) throw r.error;
        var got = {}; (r.data || []).forEach(function (x) { got[x.key] = x.content; });
        remoteFocus = true;
        state = got.focus ? clean(got.focus) : local;
        notes = Array.isArray(got.notes) ? got.notes : [];
      }).catch(function () { remote = false; state = local; notes = lsGet('sh-focus-notes', []); }).then(loadUploads);
    });
  }
  /* ---------- the student's own PDFs (api/upload.php, private, on our Swiss server) ---------- */
  var uploads = [], upInfo = null, upMsg = '';
  function token() { return S && S.sb ? S.sb.auth.getSession().then(function (r) { return r && r.data && r.data.session ? r.data.session.access_token : null; }) : Promise.resolve(null); }
  function upCall(method, qs, body) {
    return token().then(function (t) {
      if (!t) throw new Error(L('Please sign in again.', 'Bitte melde dich erneut an.'));
      return fetch('/api/upload.php' + (qs || ''), { method: method, headers: { Authorization: 'Bearer ' + t }, body: body || null, credentials: 'omit' });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (j) { if (!res.ok) { var er = new Error((j.error && j.error.message) || ('Server error (' + res.status + ')')); er.data = j; er.status = res.status; throw er; } return j; });
    });
  }
  function loadUploads() {
    if (!S || !S.user) { uploads = []; return Promise.resolve(); }
    return upCall('GET').then(function (j) { uploads = j.files || []; upInfo = j; }, function () { uploads = []; upInfo = null; });
  }
  function slug(t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'Dokument'; }
  function ownDocs(sid) {
    return uploads.filter(function (u) { return u.subject === sid; }).map(function (u) {
      return { id: 'u' + u.id, upl: u.id, title: u.name, kind: 'own', off: 0, tag: 'Eigen-' + slug(u.name), size: u.size };
    });
  }
  function allDocs(sid) { return (DOCS[sid] || []).concat(ownDocs(sid)); }
  function doUpload(sid, file) {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { upMsg = L('Only PDF files can be uploaded.', 'Nur PDF-Dateien können hochgeladen werden.'); drawFolder(); return; }
    var max = (upInfo && upInfo.max_file) || 20 * 1048576;
    if (file.size > max) { upMsg = L('The file is larger than ', 'Die Datei ist grösser als ') + Math.round(max / 1048576) + ' MB.'; drawFolder(); return; }
    upMsg = L('Checking whether StudyHub already has this file …', 'Prüfe, ob StudyHub die Datei schon hat …'); upLink = null; drawFolder();
    // same bytes = same SHA-256: checked first, so a 20 MB file is not sent for nothing (the server checks again)
    sha256(file).then(function (h) { return h ? upCall('GET', '?check=' + h).then(function (j) { return j.duplicate; }, function () { return null; }) : null; })
      .then(function (dup) {
        if (dup) { showDup(dup); return; }
        var fd = new FormData(); fd.append('file', file); fd.append('subject', sid); fd.append('name', file.name.replace(/\.pdf$/i, ''));
        upMsg = L('Uploading ', 'Wird hochgeladen: ') + file.name + ' …'; drawFolder();
        return upCall('POST', '', fd).then(function () { upMsg = L('Uploaded.', 'Hochgeladen.'); return loadUploads(); },
          function (e) { if (e.data && e.data.duplicate) showDup(e.data.duplicate); else upMsg = e.message; });
      })
      .then(function () { drawFolder(); });
  }
  var upLink = null;   // {href, label} shown after upMsg, e.g. "Open it" for a file StudyHub already has
  function sha256(file) {
    if (!window.crypto || !crypto.subtle || !file.arrayBuffer) return Promise.resolve(null);
    return file.arrayBuffer().then(function (b) { return crypto.subtle.digest('SHA-256', b); })
      .then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }, function () { return null; });
  }
  function showDup(dup) {
    upLink = null;
    if (dup.kind === 'own') {
      upMsg = L('You already uploaded this file: “', 'Diese Datei hast du schon hochgeladen: „') + dup.name + L('” (', '“ (') + subj(dup.subject).name + L('). It was not stored again.', '). Sie wurde nicht noch einmal gespeichert.');
      upLink = { href: '?s=' + dup.subject + '&d=u' + dup.id, label: L('Open it', 'Öffnen') };
      return;
    }
    var hit = null;
    Object.keys(DOCS).forEach(function (sid) { (DOCS[sid] || []).forEach(function (d) { if (!hit && d.file === dup.path) hit = { s: sid, d: d }; }); });
    if (hit) {
      upMsg = L('StudyHub already has this file: “', 'StudyHub hat diese Datei schon: „') + hit.d.title + L('” in ', '“ in ') + subj(hit.s).name + L('. It was not stored again.', '. Sie wurde nicht noch einmal gespeichert.');
      upLink = { href: '?s=' + hit.s + '&d=' + hit.d.id, label: L('Open it', 'Öffnen') };
    } else {
      upMsg = L('StudyHub already has this file in its library (opens with the ETH login). It was not stored again.', 'StudyHub hat diese Datei schon in der Bibliothek (öffnet mit dem ETH-Login). Sie wurde nicht noch einmal gespeichert.');
    }
  }
  function delUpload(id) {
    upCall('POST', '?delete=' + encodeURIComponent(id)).then(function () {
      delete state.progress[key(params().s || 'analysis', 'u' + id)]; saveState();
      upMsg = L('Deleted. Your highlights from it stay in your notes.', 'Gelöscht. Deine Markierungen daraus bleiben in deinen Notizen.'); return loadUploads();
    }, function (e) { upMsg = e.message; }).then(function () { drawFolder(); });
  }
  function mb(n) { return (n / 1048576).toFixed(n < 10485760 ? 1 : 0).replace('.', DE ? ',' : '.'); }

  var saveT = null;
  function saveState(now) {
    lsSet('sh-focus', state);
    if (!remote || !remoteFocus) return;
    clearTimeout(saveT);
    var go = function () {
      S.sb.from('my_items').upsert({ user_id: S.user.id, key: 'focus', content: state, source: 'site', updated_at: new Date().toISOString() })
        .then(function (r) { if (r && r.error) { remoteFocus = false; } });
    };
    if (now) go(); else saveT = setTimeout(go, 4000);
  }
  // Notes are shared with My StudyHub (and the student's AI): read the newest list before each change.
  function changeNotes(fn) {
    if (!remote) { fn(notes); lsSet('sh-focus-notes', notes); return Promise.resolve(true); }
    return S.sb.from('my_items').select('key,content').eq('key', 'notes').then(function (r) {
      var list = r.data && r.data[0] && Array.isArray(r.data[0].content) ? r.data[0].content : [];
      fn(list); notes = list;
      return S.sb.from('my_items').upsert({ user_id: S.user.id, key: 'notes', content: list, source: 'site', updated_at: new Date().toISOString() });
    }).then(function (r) { if (r && r.error) { toast(L('Could not save: ', 'Speichern fehlgeschlagen: ') + r.error.message); return false; } return true; },
      function (e) { toast(L('Could not save: ', 'Speichern fehlgeschlagen: ') + (e && e.message || '')); return false; });
  }

  /* ---------- small helpers ---------- */
  function params() { var p = new URLSearchParams(location.search); return { s: p.get('s'), d: p.get('d') }; }
  function subj(id) { return SUBJECTS.filter(function (x) { return x.id === id; })[0] || SUBJECTS[0]; }
  function docOf(s, d) { return allDocs(s).filter(function (x) { return x.id === d; })[0] || null; }
  function key(s, d) { return s + '/' + d; }
  function pct(s, d) { var p = state.progress[key(s, d)]; return p && p.n ? Math.round(100 * (p.seen || []).length / p.n) : null; }
  var toastEl = null;
  function toast(t) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'fx-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('on'); }, 3200);
  }
  function icon(kind) {
    var tint = { own: 'var(--fx-k4)', script: 'var(--fx-k1)', week: 'var(--fx-k2)', sheet: 'var(--fx-k3)', summary: 'var(--fx-k4)', demo: 'var(--fx-k5)' }[kind] || 'var(--fx-k1)';
    return '<svg class="fx-ico" viewBox="0 0 64 80" aria-hidden="true"><path d="M6 4h36l16 16v52a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/>' +
      '<path d="M42 4v12a4 4 0 0 0 4 4h12" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="2" y="50" width="56" height="16" fill="' + tint + '"/>' +
      '<path d="M12 30h30M12 37h36M12 44h24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>' +
      '<text x="30" y="62" text-anchor="middle" font-size="10" font-weight="700" fill="#1b1b1b" font-family="system-ui,sans-serif">PDF</text></svg>';
  }

  /* ---------- folder view ---------- */
  var editPens = false, setOpen = false;   // settings folded: the script comes first (Mridul 1 Dec)
  function drawFolder() {
    var p = params(), s = subj(p.s), docs = allDocs(s.id), set = state.settings;
    document.title = L('Focus area · ', 'Fokusbereich · ') + s.name;
    root.innerHTML =
      '<header class="fx-head"><span class="eyebrow">' + esc(s.name) + ' · ' + L('Focus area', 'Fokusbereich') + '</span>' +
      '<h1>' + L('Focus area', 'Fokusbereich') + '</h1>' +
      '<p class="lead">' + L('Open a script or summary full screen. Everything you highlight lands in your notes, tagged #Markierungen.', 'Öffne ein Skript oder eine Zusammenfassung im Vollbild. Alles, was du markierst, landet in deinen Notizen, mit dem Tag #Markierungen.') + '</p>' +
      '<p class="fx-small">' + L('Recommended start: the script, at the page your plan names. On a slow day one page with one highlight still counts.', 'Empfohlener Start: das Skript, ab der Seite aus deinem Plan. An einem schwachen Tag zählt auch eine Seite mit einer Markierung.') + '</p>' +
      (function () { var d = docs.filter(function (x) { return x.kind === 'script'; })[0]; if (!d) return ''; var last = state.progress[key(s.id, d.id)];
        return '<p><a class="btn btn-primary" href="?s=' + s.id + '&d=' + d.id + (last && last.last != null ? '#p' + last.last : '') + '" data-open="' + d.id + '">' + (last && last.last != null ? L('Continue in the script', 'Im Skript weiterlesen') : L('Open the script', 'Skript öffnen')) + '</a></p>'; })() +
      '<nav class="fx-subjects" aria-label="' + L('Subjects', 'Fächer') + '">' + SUBJECTS.map(function (x) {
        return '<a href="?s=' + x.id + '"' + (x.id === s.id ? ' aria-current="page"' : '') + '>' + esc(x.name) + '</a>';
      }).join('') + '</nav></header>' +
      (remote ? '' : '<p class="fx-note">' + L('Not signed in: your highlights and settings stay in this browser only. Sign in to keep them in My StudyHub.', 'Nicht angemeldet: Markierungen und Einstellungen bleiben nur in diesem Browser. Melde dich an, damit sie in Mein StudyHub gespeichert werden.') +
        (window.SH && window.SH.signIn ? ' <button type="button" class="fx-link" id="fx-signin">' + L('Sign in', 'Anmelden') + '</button>' : '') + '</p>') +
      '<details class="fx-setwrap"' + (setOpen ? ' open' : '') + '><summary>' + L('Settings: highlighters, pages, timer, background', 'Einstellungen: Leuchtstifte, Seitenansicht, Timer, Hintergrund') + '</summary>' +
      '<section class="fx-settings" aria-label="' + L('Settings', 'Einstellungen') + '">' +
        '<div class="fx-set"><h2>' + L('Highlighters', 'Leuchtstifte') + '</h2><div class="fx-pens">' +
          set.pens.map(function (pn, i) {
            return editPens
              ? '<div class="fx-pen-edit"><input type="color" value="' + esc(pn.c) + '" data-pc="' + i + '" aria-label="' + L('Colour', 'Farbe') + ' ' + (i + 1) + '"><input type="text" maxlength="40" value="' + esc(pn.m) + '" data-pm="' + i + '" aria-label="' + L('Meaning', 'Bedeutung') + ' ' + (i + 1) + '">' +
                (set.pens.length > 1 ? '<button type="button" class="fx-x" data-pdel="' + i + '" aria-label="' + L('Remove', 'Entfernen') + '">×</button>' : '') + '</div>'
              : '<span class="fx-pen"><i style="background:' + esc(pn.c) + '"></i>' + esc(pn.m) + '</span>';
          }).join('') + '</div>' +
          '<div class="fx-row">' + (editPens
            ? (set.pens.length < 6 ? '<button type="button" id="fx-padd">' + L('Add a colour', 'Farbe hinzufügen') + '</button>' : '') + '<button type="button" id="fx-pdef">' + L('Back to the default', 'Standard wiederherstellen') + '</button><button type="button" class="main" id="fx-pdone">' + L('Done', 'Fertig') + '</button>'
            : '<button type="button" id="fx-pedit">' + L('Change colours and meanings', 'Farben und Bedeutung ändern') + '</button>') + '</div>' +
          '<label class="fx-switch"><input type="checkbox" id="fx-snap"' + (set.snap ? ' checked' : '') + '> ' + L('Also keep a picture of the passage, so formulas look as in the PDF', 'Auch ein Bild der Stelle speichern, damit Formeln wie im PDF aussehen') + '</label></div>' +
        '<div class="fx-set"><h2>' + L('Pages', 'Seitenansicht') + '</h2><div class="fx-radios" role="radiogroup" aria-label="' + L('How the pages run', 'Wie die Seiten verlaufen') + '">' +
          Object.keys(LAYOUTS).map(function (k) { return '<label><input type="radio" name="fx-layout" value="' + k + '"' + (set.layout === k ? ' checked' : '') + '> ' + esc(LAYOUTS[k]) + '</label>'; }).join('') + '</div>' +
          '<label class="fx-switch"><input type="checkbox" id="fx-arrows"' + (set.arrows ? ' checked' : '') + '> ' + L('Arrow keys turn the page', 'Pfeiltasten blättern um') + '</label>' +
          '<p class="fx-small">' + (set.arrows ? L('← ↑ previous page, → ↓ next page.', '← ↑ vorherige Seite, → ↓ nächste Seite.') : L('Arrow keys scroll; Page Up / Page Down turn the page.', 'Pfeiltasten scrollen; Bild ↑ / Bild ↓ blättern um.')) + '</p></div>' +
        '<div class="fx-set"><h2>' + L('Focus timer', 'Fokus-Timer') + '</h2>' +
          '<label class="fx-switch"><input type="checkbox" id="fx-timer"' + (set.timer.on ? ' checked' : '') + '> ' + L('Show the timer while reading', 'Timer beim Lesen zeigen') + '</label>' +
          '<label class="fx-sel">' + L('Rhythm', 'Rhythmus') + ' <select id="fx-tmode"' + (set.timer.on ? '' : ' disabled') + '>' + Object.keys(TIMER_MODES).map(function (k) {
            return '<option value="' + k + '"' + (set.timer.mode === k ? ' selected' : '') + '>' + TIMER_MODES[k][0] + ' / ' + TIMER_MODES[k][1] + ' min</option>';
          }).join('') + '</select></label></div>' +
        '<div class="fx-set"><h2>' + L('Background behind the page', 'Hintergrund hinter der Seite') + '</h2><div class="fx-bgs">' +
          BGS.map(function (b) { return '<button type="button" class="fx-bg' + (set.bg.toLowerCase() === b[0] ? ' on' : '') + '" data-bg="' + b[0] + '" title="' + esc(b[1]) + '" aria-label="' + esc(b[1]) + '" aria-pressed="' + (set.bg.toLowerCase() === b[0]) + '" style="background:' + b[0] + '"></button>'; }).join('') +
          '<label class="fx-bg-own" title="' + L('Own colour', 'Eigene Farbe') + '"><input type="color" id="fx-bgown" value="' + esc(set.bg) + '" aria-label="' + L('Own colour', 'Eigene Farbe') + '"></label></div>' +
          '<p class="fx-small">' + L('Default: black.', 'Standard: schwarz.') + '</p></div>' +
      '</section></details>' +
      '<section aria-label="' + L('Documents', 'Dokumente') + '"><h2 class="fx-h2">' + L('Documents', 'Dokumente') + ' <span class="fx-small">(' + docs.length + ')</span></h2>' +
      (docs.length ? '<ul class="fx-grid">' + docs.map(function (d) {
        var v = pct(s.id, d.id), last = state.progress[key(s.id, d.id)];
        return '<li><a class="fx-tile" href="?s=' + s.id + '&d=' + d.id + (last && last.last != null ? '#p' + last.last : '') + '" data-open="' + d.id + '">' + icon(d.kind) +
          '<span class="fx-name">' + esc(d.title) + '</span><span class="fx-kind">' + esc(KIND[d.kind] || '') + '</span>' +
          (!PROD && d.file ? '<span class="fx-kind">' + L('Test site: needs the ETH login and the file on this server', 'Testseite: braucht ETH-Login und die Datei auf diesem Server') + '</span>' : '') +
          '<span class="fx-bar" aria-hidden="true"><i style="width:' + (v || 0) + '%"></i></span>' +
          '<span class="fx-pct">' + (v == null ? L('not opened yet', 'noch nicht geöffnet') : v + ' % ' + L('gone through', 'durchgegangen')) + '</span></a>' +
          (d.upl ? (confirmDel === d.upl
            ? '<span class="fx-confirm">' + L('Delete this file?', 'Datei löschen?') + ' <button type="button" class="fx-x" data-updel="' + d.upl + '">' + L('Yes', 'Ja') + '</button><button type="button" class="fx-x" data-upno="1">' + L('No', 'Nein') + '</button></span>'
            : '<button type="button" class="fx-x fx-tile-del" data-upask="' + d.upl + '">' + L('Delete', 'Löschen') + '</button>') : '') + '</li>';
      }).join('') + upTile(s) + '</ul>' : (EMPTY[s.id] ? '<p class="fx-note">' + esc(EMPTY[s.id]) + '</p>' : '') + '<ul class="fx-grid">' + upTile(s) + '</ul>') +
      (upMsg ? '<p class="fx-note" role="status">' + esc(upMsg) + (upLink ? ' <a href="' + esc(upLink.href) + '" data-open="' + esc(/[?&]d=([^&#]+)/.exec(upLink.href)[1]) + '" data-s="' + esc(/[?&]s=([^&#]+)/.exec(upLink.href)[1]) + '">' + esc(upLink.label) + '</a>' : '') + '</p>' : '') +
      '<p class="fx-small">' + L('A page counts as gone through after about 20 seconds on it.', 'Eine Seite zählt als durchgegangen, wenn sie etwa 20 Sekunden offen war.') +
      ' <a href="' + BASE + (DE ? 'de/' : '') + 'account.html#my-notes">' + L('All your highlights in My StudyHub', 'Alle Markierungen in Mein StudyHub') + '</a></p></section>' +
      '<nav class="site foot"><a href="' + BASE + (DE && s.id !== 'informatik' ? 'de/' : '') + s.home + '">' + esc(s.name) + L(' home', ' Übersicht') + '</a></nav>';
    wireFolder(s);
  }
  var confirmDel = null;
  function upTile(s) {
    if (!S || !S.user) return '<li><div class="fx-tile fx-up off"><span class="fx-plus" aria-hidden="true">+</span><span class="fx-name">' + L('Your own PDF', 'Eigenes PDF') + '</span><span class="fx-kind">' + L('Sign in to upload your own documents.', 'Melde dich an, um eigene Dokumente hochzuladen.') + '</span></div></li>';
    var used = upInfo ? mb(upInfo.used) + ' / ' + mb(upInfo.limit) + ' MB' : '';
    return '<li><label class="fx-tile fx-up" id="fx-updrop"><input type="file" accept="application/pdf,.pdf" id="fx-upin" hidden><span class="fx-plus" aria-hidden="true">+</span>' +
      '<span class="fx-name">' + L('Upload your own PDF', 'Eigenes PDF hochladen') + '</span><span class="fx-kind">' + L('Only you can see it. PDF, up to 20 MB.', 'Nur du siehst es. PDF, bis 20 MB.') + '</span>' +
      (used ? '<span class="fx-pct">' + used + '</span>' : '') + '</label></li>';
  }
  function wireFolder(s) {
    var upin = document.getElementById('fx-upin'); if (upin) upin.onchange = function () { doUpload(s.id, upin.files[0]); };
    var drop = document.getElementById('fx-updrop');
    if (drop) {
      drop.ondragover = function (e) { e.preventDefault(); drop.classList.add('over'); };
      drop.ondragleave = function () { drop.classList.remove('over'); };
      drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove('over'); doUpload(s.id, e.dataTransfer.files[0]); };
    }
    root.querySelectorAll('[data-upask]').forEach(function (b) { b.onclick = function () { confirmDel = b.getAttribute('data-upask'); drawFolder(); }; });
    root.querySelectorAll('[data-upno]').forEach(function (b) { b.onclick = function () { confirmDel = null; drawFolder(); }; });
    root.querySelectorAll('[data-updel]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-updel'); confirmDel = null; delUpload(id); }; });
    var set = state.settings;
    var sw = root.querySelector('.fx-setwrap'); if (sw) sw.ontoggle = function () { setOpen = sw.open; };
    var si = document.getElementById('fx-signin'); if (si) si.onclick = function () { window.SH.signIn(); };
    function q(id) { return document.getElementById(id); }
    if (q('fx-pedit')) q('fx-pedit').onclick = function () { editPens = true; drawFolder(); };
    if (q('fx-pdone')) q('fx-pdone').onclick = function () { editPens = false; set.pens.forEach(function (p, i) { if (!p.m.trim()) p.m = L('Colour ', 'Farbe ') + (i + 1); }); saveState(true); drawFolder(); };
    if (q('fx-pdef')) q('fx-pdef').onclick = function () { set.pens = defaults().pens; saveState(); drawFolder(); };
    if (q('fx-padd')) q('fx-padd').onclick = function () { set.pens.push({ c: '#c9a0ff', m: '' }); drawFolder(); };
    root.querySelectorAll('[data-pc]').forEach(function (el) { el.oninput = function () { set.pens[+el.getAttribute('data-pc')].c = el.value; saveState(); }; });
    root.querySelectorAll('[data-pm]').forEach(function (el) { el.oninput = function () { set.pens[+el.getAttribute('data-pm')].m = el.value.slice(0, 40); saveState(); }; });
    root.querySelectorAll('[data-pdel]').forEach(function (el) { el.onclick = function () { set.pens.splice(+el.getAttribute('data-pdel'), 1); saveState(); drawFolder(); }; });
    q('fx-timer').onchange = function () { set.timer.on = this.checked; saveState(); drawFolder(); };
    q('fx-tmode').onchange = function () { set.timer.mode = this.value; saveState(); };
    root.querySelectorAll('[data-bg]').forEach(function (el) { el.onclick = function () { set.bg = el.getAttribute('data-bg'); saveState(); drawFolder(); }; });
    q('fx-bgown').onchange = function () { set.bg = this.value; saveState(); drawFolder(); };
    q('fx-snap').onchange = function () { set.snap = this.checked; saveState(); };
    q('fx-arrows').onchange = function () { set.arrows = this.checked; saveState(); drawFolder(); };
    root.querySelectorAll('input[name="fx-layout"]').forEach(function (el) { el.onchange = function () { set.layout = el.value; saveState(); }; });
    root.querySelectorAll('[data-open]').forEach(function (a) {
      a.onclick = function (e) {
        e.preventDefault();
        history.pushState({ fx: 1 }, '', a.getAttribute('href'));
        goFull();
        var os = a.getAttribute('data-s') || s.id; upMsg = ''; upLink = null;
        openReader(os, a.getAttribute('data-open'));
      };
    });
  }

  /* ---------- full screen ---------- */
  function goFull() { var el = document.documentElement; try { if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(function () {}); } catch (e) {} }
  function leaveFull() { try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); } catch (e) {} }

  /* ---------- reader ---------- */
  var R = null;   // the open reader
  function openReader(sid, did) {
    var d = docOf(sid, did); if (!d) { drawFolder(); return; }
    closeReader(true);
    var set = state.settings, k = key(sid, did);
    var box = document.createElement('div');
    box.className = 'fx-reader'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', d.title);
    box.style.setProperty('--fx-bg', set.bg);
    box.innerHTML =
      '<div class="fx-top" role="toolbar" aria-label="' + L('Reader controls', 'Leser-Steuerung') + '">' +
        '<button type="button" id="fr-close" title="Esc">← ' + L('Focus area', 'Fokusbereich') + '</button>' +
        '<span class="fx-title">' + esc(d.title) + '</span>' +
        '<span class="fx-pg"><button type="button" id="fr-prev" aria-label="' + L('Previous page', 'Vorherige Seite') + '">‹</button><input id="fr-pg" type="number" inputmode="numeric" aria-label="' + L('Page', 'Seite') + '"><span id="fr-of"></span><button type="button" id="fr-next" aria-label="' + L('Next page', 'Nächste Seite') + '">›</button></span>' +
        '<span class="fx-zoom"><button type="button" id="fr-out" aria-label="' + L('Zoom out', 'Verkleinern') + '">−</button><button type="button" id="fr-in" aria-label="' + L('Zoom in', 'Vergrössern') + '">+</button></span>' +
        '<span class="fx-undo"><button type="button" id="fr-undo" disabled title="' + L('Undo highlight (Ctrl+Z)', 'Markierung rückgängig (Strg+Z)') + '" aria-label="' + L('Undo', 'Rückgängig') + '">↶</button><button type="button" id="fr-redo" disabled title="' + L('Redo (Ctrl+Shift+Z)', 'Wiederholen (Strg+Umschalt+Z)') + '" aria-label="' + L('Redo', 'Wiederholen') + '">↷</button></span>' +
        '<span class="fx-pens-bar" role="group" aria-label="' + L('Highlighter', 'Leuchtstift') + '">' +
          '<button type="button" class="fx-penbtn" data-pen="-1" aria-pressed="true" title="' + L('Read only (no highlighter)', 'Nur lesen (kein Leuchtstift)') + '">' + L('Read', 'Lesen') + '</button>' +
          set.pens.map(function (p, i) { return '<button type="button" class="fx-penbtn" data-pen="' + i + '" aria-pressed="false" title="' + esc(p.m) + ' (' + (i + 1) + ')"><i style="background:' + esc(p.c) + '"></i><span>' + esc(p.m) + '</span></button>'; }).join('') +
        '</span>' +
        '<button type="button" id="fr-ink" aria-pressed="false" aria-controls="fr-inkbar" title="' + L('Write by hand, e.g. with a tablet pen (P)', 'Von Hand schreiben, z. B. mit dem Tablet-Stift (P)') + '">✎ ' + L('Write', 'Schreiben') + '</button>' +
        (set.timer.on ? '<button type="button" class="fx-timer" id="fr-timer" title="' + L('Start or pause the focus timer', 'Fokus-Timer starten oder pausieren') + '"></button>' : '') +
        '<button type="button" id="fr-rot" title="' + L('Rotate all pages by 90° (R)', 'Alle Seiten um 90° drehen (R)') + '" aria-label="' + L('Rotate pages by 90°', 'Seiten um 90° drehen') + '">⟳ 90°</button>' +
        '<button type="button" id="fr-full" title="' + L('Full screen', 'Vollbild') + '">⛶</button>' +
        '<button type="button" id="fr-notes" aria-expanded="false" aria-controls="fr-side">' + L('Highlights', 'Markierungen') + ' <b id="fr-n">0</b></button>' +
      '</div>' +
      '<div class="fx-top fx-inkbar" id="fr-inkbar" role="toolbar" aria-label="' + L('Handwriting', 'Handschrift') + '" hidden>' +
        '<span class="fx-inkgrp" role="group" aria-label="' + L('Pen', 'Stift') + '">' + Object.keys(INK_TOOLS).map(function (t) {
          return '<button type="button" data-inkt="' + t + '" aria-pressed="false">' + ({ f: '✒︎ ', b: '🖊︎ ', e: '⌫ ' }[t]) + '<span>' + esc(INK_TOOLS[t]) + '</span></button>';
        }).join('') + '</span>' +
        '<span class="fx-inkgrp" role="group" aria-label="' + L('Colour', 'Farbe') + '">' + INK_COLOURS.map(function (c) {
          return '<button type="button" class="fx-inkc" data-inkc="' + c[0] + '" aria-pressed="false" title="' + esc(c[1]) + '" aria-label="' + esc(c[1]) + '"><i style="background:' + c[0] + '"></i></button>';
        }).join('') + '</span>' +
        '<span class="fx-inkgrp" role="group" aria-label="' + L('Line width', 'Strichstärke') + '">' + INK_WIDTHS.map(function (w, i) {
          return '<button type="button" class="fx-inkw" data-inkw="' + i + '" aria-pressed="false" title="' + esc(w) + '" aria-label="' + esc(w) + '"><i style="height:' + (2 + 2 * i) + 'px"></i></button>';
        }).join('') + '</span>' +
        '<span class="fx-inkst" id="fr-inkst" role="status"></span>' +
      '</div>' +
      '<div class="fx-body"><div class="fx-view"><p class="fx-loading" id="fr-load">' + (d.url ? L('Opening the document…', 'Dokument wird geöffnet …') : L('Checking your login and opening the document…', 'Login wird geprüft, Dokument wird geöffnet …')) + '</p><div id="fr-vc" class="fx-vc"><div class="pdfViewer"></div></div></div>' +
      '<aside class="fx-side" id="fr-side" hidden><div class="fx-side-head"><strong>' + L('Highlights in this document', 'Markierungen in diesem Dokument') + '</strong><button type="button" id="fr-side-x" aria-label="' + L('Close', 'Schliessen') + '">×</button></div>' +
        (remote ? '' : '<p class="fx-small">' + L('Saved in this browser only (not signed in).', 'Nur in diesem Browser gespeichert (nicht angemeldet).') + '</p>') +
        '<div id="fr-list"></div><p class="fx-small">' + L('Each highlight is also a note in My StudyHub, tagged #Markierungen and with its source, e.g. #' + d.tag + '. Ctrl+Z undoes the last highlight.', 'Jede Markierung ist auch eine Notiz in Mein StudyHub, mit dem Tag #Markierungen und der Quelle, z. B. #' + d.tag + '. Strg+Z macht die letzte Markierung rückgängig.') + '</p></aside></div>';
    document.body.appendChild(box);
    document.body.classList.add('fx-open');
    R = { box: box, sid: sid, did: did, d: d, k: k, pen: -1, undo: [], redo: [], viewer: null, pages: 0, cur: 1, dwell: {}, timer: null, ink: null };
    wireReader();
    inkOpen();
    loadPdf();
  }
  function closeReader(silent) {
    if (!R) return;
    flushProgress(true); inkFlush(true);
    clearInterval(R.tick); if (R.timer) clearInterval(R.timer.iv);
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    R.box.remove(); R = null;
    document.body.classList.remove('fx-open');
    if (!silent) { leaveFull(); drawFolder(); }
  }
  function q(id) { return R && R.box.querySelector('#' + id); }
  function wireReader() {
    q('fr-close').onclick = function () { var p = params(); history.pushState(null, '', '?s=' + (p.s || R.sid)); closeReader(); };
    q('fr-full').onclick = function () { if (document.fullscreenElement) leaveFull(); else goFull(); };
    q('fr-notes').onclick = function () { toggleSide(); };
    q('fr-undo').onclick = undo; q('fr-redo').onclick = redo;
    q('fr-ink').onclick = function () { setInk(!R.inking); };
    R.box.querySelectorAll('[data-inkt]').forEach(function (b) { b.onclick = function () { state.settings.ink.t = b.getAttribute('data-inkt'); saveState(); inkUi(); }; });
    R.box.querySelectorAll('[data-inkc]').forEach(function (b) { b.onclick = function () { state.settings.ink.c = b.getAttribute('data-inkc'); if (state.settings.ink.t === 'e') state.settings.ink.t = 'f'; saveState(); inkUi(); }; });
    R.box.querySelectorAll('[data-inkw]').forEach(function (b) { b.onclick = function () { state.settings.ink.w = +b.getAttribute('data-inkw'); saveState(); inkUi(); }; });
    q('fr-rot').onclick = rotate;
    q('fr-side-x').onclick = function () { toggleSide(false); };
    R.box.querySelectorAll('[data-pen]').forEach(function (b) { b.onclick = function () { setPen(+b.getAttribute('data-pen')); }; });
    document.addEventListener('keydown', onKey);
    if (state.settings.timer.on) startTimerUI();
    drawList();
  }
  function onKey(e) {
    if (!R) return;
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (e.key === 'Escape' && !typing) { if (!q('fr-side').hidden && window.innerWidth < 760) { toggleSide(false); return; } q('fr-close').click(); return; }
    if (!typing && (e.ctrlKey || e.metaKey) && !e.altKey) {
      var k = (e.key || '').toLowerCase();
      if (k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (k === 'y') { e.preventDefault(); redo(); return; }
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    var arrows = state.settings.arrows;
    if (e.key === 'PageDown' || (arrows && (e.key === 'ArrowRight' || e.key === 'ArrowDown'))) { if (R.viewer) { R.viewer.nextPage(); e.preventDefault(); } }
    else if (e.key === 'PageUp' || (arrows && (e.key === 'ArrowLeft' || e.key === 'ArrowUp'))) { if (R.viewer) { R.viewer.previousPage(); e.preventDefault(); } }
    else if (e.key === 'h' || e.key === 'H') setPen(R.pen >= 0 ? -1 : 0);
    else if (e.key === 'n' || e.key === 'N') toggleSide();
    else if (e.key === 'r' || e.key === 'R') rotate();
    else if (e.key === 'p' || e.key === 'P') setInk(!R.inking);
    else if (/^[1-6]$/.test(e.key) && +e.key <= state.settings.pens.length) setPen(+e.key - 1);
    else if (e.key === '0') setPen(-1);
  }
  function setPen(i) {
    if (i >= 0 && R.inking) setInk(false);
    R.pen = i;
    R.box.classList.toggle('fx-marking', i >= 0);
    R.box.querySelectorAll('[data-pen]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-pen') === i)); });
    if (i >= 0) R.box.style.setProperty('--fx-pen', state.settings.pens[i].c);
  }
  function toggleSide(open) {
    var side = q('fr-side'); if (open == null) open = side.hidden;
    side.hidden = !open; q('fr-notes').setAttribute('aria-expanded', String(open));
    R.box.classList.toggle('fx-side-open', open);
    if (R.viewer) setTimeout(onResize, 50);
  }

  function loadPdf() {
    var lib = window['pdfjs-dist/build/pdf'] || window.pdfjsLib, V = window.pdfjsViewer;
    lib.GlobalWorkerOptions.workerSrc = BASE + 'assets/pdf.worker.min.js';
    var vc = q('fr-vc'), bus = new V.EventBus(), links = new V.PDFLinkService({ eventBus: bus });
    var viewer = new V.PDFViewer({ container: vc, eventBus: bus, linkService: links, textLayerMode: 1 });
    links.setViewer(viewer); R.viewer = viewer; R.bus = bus;
    var d = R.d, off = d.off || 0, input = q('fr-pg'), of = q('fr-of');
    function printedFromHash() { var m = /^#p(-?\d+)$/.exec(location.hash); return m ? parseInt(m[1], 10) : null; }
    var lay = state.settings.layout, SM = V.ScrollMode || { VERTICAL: 0, HORIZONTAL: 1, PAGE: 3 };
    R.fit = lay === 'v' ? 'page-width' : 'page-fit';
    R.box.classList.add('fx-lay-' + lay);
    bus.on('pagesinit', function () {
      try { viewer.scrollMode = lay === 'h' ? SM.HORIZONTAL : lay === 'p' ? SM.PAGE : SM.VERTICAL; } catch (e) {}
      var rot = state.progress[R.k] && state.progress[R.k].rot;
      if (rot) viewer.pagesRotation = rot;
      viewer.currentScaleValue = R.fit;
      var p = printedFromHash(), last = state.progress[R.k] && state.progress[R.k].last;
      if (p == null && last != null) p = last;
      if (p != null) viewer.currentPageNumber = Math.min(Math.max(p + off, 1), viewer.pagesCount);
      input.value = viewer.currentPageNumber - off; R.cur = viewer.currentPageNumber;
    });
    bus.on('pagechanging', function (e) {
      if (!R) return;
      R.cur = e.pageNumber; input.value = e.pageNumber - off;
      history.replaceState(history.state, '', location.pathname + location.search + '#p' + (e.pageNumber - off));
    });
    bus.on('pagerendered', function (e) { paintPage(e.pageNumber); paintInk(e.pageNumber); });
    bus.on('textlayerrendered', function (e) { paintPage(e.pageNumber); });
    q('fr-prev').onclick = function () { viewer.previousPage(); };
    q('fr-next').onclick = function () { viewer.nextPage(); };
    input.onchange = function () { var v = parseInt(input.value, 10); if (!isNaN(v)) viewer.currentPageNumber = Math.min(Math.max(v + off, 1), viewer.pagesCount); };
    q('fr-in').onclick = function () { viewer.currentScale = Math.min(viewer.currentScale * 1.2, 5); };
    q('fr-out').onclick = function () { viewer.currentScale = Math.max(viewer.currentScale / 1.2, 0.3); };
    window.addEventListener('resize', onResize);
    vc.addEventListener('mouseup', function () { setTimeout(takeSelection, 0); });
    vc.addEventListener('touchend', function () { if (!R || !R.penSeen) setTimeout(takeSelection, 250); });   // with a pen, only the pen selects
    // Palm rejection: remember when a pen is on the screen, and ignore the hand around it.
    vc.addEventListener('pointerdown', function (e) { if (R && e.pointerType === 'pen') { notePen(); R.penDown = true; R.penT = Date.now(); } }, true);
    vc.addEventListener('pointerover', function (e) { if (R && e.pointerType === 'pen') notePen(); }, true);
    vc.addEventListener('pointermove', function (e) { if (R && e.pointerType === 'pen' && R.penDown) R.penT = Date.now(); }, true);
    // on window, so a lifted pen is never missed (e.g. when the page under it was re-drawn)
    ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function (e) { if (R && e.pointerType === 'pen') { R.penDown = false; R.penT = Date.now(); } }, true); });
    // A tablet pen selects text like a mouse while a highlighter is chosen (instead of scrolling the page).
    vc.addEventListener('touchstart', function (e) {
      if (!R || !e.target.closest || !e.target.closest('.page')) return;
      var stylus = e.touches[0] && e.touches[0].touchType === 'stylus';
      if ((R.pen >= 0 && !R.inking && stylus) || (!stylus && penBusy())) e.preventDefault();   // the pen selects; a resting hand does nothing
    }, { passive: false });
    vc.addEventListener('pointerdown', penSelDown);
    vc.addEventListener('pointermove', penSelMove);
    vc.addEventListener('pointerup', penSelUp);
    vc.addEventListener('pointercancel', function (e) { if (R && R.psel && R.psel.id === e.pointerId) { R.psel = null; R.box.classList.remove('fx-pensel'); } });
    vc.addEventListener('click', onPageClick);
    var p = d.url ? lib.getDocument({ url: d.url }).promise
      : d.upl ? token().then(function (t) { return lib.getDocument({ url: '/api/upload.php?f=' + encodeURIComponent(d.upl), httpHeaders: { Authorization: 'Bearer ' + t }, disableRange: true, disableStream: true }).promise; })
      : window.SHDoc.load(lib, d.file, q('fr-vc'));
    p.then(function (doc) {
      if (!R || R.viewer !== viewer) return;
      viewer.setDocument(doc); links.setDocument(doc, null); R.doc = doc;
      var ld = q('fr-load'); if (ld) ld.remove();
      R.pages = doc.numPages; of.textContent = '/ ' + (doc.numPages - off);
      var pr = state.progress[R.k] || (state.progress[R.k] = { seen: [], n: doc.numPages });
      pr.n = doc.numPages;
      R.tick = setInterval(countDwell, 5000);
    }, function () { /* SHDoc or pdf.js already said what went wrong */ var ld = q('fr-load'); if (ld) ld.remove(); if (d.url && R) q('fr-vc').innerHTML = '<p class="fx-note" style="margin:2rem">' + L('Could not open the file.', 'Die Datei konnte nicht geöffnet werden.') + '</p>'; });
  }
  function onResize() { if (R && R.viewer && R.viewer.currentScaleValue === R.fit) R.viewer.currentScaleValue = R.fit; }

  /* ---------- reading progress ---------- */
  function countDwell() {
    if (!R || document.hidden || !R.pages) return;
    var pg = R.cur; R.dwell[pg] = (R.dwell[pg] || 0) + 5;
    var pr = state.progress[R.k];
    if (R.dwell[pg] >= 20 && pr.seen.indexOf(pg) < 0) { pr.seen.push(pg); pr.seen.sort(function (a, b) { return a - b; }); R.changed = true; }
    pr.last = pg - (R.d.off || 0);
    if ((R.flushN = (R.flushN || 0) + 1) % 6 === 0) flushProgress();
  }
  function flushProgress(now) {
    if (!R || !state.progress[R.k]) return;
    state.progress[R.k].t = new Date().toISOString();
    saveState(now);
  }

  /* ---------- highlights ---------- */
  function hls() {
    return notes.filter(function (n) { return n && n.hl && n.hl.s === R.sid && n.hl.d === R.did; })
      .sort(function (a, b) { return a.hl.p - b.hl.p || (a.hl.r[0] && b.hl.r[0] ? a.hl.r[0][1] - b.hl.r[0][1] : 0); });
  }
  function pageDiv(n) { return R.box.querySelector('.page[data-page-number="' + n + '"]'); }
  function paintPage(n) {
    if (!R) return;
    var pd = pageDiv(n); if (!pd) return;
    var layer = pd.querySelector('.fx-hl-layer');
    if (!layer) { layer = document.createElement('div'); layer.className = 'fx-hl-layer'; var tl = pd.querySelector('.textLayer'); pd.insertBefore(layer, tl || null); }
    layer.innerHTML = hls().filter(function (h) { return h.hl.p === n; }).map(function (h) {
      return h.hl.r.map(function (r) { r = toView(r); return '<i data-h="' + esc(h.id) + '" style="left:' + (r[0] * 100) + '%;top:' + (r[1] * 100) + '%;width:' + (r[2] * 100) + '%;height:' + (r[3] * 100) + '%;background:' + esc(h.hl.c) + '"></i>'; }).join('');
    }).join('');
  }
  function repaintAll() { if (!R) return; R.box.querySelectorAll('.page[data-page-number]').forEach(function (pd) { paintPage(+pd.getAttribute('data-page-number')); }); }
  function notePen() { if (!R.penSeen) { R.penSeen = true; R.box.classList.add('fx-penseen'); } }
  function penBusy() {   // the pen is on the screen, or was lifted a moment ago (a pen that sends nothing for 2 s counts as lifted)
    if (!R || !R.penSeen) return false;
    var dt = Date.now() - (R.penT || 0);
    return R.penDown ? dt < 2000 : dt < 500;
  }
  // a touch that is a hand, not a finger: the pen is on the screen (or was just now), or the contact is large
  function isPalm(e) { return e.pointerType === 'touch' && R && R.penSeen && (penBusy() || e.width > 140 || e.height > 140); }   // fingers are well under 140 px
  function caretAt(x, y) {
    if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); return r ? { node: r.startContainer, off: r.startOffset } : null; }
    if (document.caretPositionFromPoint) { var c = document.caretPositionFromPoint(x, y); return c ? { node: c.offsetNode, off: c.offset } : null; }
    return null;
  }
  function inText(c) { return c && c.node && c.node.parentNode && c.node.parentNode.closest && c.node.parentNode.closest('.textLayer'); }
  function penSelDown(e) {
    if (!R || R.pen < 0 || R.inking || e.pointerType !== 'pen' || e.button > 0) return;
    var c = caretAt(e.clientX, e.clientY); if (!inText(c)) return;
    e.preventDefault();
    try { e.target.setPointerCapture(e.pointerId); } catch (x) {}
    R.psel = { id: e.pointerId, a: c }; R.box.classList.add('fx-pensel');
    var sel = window.getSelection(); sel.removeAllRanges(); sel.setBaseAndExtent(c.node, c.off, c.node, c.off);
  }
  function penSelMove(e) {
    if (!R || !R.psel || R.psel.id !== e.pointerId) return;
    e.preventDefault();
    var c = caretAt(e.clientX, e.clientY); if (!inText(c)) return;
    try { window.getSelection().setBaseAndExtent(R.psel.a.node, R.psel.a.off, c.node, c.off); } catch (x) {}
  }
  function penSelUp(e) {
    if (!R || !R.psel || R.psel.id !== e.pointerId) return;
    R.psel = null; e.preventDefault();
    takeSelection(); R.box.classList.remove('fx-pensel');
  }
  function takeSelection() {
    if (!R || R.pen < 0) return;
    var sel = window.getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    var range = sel.getRangeAt(0), text = sel.toString().replace(/\s+/g, ' ').trim();
    if (!text || !q('fr-vc').contains(range.commonAncestorContainer)) return;
    var byPage = {};
    Array.prototype.forEach.call(range.getClientRects(), function (r) {
      if (r.width < 2 || r.height < 2) return;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, hit = null;
      R.box.querySelectorAll('.page[data-page-number]').forEach(function (pd) { var b = pd.getBoundingClientRect(); if (cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom) hit = { pd: pd, b: b }; });
      if (!hit) return;
      var n = +hit.pd.getAttribute('data-page-number'), b = hit.b;
      (byPage[n] = byPage[n] || []).push(toBase([(r.left - b.left) / b.width, (r.top - b.top) / b.height, r.width / b.width, r.height / b.height]).map(function (v) { return Math.round(v * 10000) / 10000; }));
    });
    var pagesHit = Object.keys(byPage); if (!pagesHit.length) return;
    sel.removeAllRanges();
    var pen = state.settings.pens[R.pen], off = R.d.off || 0, made = [], tag = R.d.tag || 'Fokus';
    pagesHit.forEach(function (n) {
      n = +n;
      var printed = n - off, id = nid(), rects = merge(byPage[n]);
      made.push({
        id: id, created: new Date().toISOString(), tags: ['Markierungen', tag],
        title: '#Markierungen #' + tag + ' · ' + L('p. ', 'S. ') + printed + ' · ' + pen.m,
        text: text.slice(0, 1000),
        page: 'focus.html?s=' + R.sid + '&d=' + R.did + '#p' + printed,
        hl: { s: R.sid, d: R.did, src: R.d.title, p: n, pp: printed, c: pen.c, m: pen.m, q: text.slice(0, 1000), r: rects, note: '' }
      });
    });
    // show at once, save once the pictures are stored (they keep formulas as they look in the PDF)
    made.forEach(function (m) { if (!notes.some(function (x) { return x.id === m.id; })) notes.push(m); });
    repaintAll(); drawList();
    Promise.all(made.map(function (m) { return state.settings.snap ? keepPicture(m) : null; })).then(function () {
      if (!R) return;
      record({ add: made });
      addHls(made).then(function (ok) { if (ok) toast(L('Highlighted and added to your notes.', 'Markiert und in deine Notizen übernommen.')); });
    });
  }
  /* ---------- pictures of highlighted passages ---------- */
  var snapUrls = {};
  // The passage is drawn again from the PDF at a higher resolution (sharp formulas), white background.
  function cropPage(n, rects) {
    if (!rects.length) return Promise.resolve(null);
    var x0 = 1, y0 = 1, x1 = 0, y1 = 0, lh = 0;
    rects.forEach(function (r) { x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[0] + r[2]); y1 = Math.max(y1, r[1] + r[3]); lh = Math.max(lh, r[3]); });
    // a little room for exponents, indices and fraction bars that are not part of the text layer
    var px = 0.012, py = Math.max(lh * 0.3, 0.004);
    x0 = Math.max(0, x0 - px); x1 = Math.min(1, x1 + px); y0 = Math.max(0, y0 - py); y1 = Math.min(1, y1 + py);
    if (!R || !R.doc) return Promise.resolve(cropCanvas(n, x0, y0, x1, y1));
    return R.doc.getPage(n).then(function (page) {
      var base = page.getViewport({ scale: 1, rotation: page.rotate }), wPt = (x1 - x0) * base.width, hPt = (y1 - y0) * base.height;
      var scale = Math.min(4, 1400 / wPt, 1600 / hPt), w = Math.round(wPt * scale), h = Math.round(hPt * scale);
      if (w < 4 || h < 4) return null;
      var vp = page.getViewport({ scale: scale, rotation: page.rotate, offsetX: -x0 * base.width * scale, offsetY: -y0 * base.height * scale });
      var out = document.createElement('canvas'); out.width = w; out.height = h;
      var ctx = out.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      return page.render({ canvasContext: ctx, viewport: vp, background: '#ffffff' }).promise.then(function () { return out; });
    }).catch(function () { return cropCanvas(n, x0, y0, x1, y1); });
  }
  function cropCanvas(n, x0, y0, x1, y1) {
    var pd = pageDiv(n), cv = pd && pd.querySelector('canvas'); if (!cv || !cv.width) return null;
    var v = toView([x0, y0, x1 - x0, y1 - y0]); x0 = v[0]; y0 = v[1]; x1 = v[0] + v[2]; y1 = v[1] + v[3];
    var sx = x0 * cv.width, sy = y0 * cv.height, sw = (x1 - x0) * cv.width, sh = (y1 - y0) * cv.height;
    if (sw < 4 || sh < 4) return null;
    var k = Math.min(1, 1100 / sw, 1400 / sh), out = document.createElement('canvas');
    out.width = Math.round(sw * k); out.height = Math.round(sh * k);
    var ctx = out.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, out.width, out.height);
    try { ctx.drawImage(cv, sx, sy, sw, sh, 0, 0, out.width, out.height); } catch (e) { return null; }
    return out;
  }
  function keepPicture(m) {
    return cropPage(m.hl.p, m.hl.r).then(function (c) { return c ? storePicture(m, c) : null; }, function () { return null; });
  }
  function storePicture(m, c) {
    if (!remote) {
      var url = c.toDataURL('image/jpeg', 0.82), all = lsGet('sh-focus-snaps', {});
      all[m.id] = url;
      try { localStorage.setItem('sh-focus-snaps', JSON.stringify(all)); m.hl.limg = 1; snapUrls['l' + m.id] = url; } catch (e) { /* browser storage full: keep the text only */ }
      return null;
    }
    return new Promise(function (res) { c.toBlob(res, 'image/jpeg', 0.82); }).then(function (blob) {
      if (!blob) return null;
      return upCall('POST', '?snap=1', blob).then(function (j) { m.hl.snap = j.id; snapUrls[j.id] = URL.createObjectURL(blob); }, function () { /* text only */ });
    });
  }
  function snapSrc(h, img) {
    var k = h.hl.snap || (h.hl.limg ? 'l' + h.id : null); if (!k) return;
    if (snapUrls[k]) { img.src = snapUrls[k]; img.hidden = false; return; }
    if (h.hl.limg) { var u = lsGet('sh-focus-snaps', {})[h.id]; if (u) { snapUrls[k] = u; img.src = u; img.hidden = false; } return; }
    token().then(function (t) { return t ? fetch('/api/upload.php?snap=' + encodeURIComponent(k), { headers: { Authorization: 'Bearer ' + t }, credentials: 'omit' }) : null; })
      .then(function (r) { return r && r.ok ? r.blob() : null; })
      .then(function (b) { if (b) { snapUrls[k] = URL.createObjectURL(b); img.src = snapUrls[k]; img.hidden = false; } }, function () {});
  }
  // pictures no highlight uses any more are removed (the server keeps them a day, so undo still works)
  function tidyPictures() {
    if (remote && S && S.user) {
      var keep = notes.filter(function (n) { return n && n.hl && n.hl.snap; }).map(function (n) { return n.hl.snap; });
      upCall('POST', '?snapkeep=1', JSON.stringify({ keep: keep })).catch(function () {});
    } else {
      var all = lsGet('sh-focus-snaps', null); if (!all) return;
      var ids = {}; notes.forEach(function (n) { if (n && n.hl && n.hl.limg) ids[n.id] = 1; });
      var ch = false; Object.keys(all).forEach(function (k) { if (!ids[k]) { delete all[k]; ch = true; } });
      if (ch) lsSet('sh-focus-snaps', all);
    }
  }
  /* add or remove highlights (shown at once; the saved list from the server then replaces the local copy) */
  function addHls(items) {
    items.forEach(function (m) { if (!notes.some(function (x) { return x.id === m.id; })) notes.push(m); });
    repaintAll(); drawList();
    return changeNotes(function (list) { items.forEach(function (m) { if (!list.some(function (x) { return x && x.id === m.id; })) list.push(m); }); })
      .then(function (ok) { repaintAll(); drawList(); return ok; });
  }
  function delHls(ids) {
    notes = notes.filter(function (n) { return !n || ids.indexOf(n.id) < 0; });
    repaintAll(); drawList();
    return changeNotes(function (list) { for (var i = list.length - 1; i >= 0; i--) if (list[i] && ids.indexOf(list[i].id) >= 0) list.splice(i, 1); })
      .then(function (ok) { repaintAll(); drawList(); return ok; });
  }
  /* undo / redo: Ctrl+Z (Cmd+Z), Ctrl+Shift+Z or Ctrl+Y, and the two arrow buttons */
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function record(op) { R.undo.push(copy(op)); if (R.undo.length > 100) R.undo.shift(); R.redo = []; undoUi(); }
  function undoUi() { if (!R) return; q('fr-undo').disabled = !R.undo.length; q('fr-redo').disabled = !R.redo.length; }
  function apply(op, back) {
    if (op.ink) { inkApply(op.ink, back); return; }
    var adding = back ? op.del : op.add, removing = back ? op.add : op.del;
    if (removing) delHls(removing.map(function (m) { return m.id; }));
    if (adding) addHls(copy(adding));
  }
  function undo() {
    if (!R || !R.undo.length) return;
    var op = R.undo.pop(); R.redo.push(op); apply(op, true); undoUi();
    toast(op.ink ? (op.ink.add ? L('Stroke undone.', 'Strich rückgängig gemacht.') : L('Erased ink restored.', 'Radiertes wiederhergestellt.'))
      : op.add ? L('Highlight undone.', 'Markierung rückgängig gemacht.') : L('Highlight restored.', 'Markierung wiederhergestellt.'));
  }
  function redo() {
    if (!R || !R.redo.length) return;
    var op = R.redo.pop(); R.undo.push(op); apply(op, false); undoUi();
    toast(L('Done again.', 'Wiederholt.'));
  }
  // join rects of one line (pdf.js gives one rect per text span)
  function merge(rs) {
    rs.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    var out = [];
    rs.forEach(function (r) {
      var o = out[out.length - 1];
      if (o && Math.abs(o[1] - r[1]) < 0.006 && Math.abs(o[3] - r[3]) < 0.01 && r[0] <= o[0] + o[2] + 0.02) {
        var x2 = Math.max(o[0] + o[2], r[0] + r[2]); o[0] = Math.min(o[0], r[0]); o[2] = x2 - o[0];
      } else out.push(r.slice());
    });
    return out.slice(0, 60);
  }
  /* ---------- handwriting (tablet pen, mouse or finger) ----------
     Strokes are stored per page in the page's own unrotated coordinates: pts = [x, y, pressure, ...] with x, y in
     1/10000 of the page and pressure 0–100; w is the width in 1/1000 of the page width. Signed in, every change is
     sent to our server about a second later (api/upload.php?ink) and merged there; signed out, it stays in this browser. */
  var INK_W = { f: [1.3, 2.2, 3.4], b: [0.9, 1.5, 2.4] };
  function inkKey() { return R.sid + '/' + R.did; }
  function inkLocal() { return !remote || !S || !S.user; }
  function inkOpen() {
    R.ink = { pages: {}, q: {}, timer: null, busy: false, failed: false };
    inkUi();
    if (inkLocal()) { R.ink.pages = lsGet('sh-ink:' + inkKey(), {}) || {}; repaintInk(); return; }
    token().then(function (t) { if (R) R.inkTok = t; });   // kept for the last save when the page closes
    inkPull();
  }
  function inkPull() {
    if (!R || !R.ink || inkLocal()) return;
    var ink = R.ink;
    upCall('GET', '?ink=' + encodeURIComponent(inkKey())).then(function (j) {
      if (!R || R.ink !== ink) return;
      var pages = j.pages || {};
      // changes not yet on the server stay on top of what it sent
      Object.keys(ink.q).forEach(function (p) {
        var qq = ink.q[p], list = (pages[p] || []).filter(function (s) { return !qq.del[s.id] && !qq.add[s.id]; });
        Object.keys(qq.add).forEach(function (id) { list.push(qq.add[id]); });
        pages[p] = list;
      });
      ink.pages = pages; repaintInk(); inkStatus();
    }, function () { inkStatus(L('Could not load your handwriting. Check the connection.', 'Handschrift konnte nicht geladen werden. Prüfe die Verbindung.')); });
  }
  function inkUi() {
    if (!R) return;
    var set = state.settings.ink;
    R.box.querySelectorAll('[data-inkt]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-inkt') === set.t)); });
    R.box.querySelectorAll('[data-inkc]').forEach(function (b) { b.setAttribute('aria-pressed', String(set.t !== 'e' && b.getAttribute('data-inkc') === set.c)); });
    R.box.querySelectorAll('[data-inkw]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-inkw') === set.w)); });
    R.box.classList.toggle('fx-erasing', set.t === 'e');
  }
  function setInk(on) {
    if (!R) return;
    if (on && R.pen >= 0) setPen(-1);
    R.inking = !!on;
    R.box.classList.toggle('fx-inking', R.inking);
    q('fr-ink').setAttribute('aria-pressed', String(R.inking));
    q('fr-inkbar').hidden = !R.inking;
    if (R.inking) { R.box.querySelectorAll('.page[data-page-number]').forEach(function (pd) { inkCanvas(pd); }); inkStatus(); }
  }
  function inkStatus(msg) {
    var el = q('fr-inkst'); if (!el) return;
    var ink = R.ink, n = Object.keys(ink.q).length;
    el.textContent = msg || (inkLocal() ? L('Saved in this browser (not signed in)', 'In diesem Browser gespeichert (nicht angemeldet)')
      : ink.failed ? L('Offline: will be saved when the connection is back', 'Offline: wird gespeichert, sobald die Verbindung zurück ist')
      : n || ink.busy ? L('Saving…', 'Wird gespeichert …') : L('Saved ✓', 'Gespeichert ✓'));
  }
  function inkCanvas(pd) {
    var cv = pd.querySelector('canvas.fx-ink');
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'fx-ink'; pd.appendChild(cv);
      cv.addEventListener('pointerdown', inkDown);
      cv.addEventListener('pointermove', inkMove);
      cv.addEventListener('pointerup', inkUp);
      cv.addEventListener('pointercancel', inkUp);
    }
    var dpr = window.devicePixelRatio || 1, W = pd.clientWidth, H = pd.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv._drawn = false; }
    return cv;
  }
  function paintInk(n) {
    if (!R || !R.ink) return;
    var pd = pageDiv(n); if (!pd) return;
    var strokes = R.ink.pages[n] || [];
    if (!strokes.length && !pd.querySelector('canvas.fx-ink') && !R.inking) return;
    var cv = inkCanvas(pd), ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    strokes.forEach(function (st) { drawStroke(ctx, st, cv, 0); });
  }
  function repaintInk() { if (!R) return; R.box.querySelectorAll('.page[data-page-number]').forEach(function (pd) { paintInk(+pd.getAttribute('data-page-number')); }); }
  function inkPt(cv, x, y) {   // stored (unrotated, 0–10000) -> canvas pixels
    var r = rotOf(), u = x / 10000, v = y / 10000, a = u, b = v;
    if (r === 90) { a = 1 - v; b = u; } else if (r === 180) { a = 1 - u; b = 1 - v; } else if (r === 270) { a = v; b = 1 - u; }
    return [a * cv.width, b * cv.height];
  }
  function inkUnit(cv) { return (rotOf() % 180 ? cv.height : cv.width) / 1000; }
  // draws the stroke from point index `from` on (0 = whole stroke)
  function drawStroke(ctx, st, cv, from) {
    var pts = st.pts, unit = inkUnit(cv), n = pts.length / 3;
    ctx.strokeStyle = st.c; ctx.fillStyle = st.c; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (n === 1) { var o = inkPt(cv, pts[0], pts[1]); ctx.beginPath(); ctx.arc(o[0], o[1], Math.max(st.w * unit * (st.t === 'f' ? 0.45 + pts[2] / 110 : 1) / 2, 0.6), 0, 7); ctx.fill(); return; }
    // smooth curve through the midpoints: piece k runs from mid(k-2, k-1) to mid(k-1, k) with point k-1 as control
    function P(k) { return inkPt(cv, pts[3 * k], pts[3 * k + 1]); }
    function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    for (var k = Math.max(1, from); k < n; k++) {
      var prev = P(k - 1), cur = P(k), start = k === 1 ? prev : mid(P(k - 2), prev), end = k === n - 1 ? cur : mid(prev, cur);
      var pr = (pts[3 * k - 1] + pts[3 * k + 2]) / 200;
      ctx.lineWidth = Math.max(0.6, st.t === 'f' ? st.w * unit * (0.35 + 1.1 * pr) : st.w * unit);
      ctx.beginPath(); ctx.moveTo(start[0], start[1]);
      if (k === 1) ctx.lineTo(end[0], end[1]); else ctx.quadraticCurveTo(prev[0], prev[1], end[0], end[1]);
      ctx.stroke();
    }
  }
  function inkToStore(cv, e) {   // pointer event -> stored coordinates (unrotated)
    var b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, r = rotOf(), u = x, v = y;
    if (r === 90) { u = y; v = 1 - x; } else if (r === 180) { u = 1 - x; v = 1 - y; } else if (r === 270) { u = 1 - y; v = x; }
    var p = e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.5;
    return [Math.round(u * 10000), Math.round(v * 10000), Math.round(Math.min(1, Math.max(0, p)) * 100)];
  }
  var drag = null, taps = {}, twoTap = null;
  // Tapping with two fingers switches between pen and eraser (the web cannot see the Apple Pencil's double tap).
  function tapTrack(e, kind) {
    if (e.pointerType !== 'touch') return false;
    var now = Date.now(), t = taps[e.pointerId];
    if (kind === 'down' && penBusy()) { twoTap = null; return false; }
    if (kind === 'down') for (var k in taps) if (now - taps[k].t > 1500) delete taps[k];   // forget fingers whose lift we missed
    if (kind === 'down') {
      taps[e.pointerId] = { x: e.clientX, y: e.clientY, t: now };
      var ids = Object.keys(taps);
      if (ids.length === 2 && Math.abs(taps[ids[0]].t - taps[ids[1]].t) < 300) {
        twoTap = now;
        if (drag && drag.st) { var n = drag.n; drag = null; paintInk(n); } else drag = null;   // the first finger did not mean to draw
        return true;
      }
      if (ids.length > 2) twoTap = null;
      return !!twoTap;
    }
    if (kind === 'move') { if (t && Math.abs(e.clientX - t.x) + Math.abs(e.clientY - t.y) > 24) twoTap = null; return !!twoTap; }
    delete taps[e.pointerId];
    if (twoTap && !Object.keys(taps).length) { if (now - twoTap < 500) toggleEraser(); twoTap = null; return true; }
    return !!twoTap;
  }
  function toggleEraser() {
    var set = state.settings.ink;
    if (set.t === 'e') set.t = R.lastInkT || 'f'; else { R.lastInkT = set.t; set.t = 'e'; }
    saveState(); inkUi();
    toast(set.t === 'e' ? L('Eraser', 'Radierer') : INK_TOOLS[set.t]);
  }
  function inkDown(e) {
    if (!R || !R.inking || (e.button > 0 && e.button !== 5)) return;   // 5 = the eraser end of some pens
    if (e.pointerType === 'pen') notePen();
    var cv = e.currentTarget, n = +cv.parentNode.getAttribute('data-page-number');
    e.preventDefault();
    if (isPalm(e)) return;
    if (tapTrack(e, 'down')) return;
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    if (e.pointerType === 'touch' && R.penSeen) { drag = { scroll: true, id: e.pointerId, x: e.clientX, y: e.clientY }; return; }   // with a pen around, a finger scrolls
    var set = state.settings.ink;
    if (set.t === 'e' || (e.pointerType === 'pen' && (e.buttons & 32))) { drag = { erase: true, id: e.pointerId, cv: cv, n: n, gone: [] }; inkErase(e); return; }
    var st = { id: nid() + Math.random().toString(36).slice(2, 6), t: set.t, c: set.c, w: INK_W[set.t][set.w], pts: inkToStore(cv, e) };
    drag = { id: e.pointerId, cv: cv, n: n, st: st, hx: e.clientX, hy: e.clientY, x0: e.clientX, y0: e.clientY };
    drawStroke(cv.getContext('2d'), st, cv, 0);
    holdTimer();
  }
  // Holding the pen still at the end of a stroke turns it into a straight line; moving on then moves its end.
  function holdTimer() {
    var d = drag; clearTimeout(R.holdT);
    R.holdT = setTimeout(function () {
      if (drag !== d || !d.st || d.line) return;
      if (Math.abs(d.hx - d.x0) + Math.abs(d.hy - d.y0) < 20) return;   // too short to be a line
      var p = d.st.pts, a = p.slice(0, 3), z = p.slice(p.length - 3), pr = Math.round((a[2] + z[2]) / 2);
      d.line = true; d.st.pts = [a[0], a[1], pr, z[0], z[1], pr];
      paintInk(d.n); drawStroke(d.cv.getContext('2d'), d.st, d.cv, 0);
    }, 550);
  }
  function inkMove(e) {
    if (tapTrack(e, 'move') && !drag) return;
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    if (drag.scroll) { if (penBusy()) { drag = null; return; } q('fr-vc').scrollBy(drag.x - e.clientX, drag.y - e.clientY); drag.x = e.clientX; drag.y = e.clientY; return; }
    if (drag.erase) { inkErase(e); return; }
    if (drag.line) {
      var q2 = inkToStore(drag.cv, e), lp = drag.st.pts; lp[3] = q2[0]; lp[4] = q2[1];
      paintInk(drag.n); drawStroke(drag.cv.getContext('2d'), drag.st, drag.cv, 0); return;
    }
    if (Math.abs(e.clientX - drag.hx) + Math.abs(e.clientY - drag.hy) > 6) { drag.hx = e.clientX; drag.hy = e.clientY; holdTimer(); }
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
    var st = drag.st, from = st.pts.length / 3;
    evs.forEach(function (ev) {
      var p = inkToStore(drag.cv, ev), k = st.pts.length;
      if (Math.abs(p[0] - st.pts[k - 3]) + Math.abs(p[1] - st.pts[k - 2]) < 3) return;   // skip tiny steps
      if (st.pts.length < 3 * 6000) st.pts.push(p[0], p[1], p[2]);
    });
    drawStroke(drag.cv.getContext('2d'), st, drag.cv, Math.max(1, from - 1));
  }
  function inkUp(e) {
    if (tapTrack(e, 'up') && !drag) return;
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null; clearTimeout(R.holdT);
    if (d.scroll) return;
    if (d.erase) { if (d.gone.length) record({ ink: { p: d.n, del: d.gone } }); return; }
    var list = R.ink.pages[d.n] || (R.ink.pages[d.n] = []);
    list.push(d.st);
    inkQueue(d.n, [d.st], []);
    record({ ink: { p: d.n, add: [d.st] } });
    paintInk(d.n);
  }
  function segDist(px, py, ax, ay, bx, by) {   // distance from point p to the segment a–b
    var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
    var x = ax + t * dx - px, y = ay + t * dy - py; return Math.sqrt(x * x + y * y);
  }
  function inkErase(e) {
    var d = drag, list = R.ink.pages[d.n] || [], cv = d.cv, b = cv.getBoundingClientRect(), k = cv.width / b.width;
    var x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k, r = 14 * k, hit = [], unit = inkUnit(cv);
    // points along the eraser's path since the last event, so a quick swipe does not jump over a line
    var lx = d.ex == null ? x : d.ex, ly = d.ey == null ? y : d.ey, steps = Math.max(1, Math.ceil(Math.hypot(x - lx, y - ly) / (r / 2))), probe = [];
    for (var j = 1; j <= steps; j++) probe.push([lx + (x - lx) * j / steps, ly + (y - ly) * j / steps]);
    d.ex = x; d.ey = y;
    list.forEach(function (st) {
      var pts = st.pts, n = pts.length / 3, reach = r + st.w * unit, prev = inkPt(cv, pts[0], pts[1]);
      for (var i = 0; i < n; i++) {
        var cur = i ? inkPt(cv, pts[3 * i], pts[3 * i + 1]) : prev;
        for (var m = 0; m < probe.length; m++) if (segDist(probe[m][0], probe[m][1], prev[0], prev[1], cur[0], cur[1]) < reach) { hit.push(st); return; }
        prev = cur;
      }
    });
    if (!hit.length) return;
    R.ink.pages[d.n] = list.filter(function (st) { return hit.indexOf(st) < 0; });
    d.gone = d.gone.concat(hit);
    inkQueue(d.n, [], hit.map(function (st) { return st.id; }));
    paintInk(d.n);
  }
  function inkApply(op, back) {   // undo / redo of one stroke or one erase
    var add = back ? op.del : op.add, del = back ? op.add : op.del, n = op.p;
    var list = (R.ink.pages[n] || []).filter(function (st) { return !(del || []).some(function (x) { return x.id === st.id; }); });
    (add || []).forEach(function (st) { if (!list.some(function (x) { return x.id === st.id; })) list.push(copy(st)); });
    R.ink.pages[n] = list;
    inkQueue(n, add || [], (del || []).map(function (st) { return st.id; }));
    paintInk(n);
  }
  function inkQueue(n, add, delIds) {
    var ink = R.ink;
    if (inkLocal()) {
      var keep = {}; Object.keys(ink.pages).forEach(function (p) { if (ink.pages[p] && ink.pages[p].length) keep[p] = ink.pages[p]; });
      try { localStorage.setItem('sh-ink:' + inkKey(), JSON.stringify(keep)); inkStatus(); }
      catch (x) { inkStatus(L('Browser storage is full: sign in to keep more handwriting.', 'Browser-Speicher voll: Melde dich an, um mehr Handschrift zu speichern.')); }
      return;
    }
    var qq = ink.q[n] || (ink.q[n] = { add: {}, del: {} });
    add.forEach(function (st) { qq.add[st.id] = st; delete qq.del[st.id]; });
    delIds.forEach(function (id) { if (qq.add[id]) delete qq.add[id]; qq.del[id] = 1; });
    inkStatus();
    clearTimeout(ink.timer); ink.timer = setTimeout(function () { inkFlush(); }, 1000);
  }
  function inkFlush(leaving) {
    if (!R || !R.ink || inkLocal()) return;
    var ink = R.ink, key = inkKey();
    if (ink.busy && !leaving) { clearTimeout(ink.timer); ink.timer = setTimeout(function () { inkFlush(); }, 800); return; }
    var pages = Object.keys(ink.q); if (!pages.length) return;
    var batch = ink.q; ink.q = {}; ink.busy = true;
    var send = function (t) {
      return Promise.all(pages.map(function (p) {
        var b = batch[p], body = JSON.stringify({ add: Object.keys(b.add).map(function (id) { return b.add[id]; }), del: Object.keys(b.del) });
        return fetch('/api/upload.php?ink=' + encodeURIComponent(key) + '&p=' + p, { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: body, credentials: 'omit', keepalive: !!leaving && body.length < 60000 })
          .then(function (res) { if (!res.ok) throw new Error(res.status); });
      }));
    };
    var t0 = leaving && R.inkTok ? Promise.resolve(R.inkTok) : token();
    t0.then(function (t) { if (!t) throw new Error('login'); R && (R.inkTok = t); return send(t); }).then(function () {
      ink.busy = false; ink.failed = false; if (R && R.ink === ink) inkStatus();
    }, function () {
      // put the batch back in front of newer changes and try again later
      ink.busy = false; ink.failed = true;
      pages.forEach(function (p) {
        var b = batch[p], cur = ink.q[p], qq = { add: b.add, del: b.del };
        if (cur) { Object.keys(cur.del).forEach(function (id) { delete qq.add[id]; qq.del[id] = 1; }); Object.keys(cur.add).forEach(function (id) { qq.add[id] = cur.add[id]; delete qq.del[id]; }); }
        ink.q[p] = qq;
      });
      if (R && R.ink === ink) { inkStatus(); clearTimeout(ink.timer); ink.timer = setTimeout(function () { inkFlush(); }, 8000); }
    });
  }
  document.addEventListener('visibilitychange', function () { if (!R || !R.ink) return; if (document.hidden) inkFlush(true); else if (!Object.keys(R.ink.q).length) inkPull(); });
  window.addEventListener('pagehide', function () { if (R) inkFlush(true); });
  window.addEventListener('online', function () { if (R && R.ink) inkFlush(); });

  /* ---------- rotation: highlights are kept in the page's own (unrotated) coordinates ---------- */
  function rotOf() { return R && R.viewer ? ((R.viewer.pagesRotation || 0) % 360 + 360) % 360 : 0; }
  function turn(r, deg) {   // rect [x, y, w, h] as page fractions, turned clockwise by deg
    var x = r[0], y = r[1], w = r[2], h = r[3];
    if (deg === 90) return [1 - y - h, x, h, w];
    if (deg === 180) return [1 - x - w, 1 - y - h, w, h];
    if (deg === 270) return [y, 1 - x - w, h, w];
    return [x, y, w, h];
  }
  function toView(r) { return turn(r, rotOf()); }
  function toBase(r) { return turn(r, (360 - rotOf()) % 360); }
  function rotate() {
    if (!R || !R.viewer || !R.pages) return;
    var pg = R.viewer.currentPageNumber, rot = (rotOf() + 90) % 360;
    R.viewer.pagesRotation = rot;
    R.viewer.currentScaleValue = R.fit; R.viewer.currentPageNumber = pg;
    var pr = state.progress[R.k]; if (pr) { if (rot) pr.rot = rot; else delete pr.rot; saveState(); }
    repaintAll(); repaintInk();
    toast(rot ? L('Pages turned by ', 'Seiten gedreht um ') + rot + '°.' : L('Pages upright again.', 'Seiten wieder aufrecht.'));
  }
  function onPageClick(e) {
    if (!R || R.inking) return;
    var sel = window.getSelection(); if (sel && !sel.isCollapsed) return;
    var pd = e.target.closest && e.target.closest('.page[data-page-number]'); if (!pd) return;
    var b = pd.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, n = +pd.getAttribute('data-page-number');
    var hit = hls().filter(function (h) { return h.hl.p === n && h.hl.r.some(function (r) { r = toView(r); return x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]; }); })[0];
    if (!hit) return;
    toggleSide(true);
    var card = q('fr-list').querySelector('[data-card="' + hit.id + '"]');
    if (card) { card.scrollIntoView({ block: 'nearest' }); card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); }
  }
  function drawList() {
    if (!R) return;
    var list = hls(), off = R.d.off || 0;
    q('fr-n').textContent = list.length;
    var html = '', lastP = null;
    list.forEach(function (h) {
      if (h.hl.p !== lastP) { lastP = h.hl.p; html += '<h3>' + L('Page ', 'Seite ') + (h.hl.p - off) + '</h3>'; }
      html += '<div class="fx-card" data-card="' + esc(h.id) + '" style="--c:' + esc(h.hl.c) + '"><button type="button" class="fx-quote" data-go="' + h.hl.p + '" title="' + L('Go to the passage', 'Zur Stelle springen') + '">' + ((h.hl.snap || h.hl.limg) ? '<img class="fx-snap" data-snapfor="' + esc(h.id) + '" alt="" hidden>' : '') + '<span>' + esc(h.hl.q) + '</span></button>' +
        '<div class="fx-meta"><span>' + esc(h.hl.m) + ' · #' + esc((h.tags && h.tags[1]) || R.d.tag || '') + '</span><button type="button" class="fx-x" data-del="' + esc(h.id) + '" aria-label="' + L('Delete highlight', 'Markierung löschen') + '">' + L('Delete', 'Löschen') + '</button></div>' +
        '<textarea rows="2" maxlength="1000" data-note="' + esc(h.id) + '" placeholder="' + L('Your own thought (optional)', 'Eigener Gedanke (optional)') + '">' + esc(h.hl.note || '') + '</textarea></div>';
    });
    q('fr-list').innerHTML = html || '<p class="fx-small">' + L('No highlights yet. Pick a colour above (or press H), then select text on the page.', 'Noch keine Markierungen. Wähle oben eine Farbe (oder drücke H) und ziehe dann über den Text.') + '</p>';
    q('fr-list').querySelectorAll('img[data-snapfor]').forEach(function (img) {
      var h = list.filter(function (x) { return x.id === img.getAttribute('data-snapfor'); })[0];
      if (h) { img.onload = function () { var sp = img.nextSibling; if (sp) sp.classList.add('fx-sr'); }; snapSrc(h, img); }
    });
    q('fr-list').querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { R.viewer.currentPageNumber = +b.getAttribute('data-go'); if (window.innerWidth < 760) toggleSide(false); }; });
    q('fr-list').querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-del'), h = notes.filter(function (n) { return n && n.id === id; })[0];
        if (!h) return;
        record({ del: [h] });
        delHls([id]);
        toast(L('Deleted. Ctrl+Z brings it back.', 'Gelöscht. Strg+Z holt sie zurück.'));
      };
    });
    q('fr-list').querySelectorAll('[data-note]').forEach(function (t) {
      t.onchange = function () {
        var id = t.getAttribute('data-note'), v = t.value.trim().slice(0, 1000);
        function apply(n) { if (!n || n.id !== id || !n.hl) return; n.hl.note = v; n.text = n.hl.q + (v ? '\n— ' + v : ''); }
        notes.forEach(apply);
        changeNotes(function (list) { list.forEach(apply); }).then(function (ok) { if (ok) toast(L('Saved.', 'Gespeichert.')); });
      };
    });
  }

  /* ---------- focus timer ---------- */
  function startTimerUI() {
    var mode = TIMER_MODES[state.settings.timer.mode], btn = q('fr-timer');
    R.timer = { phase: 'focus', left: mode[0] * 60, run: false, iv: null };
    function show() {
      var t = R && R.timer; if (!t) return;
      var m = Math.floor(t.left / 60), s = t.left % 60;
      btn.textContent = (t.phase === 'focus' ? L('Focus ', 'Fokus ') : L('Break ', 'Pause ')) + m + ':' + (s < 10 ? '0' : '') + s + (t.run ? '' : ' ▸');
      btn.classList.toggle('brk', t.phase !== 'focus');
    }
    btn.onclick = function () {
      var t = R.timer; t.run = !t.run;
      clearInterval(t.iv);
      if (t.run) t.iv = setInterval(function () {
        if (!R) return; t.left--;
        if (t.left <= 0) {
          t.phase = t.phase === 'focus' ? 'break' : 'focus'; t.left = (t.phase === 'focus' ? mode[0] : mode[1]) * 60;
          toast(t.phase === 'break' ? L('Time for a break: stand up, look into the distance.', 'Zeit für eine Pause: aufstehen, in die Ferne schauen.') : L('Break over. Back to the page where you stopped.', 'Pause vorbei. Weiter dort, wo du aufgehört hast.'));
        }
        show();
      }, 1000);
      show();
    };
    show();
  }

  /* ---------- start ---------- */
  window.addEventListener('popstate', function () { var p = params(); if (p.d && docOf(subj(p.s).id, p.d)) { if (!R || R.did !== p.d) openReader(subj(p.s).id, p.d); } else if (R) closeReader(); else drawFolder(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) flushProgress(true); });
  window.addEventListener('pagehide', function () { flushProgress(true); });
  root.innerHTML = '<p class="fx-small">' + L('Loading…', 'Lädt …') + '</p>';
  loadAll().then(function () {
    migrateMoved();
    var p0 = params(), mv = MOVED[p0.s + '/' + p0.d];
    if (mv) history.replaceState(null, '', '?s=' + mv[0] + '&d=' + mv[1] + location.hash);
    var p = params(), s = subj(p.s);
    if (!p.s) history.replaceState(null, '', '?s=' + s.id + location.hash);
    drawFolder();
    if (p.d && docOf(s.id, p.d)) openReader(s.id, p.d);
    setTimeout(tidyPictures, 3000);
  });
})();
