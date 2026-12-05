/* My StudyHub page: plan, notes, questions, flashcards, suggestions, design, history (progress and marks live on account.html).
   Data lives in Supabase (my_items, results, mocks, progress; every change versioned in my_versions).
   The same data is read and written by the student's own AI through the StudyHub connector. */
(function () {
  var root = document.getElementById('sh-my'); if (!root) return;
  var DE = root.getAttribute('data-lang') === 'de';
  function L(en, de) { return DE ? de : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var S = null, items = {}, drawVersion = 0;
  var accountHub = !!root.closest('.account-hub');
  var openSections = new Set();
  var lastOwner = null;
  var css = document.createElement('style');
  css.textContent = '#sh-my section{margin:2.2rem 0}#sh-my textarea,#sh-my input[type=text],#sh-my select{width:100%;box-sizing:border-box;font:inherit;padding:.5rem;border-radius:8px;border:1px solid var(--rule,#ccd);background:var(--surface,#fff);color:inherit}' +
    '#sh-my textarea{min-height:8rem}#sh-my .row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.6rem 0}#sh-my .row>*{flex:1 1 10rem}#sh-my .btns{display:flex;flex-wrap:wrap;gap:.5rem;margin:.6rem 0}' +
    '#sh-my button{font:inherit;font-size:.92rem;padding:.4rem .95rem;border-radius:999px;border:1px solid var(--accent,#5b5bd6);background:none;color:var(--accent,#5b5bd6);cursor:pointer}#sh-my button.main{background:var(--accent,#5b5bd6);color:var(--on,#fff)}' +
    '#sh-my ul.it{list-style:none;padding:0}#sh-my ul.it li{border:1px solid var(--rule,#ccd);border-radius:10px;padding:.6rem .8rem;margin:.5rem 0;background:var(--surface)}#sh-my .meta{font-size:.82rem;opacity:.75}' +
    '#sh-my .st{font-size:.88rem;opacity:.8;min-height:1.2em}#sh-my .card{border:1px solid var(--rule);border-radius:14px;padding:1.2rem;margin:.8rem 0;background:var(--surface);min-height:5rem}' +
    '#sh-my table{width:100%;border-collapse:collapse;font-size:.92rem}#sh-my td,#sh-my th{text-align:left;padding:.35rem .4rem;border-bottom:1px solid var(--rule,#ccd)}#sh-my .toc a{margin-right:.9rem;white-space:nowrap}';
  css.textContent += '#my-own-feedback .fb-inbox-list{list-style:none;margin:0;padding:0}#my-own-feedback .fb-inbox-list li+li{margin-top:.4rem}#my-own-feedback .fb-thread-choice{display:block;padding:.7rem;border:1px solid var(--design-line);border-radius:9px;color:var(--design-ink);text-decoration:none;background:var(--design-surface)}#my-own-feedback .fb-thread-choice:hover{border-color:var(--design-accent)}#my-own-feedback .fb-thread-meta{display:block;color:var(--design-muted)}#my-feedback .fb-tools{display:flex;flex-wrap:wrap;gap:.75rem;align-items:end;margin:1rem 0}#my-feedback .fb-tools label{display:flex;flex-direction:column;gap:.3rem;flex:1 1 12rem;font-weight:600}#my-feedback .fb-tools input,#my-feedback .fb-tools select{min-height:44px;width:100%;box-sizing:border-box;background:var(--design-surface);color:var(--design-ink);border:1px solid var(--design-line);border-radius:8px;padding:.5rem}#my-feedback .fb-tools button{min-height:44px}#my-feedback .fb-count{font-size:.9rem;color:var(--design-muted)}#my-feedback .fb-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1rem;align-items:start}#my-feedback #fb-list,#my-feedback #fb-detail{min-width:0;max-height:70vh;overflow:auto;border:1px solid var(--design-line);border-radius:12px;background:var(--design-surface);padding:1rem}#my-feedback .fb-inbox-list,#my-feedback .fb-messages{list-style:none;margin:0;padding:0}#my-feedback .fb-inbox-list li+li{margin-top:.4rem}#my-feedback .fb-thread-choice{display:block;width:100%;border-radius:9px;padding:.7rem;text-align:left;background:var(--design-surface);color:var(--design-ink);border:1px solid var(--design-line)}#my-feedback .fb-thread-choice:hover,#my-feedback .fb-thread-choice[aria-current=true]{background:var(--design-soft);border-color:var(--design-accent)}#my-feedback .fb-thread-top{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.4rem}#my-feedback .fb-thread-meta,#my-feedback .fb-message-meta{display:block;font-size:.83rem;color:var(--design-muted)}#my-feedback .fb-state{display:inline-block;font-size:.78rem;padding:.1rem .5rem;border-radius:999px;background:var(--design-soft);color:var(--design-ink)}#my-feedback .fb-state.fb-reply{background:var(--design-accent);color:var(--design-on-accent,#fff)}#my-feedback .fb-detail-head{display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap}#my-feedback .fb-detail-head h3{margin:0}#my-feedback .fb-messages{margin:1rem 0}#my-feedback .fb-messages li{border:1px solid var(--design-line);padding:.7rem .9rem;border-radius:9px;margin:.5rem 0;overflow-wrap:anywhere}#my-feedback .fb-messages .fb-team{background:var(--design-soft)}#my-feedback .fb-message-body{white-space:pre-wrap}#my-feedback .fb-in-reply{border-left:3px solid var(--design-accent);padding:.35rem .6rem;margin:.5rem 0;color:var(--design-muted);overflow-wrap:anywhere}#my-feedback .fb-reply-pick{min-height:44px;margin-top:.6rem}#my-feedback .fb-reply-pick[aria-pressed=true]{border-color:var(--design-accent);background:var(--design-soft)}#my-feedback .fb-reply-label{display:block;font-weight:650;margin:.8rem 0 .3rem}#my-feedback #fb-message{width:100%;box-sizing:border-box;min-height:8rem;background:var(--design-surface);color:var(--design-ink);border:1px solid var(--design-line);border-radius:8px;padding:.6rem}#my-feedback .fb-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin-top:.8rem}#my-feedback .fb-danger{width:100%;font-size:.85rem}#my-feedback .fb-danger button{margin-top:.4rem}#my-feedback button:disabled{opacity:.55;cursor:wait}@media(max-width:760px){#my-feedback .fb-layout{grid-template-columns:1fr}#my-feedback #fb-list,#my-feedback #fb-detail{max-height:none}}';
  document.head.appendChild(css);

  function status(id, t) { var e = document.getElementById(id); if (e) e.textContent = t; }
  function nid() { return Math.random().toString(36).slice(2, 10); }

  function load() {
    return S.sb.from('my_items').select('key,content,updated_at');
  }
  // Keep the existing form controls and IDs; only group them into native disclosures.
  function arrangeAccount() {
    if (!accountHub) return;
    var workspace = document.createElement('div'), settings = document.createElement('div');
    workspace.dataset.accountPanel = 'workspace';
    settings.dataset.accountPanel = 'settings';
    Array.from(root.children).forEach(function (section) {
      if (section.classList.contains('toc') || section.classList.contains('account-duplicate-intro')) {
        section.remove(); return;
      }
      var setting = ['my-design','my-history'].includes(section.id);
      (setting ? settings : workspace).appendChild(section);
      if (section.tagName !== 'SECTION' || section.id === 'my-feedback') return;
      var heading = section.querySelector(':scope > h2');
      if (!heading) return;
      var details = document.createElement('details'), summary = document.createElement('summary'), body = document.createElement('div');
      details.className = 'account-disclosure';
      summary.textContent = heading.textContent;
      heading.remove();
      if (section.id === 'my-notes') summary.textContent = L('Notes and highlights', 'Notizen und Markierungen');
      if (section.id === 'my-cards') summary.textContent = L('Personal flashcards', 'Eigene Lernkarten');
      if (section.id === 'my-design') summary.textContent = L('Advanced appearance settings', 'Erweiterte Darstellung');
      if (section.id === 'my-history') summary.textContent = L('Version history and recovery', 'Versionsverlauf und Wiederherstellung');
      if (section.id === 'my-plan') summary.textContent = L('Notes on your study plan', 'Notizen zu deinem Lernplan');
      if (section.id === 'my-memory') summary.textContent = L('AI memory and preferences', 'KI-Gedächtnis und Präferenzen');
      var count = ({'my-notes':'notes','my-questions':'questions','my-cards':'flashcards'})[section.id];
      if (count && Array.isArray(items[count])) {
        var n = count === 'questions' ? items[count].filter(function(x){return x.status !== 'answered';}).length :
          count === 'flashcards' ? items[count].filter(due).length : items[count].length;
        summary.textContent += ' (' + n + (count === 'flashcards' ? L(' due',' fällig') : count === 'questions' ? L(' open',' offen') : '') + ')';
      }
      details.open = openSections.has(section.id);
      Array.from(section.childNodes).forEach(function (node) { body.appendChild(node); });
      details.append(summary,body); section.appendChild(details);
      details.addEventListener('toggle',function(){if(details.open) openSections.add(section.id); else openSections.delete(section.id);});
    });
    root.replaceChildren(workspace,settings);
    root.querySelectorAll('input[type=text],textarea,select').forEach(function (control) {
      if (control.labels && control.labels.length) return;
      var names = {'my-plan-t':L('Notes on the plan','Notizen zum Plan'),'my-hk':L('Type of saved record','Art des gespeicherten Eintrags'),'my-hk2':L('Specific record (optional)','Bestimmter Eintrag (optional)'),'my-sugf':L('Suggestion status','Status des Vorschlags')};
      var name = names[control.id] || control.getAttribute('placeholder');
      if (!name) return;
      var label = document.createElement('label'), caption = document.createElement('span');
      label.className = 'account-input-label'; caption.textContent = name;
      control.before(label); label.append(caption,control);
    });
    root.querySelectorAll('[data-q]').forEach(function (control) { control.setAttribute('aria-label',L('Mark question as answered','Frage als beantwortet markieren')); });
    root.querySelectorAll('.st').forEach(function (message) { message.setAttribute('role','status'); });
    root.querySelectorAll('[data-add]').forEach(function (button) {
      var key = button.getAttribute('data-add');
      button.textContent = ({notes:L('Add note','Notiz hinzufügen'),questions:L('Add question','Frage hinzufügen'),memory:L('Save preference','Präferenz speichern')})[key] || button.textContent;
    });
    root.dispatchEvent(new Event('sh-account-content',{bubbles:true}));
  }
  function workspaceError() {
    root.innerHTML = '<div data-account-panel="workspace"><p role="alert">' + L('Your learning materials could not be loaded. Try again when you are online.','Deine Lernmaterialien konnten nicht geladen werden. Versuche es online erneut.') + '</p><button type="button" class="main" id="my-retry">' + L('Try again','Erneut versuchen') + '</button></div>';
    root.querySelector('#my-retry').onclick = draw;
    root.dispatchEvent(new Event('sh-account-content',{bubbles:true}));
  }
  function put(key, content, st) {
    items[key] = content;
    return S.sb.from('my_items').upsert({ user_id: S.user.id, key: key, content: content, source: 'site', updated_at: new Date().toISOString() })
      .then(function (r) { status(st, r.error ? L('Could not save: ', 'Speichern fehlgeschlagen: ') + r.error.message : L('Saved. ', 'Gespeichert. ') + new Date().toLocaleTimeString()); return r; });
  }
  function undo(key, st) {
    return S.sb.from('my_versions').select('id').eq('key', key).order('id', { ascending: false }).limit(2).then(function (r) {
      var v = r.data || []; if (v.length < 2) { status(st, L('Nothing to undo.', 'Nichts rückgängig zu machen.')); return; }
      return S.sb.rpc('my_restore_version', { p_id: v[1].id }).then(function (x) { if (x.error) status(st, x.error.message); else draw(); });
    });
  }

  function draw() {
    if (!S || !S.user) return drawGuest();
    var version = ++drawVersion, owner = S.user.id;
    load().then(function (result) {
      if (version !== drawVersion || !S.user || S.user.id !== owner) return;
      if (result.error) return workspaceError();
      items = {}; (result.data || []).forEach(function (x) { items[x.key] = x.content; });
      root.innerHTML =
        '<p class="toc"><a href="#my-plan">' + L('Plan', 'Plan') + '</a><a href="#my-notes">' + L('Notes', 'Notizen') + '</a><a href="#my-questions">' + L('Questions', 'Fragen') + '</a><a href="#my-cards">' + L('Flashcards', 'Lernkarten') + '</a><a href="' + (DE ? 'account.html' : '#done') + '">' + L('Progress', 'Fortschritt') + '</a><a href="#my-suggestions">' + L('Suggestions', 'Vorschläge') + '</a><a href="#my-design">' + L('Design', 'Design') + '</a><a href="#my-history">' + L('History', 'Verlauf') + '</a></p>' +
        '<div class="box account-duplicate-intro"><strong>' + L('What should I do today?', 'Was mache ich heute?') + '</strong> ' + L('Ask your own AI this question once the ', 'Frag das deine eigene KI, sobald der ') + '<a href="connect.html">' + L('connector', 'Connector') + '</a>' + L(' is added. It looks at your progress, marks and mistakes and suggests at most three small tasks.', ' eingerichtet ist. Sie schaut auf Fortschritt, Resultate und Fehler und schlägt höchstens drei kleine Aufgaben vor.') + '</div>' +
        secPlan() + secList('notes', L('Notes', 'Notizen'), L('Anything you want to keep: a trick, a summary, a reminder.', 'Alles, was du behalten willst: ein Trick, eine Zusammenfassung, eine Erinnerung.')) +
        secList('questions', L('Questions', 'Fragen'), L('Questions to ask in the exercise class, the forum or your AI. Tick them off when answered.', 'Fragen für die Übungsstunde, das Forum oder deine KI. Abhaken, wenn beantwortet.')) +
        secCards() + secList('memory', L('What your AI remembers', 'Was deine KI sich merkt'), L('Preferences and decisions your AI keeps across chats when you use the ', 'Vorlieben und Entscheidungen, die sich deine KI über Chats hinweg merkt, wenn du den ') + '<a href="connect.html">' + L('connector', 'Connector') + '</a>' + L('. Add your own or remove any entry; your AI follows what is here.', ' nutzt. Füge eigene hinzu oder entferne Einträge; deine KI hält sich daran.')) + '<section id="my-suggestions"><h2>' + L('Your suggestions', 'Deine Vorschläge') + '</h2><div id="my-sug">' + L('Loading…', 'Wird geladen …') + '</div></section><section id="my-own-feedback"><h2>' + L('Your feedback conversations', 'Deine Feedback-Gespräche') + '</h2><div id="my-own-fb">' + L('Loading…', 'Wird geladen …') + '</div></section><section id="my-feedback" hidden></section>' + secDesign() + secHistory();
      arrangeAccount();
      wire(); sug(); fbMine(); snaps();
    }).catch(function () { if (version === drawVersion && S.user && S.user.id === owner) workspaceError(); });
  }
  // Highlights from the Focus area can carry a picture of the passage (formulas as in the PDF), kept on our server.
  function snaps() {
    var imgs = root.querySelectorAll('img[data-snap]'); if (!imgs.length) return;
    S.sb.auth.getSession().then(function (r) {
      var t = r && r.data && r.data.session && r.data.session.access_token; if (!t) return;
      imgs.forEach(function (img) {
        fetch('/api/upload.php?snap=' + img.getAttribute('data-snap'), { headers: { Authorization: 'Bearer ' + t }, credentials: 'omit' })
          .then(function (res) { return res.ok ? res.blob() : null; })
          .then(function (b) { if (b) { img.src = URL.createObjectURL(b); img.hidden = false; } }, function () {});
      });
    });
  }
  function drawGuest() {
    ++drawVersion; items = {};
    root.innerHTML = '<div class="box"><p><strong>' + L('Sign in', 'Melde dich an') + '</strong> ' + L('(free, SWITCH edu-ID) to keep your plan, notes and flashcards here and let your own AI use them.', '(gratis, SWITCH edu-ID), um Plan, Notizen und Lernkarten hier zu behalten und deine eigene KI damit arbeiten zu lassen.') + '</p>' +
      '<p><button class="main" id="my-signin">' + L('Sign in', 'Anmelden') + '</button></p></div>' +
      '<p class="account-duplicate-intro">' + L('Your design below also works without signing in (saved in this browser only).', 'Dein Design unten funktioniert auch ohne Anmeldung (nur in diesem Browser gespeichert).') + '</p>' + secDesign();
    arrangeAccount();
    document.getElementById('my-signin').onclick = function () { window.SH && window.SH.signIn(); };
    wireDesign();
  }

  // ---------- plan ----------
  function secPlan() {
    return '<section id="my-plan"><h2>' + L('Plan', 'Plan') + '</h2><p>' + L('Your day-by-day plan lives in the ', 'Dein Plan Tag für Tag ist im ') + '<a href="' + (DE ? '../' : '') + 'plan.html">' + L('study planner', 'Lernplaner') + '</a>' + L(', and your AI follows it. Below: your own notes on the plan.', ', und deine KI folgt ihm. Hier unten: deine eigenen Notizen zum Plan.') + '</p>' +
      '<textarea id="my-plan-t">' + esc((items.plan || {}).text || '') + '</textarea><div class="btns"><button class="main" id="my-plan-s">' + L('Save', 'Speichern') + '</button><button id="my-plan-u">' + L('Undo last change', 'Letzte Änderung rückgängig') + '</button></div><p class="st" id="my-plan-st"></p></section>';
  }
  // ---------- notes, questions ----------
  function secList(key, title, intro) {
    var list = items[key] || [];
    return '<section id="my-' + key + '"><h2>' + title + '</h2><p>' + intro + '</p><ul class="it">' +
      list.map(function (x) {
        return '<li><div>' + (key === 'questions' ? '<label><input type="checkbox" data-q="' + esc(x.id) + '"' + (x.status === 'answered' ? ' checked' : '') + '> </label>' : '') + (x.title ? '<strong>' + esc(x.title) + '</strong><br>' : '') + esc(x.text).replace(/\n/g, '<br>') +
          (x.hl && x.hl.snap && /^[a-f0-9]{16}$/.test(x.hl.snap) ? '<img class="my-snap" data-snap="' + x.hl.snap + '" alt="' + L('Picture of the highlighted passage', 'Bild der markierten Stelle') + '" hidden style="display:block;max-width:100%;margin:.4rem 0;background:#fff;border-radius:4px">' : '') +
          (x.answer ? '<br><em>' + esc(x.answer) + '</em>' : '') + '</div><div class="meta">' + (x.page ? esc(x.page) + ' · ' : '') + (x.created ? new Date(x.created).toLocaleDateString() : '') + ' · <button data-del="' + key + ':' + esc(x.id) + '">' + L('Remove', 'Entfernen') + '</button></div></li>';
      }).join('') + '</ul>' + (list.length ? '' : '<p class="meta">' + (key === 'notes' ? L('No notes yet. Add one below.','Noch keine Notizen. Füge unten eine hinzu.') : key === 'questions' ? L('No open questions yet. Add a question below.','Noch keine Fragen. Füge unten eine hinzu.') : L('No preferences saved yet.','Noch keine Präferenzen gespeichert.')) + '</p>') +
      '<div class="row"><input type="text" id="my-' + key + '-in" placeholder="' + (key === 'notes' ? L('New note', 'Neue Notiz') : key === 'memory' ? L('Something your AI should remember, e.g. “hints before formulas”', 'Etwas, das sich deine KI merken soll, z. B. „Hinweise vor Formeln“') : L('New question', 'Neue Frage')) + '">' + (key === 'memory' ? '' : '<input type="text" id="my-' + key + '-pg" placeholder="' + L('Lesson (optional), e.g. lesson-08', 'Lektion (optional), z. B. lesson-08') + '" style="flex:0 1 14rem">') + '</div>' +
      '<div class="btns"><button class="main" data-add="' + key + '">' + L('Add', 'Hinzufügen') + '</button><button data-undo="' + key + '">' + L('Undo last change', 'Letzte Änderung rückgängig') + '</button></div><p class="st" id="my-' + key + '-st"></p></section>';
  }
  // ---------- flashcards ----------
  function due(c) { return !c.due || Date.parse(c.due) <= Date.now(); }
  function secCards() {
    var list = items.flashcards || [], n = list.filter(due).length;
    return '<section id="my-cards"><h2>' + L('Your flashcards', 'Deine Lernkarten') + '</h2><p>' + L('Your own cards, next to the site’s ', 'Deine eigenen Karten, neben den ') + '<a href="' + (DE ? '../' : '') + 'FlashcardsAnalysis_designspace/Analysis_Lerplatform/index.html?lang=' + (DE ? 'de' : 'en') + '">' + L('flashcards', 'Lernkarten der Seite') + '</a>. ' + L('Your AI can make them from your mistakes. ', 'Deine KI kann sie aus deinen Fehlern machen. ') + '<strong>' + n + '</strong> ' + L('of', 'von') + ' ' + list.length + ' ' + L('due today.', 'heute fällig.') + '</p>' +
      '<div class="btns"><button class="main" id="my-study"' + (n ? '' : ' disabled') + '>' + L('Study due cards', 'Fällige Karten lernen') + '</button></div><div id="my-studybox"></div>' +
      '<details><summary>' + L('All cards and new card', 'Alle Karten und neue Karte') + '</summary><ul class="it">' + list.map(function (c) { return '<li><strong>' + esc(c.front) + '</strong><br>' + esc(c.back) + '<div class="meta">' + (c.topic ? esc(c.topic) + ' · ' : '') + L('box ', 'Fach ') + (c.box || 0) + ' · <button data-del="flashcards:' + esc(c.id) + '">' + L('Remove', 'Entfernen') + '</button></div></li>'; }).join('') + '</ul>' +
      '<div class="row"><input type="text" id="my-fc-f" placeholder="' + L('Front (question)', 'Vorderseite (Frage)') + '"><input type="text" id="my-fc-b" placeholder="' + L('Back (answer)', 'Rückseite (Antwort)') + '"></div><div class="btns"><button class="main" id="my-fc-add">' + L('Add card', 'Karte hinzufügen') + '</button><button data-undo="flashcards">' + L('Undo last change', 'Letzte Änderung rückgängig') + '</button></div><p class="st" id="my-flashcards-st"></p></details></section>';
  }
  function study() {
    var list = items.flashcards || [], q = list.filter(due), i = 0, box = document.getElementById('my-studybox');
    function show() {
      if (i >= q.length) { box.innerHTML = '<div class="card">' + L('Done for today. 🌱', 'Für heute fertig. 🌱') + '</div>'; put('flashcards', list, 'my-flashcards-st'); return; }
      var c = q[i];
      box.innerHTML = '<div class="card"><p class="meta">' + (i + 1) + ' / ' + q.length + '</p><p><strong>' + esc(c.front) + '</strong></p><div id="my-back" hidden><hr><p>' + esc(c.back) + '</p></div></div>' +
        '<div class="btns"><button id="my-rev" class="main">' + L('Show answer', 'Antwort zeigen') + '</button><button id="my-ok" hidden>' + L('Knew it', 'Gewusst') + '</button><button id="my-no" hidden>' + L('Not yet', 'Noch nicht') + '</button></div>';
      document.getElementById('my-rev').onclick = function () { document.getElementById('my-back').hidden = false; this.hidden = true; document.getElementById('my-ok').hidden = false; document.getElementById('my-no').hidden = false; };
      document.getElementById('my-ok').onclick = function () { c.box = Math.min((c.box || 0) + 1, 5); c.due = new Date(Date.now() + [1, 2, 4, 7, 14, 30][c.box] * 864e5).toISOString(); i++; show(); };
      document.getElementById('my-no').onclick = function () { c.box = 0; c.due = new Date().toISOString(); q.push(c); i++; show(); };
    }
    show();
  }
  // ---------- suggestions (curated data pool; suggest.js files them) ----------
  var SUGST = { 'new': L('waiting for review', 'wartet auf Prüfung'), accepted: L('accepted, coming in the next update', 'angenommen, kommt mit dem nächsten Update'), rejected: L('not taken', 'nicht übernommen'), done: L('live on the site', 'auf der Seite umgesetzt') };
  var KIND = { mistake: L('Mistake', 'Fehler'), unclear: L('Unclear', 'Unklar'), addition: L('Addition', 'Ergänzung'), other: L('Other', 'Anderes') };
  function sugItem(x, admin) {
    return '<li><div class="meta">' + esc(KIND[x.kind] || x.kind) + ' · <a href="' + esc(x.page) + '.html">' + esc(x.page) + '</a>' + (x.section ? ' · ' + esc(x.section) : '') + ' · ' + new Date(x.created_at).toLocaleDateString() + (admin ? ' · ' + esc(x.author) : '') + '</div>' +
      (x.quote ? '<div class="meta">“' + esc(x.quote) + '”</div>' : '') + '<div>' + esc(x.body) + '</div>' + (x.reason ? '<div class="meta">' + L('Why: ', 'Warum: ') + esc(x.reason) + '</div>' : '') +
      '<div class="meta"><strong>' + esc(SUGST[x.status] || x.status) + '</strong>' + (x.review_note ? ' · ' + esc(x.review_note) : '') + '</div>' +
      (admin ? '<div class="btns"><input type="text" placeholder="' + L('Note (optional)', 'Notiz (optional)') + '" data-sn="' + x.id + '" value="' + esc(x.review_note || '') + '">' +
        ['accepted', 'rejected', 'done', 'new'].map(function (st) { return '<button data-sset="' + x.id + ':' + st + '">' + esc({ accepted: L('Accept', 'Annehmen'), rejected: L('Reject', 'Ablehnen'), done: L('Mark live', 'Als umgesetzt'), 'new': L('Back to new', 'Zurück auf neu') }[st]) + '</button>'; }).join('') + '</div>'
        : (x.status === 'new' ? '<div class="btns"><button data-sdel="' + x.id + '">' + L('Withdraw', 'Zurückziehen') + '</button></div>' : '')) + '</li>';
  }
  function sug() {
    var el = document.getElementById('my-sug'); if (!el) return;
    Promise.all([S.sb.from('suggestions').select('id,page,section,quote,kind,body,reason,status,review_note,created_at').order('created_at', { ascending: false }).limit(100), S.sb.rpc('is_admin')]).then(function (r) {
      var mine = r[0].data || [], admin = !!(r[1] && r[1].data);
      el.innerHTML = '<p>' + L('On every lesson, Serie and Toolbox page there is a box “Suggest a fix or addition”. What you send appears here with its status.', 'Auf jeder Lektions-, Serien- und Werkzeugkasten-Seite gibt es das Feld „Korrektur oder Ergänzung vorschlagen“. Was du sendest, erscheint hier mit seinem Stand.') + '</p>' +
        (mine.length ? '<ul class="it">' + mine.map(function (x) { return sugItem(x, false); }).join('') + '</ul>' : '<p class="meta">' + L('None yet.', 'Noch keine.') + '</p>') +
        (admin ? '<h3>' + L('Review (only you see this)', 'Prüfen (nur du siehst das)') + '</h3><div class="row"><select id="my-sugf"><option value="new">' + L('Waiting', 'Wartend') + '</option><option value="accepted">' + L('Accepted', 'Angenommen') + '</option><option value="">' + L('All', 'Alle') + '</option></select></div><div id="my-sugadm"></div><p class="st" id="my-sug-st"></p>' : '');
      el.querySelectorAll('[data-sdel]').forEach(function (b) { b.onclick = function () { S.sb.from('suggestions').delete().eq('id', Number(b.getAttribute('data-sdel'))).then(sug); }; });
      if (admin) { document.getElementById('my-sugf').onchange = sugAdmin; sugAdmin(); fbInbox(); }
      else if (location.hash === '#my-feedback') fbNoAccess();
    });
  }
  function sugAdmin() {
    var f = document.getElementById('my-sugf').value || null, el = document.getElementById('my-sugadm');
    S.sb.rpc('suggestions_admin_list', { p_status: f }).then(function (r) {
      var v = r.data || [];
      el.innerHTML = r.error ? '<p class="meta">' + esc(r.error.message) + '</p>' : v.length ? '<ul class="it">' + v.map(function (x) { return sugItem(x, true); }).join('') + '</ul>' : '<p class="meta">' + L('Nothing here.', 'Nichts da.') + '</p>';
      el.querySelectorAll('[data-sset]').forEach(function (b) {
        b.onclick = function () { var p = b.getAttribute('data-sset').split(':'), n = el.querySelector('[data-sn="' + p[0] + '"]');
          S.sb.rpc('suggestions_admin_set', { p_id: Number(p[0]), p_status: p[1], p_note: n && n.value.trim() || null }).then(function (x) { status('my-sug-st', x.error ? x.error.message : L('Saved.', 'Gespeichert.')); sugAdmin(); }); };
      });
    });
  }
  // ---------- feedback inbox (team only): anonymous conversations from the feedback form ----------
  var fbRows = [], fbSelected = 0;
  function fbDate(value) {
    var date = new Date(value);
    return isNaN(date.getTime()) ? '' : date.toLocaleString(DE ? 'de-CH' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  }
  function fbMine() {
    var el = document.getElementById('my-own-fb'); if (!el || !S.user) return;
    var owner = S.user.id;
    S.sb.rpc('feedback_my_list', {}).then(function (r) {
      if (!S.user || S.user.id !== owner || !document.getElementById('my-own-fb')) return;
      if (r.error) { el.textContent = L('Could not load your conversations. Please try again.', 'Deine Gespräche konnten nicht geladen werden. Versuche es erneut.'); return; }
      var rows = r.data || [], prefix = DE ? '../feedback-chat.html?lang=de#' : 'feedback-chat.html#';
      el.innerHTML = rows.length ? '<ul class="fb-inbox-list">' + rows.map(function (x) {
        return '<li><a class="fb-thread-choice" href="' + prefix + encodeURIComponent(x.token) + '"><strong>#' + x.id + ' · ' + esc(x.kind || L('Feedback', 'Rückmeldung')) + '</strong><span class="fb-thread-meta">' +
          fbDate(x.updated_at) + ' · ' + (x.last_from === 'team' ? L('Team replied', 'Team hat geantwortet') : L('Your message sent', 'Deine Nachricht gesendet')) + '</span></a></li>';
      }).join('') + '</ul>' : '<p class="meta">' + L('No feedback sent yet.', 'Noch kein Feedback gesendet.') + '</p>';
      el.innerHTML += '<p><a href="' + (DE ? 'feedback.html' : 'feedback.html') + '">' + L('Send new feedback', 'Neues Feedback senden') + '</a></p>';
    }).catch(function () { if (S.user && S.user.id === owner) el.textContent = L('Could not load.', 'Laden fehlgeschlagen.'); });
  }
  function fbState(row) {
    if (row.status === 'done') return L('Done', 'Erledigt');
    return row.last_from === 'student' ? L('Needs reply', 'Antwort nötig') : L('Waiting for student', 'Warte auf Rückmeldung');
  }
  function fbInbox() {
    var sec = document.getElementById('my-feedback'); if (!sec) return;
    sec.hidden = false;
    sec.innerHTML = '<h2>' + L('Manage feedback', 'Feedback bearbeiten') + '</h2>' +
      '<p>' + L('Choose a feedback conversation, then select the student message you want to answer. You can see earlier team replies in the same conversation. If the student gave an e-mail address, they receive a notification.', 'Wähle ein Feedback-Gespräch und dann die einzelne Nachricht, auf die du antworten willst. Bisherige Teamantworten stehen im Verlauf. Mit E-Mail-Adresse erhält die Person eine Benachrichtigung.') + '</p>' +
      '<div class="fb-tools"><label>' + L('Show', 'Anzeigen') + '<select id="fb-f"><option value="reply">' + L('Needs reply', 'Antwort nötig') + '</option><option value="open">' + L('All open', 'Alle offenen') + '</option><option value="done">' + L('Done', 'Erledigt') + '</option><option value="all">' + L('All', 'Alle') + '</option></select></label>' +
      '<label>' + L('Search (number, type or page)', 'Suchen (Nr., Art oder Seite)') + '<input id="fb-q" type="search" autocomplete="off" placeholder="' + L('e.g. Analysis or 123', 'z. B. Analysis oder 123') + '"></label><button type="button" id="fb-refresh">' + L('Refresh', 'Aktualisieren') + '</button></div>' +
      '<p class="fb-count" id="fb-count" aria-live="polite"></p><div class="fb-layout"><div id="fb-list" aria-label="' + L('Feedback messages', 'Rückmeldungen') + '"></div><div id="fb-detail" aria-live="polite"><p class="meta">' + L('Select one feedback conversation on the left, then choose a student message to answer.', 'Wähle links ein Feedback-Gespräch und danach die Nachricht, auf die du antworten willst.') + '</p></div></div><p class="st" id="fb-st" role="status" aria-live="polite"></p>';
    document.getElementById('fb-f').onchange = fbRenderList;
    document.getElementById('fb-q').oninput = fbRenderList;
    document.getElementById('fb-refresh').onclick = function () { fbList(fbSelected); };
    // Links from team e-mails open the requested thread, including closed threads.
    var want = Number(new URLSearchParams(location.search).get('fb')) || 0;
    if (want) document.getElementById('fb-f').value = 'all';
    fbList(want);
    if (location.hash === '#my-feedback') setTimeout(function () { sec.scrollIntoView(); }, 300);
  }
  function fbNoAccess() {
    var sec = document.getElementById('my-feedback'); if (!sec) return;
    sec.hidden = false;
    sec.innerHTML = '<h2>' + L('Feedback inbox', 'Feedback-Eingang') + '</h2><p class="meta">' +
      L('The inbox is only available to team accounts. Ask the site owner to add this account to the team.', 'Der Eingang ist nur für Team-Konten sichtbar. Bitte den Seiteninhaber, dieses Konto ins Team aufzunehmen.') + '</p>';
    setTimeout(function () { sec.scrollIntoView(); }, 300);
  }
  function fbRenderList() {
    var el = document.getElementById('fb-list'); if (!el) return;
    var filter = document.getElementById('fb-f').value, query = document.getElementById('fb-q').value.trim().toLocaleLowerCase();
    var rows = fbRows.filter(function (x) {
      var state = filter === 'all' || (filter === 'reply' ? x.status === 'open' && x.last_from === 'student' : x.status === filter);
      return state && (!query || [x.id, x.kind, x.page, x.lang].join(' ').toLocaleLowerCase().includes(query));
    });
    document.getElementById('fb-count').textContent = rows.length + ' ' + L('of', 'von') + ' ' + fbRows.length + ' ' + L('conversations shown', 'Gesprächen angezeigt') +
      ' · ' + fbRows.filter(function (x) { return x.status === 'open' && x.last_from === 'student'; }).length + ' ' + L('need a reply', 'brauchen eine Antwort');
    el.innerHTML = rows.length ? '<ul class="fb-inbox-list">' + rows.map(function (x) {
      return '<li><button type="button" class="fb-thread-choice" data-fbo="' + x.id + '"' + (x.id === fbSelected ? ' aria-current="true"' : '') + '>' +
        '<span class="fb-thread-top"><strong>#' + x.id + ' · ' + esc(x.kind || L('Feedback', 'Rückmeldung')) + '</strong><span class="fb-state ' + (x.status === 'done' ? 'fb-done' : x.last_from === 'student' ? 'fb-reply' : '') + '">' + fbState(x) + '</span></span>' +
        '<span class="fb-thread-meta">' + (x.author_name ? esc(x.author_name) : L('Anonymous', 'Anonym')) + ' · ' + (x.page ? esc(x.page) + ' · ' : '') + fbDate(x.updated_at) + ' · ' + x.n + ' ' + L('messages', 'Nachrichten') + '</span></button></li>';
    }).join('') + '</ul>' : '<p class="meta">' + L('No matching feedback.', 'Keine passenden Rückmeldungen.') + '</p>';
    el.querySelectorAll('[data-fbo]').forEach(function (b) { b.onclick = function () { fbOpen(Number(b.getAttribute('data-fbo'))); if (window.innerWidth <= 760) document.getElementById('fb-detail').scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
  }
  function fbList(want) {
    var el = document.getElementById('fb-list'); if (!el) return;
    if (!fbRows.length) status('fb-st', L('Loading feedback…', 'Rückmeldungen werden geladen …'));
    S.sb.rpc('feedback_admin_list', { p_status: null }).then(function (r) {
      if (r.error) { status('fb-st', r.error.message); el.textContent = L('Could not load. Please try again.', 'Laden fehlgeschlagen. Bitte erneut versuchen.'); return; }
      fbRows = r.data || [];
      if (document.getElementById('fb-st').textContent === L('Loading feedback…', 'Rückmeldungen werden geladen …')) status('fb-st', '');
      if (want && !fbRows.some(function (x) { return x.id === want; })) {
        fbSelected = 0;
        document.getElementById('fb-detail').innerHTML = '<p class="meta">' + L('This conversation was not found or has been deleted.', 'Dieses Gespräch wurde nicht gefunden oder gelöscht.') + '</p>';
      } else if (want) fbOpen(want);
      fbRenderList();
    }).catch(function () { status('fb-st', L('Could not load. Please try again.', 'Laden fehlgeschlagen. Bitte erneut versuchen.')); });
  }
  function fbOpen(id) {
    var detail = document.getElementById('fb-detail'); if (!detail) return;
    fbSelected = id;
    fbRenderList();
    detail.innerHTML = '<p class="meta">' + L('Loading conversation…', 'Gespräch wird geladen …') + '</p>';
    S.sb.rpc('feedback_admin_thread', { p_id: id }).then(function (r) {
      if (fbSelected !== id) return;
      if (r.error) { detail.textContent = r.error.message; return; }
      var row = fbRows.find(function (x) { return x.id === id; });
      if (!row) { detail.textContent = L('Conversation not found.', 'Gespräch nicht gefunden.'); return; }
      detail.innerHTML = '<div class="fb-detail-head"><h3>#' + id + ' · ' + esc(row.kind || '') + '</h3><span class="fb-state">' + fbState(row) + '</span></div>' +
        '<p class="fb-thread-meta">' + (row.author_name ? esc(row.author_name) : L('Anonymous', 'Anonym')) + ' · ' + (row.page ? esc(row.page) + ' · ' : '') + L('Created', 'Erstellt') + ': ' + fbDate(row.created_at) + ' · ' +
        (row.has_email ? L('E-mail notification available', 'E-Mail-Benachrichtigung möglich') : L('Private link only, no e-mail', 'Nur privater Link, keine E-Mail')) + '</p>' +
        '<ol class="fb-messages">' + (r.data || []).map(function (m) {
          var parent = (r.data || []).find(function (x) { return x.id === m.reply_to_id; });
          return '<li class="' + (m.from === 'team' ? 'fb-team' : 'fb-student') + '"><div class="fb-message-meta">' +
            (m.from === 'team' ? L('StudyHub team', 'StudyHub-Team') : L('Student', 'Lernende Person')) + ' · ' + fbDate(m.at) + '</div>' +
            (parent ? '<div class="fb-in-reply">' + L('Reply to message #', 'Antwort auf Nachricht #') + parent.id + ': ' + esc((parent.body || '').slice(0, 140)) + '</div>' : '') +
            '<div class="fb-message-body">' + esc(m.body) + '</div>' +
            (m.from === 'student' ? '<button type="button" class="fb-reply-pick" data-fbr="' + m.id + '">' + L('Reply to this message', 'Auf diese Nachricht antworten') + '</button>' : '') + '</li>';
        }).join('') + '</ol>' +
        '<div id="fb-compose" hidden><label class="fb-reply-label" for="fb-message" id="fb-reply-label"></label>' +
        '<p class="fb-in-reply" id="fb-reply-context"></p><textarea id="fb-message" rows="5" maxlength="4000" placeholder="' +
        L('Write a clear reply…', 'Schreibe eine klare Antwort …') + '"></textarea><p class="meta">' +
        L('Shown as “StudyHub team” in the private conversation.', 'Wird als „StudyHub-Team“ im privaten Gespräch angezeigt.') + '</p>' +
        '<div class="fb-actions"><button type="button" class="main" id="fb-send">' + L('Send reply', 'Antwort senden') + '</button></div></div>' +
        '<div class="fb-actions"><button type="button" id="fb-toggle">' +
        (row.status === 'done' ? L('Reopen', 'Wieder öffnen') : L('Mark done', 'Als erledigt markieren')) + '</button>' +
        '<details class="fb-danger"><summary>' + L('More actions', 'Weitere Aktionen') + '</summary><button type="button" id="fb-delete">' + L('Delete conversation permanently', 'Gespräch endgültig löschen') + '</button></details></div>';
      var fbReplyTo = 0;
      detail.querySelectorAll('[data-fbr]').forEach(function (button) {
        button.onclick = function () {
          fbReplyTo = Number(button.getAttribute('data-fbr'));
          detail.querySelectorAll('[data-fbr]').forEach(function (b) { b.setAttribute('aria-pressed', b === button ? 'true' : 'false'); });
          var source = (r.data || []).find(function (m) { return m.id === fbReplyTo; });
          detail.querySelector('#fb-reply-label').textContent = L('Reply to message #', 'Antwort auf Nachricht #') + fbReplyTo;
          detail.querySelector('#fb-reply-context').textContent = source ? (source.body || '').slice(0, 240) : '';
          detail.querySelector('#fb-compose').hidden = false;
          detail.querySelector('#fb-message').focus();
        };
      });
      detail.querySelector('#fb-send').onclick = function () {
        var t = detail.querySelector('#fb-message').value.trim(); if (!fbReplyTo) return; if (!t) { status('fb-st', L('Write a reply first.', 'Schreibe zuerst eine Antwort.')); return; }
        var button = this; button.disabled = true; status('fb-st', L('Sending reply…', 'Antwort wird gesendet …'));
        S.sb.rpc('feedback_admin_reply', { p_id: id, p_reply_to: fbReplyTo, p_message: t }).then(function (x) {
          if (x.error) { button.disabled = false; status('fb-st', x.error.message); return; }
          status('fb-st', x.data && x.data.emailed ? L('Reply sent; e-mail notification sent.', 'Antwort gesendet; E-Mail-Benachrichtigung verschickt.') :
            L('Reply sent and visible on the private conversation link.', 'Antwort gesendet und im privaten Gespräch sichtbar.'));
          fbList(id);
        }).catch(function () { button.disabled = false; status('fb-st', L('Could not send. Please try again.', 'Senden fehlgeschlagen. Bitte erneut versuchen.')); });
      };
      detail.querySelector('#fb-toggle').onclick = function () {
        var button = this, next = row.status === 'done' ? 'open' : 'done'; button.disabled = true;
        S.sb.rpc('feedback_admin_set', { p_id: id, p_status: next }).then(function (x) {
          if (x.error) { button.disabled = false; status('fb-st', x.error.message); return; }
          status('fb-st', next === 'done' ? L('Marked done.', 'Als erledigt markiert.') : L('Reopened.', 'Wieder geöffnet.'));
          fbList(id);
        }).catch(function () { button.disabled = false; status('fb-st', L('Could not save.', 'Speichern fehlgeschlagen.')); });
      };
      detail.querySelector('#fb-delete').onclick = function () {
        if (!window.confirm(L('Delete this conversation permanently? Its private link will stop working.', 'Dieses Gespräch endgültig löschen? Der private Link funktioniert danach nicht mehr.'))) return;
        var button = this; button.disabled = true;
        S.sb.rpc('feedback_admin_set', { p_id: id, p_status: 'delete' }).then(function (x) {
          if (x.error) { button.disabled = false; status('fb-st', x.error.message); return; }
          fbSelected = 0; detail.innerHTML = '<p class="meta">' + L('Conversation deleted.', 'Gespräch gelöscht.') + '</p>';
          fbList();
        }).catch(function () { button.disabled = false; status('fb-st', L('Could not delete.', 'Löschen fehlgeschlagen.')); });
      };
    }).catch(function () { if (fbSelected === id) detail.textContent = L('Could not load conversation.', 'Gespräch konnte nicht geladen werden.'); });
  }
  // ---------- design ----------
  function secDesign() {
    var d = window.SHDesign ? window.SHDesign.get() : {};
    function sel(id, opts, cur) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (cur || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }
    function col(id, cur, lab) { return '<label>' + lab + '<br><input type="color" id="' + id + '" value="' + (cur || '#888888') + '"' + (cur ? '' : ' data-unset="1"') + '></label>'; }
    var hide = d.hide || [];
    var H = [['badday', L('“Bad day?” box', '„Schlechter Tag?“-Box')], ['story', L('Story boxes', 'Geschichten-Boxen')], ['wonder', L('“For wonder” section', 'Abschnitt „Zum Staunen“')], ['listen', L('Listen buttons', 'Vorlese-Knöpfe')], ['tips', L('Tip pop-up', 'Tipp-Pop-up')], ['comments', L('Comments', 'Kommentare')], ['progress', L('Progress box', 'Fortschritts-Box')], ['streak', L('Flashcards streak', 'Lernkarten-Streak')]];
    return '<section id="my-design"><h2>' + L('Your design', 'Dein Design') + '</h2><p>' + L('Style, light or dark and colours are in More → Design. These additional controls customise reading and visibility.','Stil, hell oder dunkel und Farben findest du unter Mehr → Design. Hier passt du zusätzlich die Lesedarstellung und Sichtbarkeit an.') + '</p>' +
      '<div class="row"><label>' + L('Light or dark', 'Hell oder dunkel') + sel('dz-theme', [['', L('Site default', 'Standard der Seite')], ['light', L('Light', 'Hell')], ['dark', L('Dark', 'Dunkel')]], d.theme) + '</label>' +
      '<label>' + L('Font', 'Schrift') + sel('dz-font', [['', L('Site default', 'Standard der Seite')], ['serif', 'Serif'], ['sans', 'Sans'], ['readable', L('Extra readable', 'Besonders lesbar')], ['mono', 'Mono']], d.font) + '</label></div>' +
      '<div class="row"><label>' + L('Text size', 'Textgrösse') + ' <span id="dz-sv">' + (d.size || 100) + '%</span><input type="range" id="dz-size" min="80" max="150" step="5" value="' + (d.size || 100) + '" style="width:100%"></label>' +
      '<label>' + L('Spacing', 'Abstände') + sel('dz-density', [['', L('Normal', 'Normal')], ['compact', L('Compact', 'Kompakt')], ['airy', L('Airy', 'Luftig')]], d.density) + '</label>' +
      '<label>' + L('Text width', 'Textbreite') + sel('dz-width', [['', L('Normal', 'Normal')], ['narrow', L('Narrow', 'Schmal')], ['wide', L('Wide', 'Breit')]], d.width) + '</label></div>' +
      '<div class="row">' + col('dz-accent', d.accent, L('Accent colour', 'Akzentfarbe')) + col('dz-background', d.background, L('Background', 'Hintergrund')) + col('dz-text', d.text, L('Text colour', 'Textfarbe')) + col('dz-box', d.box, L('Boxes', 'Boxen')) + '</div>' +
      '<p>' + L('Hide:', 'Ausblenden:') + '</p><p style="display:flex;flex-wrap:wrap;gap:.3rem 1rem">' + H.map(function (h) { return '<label><input type="checkbox" data-hide="' + h[0] + '"' + (hide.indexOf(h[0]) >= 0 ? ' checked' : '') + '> ' + h[1] + '</label>'; }).join('') + '</p>' +
      '<div class="btns"><button class="main" id="dz-save">' + L('Save my design', 'Mein Design speichern') + '</button><button id="dz-reset">' + L('Back to the StudyHub design', 'Zurück zum StudyHub-Design') + '</button>' + (S && S.user ? '<button data-undo="design">' + L('Undo last change', 'Letzte Änderung rückgängig') + '</button>' : '') + '</div><p class="st" id="my-design-st"></p></section>';
  }
  function readDesign() {
    var d = {}; var g = function (id) { return document.getElementById(id); };
    ['theme', 'font', 'density', 'width'].forEach(function (k) { var v = g('dz-' + k).value; if (v) d[k] = v; });
    var sz = Number(g('dz-size').value); if (sz !== 100) d.size = sz;
    ['accent', 'background', 'text', 'box'].forEach(function (k) { var e = g('dz-' + k); if (!e.getAttribute('data-unset')) d[k] = e.value; });
    var h = []; root.querySelectorAll('[data-hide]').forEach(function (c) { if (c.checked) h.push(c.getAttribute('data-hide')); }); if (h.length) d.hide = h;
    return d;
  }
  function wireDesign() {
    var D = window.SHDesign; if (!D) return setTimeout(wireDesign, 200);
    root.querySelectorAll('#my-design input, #my-design select').forEach(function (e) {
      e.addEventListener('input', function () { if (e.type === 'color') e.removeAttribute('data-unset'); if (e.id === 'dz-size') document.getElementById('dz-sv').textContent = e.value + '%'; D.apply(readDesign()); });
    });
    document.getElementById('dz-save').onclick = function () { D.save(readDesign()).then(function (r) { status('my-design-st', r && r.error ? r.error.message : L('Saved.', 'Gespeichert.')); }); };
    document.getElementById('dz-reset').onclick = function () { D.save({}).then(function () { location.reload(); }); };
  }
  // ---------- history ----------
  function secHistory() {
    var keys = [['plan', L('Plan', 'Plan')], ['notes', L('Notes', 'Notizen')], ['questions', L('Questions', 'Fragen')], ['flashcards', L('Flashcards', 'Lernkarten')], ['memory', L('Memory', 'Gedächtnis')], ['design', L('Design', 'Design')]];
    if (items.addons && Array.isArray(items.addons.items) && items.addons.items.length) keys.push(['addons', L('Your add-ons', 'Deine Add-ons')]);
    return '<section id="my-history"><h2>' + L('History', 'Verlauf') + '</h2><p>' + L('Every change, by you or your AI, is kept. Pick an item to see its versions and bring an older one back. Lesson progress has a history too (“progress:lesson-08”).', 'Jede Änderung, von dir oder deiner KI, bleibt erhalten. Wähle einen Bereich, um seine Versionen zu sehen und eine ältere zurückzuholen. Auch der Lektionsfortschritt hat einen Verlauf („progress:lesson-08“).') + '</p>' +
      '<div class="row"><select id="my-hk">' + keys.map(function (k) { return '<option value="' + k[0] + '">' + k[1] + '</option>'; }).join('') + '</select><input type="text" id="my-hk2" placeholder="' + L('or e.g. progress:lesson-08', 'oder z. B. progress:lesson-08') + '"></div>' +
      '<div class="btns"><button class="main" id="my-hshow">' + L('Show versions', 'Versionen zeigen') + '</button></div><div id="my-hlist"></div></section>';
  }
  function history() {
    var key = (document.getElementById('my-hk2').value || '').trim() || document.getElementById('my-hk').value;
    if (/^progress:/.test(key) && !/\.html$/.test(key)) key += '.html';  // progress rows use the page file name
    S.sb.from('my_versions').select('id,content,source,created_at').eq('key', key).order('id', { ascending: false }).limit(30).then(function (r) {
      var v = r.data || [];
      document.getElementById('my-hlist').innerHTML = v.length ? '<table><tr><th>' + L('When', 'Wann') + '</th><th>' + L('By', 'Von') + '</th><th>' + L('Content', 'Inhalt') + '</th><th></th></tr>' + v.map(function (x, i) {
        var by = { site: L('you', 'dir'), ai: L('your AI', 'deiner KI'), undo: L('undo', 'Rückgängig'), restore: L('restore', 'Wiederherstellung'), reset: L('reset', 'Zurücksetzen') }[x.source] || x.source;
        return '<tr><td>' + new Date(x.created_at).toLocaleString() + '</td><td>' + esc(by) + '</td><td>' + esc(x.content === null ? L('(empty)', '(leer)') : JSON.stringify(x.content).slice(0, 160)) + '</td><td>' + (i ? '<button data-restore="' + x.id + '">' + L('Restore', 'Wiederherstellen') + '</button>' : L('current', 'aktuell')) + '</td></tr>';
      }).join('') + '</table>' : '<p class="meta">' + L('No versions yet.', 'Noch keine Versionen.') + '</p>';
    });
  }

  function wire() {
    var g = function (id) { return document.getElementById(id); };
    g('my-plan-s').onclick = function () { put('plan', { text: g('my-plan-t').value }, 'my-plan-st'); };
    g('my-plan-u').onclick = function () { undo('plan', 'my-plan-st'); };
    root.querySelectorAll('[data-add]').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-add'), t = g('my-' + k + '-in').value.trim(); if (!t) return;
        var list = (items[k] || []).slice(); list.push({ id: nid(), created: new Date().toISOString(), text: k === 'memory' ? t.slice(0, 300) : t, kind: k === 'memory' ? 'preference' : undefined, page: (g('my-' + k + '-pg') && g('my-' + k + '-pg').value.trim()) || undefined, status: k === 'questions' ? 'open' : undefined });
        put(k, JSON.parse(JSON.stringify(list)), 'my-' + k + '-st').then(draw);
      };
    });
    root.querySelectorAll('[data-undo]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-undo'); undo(k, 'my-' + k + '-st'); }; });
    root.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () { var p = b.getAttribute('data-del').split(':'); put(p[0], (items[p[0]] || []).filter(function (x) { return x.id !== p[1]; }), 'my-' + p[0] + '-st').then(draw); };
    });
    root.querySelectorAll('[data-q]').forEach(function (c) {
      c.onchange = function () { var list = items.questions || []; list.forEach(function (x) { if (x.id === c.getAttribute('data-q')) x.status = c.checked ? 'answered' : 'open'; }); put('questions', list, 'my-questions-st'); };
    });
    g('my-fc-add').onclick = function () {
      var f = g('my-fc-f').value.trim(), b = g('my-fc-b').value.trim(); if (!f || !b) return;
      var list = (items.flashcards || []).slice(); list.push({ id: nid(), created: new Date().toISOString(), front: f, back: b, box: 0 });
      put('flashcards', list, 'my-flashcards-st').then(draw);
    };
    g('my-study').onclick = study;
    g('my-hshow').onclick = history;
    root.onclick = function (e) {
      var id = e.target.getAttribute && e.target.getAttribute('data-restore');
      if (id) S.sb.rpc('my_restore_version', { p_id: Number(id) }).then(function (r) { if (r.error) alert(r.error.message); else draw(); });
    };
    wireDesign();
  }

  var started = false;
  function go() {
    S = window.SH; if (!S || S.authPending) return;
    if (S.user && !S.sb) return;
    var owner = S.user ? S.user.id : null;
    if (owner !== lastOwner) { openSections.clear(); lastOwner = owner; ++drawVersion; root.replaceChildren(); }
    if (started && !S.user) return drawGuest();
    started = true; draw();
  }
  document.addEventListener('sh-auth', go);
  setTimeout(function () { if (!started) { S = window.SH || null; if (!S?.user && !S?.authPending) drawGuest(); } }, 4000);
  go();
})();
