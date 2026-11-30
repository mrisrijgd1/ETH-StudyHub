---
name: studyhub-german-page
description: Translate an English StudyHub page into its German de/ twin (or check one) with the house rules and checker; use for German parity work.
---

# German StudyHub page

Repo: mrisrijgd1/ETH-StudyHub. Work on a branch, never main. Never touch Chemie. Do not change the English page; report English mistakes in the AI mailbox (#177) instead.

## Steps
1. Copy `X.html` to `de/X.html`. Set `<html lang="de">`. Prefix relative links to assets and other pages with `../` (pattern: `de/lesson-05.html`). Point the EN|DE switch at `../X.html`.
2. Translate only visible text. Leave identical: everything inside `$...$` and `$$...$$`, `<code>`, `<pre>`, code editors, all ids, classes, SVG and scripts.
3. House rules: "du"; German quotes „..."; "ss" instead of "ß"; "StudyHub" stays; "Lineare Algebra" in full; theorem names follow the German script; reuse the glossary table's German terms; story names stay consistent (the Doubter, the golem, the gatekeeper). Translate meaning, in the same short warm voice.
4. Add the page to `dePages` in `assets/studyhub.js` (the language test fails otherwise), add it to sitemap.xml, and give both pages hreflang links.
5. Run the checker: `python3 tools/check_page_de.py X.html de/X.html`. The number of `$` signs and of code/pre blocks must match English.
6. Check the page at 390 px: formulas render, nothing wider than the screen.
7. One PR per about 5 pages, titled "German: X to Y", checker output in the body. A cheap model may translate; a strong model does the final meaning check before merge.
