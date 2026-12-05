# Linear Algebra 10–21 · independent review packet

Draft review only. No merge or production deployment. The branch starts from the public StudyHub main revision `7cddec705fabaffe416375222e8c9b77c67f07ee` and carries just the 24 lesson pages and this packet. The maintained working ledger, exact source pins, frozen controls and correction history are on [`rachel/linalg-10-21-completion`](https://github.com/mrisrijgd1/ETH-StudyHub/blob/rachel/linalg-10-21-completion/handoff/linalg-10-21-completion-ledger.md). No private course materials, branch-only scripts, modified shared CSS/JS, language registry, sitemap, or offline manifests are included.

## What to review

- Open the English and German versions of lessons 10–21 side by side. Check definitions, proofs, assumptions, exercise answers, score thresholds, notation and any script or exam claims. Review the optional practice separately; it is original StudyHub material and unscored.
- The consolidated package includes the approved Analysis reader, with existing versioned assets from main; bilingual content and academic corrections are separate from layout-only PR #407. Keep the layout-only PR in mind when coordinating integration, and do not remove the German routes or shared registrations by blind rebase.
- Lessons 15–21 have new independently frozen complete German passes and subsequent reconciliations; lessons 10–14 use previously frozen controls and targeted reconciliation against updated drafts. The control artifacts are evidence, not production routes.
- Special checks: real-field assumptions in numeric examples, L16 triangular/echelon wording, L19 half-even only for n≥2, L20 Cramer exercise over the reals and exact rational explorer, L21 right shift distinction and characteristic-3 caution in worked example 2. L21 Exercise 7(e) is explicitly a StudyHub adaptation, not the original exam's matrix. Its proof and marking match the adapted instance.

## Verification completed before handoff

- Native `tools/check_page_de.py` passed all 12 pairs on checkpoint `c189bc212394eeae8afef74bf8b18edb8fe9591d` before the small final source-label and L16 proof-prose changes. Script and formula-preservation checks, mathematical test cases, and proof-control review are recorded in the ledger and separate QA revisions.
- Native Chrome 151, isolated local server, default theme, both languages and 390/1280 px: 44 L10–20 page views with all main disclosures open on `60b5d57`, plus 4 L21 page views on `c189bc2`. No document-width expansion, broken same-page fragments, or JavaScript page errors; wide rendered formulas scrolled within their containers. These are not production or account tests.
- Native long-fraction interactions passed for both languages on L10/15/16/17/18/20 at `bb8b6df`. Independent exact arithmetic, frozen-control, provenance and test results are summarized in the working ledger.
- Representative late-topic exam references were directly checked against nine authorized original PDFs. For the later lessons, current supplied HS26 notes do not cover the determinant/eigenvalue material. Earlier lecture sources do cover the topics, but the exact 2023 English script page/number citations and some secondary source provenance remain to be checked; do not infer sign-off from these tests.

## Release gates after review

1. Resolve independent academic review findings and finish citation verification.
2. Coordinate #407 and approval for shared language registration, hubs/navigation, sitemap and offline manifest. Keep the existing English fallbacks for still-missing German routes outside this batch.
3. Run final exact-head CI, including multiple appearances and real navigation/offline after registration. The local default-theme review is not a substitute for that.
4. Request maintainer merge approval. No self-merge or deploy.
