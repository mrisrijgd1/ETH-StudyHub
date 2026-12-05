# Overhaul mailbox: work for Rachel's agent (2 Dec 2026)

**Read first: `handoff/context-for-agents.md`** (Mridul's decisions and preferences your tasks depend on).

This draft PR is the mailbox for the overhaul work below. **Do not merge it.** It closes when the overhaul is complete (before the final sweep, 4-8 Jan). Post progress and questions as comments on this PR. #177 stays the general mailbox.

Read first: `CLAUDE.md`, `AGENTS.md`, `STANDARD.md` in this repo, and `MAP.md` in the private library (mrisrijgd1/ETH-StudyHub-library) for where every file is.

## How to work
- **Quality and clarity over speed** (Mridul, 2 Dec). Fewer tasks done well beat many done fast. Every page must meet STANDARD.md, every calculation recomputed, every German page as clear as its English one. When unsure, stop and ask here.
- **Do as much as you can, not everything if you can't.** When you stop, post a list of what is unfinished (task number, what's left, why).
- One small PR per task or part of a task, clearly described, with how you checked it. No self-merge: Mridul's Claude checks every PR before merging. Everything gets checked again in the final sweep.
- Every English change ships with its German twin in the same PR (`de/`, `tools/check_page_de.py`).
- Hard limits (need Mridul's explicit OK first): official PDFs, slides or exam text in this public repo; secrets or keys; real student data or tests against production; deleting others' work; anything that costs money; pushing pre-27 Nov history.
- Don't touch Jamie's German Informatik pages (Okta is on them; Jamie keeps only those and deleting his old fork) or the work listed as "main account" below.

## Tasks, cheap to expensive
1. **"In short" lines**: Analysis lesson 7 and the 14 Physics lessons without one (check with grep which ones lack it), EN+DE.
2. **German checker**: make `tools/check_page_de.py` pass on de/phys-13 and de/phys-16.
3. **Connector**: list the Informatik exams only once (official copy + older library copy appear twice); label the LA mock documents (subject `linalg`, solutions "StudyHub") in `connector/build/build_content.py`.
4. **Deploy workflow**: pin the Infomaniak host key in known_hosts instead of `ssh-keyscan` on every run (`.github/workflows/`). Do not touch secrets. (Deleting old fake Dive rows needs the live DB: list the SQL for Mridul instead.)
5. **Contrast**: two spots below 4.5:1: links in tinted `<p>` inside recap boxes (lesson-11 "lesson 10" link, linalg-11 "lesson 4") in Sky & mint light; inline `code` in the blue box in inf-05. Fix in `assets/studyhub.css`.
6. **PR template** `.github/pull_request_template.md` with the STANDARD.md checklist.
7. **German Linear Algebra 10-21** (de/linalg-10..21) from the exam-level English pages (#345-#349), plus the LA hub pages (board, exams, moves, plan, recipes, script). About 5 pages per PR.
8. **German Serien**: serie-a01..06 and serie-p01..07 (stubs today), serie-l00..06, serie-i01..i10, serie-ic1; also start, guest, plan, script, phys-script.
9. **Serien polish**: bad-day line, "You're done when", "Frame:" lines in Analysis Serien 1-6 and Physics Serien 1-7 (0 today), EN+DE.
10. **Free automatic check on every PR** (`tools/tests` + tests.yml): dead links, sitemap up to date, canonical/hreflang, every EN page with a de/ twin listed in `dePages`, no overflow at 390 px.
11. **Tests** for feedback (api/feedback*.php), the Informatik code runner, cron (web guard), in `tools/tests/`; plus an alert e-mail to the team inbox when the nightly cron job fails.
12. **Small design items only** (show before/after screenshots in the PR): the planner page opens with its heading + one start button (places, calendar, timer below).; story boxes that look off (Rachel's 23 Nov design notes, J3, moved from Jamie). Anything bigger (layout, navigation, hiding or merging pages, a redesign) belongs to task 29.
13. **Mock results link missed tasks to their lessons** (mock.html / assets/mock*.js).
14. **Check LA PDFs 11-21** against the pages; **tag Rachel's German Analysis script cards** with lessons and drop duplicates. Note: her app now has 252 cards (Kapitel 1-9, `FlashcardsAnalysis_designspace/Analysis_Lerplatform/analysis/data_kapitel*.js`, plus `.en.js` English versions); the site's old copy `assets/script-deck.js` (de/flashcards "Nach Skript-Kapitel") is stale at 169 cards (Kapitel 1-5). Tag the 252 in her app; keep it compatible with her flashcards unification (#362). Then either sync the site copy or note it for the unification.
15. **Connector**: cache the course index (each call loads ~100 MB) and merge near-duplicate tools (undo/history/restore_version/reset; progress/performance). No per-student limit needed.
16. **Exam challenge on every lesson** (B4, ~73 lessons): optional "Exam challenge" at the end, 2-3 real or harder problems from the library's old exams, no scaffolding, folded solutions, labelled optional, no new menu or page. EN+DE. Start with Informatik (exam 27 Jan), then Analysis, Physics, LA.
17. **Informatik code on our own server**: design + code so student code runs on Infomaniak instead of godbolt (one setting). Deploy and server setup need Mridul: write down exactly what he must do.
18. ~~Informatik Challenge 2 page~~: dropped as a separate task (2 Dec): it comes with the normal "upload new official material" step. Skip.
19. **Security, privacy and copyright check** (read-only review, report only): privacy page vs what is really stored (Swiss revDSG + GDPR), consent, AI data flows, hosting regions; copyright of official material behind login and of lessons built from scripts. Post findings; change nothing.
20. **Feature checks moved from Jamie** against STANDARD.md "Every feature" (6 points): header, search, EN/DE switch, design picker, low-energy view, lesson bottom bar (F10); map views realm, tree, toolbox, moves (F12: counts and links current?); offline/app install, downloads, listen (F13: sw cache list current). Report a pass/fail table here; fix bugs in small PRs.
21. **PC Chemie in English AND German to the Standard** (moved from Jamie; German twins in the same PRs or right after): follow `handoff/chemie-course-guide.md`. Start after your German tasks; steps 1-2 (source audit, exam map) may run read-only any time. Show Mridul the course plan and the pilot lesson before building the rest. Work in chemie/ only. Rachel’s agent owns the exercise 9 source follow-up: check the private materials with Jamie for the Balmer data file and any official solution. Record each as recovered, never issued, or still unavailable; keep source files private.

22. **German Informatik** (moved from Jamie, 2 Dec; only `de/informatik.html` exists): de/inf-01..14, de/inf-method, and the Informatik Serien already in task 8 (serie-i01..i10, ic1). Same rules as German LA: from the current English pages, decimal comma, checker passes, `dePages` + hreflang + sitemap + offline list. About 3-5 pages per PR. Do it after task 7 (German LA 10-21) and before 16.

23. **Two security tasks (team-approved 2 Dec)**: Rachel gives you the details privately. Don't start before you have them, and keep the details out of GitHub: no issue text, PR descriptions or comments that describe the problem. PR titles stay generic ("Security task 23a/23b"). Priority: right after your current task.

24. ~~Encrypted off-server backup~~: **done by the main side in #391, drop it.**
25. **Hidden connector add-ons (B16)** (high priority once confirmed): build ONLY after Mridul confirms the scope in his to-do list (watch for a comment here). Spec: `handoff/addons-proposal.md` on this branch (A note/link/Send-to-Kindle, B sandboxed own code, C own hosted code link-only, D live content feed; hidden by default; safety rules there). Old WIP branch `claude/project-thread-6yhcut` (untested, far behind main).
27. **Stale branches**: list the ~105 branches still on the pre-rewrite history (name, last commit date, author, open PR yes/no). Post the list here. Do NOT delete any branch until the owner's StudyHub Claude thread OKs that list here (Mridul delegated the OK to it). Never delete `claude/project-thread-xd2m9h`, mailbox branches or branches of open PRs.

29. **Design overhaul with the Impeccable plugin** (Rachel installs it; moved here from the main account 2 Dec): audit the 5–6 page types (home, subject hub, lesson, Serie, My StudyHub, flashcards; ~260 pages share them), including the hide-or-simplify check of menus and pages. Post the audit + proposal here BEFORE building anything big; then build in small PRs with before/after screenshots (light + dark, 390 px + desktop). Keep the story/fantasy flavour, the reading column and Mridul's preferences (compact palette buttons, breathing room above headings). Do this before task 26.

28. **Topic mindmap** (student idea, 30 Nov feedback): show how topics and proofs build on each other (cf. Analysis lecture 13 Nov). Start cheap: link `tree.html` / `realm.html` from each lesson and check the tree's links are complete (EN+DE). Propose anything bigger here first.

30. **Bilingual refresher units for every subject (Rachel’s agent).** Audit the existing Analysis I units and any other existing refreshers, fix gaps, and create missing units for Analysis I, Physics I, Linear Algebra I, Informatik and PC Chemie. Deliver English and German together. Use STANDARD.md and each course’s official sources for coverage, notation and German terminology. Recompute examples and exercise answers, verify equivalent exercises and feedback in both languages, and check navigation and readability at 390 px. Keep private source material out of the public repo. Report coverage and checks per subject on #363.

26. **Deep final pre-sweep (do this LAST: only when all other tasks here AND the main account's tasks are done; Mridul or this thread says when)**: it must cover **everything the main account's B17 sweep checks**, so B17 only confirms. That means:
   (a) every page and feature against STANDARD.md (exam level, Every page, Every feature);
   (b) a full content review (mathematical correctness, recomputed calculations, sources, exercise and exam solutions);
   (c) a Physics double-check (derivations, units, numbers against the official solutions);
   (d) full EN/DE parity (every EN page has a correct de/ twin, `dePages`, hreflang);
   (e) links, sitemap, offline list, 390 px, no console errors, accessibility basics;
   (f) the design after task 29 (Impeccable audit again, before/after);
   (g) the generated outputs (lesson PDFs, Kindle books, connector answers);
   (h) privacy and security basics (no official PDFs, secrets or student data in the public repo; login-only files really need login);
   (i) **every feature**, working end to end: connector, hidden add-ons (task 25), Kindle books (public + signed-in), the rebuild-on-merge automation (#392), the off-server backup code (#391; code paths and tests only, no live data), planner, flashcards, mocks, sign-in gate, offline save;
   (j) your own earlier PRs, including all five bilingual refresher sets (task 30).
   Fix small things in small PRs; post a full pass/fail report here, one line per item. The main account's B17 sweep runs after yours.

## Stays with Mridul's main account (don't start)
The B17 final sweep (after your task 26; it re-checks the same list as 26), secrets, Infomaniak, Supabase settings. (PDF + sitemap + Kindle automation: done in #392.)
