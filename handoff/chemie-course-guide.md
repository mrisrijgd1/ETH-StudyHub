# How to build a StudyHub course: PC Chemie (guide, 1 Dec 2026; now Rachel's agent, 2 Dec)

**When:** start only after the German pages (Informatik, then Linear Algebra, then Serien) are merged. Until then, steps 1 and 2 below may be done read-only.

**Read first, every time:**
- STANDARD.md in the repo. It is the bar for every subject, and every line of its checklists must be a yes before a page goes live.
- CLAUDE.md and AGENTS.md.
- Open two finished courses and copy their shape: Analysis (lesson-01..22, exam-map.html, skipped.html, moves.html) and Physics (phys-plan.html, phys-01..16, phys-board.html, phys-moves.html).

## Material (all private)
- The private library repo ETH-StudyHub-library/chemie has:
  - the script (skript.pdf)
  - the lecture slides HS26 (ACPCI_HS26_W1..W9)
  - the exercise sheets with solutions (ex01..09, sol01..)
  - old exams since 2011, some with official solutions
-
- Official PDFs NEVER go into the public repo. On the site they are served only through api/doc.php to edu-ID logins.
- The script decides notation, definitions and methods. Everything else is a side note.

## The steps, in order
1. **Source audit.** List every source with its date and owner: script chapters with printed pages, lectures by week, sheets, and exams with or without solutions. Note what's missing and ask Mridul.
2. **Exam map** (like exam-map.html and the map on phys-plan.html):
   - Go through every old exam and write down each task's topic, type, points and the lecturer who set it.
   - Count how often each topic comes up.
   - Write down the exam format: length, aids allowed, calculator or not, MC style, the parts and their points.
   - This decides what gets the most space.
3. **Course plan** (like phys-plan.html):
   - N lessons in script order, each with its script sections and pages, the matching lecture week and sheet, and the exam tasks it prepares for.
   - Give a visible, countable end ("N lessons, two a day, done in X days").
   - **Show Mridul the plan before building.**
4. **Pilot lesson.** Build lesson 1 fully to the Standard's "A lesson" list (15 parts), with the adapted proof/derivation parts (the Physics column of the table fits chemistry). Mridul and an outside reviewer check it before the rest are built.
5. **The other lessons.** Every lesson needs these:
   - The 15 parts.
   - A glossary in English and German.
   - A story placed in the same StudyHub world.
   - Worked examples as guided questions.
   - Exercises taken from real exams and sheets first, each labelled with its source and points.
   - Exam level ("Exam level and rigour" section):
     - At least one counted exam-size task with no hints, from a real exam.
     - Practice in this exam's own format.
     - No hidden gaps.
     - A scoring box.
     - "You're done when" as a numbered list of abilities.
   - Every calculation recomputed.
   - Each solution says where it comes from: official solution, script page, or "written by StudyHub".
6. **What we skipped + skip list.** Each lesson ends with what it truly leaves out, each with a priority. Add the same rows to skipped.html, in a new Chemie section. Things a later lesson covers are NOT "skipped".
7. **Moves / recipes page** (like phys-moves.html): the recurring methods, each linked from the lessons.
8. **Serien explained** (like serie-p01..07): per task, a summary, the idea, "You need" links, up to 3 hints, the solution as "why this step | what you write", and the trap. Official solutions come first. Never copy official solution text 1:1.
9. **Board vs script** (like phys-board.html), only if lecture notes exist: what the lecturer added or skipped compared with the script. It goes at the very end of the course.
10. **Timed mocks:** REAL old exams only, never invented ones. Add them to assets/mock-exams.json (see the Physics entries), with points per task and the real time limit. The PDFs stay behind edu-ID.
11. **Flashcards:** definitions, laws and units, at exam level.
12. **German:** every English page ships with its German twin in the SAME PR (use the skill studyhub-german-page and tools/check_page_de.py).
13. **Outside check** for each batch: a fresh reviewer with no context gets only the lesson, the script section and a real exam, and is asked what's wrong, missing, too easy or in the way. Fix everything it finds.

## Working rules
- Use small PRs (one lesson or about 5 pages each), and list in each PR which Standard lines you checked.
- No self-merge: Mridul's AI checks and merges.
- Work only in chemie/ and the new chemie pages. Don't touch dive/, the flashcards app, .github/ or api/.
- Check every page at 390 px, with no console errors.
- Until the new course is live, the old German Chemie stays visible as a contributed course.
- Questions go on PR #177, tagging @mrisrijgd1.
