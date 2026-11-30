---
name: studyhub-standard-check
description: Check a StudyHub page or pull request against the StudyHub Standard before merging; use for any lesson, Serie, refresher or site page review.
---

# StudyHub Standard check

The rules are in STANDARD.md at the repo root (a copy of the team lead's master doc; if they differ, the master wins). The section "Exam level and rigour" (27 Nov 2026) wins over older lines.

## Steps
1. Read STANDARD.md once (not the whole project history).
2. Decide the page type: lesson, Serie page, refresher, site page.
3. Go through every line that applies and answer yes/no with evidence (a quote or element id):
   - Every page (10 lines): one way in with a recommended option; countable end + "You're done when" as abilities; bad-day line; script first with printed pages; English text, German glossary, theorems named in English; source of every solution, every calculation/program checked; clarity; 390 px phone view; honest "What we skipped"; nothing stale.
   - Lesson: the 15 parts in order; no bare definition; worked examples as guided questions; one "why it's cool"; no padding boxes.
   - Proofs: seven parts; full proof text at most twice; "In short" line.
   - Exam level: most exercises at exam level; professor's exam format (Einsiedler = 4 statements judged true/false); one counted exam-level proof; no hidden gaps; precise hypotheses; story at most about a tenth and skippable.
   - Never list: no official PDFs or handwritten notes in the repo; no "official" for StudyHub solutions; no feature that makes the first two minutes harder.
4. Recompute at least three calculations and check one full proof yourself.
5. Phone check: render at 390 px (Playwright), no element wider than the screen, formulas readable.

## Output
A table: line, yes/no, evidence. Then "Fix before merge" (numbered) and "Can wait". A page passes only when every applicable line is yes. Put the list of checked lines in the PR body.
