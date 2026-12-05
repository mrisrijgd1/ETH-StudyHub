/* StudyHub study planner: the rule-based scheduler (handoff/04-study-planner.md, section 5).
   Pure functions, no DOM, no network: the same file runs in the browser (window.PlannerEngine) and in
   node for the tests (tools/tests/planner-engine.test.cjs).

   It does the time arithmetic and picks the content of each block from fixed rules. An LLM (Apertus) may
   later reword goals and tasks, but it never adds hours or moves blocks: every plan comes from here.
   LLM switch: PlannerEngine.LLM_ENABLED is false and nothing in this file calls a model.

   makePlan(programme, answers, calendar, opts) -> plan
     programme  planner/data/<id>.json
     answers    the questionnaire answers, keyed by question id (D1_ana_3, F5_s, ...), see plan.html
     calendar   { boxes, skips, events, rest } from the calendar pop-up (30-minute rows from 07:00)
     opts       { today: 'YYYY-MM-DD', progress: { 'lesson-03.html': true, ... } }

   Hard rules (never broken, checked in the tests):
     - no study in blocked boxes, events, rest days, exam days, outside the study day, or in the last hour before bed
     - at most the daily cap (4, 6 or 8 h, never more than 8 h) and the weekly target
     - at most 2 full mocks a day (1 unless more are needed), never more than the stock minus mocks done
     - the day before an exam: light review only, at most 3 h */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./review-schedule.js'));
  else root.PlannerEngine = factory(root.PlannerReview);
})(typeof self !== 'undefined' ? self : this, function (reviewScheduler) {
  'use strict';

  var VERSION = 'rule-2';
  var CAL_START = 7 * 60;          // calendar rows start at 07:00, 30 minutes each
  var ROW = 30;
  var MAX_DAY = 8 * 60;            // Rachel, 26 Nov 2026: never more than 8 h a day
  var FILL = 0.85;                 // fill at most 85 % of the free time (spec 5.2)
  var PAD = 1.5;                   // planning-fallacy padding for first estimates (Buehler et al. 1994)
  var REVIEW_GAPS = [1, 3, 7, 14]; // days after first work on a chapter: spaced reviews
  var PERIODS = { 'early morning': [360, 540], 'late morning': [540, 720], 'early afternoon': [720, 900], 'late afternoon': [900, 1080], 'evening': [1080, 1440] };

  /* ---------- dates (ISO strings, computed in UTC so time zones never shift a day) ---------- */
  function toDate(iso) { var p = iso.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function addDays(s, n) { var d = toDate(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function diffDays(a, b) { return Math.round((toDate(b) - toDate(a)) / 864e5); }
  function dow(s) { return (toDate(s).getUTCDay() + 6) % 7; }                 // 0 = Monday
  function weekStart(s) { return addDays(s, -dow(s)); }
  function toMin(t, def) { if (!t || !/^\d{1,2}:\d{2}$/.test(t)) return def; var p = t.split(':'); return +p[0] < 24 && +p[1] < 60 ? +p[0] * 60 + +p[1] : def; }
  function hm(m) { m = Math.round(m); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }

  /* ---------- intervals: arrays of [from, to] in minutes, sorted, non-overlapping ---------- */
  function subtract(free, from, to) {
    var out = [];
    free.forEach(function (f) {
      if (to <= f[0] || from >= f[1]) { out.push(f); return; }
      if (from > f[0]) out.push([f[0], from]);
      if (to < f[1]) out.push([to, f[1]]);
    });
    return out;
  }
  function total(iv) { return iv.reduce(function (t, f) { return t + f[1] - f[0]; }, 0); }

  /* ---------- reading the answers ---------- */
  function num(v, def) { var n = parseFloat(v); return isFinite(n) ? n : def; }
  function settings(prog, a) {
    var dayStart = toMin(a.F5_s, 510), dayEnd = toMin(a.F5_e, 1080);
    var sleep = a.A2_sleep !== false;
    var wake = sleep ? toMin(a.F1_w, null) : null, bed = sleep ? toMin(a.F1_b, null) : null;
    if (wake !== null) dayStart = Math.max(dayStart, wake + 30);
    if (bed !== null) { if (bed < 360) bed += 1440; dayEnd = Math.min(dayEnd, bed - 60); }   // no study in the last hour before bed
    var weekendStart = dayStart, weekendEnd = dayEnd;
    var wkWake = sleep ? toMin(a.F2_w, null) : null, wkBed = sleep ? toMin(a.F2_b, null) : null;
    if (wkWake !== null) weekendStart = Math.max(toMin(a.F5_s, 510), wkWake + 30);
    if (wkBed !== null) { if (wkBed < 360) wkBed += 1440; weekendEnd = Math.min(toMin(a.F5_e, 1080), wkBed - 60); }
    var cap = ({'4 h':240,'6 h':360,'8 h':480})[a.E6] || MAX_DAY;
    var block = { '25': 25, '50': 50, '90': 90 }[String(a.F5_b || '')] ||
      { '25 min': 25, '50 min': 50, '90 min': 90 }[a.G3] || 50;
    var ways = a.A2_ways && Array.isArray(a.I1) ? a.I1 : [];
    var focusLimit = {'25 min':25,'50 min':50,'90 min':90}[a.G3] || 90;
    block = Math.min(block, focusLimit, ways.includes('shorter blocks') ? 25 : 90);
    var brk = block >= 90 ? 20 : block >= 50 ? 10 : 5;
    var lenPick = { '5 min': 5, '10 min': 10, '15 min': 15, '30 min': 30 }[a.F6_len];
    if (lenPick) brk = lenPick;
    var weeklyHours = Math.max(0,Math.min(56,num(a.C7,44)));
    var friction = Array.isArray(a.G8) ? a.G8 : [];
    var startBuffer = Math.max(0, Math.min(4,num(a.G6,1)-1))*5;
    dayStart += startBuffer;
    weekendStart += startBuffer;
    var shares = {}, sum = 0;
    prog.subjects.forEach(function (s) { var v = a.D6 && a.D6[s.k] != null ? num(a.D6[s.k], s.default_share) : s.default_share; shares[s.k] = Math.max(0, v); sum += shares[s.k]; });
    prog.subjects.forEach(function (s) { shares[s.k] = sum ? shares[s.k] / sum : 1 / prog.subjects.length; });
    var ties = {};
    var names = prog.subjects.map(s => s.name);
    var rank = Array.isArray(a.B8) && (a.B8_explicit || names.join('|') !== a.B8.join('|')) ? a.B8 : [];
    prog.subjects.forEach(function(s){
      var pos = rank.indexOf(s.name);
      var grade = Math.max(4, Math.min(6, num(a['C2_'+s.k],4)));
      var confidence = Math.max(1, Math.min(5,num(a['C4_'+s.k],3)));
      ties[s.k] = (pos >= 0 ? (names.length-pos)*15 : 0) + (grade-4)*15 + (3-confidence)*10;
    });
    var completion = { 'under 50 %': 0.6, '50 to 75 %': 0.75, '75 to 90 %': 0.85, 'almost all': 0.95 }[a.G7] || 0.8;
    return {
      dayStart: dayStart, dayEnd: dayEnd, weekendStart: weekendStart, weekendEnd: weekendEnd,
      lunch: toMin(a.F5_l, 750), pmStart: Math.max(toMin(a.F5_l, 750), toMin(a.F5_pm, toMin(a.F5_l, 750) + 60)), cap: cap,
      weekly: Math.min(7 * cap, weeklyHours * 60), lectureWeekly: Math.min(weeklyHours, 25) * 60,
      block: block, brk: brk, shares: shares,
      peak: (Array.isArray(a.F3) && a.F3.length ? a.F3 : ['late morning']).map(function (p) { return PERIODS[p]; }).filter(Boolean),
      low: PERIODS[a.F4] || null,
      ties: ties, attendance: a, friction:friction, secondPass:(a.C6||[]).includes('all material seen twice'),
      recovery: a.A2_sleep && Number(a.F7) <= 2 && Number(a.F7)>0, ways: ways, mix: a.H2 || (ways.includes('fewer choices per day') ? 'one per day' : ways.includes('more variety') ? 'mixed' : 'two per day'), hardFirst: a.H3 === 'the hardest task', split: a.H4 === 'split when needed',
      proofLevel: a.D3 || '', completion: completion
    };
  }

  function confirmed(prog, date) {
    return validIsoDate(date) && date >= prog.lecture_period.start && date <= prog.exam_session.to;
  }
  function examDates(prog, a) {
    var out = {};
    prog.subjects.forEach(function (s) {
      var v = a['B5_' + s.k];
      out[s.k] = confirmed(prog, v) ? v : prog.exam_session.from;   // unknown: plan to the start of the session
    });
    return out;
  }

  function phaseOf(prog, day, firstExam) {
    if (day <= prog.lecture_period.end) return 'lecture';
    var br = (prog.breaks || [])[0];
    if (br && day >= br.from && day <= br.to) return 'break';
    if (day < firstExam) return 'lernphase';
    return 'session';
  }

  /* ---------- free time of one day ---------- */
  function boxApplies(b, day, cal, prog) {
    var wk = weekStart(day);
    if (b.week) return b.week === wk && b.d === dow(day);
    if (b.d !== dow(day)) return false;
    if (cal.skips && cal.skips[b.id + '@' + wk]) return false;
    if ((b.fixed || b.lab === 'lecture') && day > prog.lecture_period.end) return false;   // lectures stop after the lecture period
    return true;
  }
  function attending(box, answers, prog) {
    // Only a programme lecture in its original slot is controlled by attendance.
    if (!box.fixed || box.week) return true;
    var slot = prog.timetable?.slots.find(x => x.type === 'lecture' && x.title === box.t &&
      x.day === box.d && toMin(x.from) === CAL_START + box.s * ROW && toMin(x.to) === CAL_START + box.e * ROW);
    return !slot || !['recording','script only','StudyHub only'].includes(answers['E3_'+slot.k]);
  }
  function freeTime(day, st, cal, prog, minGap = 25) {
    var weekend = dow(day) >= 5;
    var s = weekend ? st.weekendStart : st.dayStart, e = weekend ? st.weekendEnd : st.dayEnd;
    if (e - s < 30) return [];
    var free = [[s, e]];
    free = subtract(free, st.lunch, st.pmStart);   // the break between the morning and the afternoon half-day
    (cal.boxes || []).forEach(function (b) {
      if (attending(b,st.attendance,prog) && boxApplies(b, day, cal, prog)) free = subtract(free, CAL_START + b.s * ROW, CAL_START + b.e * ROW);
    });
    ((cal.events || {})[day] || []).forEach(function (ev) {
      if (ev.all) free = [];
      else free = subtract(free, CAL_START + ev.s * ROW, CAL_START + ev.e * ROW);
    });
    (cal.activities || []).filter(x => x.date === day).forEach(x => { free = subtract(free,x.from-x.travel,x.to+x.travel); });
    return free.filter(function (f) { return f[1] - f[0] >= minGap; });
  }

  /* ---------- the material: one work item per chapter ---------- */
  // Chapter indices in the current programme. Cross-cutting aspects train a task format below.
  var aspects = {
    'epsilon-delta proofs':[6,12], 'supremum arguments':[5], 'sequences and limits':[9,10,11,12],
    'series and convergence tests':[13,14,15], Taylor:[20], 'integration techniques':[8,18,19], 'differential equations':[21],
    'setting up equations':[0,1,2], 'free-body diagrams':[2,9], 'energy and momentum':[1,4,5,6,7],
    'rotation and moment of inertia':[10], oscillations:[11,12], thermodynamics:[13,14,15], 'units and estimates':[0,4],
    'writing code by hand':[2,3,6], 'tracing code':[1,2,3], recursion:[6], 'pointers and memory':[11,12,13],
    'number representation':[7], 'choosing containers':[4,10], 'exam time pressure':[2,3,6]
  };
  function chapters(prog, a, progress) {
    var list = [];
    prog.subjects.forEach(function (s) {
      var struggles = Array.isArray(a['D2_'+s.k]) ? a['D2_'+s.k] : [];
      s.chapters.forEach(function (c, i) {
        var r = num(a['D1_' + s.k + '_' + i], null);
        var seen = progress && progress[c.href];
        if (r === null) r = seen ? 3 : 2;                      // not rated: assume "read it" (2), or 3 if StudyHub says done
        r = Math.max(1, Math.min(5, r));
        var gap = Math.max(0.5, 5 - r);
        var hit = struggles.some(function (x) { return aspects[x]?.includes(i); });
        var need = Math.round((40 + 35 * gap) * (0.6 + 0.4 * c.w) * PAD / 5) * 5;   // minutes, padded
        if (hit) need = Math.round(need * 1.25 / 5) * 5;
        // main material = the official script: link the chapter's pages, and give weak chapters time to read them
        var sc = /script/.test(String(a['M1_'+s.k] || a['E3_'+s.k] || '')) && s.script && c.script ? { href: s.script.href, title: s.script.title, from: c.script.from, to: c.script.to } : null;
        if (sc && r <= 3) {
          var perPage = s.k === 'ana' ? (c.proofs ? 8 : 6) : 4;   // minutes per printed page, first estimate
          need = Math.max(need, Math.round((sc.to - sc.from + 1) * perPage * (r <= 2 ? 1 : 0.6) * PAD / 5) * 5);
        }
        list.push({ id: s.k + ':' + i, k: s.k, i: i, name: c.n, href: c.href, w: c.w, rating: r, gap: gap,
          series: a['D4_'+s.k], proofLevel: a.D3, goal: a.C1, methods: a.G1||[], group:a.G5, ways:a.A2_ways ? a.I1||[] : [],
          fraction:num(a.G2,null), attend:a['E3_'+s.k],
          morePractice: a.G2 != null && num(a.G2,40)<40 || (a.G1 || []).some(x=>['reread notes','watch videos','write summaries'].includes(x)),
          repeatProblems: a['B3_'+s.k] === 'Repeat' ? a.B4 || [] : [],
          proofs: !!c.proofs && s.k === 'ana', struggle: hit, need: need, done: 0, firstDay: null, reviews: [], script: sc });
      });
    });
    // the student's own materials (question G11): each one is a work item of its own, worked through item by item
    (Array.isArray(a.MAT) ? a.MAT : []).forEach(function (m, j) {
      var items = materialItems(m);
      if (!m || !items.length || !prog.subjects.some(function (s) { return s.k === m.k; })) return;
      var per = Math.max(2, Math.min(240, num(m.per, DEF_PER[m.kind] || 15)));
      list.push({ id: m.k + ':m' + j, k: m.k, i: 100 + j, name: String(m.name || 'Own material').slice(0, 80), href: safeUrl(m.url), w: 2, rating: 3, gap: 2,
        proofs: false, struggle: false, need: Math.round(items.reduce(function (t, it) { return t + (it.min || per); }, 0) * MAT_PAD / 5) * 5, done: 0, firstDay: null, reviews: [],
        mat: { kind: m.kind || 'exercises', items: items, per: per, next: 0 } });
    });
    (Array.isArray(a.SRC) ? a.SRC : []).forEach(function (source) {
      if (!source || !Array.isArray(source.items) || !prog.subjects.some(function (s) { return s.k === source.k; })) return;
      var subject = prog.subjects.find(function (s) { return s.k === source.k; });
      var items = source.items.filter(function (item) {
        if (!item || !Number.isFinite(item.min) || item.min < 1 || item.min > 240) return false;
        return source.type !== 'pdf' || (Number.isInteger(item.from) && Number.isInteger(item.to) &&
          item.from >= 1 && item.from <= item.to && item.to <= source.pages);
      }).map(function (item) {
        var topic = source.type === 'pdf' && subject.chapters.some(function (chapter) { return chapter.href === item.chapter; });
        return Object.assign({}, item, { chapter: topic ? item.chapter : '' });
      });
      if (!items.length) return;
      list.push({ id: source.id, k: source.k, name: source.name, w: 2, gap: 2, done: 0, reviews: [],
        need: items.reduce(function (sum, item) { return sum + sourceMinutes(item); }, 0),
        source: source, items: items, used: new Map() });
    });
    return list;
  }
  var DEF_PER = { exercises: 12, videos: 60, reading: 30 };   // minutes per item when the student gives none
  var MAT_PAD = 1.2;                                          // the student's own estimate, padded a little
  function safeUrl(u) { u = String(u || '').trim(); return /^https?:\/\/[^\s"<>]+$/i.test(u) ? u : ''; }
  // one item per line ("Lecture 11: Work https://..."), or just a number ("40" = 40 items)
  function materialItems(m) {
    if (!m) return [];
    var lines = String(m.list || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 500);
    if (lines.length === 1 && /^\d{1,3}$/.test(lines[0])) { var n = Math.min(500, +lines[0]), out = []; for (var i = 1; i <= n; i++) out.push({ t: 'Item ' + i }); return out; }
    // a line may end with its own length, e.g. "Lecture 11 https://... (49 min)"
    return lines.map(function (x) {
      var mm = x.match(/[([]?\s*(\d{1,3})\s*min\s*[)\]]?\s*$/i), min = mm ? Math.max(1, Math.min(240, +mm[1])) : null;
      if (mm) x = x.slice(0, mm.index);
      var u = (x.match(/https?:\/\/[^\s"<>]+/i) || [''])[0];
      return { t: x.replace(u, '').replace(/[\s:–-]+$/, '').trim() || u, href: safeUrl(u), min: min };
    });
  }
  function prepCheckins(a, chs, day) {
    // Only exact ISO dates, supported confidence values and known official chapter IDs/URLs count.
    // A check-in never changes completion or the student's self-rating.
    var known = Object.create(null);
    chs.forEach(function (c) { if (!c.mat && !c.source) { known[c.id] = c; known[c.href] = c; } });
    var out = {};
    (Array.isArray(a.PREP_CHECKINS) ? a.PREP_CHECKINS : []).slice(0, 200).forEach(function (x) {
      if (!x || typeof x.date !== 'string' || !validIsoDate(x.date) || x.date > day || !Array.isArray(x.topics)) return;
      var factor = x.confidence === 'confident' ? 0.4 : x.confidence === 'covered' || x.confidence == null ? 0.65 : null;
      if (factor == null) return;
      x.topics.slice(0, 100).forEach(function (id) { if (typeof id === 'string' && known[id]) out[known[id].id] = Math.min(out[known[id].id] || 1, factor); });
    });
    return out;
  }
  function validIsoDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var d = new Date(s + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }
  function priority(ch) { return ch.w * ch.gap * (ch.struggle ? 1.25 : 1) * (ch.prepFactor || 1) * (1 - ch.done / Math.max(1, ch.need)); }

  function sourceMinutes(item) { return Math.ceil(item.min * MAT_PAD); }

  function nextSourceItem(ch) {
    return ch.items.find(function (item) { return (ch.used.get(item.id) || 0) < sourceMinutes(item); });
  }

  function sourceTopic(ch, chs) {
    var item = nextSourceItem(ch);
    return item && item.chapter && chs.find(function (chapter) { return chapter.k === ch.k && chapter.href === item.chapter; });
  }

  function sourceTask(ch, len) {
    var parts = [], room = len, source = ch.source;
    var next = nextSourceItem(ch);
    for (var i = 0; i < ch.items.length && room > 0 && parts.length < 8; i++) {
      var item = ch.items[i], total = sourceMinutes(item), offset = ch.used.get(item.id) || 0;
      var min = Math.min(room, total - offset);
      if (min <= 0) continue;
      // A block follows one topic at a time so a later chapter keeps its own timing.
      if (next && item.chapter !== next.chapter) break;
      var part = { id: source.id, item: item.id, type: source.type, name: source.name, label: item.label,
        min: min, offset: offset, more: offset + min < total };
      if (source.type === 'pdf') {
        var count = item.to - item.from + 1;
        part.from = item.from + Math.floor(offset * count / total);
        part.to = item.from + Math.ceil((offset + min) * count / total) - 1;
        if (item.chapter) { part.topic = item.chapter; part.subject = source.k; }
      }
      parts.push(part);
      ch.used.set(item.id, offset + min);
      room -= min;
    }
    return { kind: 'material', title: source.name, tasks: [], links: [], sources: parts, planned: len - room };
  }

  /* ---------- what to do in one block ---------- */
  function taskFor(ch, kind, prog, len) {
    var s = prog.subjects.filter(function (x) { return x.k === ch.k; })[0];
    if (ch.source) return sourceTask(ch, len);
    if (ch.mat) {
      // as many items as fit into the block (each with its own length if known), at least one
      var m = ch.mat, from = m.next, to = from, room = (len || 60) / MAT_PAD;
      while (to < m.items.length && (to === from || room >= (m.items[to].min || m.per))) { room -= m.items[to].min || m.per; to++; }
      var part = m.items.slice(from, to);
      m.next = to;
      var mt = part.length > 8 ? [(m.kind === 'videos' ? 'Videos ' : 'Items ') + (from + 1) + ' to ' + to + ' of your list.'] : part.map(function (it) { return it.t; });
      mt.push(m.kind === 'videos' ? 'Pause to take notes, then write down the main idea of each video from memory.'
        : m.kind === 'reading' ? 'End with recall: close the text and write down the key results.' : 'Mark the ones you could not solve, for the evening check-in.');
      var ml = (ch.href ? [{ t: ch.name, href: ch.href }] : []).concat(part.filter(function (it) { return it.href; }).slice(0, 6).map(function (it) { return { t: it.t.slice(0, 40), href: it.href }; }));
      return { kind: 'material', title: s.name + ': ' + ch.name + ' (' + (from + 1) + (to > from + 1 ? '–' + to : '') + ' of ' + m.items.length + ')', tasks: mt, links: ml, finished: to >= m.items.length };
    }
    var sc = ch.script, pp = sc ? 'script, pp. ' + sc.from + '–' + sc.to : '';
    var links = sc ? [{ t: 'Script pp. ' + sc.from + '–' + sc.to, href: sc.href + '#p' + sc.from }, { t: 'StudyHub lesson', href: ch.href }] : [{ t: ch.name, href: ch.href }];
    var tasks;
    if (kind === 'review') {
      tasks = ['Close the script and write down the main definitions and results of "' + ch.name + '" from memory, then check.',
        s.links.flashcards ? 'Flashcards for this chapter.' : 'Solve one exercise from this chapter without notes.'];
      if (s.links.flashcards) links.push({ t: 'Flashcards', href: s.links.flashcards });
    } else if (kind === 'guided-problem') {
      tasks = ['Try the first exercise on this topic with the example closed.', 'Compare the first step, then finish the exercise and check your result.'];
    } else if (kind === 'proof') {
      tasks = ['Write the proof skeleton of one theorem in "' + ch.name + '"' + (sc ? ' (' + pp + ')' : '') + ': the idea, then the steps.',
        'Explain each step to yourself in one sentence (why does it hold?).',
        'Close the notes and rebuild the proof from memory; compare and mark the gaps.'];
    } else if (kind === 'exam-questions') {
      tasks = ['Two or three single past exam questions on "' + ch.name + '", timed, without the solution.', 'Check against the official solution and note each mistake.'];
      links.push({ t: 'Past exams', href: s.links.exams });
    } else if (ch.rating <= 2) {
      kind = 'worked-examples';
      tasks = [sc ? 'Read "' + ch.name + '" in the ' + pp + ' with pen and paper: rewrite each definition and work through the examples.'
        : 'Work through the lesson "' + ch.name + '" and its worked examples step by step.', 'Then solve one similar exercise yourself, looking back only when stuck.',
        'End with recall: close everything and write down what you learned.'];
    } else {
      kind = 'theory';
      tasks = [sc ? 'Review the theory of "' + ch.name + '" in the ' + pp + '.' : 'Review the theory of "' + ch.name + '" in the lesson.', 'Finish with one or two single past exam questions on this chapter.',
        'End with recall: close everything and write down the key results.'];
      links.push({ t: 'Past exams', href: s.links.exams });
    }
    if (kind === 'proof' && ch.proofLevel) {
      var first = {"I can't follow them yet":'Read the worked proof and identify its hypotheses before filling one missing step.',
        'I learn them line by line':'Cover the proof and rebuild its outline before checking individual lines.',
        'I understand the idea and can rebuild them':'Reconstruct the proof from its statement, then check the first gap.',
        'I can write my own':'Write the proof unaided under a time limit, then check the hypotheses.'}[ch.proofLevel];
      if (first) tasks[0] = first;
    }
    if (kind==='review' && (ch.methods||[]).includes('write summaries'))
      tasks[0]='Write a three-line summary from memory, compare it with the chapter, and correct one omission.';
    if (kind==='review' && (ch.methods||[]).includes('solve Serien'))
      tasks[1]='Redo one previously missed Serie exercise without the solution, then check it.';
    if (kind==='review' && ((ch.methods||[]).includes('explain to others') || ch.group==='mostly in a group' ||
        ch.ways?.includes('a study partner') || ch.group==='sometimes in a group' && ch.proofs))
      tasks[0]='Explain one result aloud. A partner can question one step; working alone, write your own counterexample.';
    if (kind==='theory' && ch.attend==='recording') tasks[0]='Replay the relevant lecture segment, pause it, and derive the result without looking.';
    return { kind: kind, title: s.name + ': ' + ch.name, tasks: tasks, links: links };
  }

  /* ---------- the plan ---------- */
  function makePlan(prog, answers, calendar, opts) {
    var a = {...(answers || {})}, cal = calendar || {}, o = opts || {};
    for (const key of ['G1','G8','I1','C6','B4']) if (!Array.isArray(a[key])) a[key]=[];
    var st = settings(prog, a);
    st.halves = cal.half || {};
    // An accepted activity in genuine spare time must not change the original study
    // budget or reshuffle the review slot merely because a free interval is shorter.
    // If changed answers put work across an accepted journey, honour the commitment.
    if (Array.isArray(cal.activities) && cal.activities.length) {
      const baseline=makePlan(prog,a,{...cal,activities:[]},o);
      const overlaps=cal.activities.some(x=>{
        const day=baseline.days.find(d=>d.date===x.date);
        return day?.sessions.some(s=>toMin(s.from)-st.brk < x.to+x.travel && toMin(s.to)+st.brk > x.from-x.travel);
      });
      if(!overlaps) return baseline;
    }
    var exams = examDates(prog, a);
    var examOn = {};
    Object.keys(exams).filter(k => confirmed(prog, a['B5_'+k])).forEach(function (k) { (examOn[exams[k]] = examOn[exams[k]] || []).push(k); });
    var lastExam = Object.keys(exams).map(function (k) { return exams[k]; }).sort().pop();
    var practiceWindow = null;
    if (confirmed(prog,a.B5_inf) && confirmed(prog,a.B5_phy) && confirmed(prog,a.B5_ana)) {
      var infEnd = a.B5_inf, otherStart = a.B5_phy < a.B5_ana ? a.B5_phy : a.B5_ana;
      if (infEnd < otherStart) { var start = addDays(infEnd, 1), end = addDays(start, 6); if (end >= otherStart) end = addDays(otherStart, -1); practiceWindow = { from: start, to: end }; }
    }
    var firstExam = Object.keys(exams).map(function (k) { return exams[k]; }).sort()[0];
    var actualToday = o.today || iso(new Date());
    var today = o.previousPlan && validIsoDate(o.affectedFrom) && o.affectedFrom > actualToday ? o.affectedFrom : actualToday;
    var warnings = [];
    if (today > lastExam && o.previousPlan) return o.previousPlan;

    var subj = {}; prog.subjects.forEach(function (s) { subj[s.k] = s; });
    var chs = chapters(prog, a, o.progress);
    var history = [], locked = [], completed = {};
    var previousDays = Array.isArray(o.previousPlan?.days) ? o.previousPlan.days : [];
    previousDays.forEach(function (day) {
      if (day.date < today) history.push(day);
      if (day.date > today) completed[day.date] = day.sessions.filter(s=>s.completed);
      if (day.date === today) locked = day.sessions.filter(function (session) { return session.completed || (day.date === actualToday && toMin(session.from) <= o.now); });
    });
    for(const d of history){
      for(const task of d.sessions){
        const chapter=chs.find(c=>c.id===task.ch&&!c.source&&!c.mat);
        if(!chapter)continue;
        if(!chapter.firstDay){chapter.firstDay=d.date;chapter.reviews=REVIEW_GAPS.map(g=>addDays(d.date,g));}
        if(task.kind==='review'&&chapter.reviews[0]<=d.date)chapter.reviews.shift();
      }
    }
    var held = history.flatMap(d=>d.sessions).concat(locked,Object.values(completed).flat());
    var studied = new Set(held
      .filter(function (session) { return session.ch && !session.sources; }).map(function (session) { return session.ch; }));
    chs.forEach(function (chapter) {
      // This is an anchor for imported reading, not progress or mastery.
      chapter.studiedBefore = studied.has(chapter.id);
    });
    held.forEach(function (session) {
      var chapter = chs.find(c=>c.id === session.ch);
      if (chapter && !chapter.source) {
        chapter.done += session.min;
        if (chapter.mat) {
          const legacy = /\((?:\d+ to )?(\d+) of your list\)$/.exec(session.title||'');
          chapter.mat.next = Math.max(chapter.mat.next,session.materialEnd||Number(legacy?.[1])||0);
        }
      }
      (session.sources || []).forEach(function (part) {
        var ch = chs.find(function (entry) { return entry.source && entry.id === part.id; });
        var item = ch && ch.items.find(function (entry) { return entry.id === part.item; });
        if (!item) return;
        var old = ch.used.get(item.id) || 0;
        var used = Math.max(old, Math.min(sourceMinutes(item), part.offset + part.min));
        ch.used.set(item.id, used);
        ch.done += used - old;
      });
    });

    /* 1. days with their free time */
    var days = [];
    for (var d = today; d <= lastExam; d = addDays(d, 1)) {
      var day = { date: d, phase: phaseOf(prog, d, firstExam), kind: 'study', sessions: completed[d] || [], free: [], budget: 0 };
      if (practiceWindow && d >= practiceWindow.from && d <= practiceWindow.to) day.practiceWindow = true;
      if (examOn[d]) { day.kind = 'exam'; day.exams = examOn[d].map(function (k) { return subj[k].name; }); }
      else if (cal.rest && cal.rest[d]) day.kind = 'rest';
      else {
        day.free = freeTime(d, st, cal, prog);
        var before = Object.keys(exams).filter(k=>confirmed(prog,a['B5_'+k])).filter(function (k) { return addDays(exams[k], -1) === d; });
        var after = Object.keys(exams).filter(k=>confirmed(prog,a['B5_'+k])).some(function (k) { return addDays(exams[k], 1) === d; });
        if (before.length) { day.light = 'before-exam'; day.examTomorrow = before; }
        else if (after) day.light = 'after-exam';
        if (!total(day.free)) day.kind = 'off';
      }
      days.push(day);
    }

    /* 2. budget per day: the daily cap, 85 % of free time, and the weekly target spread over the study days of each week */
    var weeks = {};
    days.forEach(function (day) { if (day.kind === 'study') (weeks[weekStart(day.date)] = weeks[weekStart(day.date)] || []).push(day); });
    Object.keys(weeks).forEach(function (w) {
      var ds = weeks[w];
      var target = ds[0].phase === 'lecture' ? st.lectureWeekly : st.weekly;
      var free = ds.map(function (day) { return Math.min(st.cap, Math.floor(total(day.free) * FILL)); });
      var span = 0; for (var i = 0; i < 7; i++) { var dd = addDays(w, i); if (dd >= today && dd <= lastExam) span++; }
      var sameWeek=history.filter(d=>weekStart(d.date)===w).reduce((sum,d)=>sum+d.sessions.reduce((t,s)=>t+s.min,0),0);
      var left = Math.min(target*span/7,Math.max(0,target-sameWeek));
      // A shorter historical completion rate reserves slack; the cap and intake target stay upper limits.
      if (['under 50 %','50 to 75 %','75 to 90 %','almost all'].includes(a.G7)) left *= st.completion;
      if (st.recovery || st.friction.includes('one task taking too long')) left *= 0.9;
      if (st.ways.includes('extra buffer days')) left *= 6/7;   // a partial first or last week gets its share of the weekly target
      var share = left / ds.length;
      ds.forEach(function (day, i) {
        var b = Math.min(free[i], Math.max(share, 0));
        if (day.light === 'before-exam') b = Math.min(b, 180);
        if (day.light === 'after-exam') b = Math.min(b, 120);
        day.budget = Math.floor(b / 5) * 5;
      });
    });

    if (days.length && Number.isFinite(o.now)) {
      days[0].sessions = locked.slice();
      if (today === actualToday) days[0].free = subtract(days[0].free, 0, o.now + 1);
      locked.forEach(function(s){days[0].free = subtract(days[0].free,toMin(s.from)-st.brk,toMin(s.to)+st.brk);});
    }
    // Reserve card retrieval before mocks so a study day includes a review slot when it fits.
    var flashcardReview = null;
    if (reviewScheduler && o.flashcardReview) {
      var excluded = Array.isArray(a.FC_EXCLUDE) ? a.FC_EXCLUDE : [];
      var goal = prog.exam_session.from < firstExam ? prog.exam_session.from : firstExam;
      var included = o.flashcardReview.cards.filter(function(c){ return excluded.indexOf(c.deck) < 0; });
      var slots = [], reserved = {};
      if (included.length) days.forEach(function(day) {
        if (day.kind !== 'study' || day.budget < 10 || !included.some(function(c){return day.date < exams[c.k];})) return;
        if (day.sessions.some(function(s){return s.kind === 'flashcards';})) return;
        var remaining = day.budget - day.sessions.reduce(function(sum,s){return sum+s.min;},0);
        if (remaining < 10) return;
        var len = day.practiceWindow || day.light ? 10 : Math.min((a.G1||[]).includes('flashcards') ? 25 : 20, remaining);
        var available = day.free;
        day.sessions.forEach(s=>{available=subtract(available,toMin(s.from)-st.brk,toMin(s.to)+st.brk);});
        var allowedCards = f => {
          var half=st.halves[day.date+':'+(f[1]-len<st.pmStart?'am':'pm')]?.subj;
          return included.filter(c=>day.date<exams[c.k] && (!day.examTomorrow || !included.some(card=>day.examTomorrow.includes(card.k)) || day.examTomorrow.includes(c.k)) && (!half?.length || half.includes(c.k))).map(c=>c.k);
        };
        var free = available.filter(function(f){return f[1]-f[0]>=len && allowedCards(f).length;}).sort(function(a,b){return (a[1]-a[0])-(b[1]-b[0]);})[0];
        if (!free) return;
        slots.push({date:day.date,capacity:len,subjects:[...new Set(allowedCards(free))]});
        reserved[day.date] = {day:day,from:free[1]-len,len:len};
      });
      var queue = reviewScheduler.allocate(o.flashcardReview, excluded, slots, goal, exams);
      slots.forEach(function(slot) {
        var q = queue.rows[slot.date], r = reserved[slot.date], from = r.from;
        var links = q.length ? q.map(function(c){return {t:c.label,href:c.href};})
          : o.flashcardReview.decks.filter(function(d){return excluded.indexOf(d.key)<0&&slot.subjects.includes(d.key.split(':')[0])&&slot.date<exams[d.key.split(':')[0]];}).slice(0,3).map(function(d){return {t:d.title,href:d.href};});
        r.day.sessions.push({from:hm(from),to:hm(from+r.len),min:r.len,k:q[0]?q[0].k:links.length?included.find(function(c){return slot.subjects.includes(c.k)&&slot.date<exams[c.k];}).k:included[0].k,
          half:from<st.pmStart?'am':'pm',subjects:slot.subjects,kind:'flashcards',title:q.length?'Review '+q.length+' cards':'Flashcard review check',
          tasks:[q.length?'Try to recall each answer before looking. Rate your recall to update the next review.':'Check due cards before optional recall. Do not add cards from excluded chapters.'],
          links:links});
      });
      flashcardReview = {goal:queue.goal,total:queue.total,readiness:queue.readiness,leftBeforeGoal:queue.leftBeforeGoal,unsupported:queue.unsupported,
        message:queue.leftBeforeGoal?queue.leftBeforeGoal+' unseen cards do not fit before the exam phase on the current calendar.':'Full coverage is a goal; recall depends on your reviews.'};
      if(queue.leftBeforeGoal) warnings.push(flashcardReview.message);
    }

    /* 3. mock exams: placed first, in the last weeks before each exam, at most one a day (two only if needed) */
    var mocksPlanned = {};
    var order = ['ana', 'phy'].concat(prog.subjects.map(function (s) { return s.k; }).filter(function (k) { return k !== 'ana' && k !== 'phy'; }));
    order.forEach(function (k) {
      var s = subj[k]; if (!s) return;
      var papers = Array.isArray(s.mocks.papers) ? s.mocks.papers : [];
      var donePapers = [...new Set(Array.isArray(a['D5_'+k]) ? a['D5_'+k] : [])].filter(name=>!papers.length||papers.includes(name));
      var availablePapers = papers.filter(name=>!donePapers.includes(name) && !held.some(x=>x.k===k && x.paper===name));
      var done = donePapers.length;
      var stock = Math.max(0, s.mocks.stock - done);
      var want = Math.min(s.mocks.max, stock);
      var min = Math.min(s.mocks.min, stock);
      if (stock < s.mocks.min) warnings.push(s.name + ': only ' + stock + ' unused past exams are left, so the plan has ' + stock + ' full mock exams instead of ' + s.mocks.min + '.');
      if (a.C1 === 'pass safely' && !(a.C6||[]).includes('did all past exams')) want = min;
      var len = s.exam_min + 15;
      var from = addDays(exams[k], -28), to = addDays(exams[k], -2);
      if (from < today) from = today;
      var cands = days.filter(function (day) {
        return day.kind === 'study' && !day.light && day.date >= from && day.date <= to && (day.phase === 'lernphase' || day.phase === 'session') && fitsMock(day, len, st,k);
      });
      // Use the Informatik-to-first-exam window first for remaining Physics/Analysis mocks.
      if (practiceWindow && (k === 'phy' || k === 'ana')) {
        var inWindow = cands.filter(function (day) { return day.practiceWindow; });
        cands = inWindow.concat(cands.filter(function (day) { return !day.practiceWindow; }));
      }
      var placed = held.filter(function (session) { return session.kind === 'mock' && session.k === k; }).length;
      [1, 2].forEach(function (perDay) {
        if (placed >= want || (perDay === 2 && placed >= min)) return;
        var target = perDay === 2 ? min : want;
        var free = cands.filter(function (day) { return countMocks(day) < perDay && fitsMock(day, len, st,k); });
        var groups = practiceWindow && (k === 'phy' || k === 'ana')
          ? [free.filter(function(day){return day.practiceWindow;}),free.filter(function(day){return !day.practiceWindow;})] : [free];
        groups.forEach(function(group){
          var n = Math.min(target-placed,group.length);
          for (var j=0;j<n;j++){
            var idx = n===1?group.length-1:Math.round(j*(group.length-1)/(n-1));
            var day=group[idx];
            if (day&&countMocks(day)<perDay&&fitsMock(day,len,st,k)) {placeMock(day,s,len,st,placed+1,availablePapers.shift(),donePapers);placed++;}
          }
        });
      });
      mocksPlanned[k] = placed;
      if (placed < min) warnings.push(s.name + ': only ' + placed + ' of ' + min + ' mock exams fit into your free time before the exam. Free up a few long afternoons in the last weeks, or accept fewer mocks.');
    });

    /* 4. study blocks, filled with content */
    var minutesBy = {}; prog.subjects.forEach(function (s) { minutesBy[s.k] = 0; });
    held.forEach(function (session) { if (session.k in minutesBy) minutesBy[session.k] += session.min; });
    days.forEach(function (day) {
      if (day.kind !== 'study') return;
      day.sessions.filter(s=>!held.includes(s)).forEach(s=>{minutesBy[s.k]+=s.min;});
      var blocks = cutBlocks(day, st);
      var used = day.sessions.reduce(function (t, x) { return t + x.min; }, 0);
      var subjectsToday = allowedSubjects(day, st, prog, minutesBy, exams);
      var checked = prepCheckins(a, chs, day.date);
      var weakUsed = false, practices = {};
      chs.forEach(function (c) { c.prepFactor = checked[c.id] || 1; });
      blocks.forEach(function (bl, bi) {
        if (used + bl.len > day.budget || used + bl.len > st.cap) return;
        var light = day.light || inPeriod(bl.from, st.low);
        var hard = st.peak.some(function (p) { return inPeriod(bl.from, p); });
        if (bi===0 && st.hardFirst && !day.light && !inPeriod(bl.from,st.low)) hard=true;
        if (bi === 0 && !st.hardFirst && !day.light) light = true;
        // the student's own choice for this half-day (week view): only these subjects here
        var half = (cal.half || {})[day.date + ':' + (bl.from < st.pmStart ? 'am' : 'pm')];
        var here = subjectsToday;
        if (half && half.subj && half.subj.length) {
          here = half.subj.filter(function (k) { return subj[k] && day.date < exams[k]; });
          if (day.examTomorrow) here = here.filter(function (k) { return day.examTomorrow.indexOf(k) >= 0; });
          if (!here.length) return;
        }
        var pick, blockLen = bl.len, t;
        if (day.practiceWindow && here.some(k=>k==='ana'||k==='phy')) {
          var pool = chs.filter(function(c){return (c.k==='ana'||c.k==='phy')&&here.indexOf(c.k)>=0&&!c.mat&&!c.source;});
          pool.sort(function(x,y){return (practices[x.id]||0)-(practices[y.id]||0)||priority(y)-priority(x);});
          if (!pool.length) return;
          var weak = pool.find(function(c){return c.rating<=2&&c.prepFactor===1&&c.done<c.need;});
          var brief = !!weak && !weakUsed && !day.light && !day.examTomorrow && bi===1 && diffDays(practiceWindow.from,day.date)%2===0;
          pick={ch:brief?weak:pool[0],kind:brief?'targeted-learning':day.light||day.examTomorrow?'concept-review':'exam-questions'};
          if (brief) {blockLen=Math.min(blockLen,30);weakUsed=true;}
          practices[pick.ch.id]=(practices[pick.ch.id]||0)+1;
          if (pick.kind==='targeted-learning') {
            t=taskFor(pick.ch,'theory',prog,blockLen);
            t.kind='targeted-learning';
          } else if (pick.kind==='concept-review') {
            t=taskFor(pick.ch,'review',prog,blockLen);
            t.kind='concept-review';
            t.tasks=['Recall the key definitions and results without notes; check them afterwards.', 'Redo a short mistake from a mock or solve one focused practice question.'];
            t.links=t.links.filter(function(l){return l.t!=='Flashcards';});
          } else {
            t=taskFor(pick.ch,'exam-questions',prog,blockLen);
            t.tasks.unshift('First correct an error from your latest mock, or choose an extra exercise on this topic.');
          }
        } else {
          pick=pickWork(day,chs,here,minutesBy,st,light,hard,exams,prog);
          if (!pick) return;
          t=taskFor(pick.ch,pick.kind,prog,blockLen);
        }
        if (bi===0 && !t.sources && !pick.ch.mat) {
          if(st.friction.includes('tiredness') || (pick.ch.repeatProblems||[]).includes("didn't study enough"))
            t.tasks.unshift('Begin with one worked step. Check it before attempting the next step.');
          if (st.friction.includes('phone')) t.tasks.unshift('Silence the phone and put it out of reach before starting.');
          if (st.friction.includes('unclear what to do next')) t.tasks.unshift('Open the first link and write down the first question before starting the timer.');
        }
        if (t.kind==='review' && flashcardReview) {
          t.links=t.links.filter(function(l){return l.t!=='Flashcards';});
          t.tasks=t.tasks.map(task=>task==='Flashcards for this chapter.'?'Solve one exercise from this chapter without notes.':task);
        }
        day.sessions.push({ from: hm(bl.from), to: hm(bl.from + blockLen), min: blockLen, k: pick.ch.k, ch: pick.ch.id, half: bl.from < st.pmStart ? 'am' : 'pm',
          kind: t.kind, title: t.title, tasks: t.tasks, links: t.links });
        if (pick.ch.mat) day.sessions[day.sessions.length-1].materialEnd = pick.ch.mat.next;
        if (t.sources) day.sessions[day.sessions.length - 1].sources = t.sources;
        used += blockLen;
        minutesBy[pick.ch.k] += blockLen;
        pick.ch.done += t.sources ? t.planned : blockLen;
        if (t.finished) pick.ch.done = Math.max(pick.ch.done, pick.ch.need);
        if (pick.ch.mat || pick.ch.source) return;
        if (!pick.ch.firstDay) { pick.ch.firstDay = day.date; pick.ch.reviews = REVIEW_GAPS.map(function (g) { return addDays(day.date, g); }); }
        if (pick.kind === 'review') pick.ch.reviews.shift();
      });
      day.sessions.sort(function (x, y) { return x.from.localeCompare(y.from); });
    });

    /* 5. output */
    var coverage = chs.map(function (c) { return { id: c.id, k: c.k, name: c.name, need: c.need, planned: c.done }; });
    var missed = chs.filter(function (c) { return !c.source && c.done === 0; });
    if (missed.length) warnings.push(missed.length + ' chapter' + (missed.length > 1 ? 's get' : ' gets') + ' no block yet, because there is less free time than material: ' +
      missed.slice(0, 5).map(function (c) { return subj[c.k].name + ' "' + c.name + '"'; }).join(', ') + (missed.length > 5 ? ' and more' : '') + '. The plan covers the most important chapters first.');
    var trialEnd = (function () { var n = 0, d2 = today; for (var i = 0; i < days.length && n < 3; i++) { if (days[i].kind === 'study') { n++; d2 = days[i].date; } } return d2; })();
    var outDays = days.map(function (day) {
      var x = { date: day.date, phase: day.phase, kind: day.kind, minutes: day.sessions.reduce(function (t, s) { return t + s.min; }, 0), sessions: day.sessions };
      if (day.exams) x.exams = day.exams;
      if (day.light) x.light = day.light;
      if (day.practiceWindow) x.practiceWindow = true;
      if (day.examTomorrow) x.examTomorrow = day.examTomorrow.map(function (k) { return subj[k].name; });
      return x;
    });
    return {
      version: VERSION, llm: false, made: today, programme: prog.id,
      exams: Object.keys(exams).map(function (k) { return { k: k, name: subj[k].name, date: exams[k], known: confirmed(prog,a['B5_'+k]) }; }),
      trial: { from: today, to: trialEnd },
      settings: { cap: st.cap, weekly: st.weekly, block: st.block, brk: st.brk, shares: st.shares,
        half: { am: [hm(st.dayStart), hm(st.lunch)], pm: [hm(st.pmStart), hm(st.dayEnd)] } },
      totals: { minutes: minutesBy, mocks: mocksPlanned },
      flashcardReview: flashcardReview, coverage: coverage, warnings: warnings,
      sourceShortfalls: chs.filter(function (ch) { return ch.source && ch.done < ch.need; }).map(function (ch) {
        return { name: ch.name, min: ch.need - ch.done };
      }),
      days: history.concat(outDays)
    };
  }

  function countMocks(day) { return day.sessions.filter(function (s) { return s.kind === 'mock'; }).length; }
  function fitsMock(day, len, st,k) { return !!mockSlot(day, len, st,k); }
  function mockSlot(day, len, st,k) {
    var used = day.sessions.reduce(function (t, x) { return t + x.min; }, 0);
    if (used + len > Math.min(st.cap, day.budget)) return null;
    var free = day.free.slice();
    for (const half of ['am','pm']) {
      var subjects=st.halves[day.date+':'+half]?.subj;
      if(subjects?.length&&!subjects.includes(k)) free=subtract(free,half==='am'?0:st.pmStart,half==='am'?st.pmStart:1440);
    }
    day.sessions.forEach(function (s) { free = subtract(free, toMin(s.from)-st.brk, toMin(s.to) + st.brk); });
    var fits = free.filter(function (f) { return f[1] - f[0] >= len; });
    if (!fits.length) {
      if (!st.split) return null;
      const first = Math.floor((len-15)/2), last = len-first;
      for (let i=0;i<free.length;i++) {
        if(free[i][1]-free[i][0]<first) continue;
        const next=free.slice(i+1).find(f=>f[1]-Math.max(f[0],free[i][0]+first+st.brk)>=last);
        if(next){const b=Math.max(next[0],free[i][0]+first+st.brk);return [free[i][0],free[i][0]+first,b,b+last];}
      }
      return null;
    }
    for (var i = 0; i < st.peak.length; i++) {
      var p = st.peak[i];
      for (var j = 0; j < fits.length; j++) {
        var start = Math.max(fits[j][0], p[0]);
        if (start < p[1] && start + len <= fits[j][1]) return [start, start + len];
      }
    }
    var start = fits[0][0];
    return [start, start + len];
  }
  function placeMock(day, s, len, st, n, paper, donePapers) {
    const choose=paper?'Use the selected paper '+paper+'.':'Choose a different unused paper from the mock collection.'+(donePapers.length?' Already completed: '+donePapers.join(', ')+'.':'');
    var slot = mockSlot(day, len, st,s.k);
    if (slot.length===4) {
      const title=s.name+': split mock '+(paper||n);
      for(const [i,part] of ['mock','mock-continuation'].entries()) {
        const from=slot[2*i],to=slot[2*i+1];
        day.sessions.push({from:hm(from),to:hm(to),min:to-from,k:s.k,ch:null,kind:part,paper:paper,title:title+' ('+(i+1)+'/2)',
          tasks:[choose,i?'Finish the second half and correct your errors.':'Complete the first half under timed conditions.'],
          links:[{t:'Mock exams',href:s.mocks.href}]});
      }
      return;
    }
    day.sessions.push({ from: hm(slot[0]), to: hm(slot[1]), min: len, k: s.k, ch: null, kind: 'mock',
      paper:paper, title: s.name + ': full mock exam ' + (paper||n),
      tasks: [choose,'One past exam, timed like the real one (' + s.exam_min + ' min, aids: ' + s.aids + '), no breaks, no help.',
        'Afterwards: mark it with the official solution and write down every mistake. That correction goes into one of the next blocks.'],
      links: [{ t: 'Mock exams', href: s.mocks.href }] });
  }

  function cutBlocks(day, st) {
    var free = day.free.slice();
    day.sessions.forEach(function (s) { free = subtract(free, toMin(s.from) - st.brk, toMin(s.to) + st.brk); });
    var out = [];
    free.forEach(function (f) {
      var t = f[0];
      if (st.ways.includes('fixed routines')) {
        var anchor = t >= st.pmStart ? st.pmStart : (dow(day.date)>=5 ? st.weekendStart : st.dayStart);
        t=anchor+Math.ceil((t-anchor)/(st.block+st.brk))*(st.block+st.brk);
      }
      while (t + st.block <= f[1]) { out.push({ from: t, len: st.block }); t += st.block + st.brk; }
      if (f[1] - t >= 25 && st.block > 25) out.push({ from: t, len: Math.floor((f[1] - t) / 5) * 5 });
    });
    return out.filter(function (b) { return b.len >= 25; });
  }

  function inPeriod(m, p) { return !!p && m >= p[0] && m < p[1]; }

  function allowedSubjects(day, st, prog, minutesBy, exams) {
    var open = prog.subjects.filter(function (s) { return day.date < exams[s.k]; }).map(function (s) { return s.k; });
    if (day.examTomorrow) return day.examTomorrow.filter(function (k) { return open.indexOf(k) >= 0; });
    var mockSubj = day.sessions.filter(function (s) { return s.kind === 'mock'; }).map(function (s) { return s.k; });
    var behind = open.slice().sort(function (x, y) { return deficit(y, st, minutesBy) - deficit(x, st, minutesBy); });
    if (day.phase === 'session') {
      // during the session the next exam comes first
      var next = open.slice().sort(function (x, y) { return exams[x].localeCompare(exams[y]); })[0];
      behind = [next].concat(behind.filter(function (k) { return k !== next; }));
    }
    var n = st.mix === 'one per day' ? 1 : st.mix === 'mixed' ? open.length : 2;
    var list = mockSubj.concat(behind.filter(function (k) { return mockSubj.indexOf(k) < 0; }));
    return list.slice(0, Math.max(n, mockSubj.length));
  }
  function deficit(k, st, minutesBy) {
    var all = 0; Object.keys(minutesBy).forEach(function (x) { all += minutesBy[x]; });
    return st.shares[k] * (all + 600) - minutesBy[k] + st.ties[k];
  }

  function pickWork(day, chs, subjects, minutesBy, st, light, hard, exams, prog) {
    if (!subjects.length) return null;
    // spaced reviews that are due come first (they are short and keep earlier chapters alive)
    var due = chs.filter(function (c) { return subjects.indexOf(c.k) >= 0 && c.reviews.length && c.reviews[0] <= day.date; });
    if (due.length && (st.secondPass || light || due.length > 2)) {
      due.sort(function (x, y) { return x.reviews[0].localeCompare(y.reviews[0]) || x.id.localeCompare(y.id); });
      return { ch: due[0], kind: 'review' };
    }
    var ks = subjects.slice().sort(function (x, y) { return deficit(y, st, minutesBy) - deficit(x, st, minutesBy); });
    for (var i = 0; i < ks.length; i++) {
      var pool = chs.filter(function (c) {
        if (c.k !== ks[i] || c.done >= c.need) return false;
        if (!c.source) return true;
        if (day.date > addDays(exams[c.k], -3)) return false;
        var topic = sourceTopic(c, chs);
        // Wait for the related syllabus block when possible, leaving a week to catch up.
        return !topic || topic.firstDay || topic.studiedBefore || day.date >= addDays(exams[c.k], -7);
      });
      if (!pool.length) continue;
      if (day.light === 'before-exam') {
        var official = pool.filter(c=>!c.source&&!c.mat).sort((x,y)=>priority(y)-priority(x));
        if (official.length) return {ch:official[0],kind:'review'};
        continue;
      }
      var paired = pool.find(function (c) {
        if (!c.source) return false;
        var topic = sourceTopic(c, chs);
        return topic && (topic.firstDay === day.date || topic.studiedBefore && !c.used.size);
      });
      if (paired) return { ch: paired, kind: 'material' };
      // own materials are a goal the student set: keep them on pace, spread evenly up to 3 days before the exam
      var behind = pool.filter(function (c) {
        if (!c.mat && !c.source) return false;
        var pace = c.mat || c;
        if (!pace.start) pace.start = day.date;
        var span = Math.max(1, diffDays(pace.start, addDays(exams[c.k], -3)));
        return c.done / c.need < Math.min(1, (diffDays(pace.start, day.date) + 1) / span);
      });
      if (behind.length) return { ch: behind[0], kind: 'material' };
      // An approved chapter match can bring its prerequisite forward in this
      // subject. Otherwise a low-weight chapter can starve its selected PDF.
      var pending = chs.filter(c => c.source && c.k === ks[i] && c.done < c.need && day.date <= addDays(exams[c.k], -3));
      var prerequisite = pending.map(c => sourceTopic(c, chs)).find(topic =>
        topic && !topic.firstDay && !topic.studiedBefore && pool.includes(topic));
      pool.sort(function (x, y) { return priority(y) - priority(x); });
      var ch = prerequisite || pool[0];
      if (ch.mat || ch.source) return { ch: ch, kind: 'material' };
      if (light) return { ch: ch, kind: ch.done ? 'review' : 'theory' };
      var kind = 'theory';
      if (hard && (ch.methods||[]).includes('past exams') && ch.rating>=3) return {ch:ch,kind:'exam-questions'};
      if (ch.proofs && (ch.proofLevel || ch.repeatProblems.includes('proofs')) && !ch.firstDay && hard) return {ch:ch,kind:'proof'};
      var challenge = ch.goal === 'a top grade' || ch.goal === 'a good grade' && ch.rating>=4 || ch.series === 'almost all' || ch.repeatProblems.includes('ran out of time');
      if ((challenge && ch.rating >= 3 || (ch.morePractice || ch.fraction >= 70 || ch.series === 'about half' && ch.rating>=4) && ch.rating >= 3 || ch.series === 'few' || ch.repeatProblems.includes('computations')) && !ch.firstDay)
        return {ch:ch,kind:ch.series === 'few' || ch.repeatProblems.includes('computations') ? 'guided-problem' : 'exam-questions'};
      if (ch.done > 0) kind = ch.proofs && (hard || ch.done < ch.need / 2) ? 'proof' : 'exam-questions';
      if (day.phase === 'lernphase' || day.phase === 'session') { if (ch.done > 0 && !ch.proofs) kind = 'exam-questions'; }
      return { ch: ch, kind: kind };
    }
    if (due.length) return { ch: due[0], kind: 'review' };
    // everything planned: extra spaced reviews of the weakest chapters
    var weak = chs.filter(function (c) { return subjects.indexOf(c.k) >= 0 && !c.mat && !c.source; }).sort(function (x, y) { return y.gap * y.w - x.gap * x.w; });
    return weak.length ? { ch: weak[0], kind: 'review' } : null;
  }

  /* ---------- checks used by the tests and by the page before showing a plan ---------- */
  function check(plan, prog, answers, calendar) {
    var errs = [], st = settings(prog, answers || {}), cal = calendar || {};
    plan.days.forEach(function (day) {
      var mins = day.sessions.reduce(function (t, s) { return t + s.min; }, 0);
      if (mins > st.cap) errs.push(day.date + ': ' + mins + ' min is over the daily cap');
      if (mins > MAX_DAY) errs.push(day.date + ': over 8 h');
      if (day.kind !== 'study' && day.sessions.length) errs.push(day.date + ': sessions on a ' + day.kind + ' day');
      if (day.sessions.filter(function (s) { return s.kind === 'mock'; }).length > 2) errs.push(day.date + ': more than 2 mocks');
      if (day.light === 'before-exam' && mins > 180) errs.push(day.date + ': more than 3 h the day before an exam');
      var free = freeTime(day.date, st, cal, prog);
      day.sessions.forEach(function (s, i) {
        var f = toMin(s.from), t = toMin(s.to);
        if (!free.some(function (x) { return f >= x[0] && t <= x[1]; })) errs.push(day.date + ' ' + s.from + '-' + s.to + ': outside free time');
        day.sessions.forEach(function (o, j) { if (j > i && toMin(o.from) < t && toMin(o.to) > f) errs.push(day.date + ': overlapping sessions'); });
      });
    });
    return errs;
  }

  return { VERSION: VERSION, LLM_ENABLED: false, makePlan: makePlan, check: check,
    _: { addDays: addDays, dow: dow, freeTime: freeTime, settings: settings, subtract: subtract, toMin: toMin, hm: hm, attending: attending, confirmed: confirmed, prepCheckins: prepCheckins, priority: priority } };
});
