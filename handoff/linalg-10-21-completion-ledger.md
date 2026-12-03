# Linear Algebra 10–21 completion ledger — 2 December 2026

This branch is a consolidation/review branch, never merge or deploy before the owner runs the external mathematical control and the maintainer approves. No private source PDFs are included.

## Source pins (original English, before repairs and supplemental practice)

| Lesson | Blob SHA | Prior primary/review branch imported |
| --- | --- | --- |
| 10 | 8527e5e99a9d8034441d5c721035f0d3da183139 | rachel/de-linalg-10-12-strict |
| 11 | ecbbcbf615b16756c91a795752267dbf2451d91c | rachel/linalg-11-bilingual-strict |
| 12 | 8173e795456aee759a0e720789893c01d2d5ad80 | rachel/linalg-12-bilingual-strict |
| 13 | 94c820fd8b26115cf6e6f092757345bd7d44eaf0 | rachel/linalg-13-14-bilingual-audit |
| 14 | 85239e92f20f3e77b13da4491d663614c74bb0bc | rachel/linalg-13-14-bilingual-audit |
| 15 | 1dfecfc164930f45a25378caa4ca2b0d3b405973 | rachel/linalg-15-16-bilingual-repair |
| 16 | 672f5967874beb7caca4870ac77e6ed59685e745 | rachel/linalg-15-16-bilingual-repair |
| 17 | 158bf82ecb26fa4bf66b43975da5d4bad0959d6c | not yet translated |
| 18 | 00a2164a6e6bca7e8340fec6f01ea34f4065614b | not yet translated |
| 19 | 855267f7e29e38565338be478648d4b9bbf64a9c | not yet translated |
| 20 | aceef63e3336fe0cc5dcf819c10e85e9d21934b1 | not yet translated |
| 21 | d88546a9ce132fe59b795c5ebb99444b66650594 | not yet translated |

## Accomplished in initial continuation

- Read STANDARD.md, AGENTS.md, .claude/skills/studyhub-german-page/SKILL.md.
- All 12 EN pages have one new optional extra-practice question with solution, written by StudyHub based on topics in the supplied sources; see handoff/linalg-10-21-extra-practice.md for matched bilingual wording and source pointers. Existing exam points and proof pass conditions remain unchanged. Previous English corrections and examples from the named prior branches for 11–16 have been preserved by copying the corrected EN counterparts, not overwritten by the main snapshot. Lesson 19 additionally qualifies the half-even statement in headings and learning objectives by n >= 2.
- Seven DE draft pages (10–16) imported together with their corresponding revised EN pages. These are prior drafts, not fresh double translations in this run. Each has the new German practice section. All 7 pairs pass exact ordered static formula equality (L10: 1866 with scripts/styles excluded), ordered ID equality, equal details count, Swiss spelling check outside script/style, and presence of optional practice. L10 whole-file dollar-delimited regex also scans localized JS, so it differs in that section; review interactive strings and functionality separately. L11–16 whole-file formula regex matched as well. Actual native checker and browser tests not run.
- Exact SymPy checks on 9 computational exercise groups passed: 10, 12, 13, 16, 17, 18, 19, 20, 21. Remaining proof/linearity groups 11, 14, 15 need further mathematical review along with the rest of the lessons.
- First practice bank commit ae1113bdbc5f8139b33445e7031f9b4a9bee2dd3; corrected bank f264542b8198b463473dad836a7786cc5adb6d3c. Consolidation through lesson 16: 5cdbc19e481604f98aaddf38f0b8eef82e4dde99.
- No merged/deployed work. Shared registry, sitemap, offline manifest and course-plan integration deliberately not changed yet. Existing independent PRs untouched.

## Source hierarchy and boundaries

1. User-supplied 48_tag_2.pdf (current HS26 Vorlesungsnotizen Lin Alg I, through KW 48 Tag 2) is the priority for notation, definitions and methods. It includes section 6 Der Dualraum, section 9 Der Bidualraum und die duale Abbildung, and the final KW 48 material about linear systems. Do not claim current lecture coverage of determinants/eigenvalues beyond this document.
2. User-supplied Lineare_Algebra.pdf (Rajasegar, ETH Zürich, HS24/FS25, version 20.04.2025) supplies §§4.1–4.8, 6.1–6.5, 8.1–8.6, 10.1–10.5 as appropriate. Distinguish its printed page numbers from the English script's printed page numbers, which are preserved.
3. User-supplied Prüfungstraining Lineare Algebra.pdf (Michaels/Liechti Band I, 2022) supplies practice topics §2.2–2.4, §3.2–3.5, §5.3, §6.5, §7.1–7.2, §§8.1–8.4, §§9.1–9.3. The supplied volume does not directly cover duality; exercises for L10/L14 instead use lecture/script theory plus matrix/coordinate skills from the book. Newly authored exercises are not falsely attributed to the book; do not upload or copy verbatim private source text to public repository.
4. Existing EN lesson sources are pinned above. User expressly authorises EN correction when needed, but log all mathematical/source changes separately from translation.

## Remaining stages (no false completion)

- 10: compare primary to frozen independent control branch control/linalg-de-10-12-20261202, confirm completeness/semantic equivalence, repair both EN and DE as needed.
- 11–12: prior PRs #395/#396 describe strict comparison using a frozen independent draft, not a fresh second blind pass. Reuse that evidence where complete; verify actual content and source references, and if the user's two-pass requirement is unmet perform a distinct full second pass.
- 13–14: inspect strict branch rachel/de-linalg-13-14-strict, control branch rachel/control-de-linalg-13-14 and audit branch. The direct path de/linalg-13.html was NOT found on the control branch; locate actual control file paths, check freeze and full coverage, do not assume control is complete. If missing, produce new independent translation from pinned EN.
- 15–16: #387 primary and #389 bilingual corrections; independent second pass still required unless separately evidenced. Check against pinned original first, then reconcile documented source corrections.
- 17–21: create complete primary and distinct second translation of each pinned original EN lesson, in separate draft-only paths or branches, preserving exact source structure, then compare and reconcile line by line. Apply English correction log and optional German extra practice from bank only after strict baseline is frozen. L19 sync the qualified claim to DE. The original EN blobs are available through fetch_blob. For large lessons, translate bounded nonoverlapping chunks preserving original line indices, formula strings and tags; commit completed chunks as durable artifacts before ending the run. Do not publish partially translated pages. Never merely review the branch and stop.
- After both passes and comparison for each lesson, verify all proofs (seven parts), exercise points, story, definitions, examples, references, IDs, code, SVG, scripts, and visible localized JS labels without altering runtime behavior. Check source mathematics and math expression parity; report any differences. Add registry entries and reciprocal hreflang, sitemap, offline list, course hub/plan links; do not change other shared logic. Reconcile concurrent PR changes and follow maintainer coordination. Run native checker, language tests, offline generator, link and browser checks if available; report failures/limitations accurately.
- Open/update a single draft PR for this consolidated branch; no merge/deploy. Mark each lesson independently in this ledger with first-pass SHA, second-pass SHA, comparison and final EN/DE blob SHAs, source sections, checks and unresolved flags. User wants a single notification only when all 12 are complete and ready for their higher-effort mathematical control, not when merely translated or drafted.


## Execution checkpoint — lesson 17 pass A

- **Committed:** [5dcbd63942957de5a78109224d2aa9b0c6b5a76d](https://github.com/mrisrijgd1/ETH-StudyHub/commit/5dcbd63942957de5a78109224d2aa9b0c6b5a76d), artifact `handoff/linalg-translation/17/pass-a/0210-0286.json`, pinned source blob 158bf82ecb26fa4bf66b43975da5d4bad0959d6c. Source lines 210–286 inclusive, 77 lines, 49 changed lines. Exact 246 HTML tags and 27 math expressions match, including links and IDs; Swiss spelling check recorded. Strict pass retains source claims pending review. Not a complete lesson or independent second pass.
- **Next task:** L17 pass A, source lines 287 onward; choose the next 20–50 source lines ending at a complete block. Fetch only this range (or slice the exact pinned blob). Translate all visible prose, save a JSON artifact of the same schema with inclusive start/end, line array, source hash and validation results. Validate tag and math sequence before writing. Use the existing artifact as schema, not as wording source for pass B. Continue through line 828; separately handle visible metadata and nav lines 1–209. Keep raw scripts and styles unchanged in the strict passes; log any user-visible JS localization for reconciliation.
- **Execution rule:** commit the first translated chunk before searching PDFs, reviewing earlier PRs, or expanding the scope. If 20–50 lines cannot be finished, reduce to a complete paragraph or even one prose-bearing line, commit it and log the range. Do not restart source assessment each run. Multiple chunks per run where possible. Verify all ranges contiguous and nonoverlapping and assemble from the pinned source only after each pass is complete. Pass B must translate from pinned EN without reading A's wording; if true independence is unavailable, record that limitation explicitly. Keep current-lecture source verification outstanding until documents are actually accessible. No merge or deployment.

- L17 A checkpoint: lines 287–311, commit 6e61a69e89ab3bba1abad3fabc7d1d7330df1e83, artifact `handoff/linalg-translation/17/pass-a/0287-0311.json`, pinned blob 158bf82ecb26fa4bf66b43975da5d4bad0959d6c; exact tags and math validated, bilingual glossary retained. Next line 312. PDF verification remains outstanding.

- L17 A checkpoint: lines 312–348, commit 794fd02b8a243a81255f2f369639944dbabbc536, artifact `handoff/linalg-translation/17/pass-a/0312-0348.json`, pinned blob 158bf82ecb26fa4bf66b43975da5d4bad0959d6c; exact tags and math validated (156 tags, 79 formulas). Definition and proof A through exam summary. Next line 349. PDF verification outstanding.

- L17 A checkpoint: lines 349–356, commit 1c58c21b06a64f19950e39e54fb7531022a13390, artifact `handoff/linalg-translation/17/pass-a/0349-0356.json`, pinned blob 158bf82ecb26fa4bf66b43975da5d4bad0959d6c; exact tags and math validated. Proof A practice ladder. Next line 357. PDF verification remains outstanding.

- L17 A checkpoint: lines 357–390, commit 2c7912b4e21b6c1b50e509ec0de63257fac8140f, artifact `handoff/linalg-translation/17/pass-a/0357-0390.json`; exact tags and formulas validated. Proof B and ladder. Next line 391. PDF verification outstanding; linguistic review pending.

- L17 A checkpoint: lines 391–416, commit e0e5fb0e5d898809efb56824ca6fc85078d5bdcb, artifact `handoff/linalg-translation/17/pass-a/0391-0416.json`; exact per-line tags and math validated. Next line 417. PDF verification outstanding; linguistic review pending.

- L17 A checkpoint: lines 417–444, commit d13ee7af7d5f19783b266faa36dbd4b3ca88600d, artifact `handoff/linalg-translation/17/pass-a/0417-0444.json`, pinned blob 158bf82ecb26fa4bf66b43975da5d4bad0959d6c; exact per-line tags and math validated. Proof C and practice ladder. Next line 445. PDF verification outstanding; linguistic review pending.

- L17 A checkpoint: lines 445–480, commit ff13b7dc3d7d2452cd2fe71a54da6643c7ff2ac1, artifact `handoff/linalg-translation/17/pass-a/0445-0480.json`; exact per-line tags and math validated. Elementary matrices and Proof D through continuous proof. Next line 481. Review numeric examples over arbitrary fields.


## User-prioritised continuation — 3 December 2026

- L18 A checkpoint: lines 210–255, commit b65aee778a4d08767b2f26a3bd6de2f7997d86d8, artifact `handoff/linalg-translation/18/pass-a/0210-0255.json`, pinned blob 00a2164a6e6bca7e8340fec6f01ea34f4065614b. Header and contents translated; exact per-line tag/math parity (46 lines, 30 changed). Next line 256; metadata/nav 1–209 separately. L17 next remains 481. User now prioritises both lessons 17 and 18; finish their two passes/comparisons before moving to 19.
- Rechecked actual German HTML at branch head for L10–16. Each has a real `extra-exam-practice` section, optional/unscored label, German question and full German solution matching the bilingual bank after HTML entity/whitespace normalisation, and fold-out solution. All seven pass. German blob SHAs respectively: 5a035a30bbf44e7420db8a86d8ef033033db00ec, 7120b9b4929b550f36237f040038762cf151fb4b, e112cc25d53deac6c0911b26f0b31d5b875b7591, e37654a38553fac559c16cbedb84c8d22e88b63e, 160e09b3b2c08c10598907496adddb5c06faabf6, 4fc54365b9215332119bb93a78508e0099b2b9c1, 53ecc886959371e2b034725cca34388c798351ed. No changes needed to these exercise inserts.
- Actual user PDFs reopened locally (not uploaded to repo): Rajasegar, version 20.04.2025, printed pp. 68–71 (§4.8): nullity, parameterisation of homogeneous solutions, affine translate for consistent inhomogeneous systems, augmented-rank consistency. Printed pp. 98, 102, 104, 108, 111 (§§8.1, 8.3–8.5) inspected for determinant concepts. Michaels–Liechti, Band I (2022), printed pp. 63, 88, 104, 116, 128, 160–161, 184, 272 inspected: Gaussian elimination, parameter cases, homogeneous/particular solution, rank, inverse, determinant via elimination and affine solutions. L17 and L18 original supplementary exercises are supported by these methods; not copied. Full proof-by-proof verification remains pending. The current semester notes 48_tag_2.pdf were not supplied again and remain unverified in this run.
- Review flag: L18 supplementary question asks for row additions but solution uses a swap at t=0. At reconciliation, clarify both EN and DE prompt to permit a row swap when needed (or give a division-free determinant expansion), retaining the same matrix and result. Preserve strict source pins and separately log correction. L17 numerical elementary matrix examples over an arbitrary field need nonzero-scalar qualification (5 may vanish in characteristic 5).
- No live page changes, merge or deployment. Continue actual translation rather than status-only runs.

- L17 A checkpoint: lines 481–510, commit 3f41c900acb95a6a9ba5c2c1878a4ee1b53ee183, artifact `handoff/linalg-translation/17/pass-a/0481-0510.json`, pinned blob 158bf82ecb26fa4bf66b43975da5d4bad0959d6c. Exact per-line tags and math validated. Proof D exam summary and ladder, Proof E through story/formal proof rows. Next L17 line 511; L18 next line 256. Group counterexample needs n≥2 qualification during reconciliation. Current user priority: 17 and 18, then remaining chapters. Both passes and comparisons still incomplete.

- L17 A checkpoint: 511–545, commit 53e4c143741ca9c0e93d18b2cd62a7923200ae85; `handoff/linalg-translation/17/pass-a/0511-0545.json`. Exact tags and formula sequences validated. Next L17 A 546, L18 A 256. Numerical ladder requires characteristic not 2. User prioritises readiness of lessons 10–18 for separate independent verification; defer 19–21 until then. Actual current lecture compilation `48_tag_2.pdf` received and opened (123 PDF pages, Sep 16–Nov 25 2026). Source map: pp. 44–51 dual basis, 53–66 linear maps and matrices, 69–80 Lagrange interpolation, 90–96 basis change, 97–107 bidual/dual map, 109–117 kernel/image/rank/row-column rank, 118–123 linear systems and inverse matrices. The current compilation ends at linear systems, not determinants; L18 verify against previous-year script §8 and Michaels–Liechti §3. Keep PDFs private; cite page references only. No claim of completed independent passes.

- L18 A checkpoint: 256–284, commit afcd4d85ba98758239a831058fad5e4406b3d8ed; artifact `handoff/linalg-translation/18/pass-a/0256-0284.json`. Exact per-line tags and formula sequences validated. Learning goals, reference list, exam framing, recap. Next L18 285; L17 546. Update lecture-status paragraph in both languages during reconciliation (current notes end Nov 25).
