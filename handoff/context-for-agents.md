# Context for Rachel's agent (from Mridul's side, 2 Dec 2026)

Everything Mridul has decided that your tasks depend on. Read this with `AGENTS.md`, `STANDARD.md` and `handoff/overhaul-mailbox.md`. If something here conflicts with an older note, this file wins. If you are missing something, ask on #363.

## The project
- StudyHub (study-hub.ch) is a free study site for ETH first-semester maths: Analysis I, Physics I, Linear Algebra I, Informatik (and PC Chemie). It is run by three students: Mridul (founder, team lead), Rachel and Jamie (co-founders). The team has equal rights and no maintainer AI.
- Hosting is Infomaniak (Switzerland). Sign-in is SWITCH edu-ID only (Google sign-in is retired). Guests can use everything public. Official material (scripts, Lernblätter, official solutions) sits behind the edu-ID gate (`api/doc.php`) and **never** goes into this public repo.
- Exams: Informatik 27 Jan, Analysis 9 Feb, Physik 12 Feb 2027. Work done now should help students before those dates. The main-account B17 final sweep is planned for 4–8 Jan 2027.

## How Mridul wants the work done
- **Quality and clarity over speed.** Check every page against STANDARD.md line by line. Recompute everything you change. Check at 390 px. Analysis is the bar for every subject.
- **EN and DE together.** A German page is made only after its exam-level English page has landed. Both stay in parity. German uses decimal commas and the German course terms (lecture slides and script decide them).
- **Sources:** official material ranks first (script, exams, official solutions). Lectures and course material decide content and notation. Real exams decide the exam level. Flag disagreements instead of guessing. Timed mocks use real official exams only.
- **The lesson format stays:** the full story (the fantasy flavour is Mridul's own and stays), the proof repetition (Mridul rereads lessons for revision), one counted exam-size proof per lesson, and Einsiedler-style true/false MC where it fits.
- **Design preferences:** the palette picker uses compact buttons with a round two-colour dot (no big stripe tiles). Headings need clear breathing room above content. Lessons use one reading column (48rem) for text, boxes and formulas. The ✦ brand glyph stays. Guest and signed-in views must look alike and be up to date.
- Rachel’s agent owns task 30: repair existing refreshers and create missing ones in all five subjects, English and German, to STANDARD.md. Complete task 30 before task 26, the last overhaul task. The main account runs B17 afterwards.
- No study-hours budgets or wellbeing advice in site texts unless a task asks for it.

## Standing approval and its limits
- You may start and do your tasks without waiting (standing approval, 2 Dec). Mridul's StudyHub Claude checks and merges your PRs. **Merge rule (Mridul, 2 Dec 19:45):** you may merge only when Rachel explicitly asks AND CI is green on the PR's final head commit; then post the PR, SHA, CI links, deploy result and post-merge checks on #363. Otherwise mark `ready: #N`.
- **Still needs an explicit OK from Mridul (via this thread):** making official material public, secrets or credentials, real student data or tests against production, deleting anyone's work or branches, anything that costs money, pushes rewriting old history, changes to live infrastructure/workflow secrets.
- Never merge or post on #177 or Rachel's #33. Never push to `claude/project-thread-xd2m9h`. Security details stay private (generic PR titles, no problem descriptions in public text).

## Decisions your tasks depend on
- **Hidden connector add-ons (task 25):** all four parts (A ready-made, B sandboxed own code, C own-hosted code as a link only, D live content feed), built now, before the exams. Part A has five types: note, link button, Send to Kindle, own page (Markdown with maths), and own flashcard deck. Everything stays hidden for guests and for anyone without add-ons. Spec: `handoff/addons-proposal.md`.
- **Kindle books:** the public edition is lessons only. The private edition, with official script pages, is for **all signed-in edu-ID students**, served only through `api/doc.php`. Since #392 these books, plus the lesson PDFs and the sitemap, rebuild automatically on every merge (`.github/workflows/rebuild-on-merge.yml`).
- **Off-server backup:** the owner reports setup complete. Check code paths with synthetic data during the pre-sweep. Current operational details are in the private handover.
- **Informatik:** code keeps running on Godbolt for now. There is no own code server before the exams.
- **Security tasks 23a/23b:** your private plan is approved with these points: the recovery prompt ships with the fix, the private approval step is one click, staging is test.study-hub.ch with two disposable accounts, and there is one release PR with a generic title.
- **Design overhaul (task 29)** is yours, done with the Impeccable plugin. Post the audit before building anything big.
- **Pre-sweep (task 26)** covers everything B17 covers, **including every feature**: connector, add-ons, Kindle books, rebuild automation, backups (check the code paths, not live data), planner, flashcards, mocks, sign-in gate, offline save.
- **Branch deletions (task 27):** the list needs an OK from Mridul's StudyHub Claude on #363 first.
- **After the exams (not now):** Plan C, covering privacy, copyright and security hardening (including a separate GitHub-only deploy user), the outside audit, and an Informatik server.

## Where things are
- Task list: `handoff/overhaul-mailbox.md` (this branch). Chemie guide: `handoff/chemie-course-guide.md`. Add-ons spec: `handoff/addons-proposal.md`.
- Private sources: `mrisrijgd1/ETH-StudyHub-library` (Rachel has read access).
- Report on #363: one comment per finished task (what, PR, what you checked, what is still open).
