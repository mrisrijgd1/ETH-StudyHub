## Change
Task / issue:
Scope (pages, features, languages):
Reason and recommended path for the student:
How to roll back:
Dependencies / other PRs:

## Evidence and release gate
Read [STANDARD.md](../STANDARD.md), especially **Exam level and rigour** and **Every feature**. Check each applicable item below and give concrete evidence (file/section, test command and result, screenshot, calculation, source or reviewer). Mark genuinely inapplicable items N/A with a reason; leave unchecked items open with a blocker. Do not mark a PR merge-ready with an unresolved applicable failure. No self-merge.

### Every page
- [ ] One clear entry point and a recommended path for every choice.
- [ ] Countable end: course length and pace, page completion stated as abilities.
- [ ] Small bad-day step near the top; no guilt or restart, optional streaks only.
- [ ] Lecturer's script determines notation and method; printed-page references say what is stated.
- [ ] English learning text / German exam terms and glossary; German twin matches meaning, notation and links.
- [ ] Every solution accurately attributed; every calculation recomputed and every program compiled and tested.
- [ ] Clarity problems fixed, no filler or weaker requirements.
- [ ] At 390 px no overlap or page overflow; formulas readable.
- [ ] Real omissions prioritised and mirrored in skip list; later topics not called omissions.
- [ ] Counts, status, navigation and links are current.

### Lesson content (in order)
- [ ] One-sentence lesson line; linked contents; bad-day line; numbered abilities.
- [ ] Time, script pages and lecture/sheet; real exam relevance.
- [ ] Five-minute previous-lesson recap with folded answers (except lesson 1); glossary; full story ending in plain subject meaning.
- [ ] Numbered sections with prerequisite links; definitions have idea and example.
- [ ] Guided worked examples start with “try it in your head”, folded answers, inline after theory and mixed revision before exercises.
- [ ] Early short calculation where suitable; one “why it's cool”; useful interaction; no filler boxes.
- [ ] Exercises and scoring box; optional For wonder; real omissions and next lesson; previous/home/next footer.

### Proofs / derivations / programs
- [ ] Idea in story; dashed first/last/gap frame; story beside complete exam-ready formal version.
- [ ] Recurring moves linked; complete folded proof/derivation/program.
- [ ] Exam-pressure 3–6 steps and “In short”; three-rung ladder with folded answers.
- [ ] All seven parts retained, including the full story and formal proof; adapt to subject without weakening.
- [ ] Informatik: six task-method questions with folded answers; programs compiled and tested.

### Exercises, sheets, refreshers and rigour
- [ ] Real sources and points first; hard tasks have up to three progressive hints; folded solution directly below; practice separated from score and pass mark.
- [ ] Every solution has a Frame, reasons for every step, formal vocabulary, restated rules and fully verified counterexamples.
- [ ] Serie: short summary, idea, sketch where appropriate, prerequisites, hints, why/what solution, trap, official-solution provenance.
- [ ] Skip list: all omissions prioritised, extra-result rungs and reserved refresher exercises listed.
- [ ] Refresher: accessible warm-up, recap card, flashcards, frame-only proofs, spot-the-mistake, 3–4 exam-like exercises, skip-list progress, paper calculation recipes where relevant, bad-day floor.
- [ ] Most exercises at the professor's real exam level and format; at least one unscaffolded problem and one counted exam-level proof (or subject-adapted equivalent); proof scoring cannot be bypassed.
- [ ] No hidden proof gaps; precise hypotheses and conventions; no overstatements.
- [ ] Outside reviewer receives only lesson, script section and real exam; issues resolved before merge.

### Every feature (six gates)
- [ ] End-to-end signed-in use at 390 and 1280 px, EN and DE; guest path or clear sign-in benefit.
- [ ] Saved state survives reload, sign-out/in, second device (where applicable).
- [ ] No console errors, overflow or unreadable text in light/dark and every design.
- [ ] One house voice, obvious recommended path; no new lesson clutter before the lesson.
- [ ] Privacy page matches storage; server checks isolate each student's data.
- [ ] Repeatable automated or documented manual test.

### Story and safety
- [ ] Consistent story objects and shared world; story beside, not replacing, the formal version; warm, plain, non-pressuring voice.
- [ ] No official PDFs, handwritten notes, private master solutions, identifiable classmates without permission, secrets or student data in public changes.
- [ ] No StudyHub-written solution labelled official; no script theorem number presented as an exam citation.
- [ ] No unapproved site-wide, workflow, connector or SQL changes; no unapproved cost or production-data tests.

### Repository / test evidence
- [ ] EN and DE updated together where applicable; run `python3 tools/check_page_de.py X.html de/X.html` for twins.
- [ ] For added/removed pages, update dePages, canonical/hreflang, sitemap and run `python3 tools/make_offline_list.py`; check links and counts.
- [ ] Relevant automated tests, browser checks, calculation/code output and reviewer evidence recorded below.

Commands and results (actual, not planned):

Known limitations / blockers, N/A reasons, and manual test steps:

Before/after screenshots (where UI changed):

