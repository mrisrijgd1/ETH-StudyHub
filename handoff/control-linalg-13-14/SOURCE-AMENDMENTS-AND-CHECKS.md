# Approved source amendments and revalidation — lessons 13–14

Status: **source and German review candidates updated; static checks pass; integration gate remains open**. No merge, deployment, production configuration change, or modification of the frozen independent/primary translations.

This addendum supersedes the affected recommendations in GERMAN-SCRIPT-CROSSCHECK.md, SOURCE-DEFECTS.md and REPORT.md. Those files and comparison JSONs remain historical records against their original source pins. User authorization: correct lecture index convention, standardize Annullator, resolve newly identified hypothesis and lecture-attribution issues, and rerun fidelity and integration checks.

## Updated pins

| Lesson | Previous English blob | Amended English blob | Updated German candidate blob |
|---|---|---|---|
| 13 | 94c820fd8b26115cf6e6f092757345bd7d44eaf0 | 0f476c6f08bfd25be88d2efe9f72b299ea584299 | a7a61b02843dbc56ca7edc6178bcb388f4136b25 |
| 14 | 85239e92f20f3e77b13da4491d663614c74bb0bc | db7d0b5779057cb00eb68c8dfb5496c6c4574348 | b056892dbab3934759c2ec2500ddb5f8e03f4069 |

The amended English files are at the repository root on this branch. German review HTML and replacement JSON are in reconciled/. The JSONs have been repinned to the amended English blobs and contain a source amendment map, old-source provenance and fidelity checks. Independent and primary blobs are unchanged.

## Source decisions

- L13:284,339,741: use Halbeisen's actual alpha_i^j convention, as shown on HS26 notes PDF p90; lower index i is the row, upper index j is the column. Preserve the general StudyHub matrix conventions. L13:338 distinguishes numerical indices from basis labels.
- L13:214: conjugation applies to an endomorphism; general basis-change formula unchanged.
- L13:401: replace unsupported lecture p47 citation (which pointed into EN script viewer) with §8 following Lemma 8.0 and a link to the existing board/script comparison anchor.
- L13:738: identify inertia tensor and principal axes correctly; the earlier German terminology departure is now aligned in the English source. This related physics clarification is mathematical/editorial, not a result directly verified by the supplied linear algebra PDFs.
- L13:741: the physics convention is distinct from numerical matrix indices; doubling example restricted to real numbers.
- L13:751: optional scaling example requires 2 nonzero (and different from 1), hence characteristic other than 2; valid swap counterexample remains unchanged.
- L14:269: completion goals now specify finite dimensionality, inverse-map hypothesis, and the subspace/finite-dimensional assumptions for the dimension formula.
- L14:278,280,600: older-exam notation U^perp is attributed to the script footnote, not presented as the HS26 lecture convention. The original EN script footnote and old exams were not independently verified. L14:280 explicitly states the finite-dimensional hypotheses of Sätze 9.0 and 9.1 and uses the right superscript transpose as shown on PDF p105.
- L14:316,340: clarify dual-basis dependence and why injectivity is sufficient in equal finite dimension.
- L14:374,384,735: precise quantifiers, finite-dimensional surjectivity and bidual identification, and correct type of the basis correspondence.
- L14:694: add complementary reference to HS26 Sätze 10.5–10.6 (PDF pp113–116, lecture notes 23 Nov).
- L14 German wording throughout, English bilingual glossary, and L13 next-lesson text: Annullator, retaining Annihilator as glossary synonym. Mathematical notation U^0 unchanged.

Eight English lines in lesson 13 and eleven in lesson 14 changed; nine German lines in lesson 13 and 37 in lesson 14 changed. No sections, proofs, exercises or scoring were removed. Deliberate source formula changes: index notation (L13:284,339,741), added nonzero condition (L13:751), right transpose notation (L14:280). All other dollar-delimited mathematical expressions remain identical to the previous English pins. Unrelated prior source-review notes (e.g. reflection analogy, invariant wording, physics commutator normalization and contents omissions) remain separate follow-ups; they were not all in the authorized list of new corrections. The linked board comparison page itself has not been revised in this two-lesson task.

## Verification (re-fetched committed files)

| Check | 13 | 14 |
|---|---|---|
| Original line count preserved | 917 | 849 |
| Exact reconstruction from new replacement JSON | PASS | PASS |
| Source and candidate blob pins match | PASS | PASS |
| Ordered dollar-delimited math expressions match amended English exactly | PASS | PASS |
| Dollar delimiters | 2536 = 2536 | 2366 = 2366 |
| Details blocks | 58 = 58 | 53 = 53 |
| h2 / h3 | 10 / 25 each | 9 / 23 each |
| Tables / SVG / script tags | 1 / 1 / 11 each | 1 / 1 / 11 each |
| IDs | 48 = 48 | 42 = 42 |
| Local fragment links | 36 checked, none missing | 33 checked, none missing |
| Duplicate IDs | none | none |
| Protected script/style/SVG/code/pre contents unchanged from pre-amendment files and matched between languages | PASS | PASS |
| Ordered links/IDs match amended source; HTML tag sequence matches after localizable attributes normalized | PASS | PASS |
| Swiss spelling and locale metadata checks | PASS | PASS |
| Former Annulator spelling / reversed lecture alpha notation absent as applicable | PASS | PASS |
| Frozen independent and primary blobs unchanged | PASS | PASS |

The repository tools/check_page_de.py was fetched and its exact count/locale/quote predicates were reimplemented and executed against the full committed files through the GitHub connector. Both passed. This was not a direct execution of the Python script. Stronger exact-token/block comparisons were also executed. No browser or script execution test is implied by these structural tests.

## Static integration check and outstanding release gate

- New linalg-board.html#defs target exists.
- The 71 distinct non-fragment relative references in the two English pages reduce to 33 unique paths; 32 occur in the existing offline manifest, and the remaining linalg-script.html is intentionally excluded by the offline generator (the script viewer is present and handles dynamic page fragments). This is a manifest/target spot check, not an exhaustive navigation test. An attempted exhaustive connector fetch hit the tool-call limit.
- The EN canonical links and sitemap entries for both lessons are present.
- German pages are handoff review artifacts, NOT installed at de/linalg-13.html and de/linalg-14.html. They retain source-relative links and original canonical URLs intentionally. The current dePages registry, sitemap and offline manifest lack these German routes. They are not ready for live use.
- Integration requires approval for shared configuration under AGENTS.md, then staging the German pages with the correct relative links/canonical/hreflang, registering the routes, regenerating the offline manifest and checking language navigation, shared scripts, PDF viewer and layout. No shared configuration edited.
- Local repository checkout failed due unavailable GitHub DNS/network access. Direct Python checker, full site regression suite and real browser tests at 390/1280 px, light/dark, were not run. No status checks or PR-triggered workflow runs returned for the latest content commit 48e5d667bc599f286368b8710e5e97e6effa061a.
- The uploaded PDFs remain private to the conversation; only independently authored findings and references were committed.

Review branch only. The source corrections and fidelity gate are complete. The full integration gate is **not passed**; maintainer-approved route installation and actual site/browser checks are required before publication.
