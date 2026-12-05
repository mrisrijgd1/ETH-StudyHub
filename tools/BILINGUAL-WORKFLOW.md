# Bilingual content validation

This is a maintainer/translator tool, not a new publishing system. It does not edit lesson HTML, translate prose, change navigation, or certify mathematical correctness. Existing `check_page_de.py` and `language-pages.test.cjs` remain in use.

## Normal workflow

1. Before translating, pin the English file's Git blob SHA (e.g. `git rev-parse HEAD:lesson-01.html`, or the SHA returned by the GitHub contents API). Keep that source revision throughout translation and independent review.
2. Translate and independently review using STANDARD.md and the studyhub-german-page skill. Preserve IDs, maths, code, proof parts, exercise solutions and scoring.
3. Run both checks:
   ```sh
   python3 tools/check_page_de.py lesson-01.html de/lesson-01.html
   node tools/check_bilingual.cjs lesson-01
   ```
4. Investigate every finding; the new checker is deliberately conservative. Only after confirming the actual English source basis, record the pinned SHA:
   ```sh
   node tools/check_bilingual.cjs --record lesson-01 --source-sha YOUR_PINNED_40_HEX_BLOB_SHA
   node tools/check_bilingual.cjs --strict lesson-01
   ```
   Record refuses a SHA that does not match current English bytes. If English changed mid-translation, reconcile the changes and review the new source before recording. Recording is a human/agent attestation of source basis, not a passed quality gate; it can record an imperfect pair. Commit the sidecar with the translation.
5. Include the checker report and any justified deviations in the translation PR. A mathematical meaning review and the required phone check remain mandatory.

## Whole repository

```sh
node tools/check_bilingual.cjs --all
node tools/check_bilingual.cjs --all --json > bilingual-report.json
node --test tools/tests/bilingual-content.test.cjs
```

Default mode is read-only and advisory (exit 0 for findings). Strict mode exits 1 for non-current provenance or structural errors; warnings need manual review. Invocation/runtime errors exit 2. Existing Node test discovery includes the synthetic suite; no workflow modification is needed. Do not enable a whole-repo strict gate until legacy discrepancies and provenance are resolved with the maintainer.

## Source provenance

Each reviewed pair gets `tools/translation-sources/<page>.html.json`, with schema version, both paths and exact Git blob SHAs for English and German bytes. Separate files avoid concurrent translators editing one shared registry. Source changes, including asset stamps and whitespace, conservatively invalidate freshness. German edits invalidate its recorded snapshot too. A page is `untracked` until a reviewer records its actual basis; never bulk-stamp legacy translations against current main. `--all` reports every existing top-level German page and any previously recorded deleted pair; it does not treat every untranslated English page as an error (availability is the existing language test's domain). Use an explicit filename to check a missing counterpart.

## Checks and limitations

- Ordered heading and content IDs; section-scoped inline/display TeX, code/pre/textarea and data attributes, folded blocks and solution labels, house proof-scaffolding classes (frame, ladder, exam, task, story, solution, hint); logical link destinations including anchors and meaningful query parameters.
- Glossary rows compared by English/German column labels, independent of column order. Identical long prose fragments, known English fold/section labels, empty glossary cells, paragraph counts, point labels and numeric sequences in recognized scoring paragraphs are review warnings.
- Shared site chrome outside main, scripts, styles and SVG are excluded from semantic comparison. Link normalization allows a German twin or root fallback, language query and translated PDF display title; it compares destinations, not network availability or target existence.
- This is a lightweight source tokenizer, not a browser HTML parser or language model. It does not prove semantic equivalence, inspect all attributes, validate every scoring rule, detect all untranslated fragments, or establish the academic accuracy of glossary terms. Formula layout changes, German words inside TeX, different grammatical ordering and intentional localized links may be flagged. It does not infer glossary terms from outside the page. Do not auto-fix findings or treat silence as approval.
- Initial legacy pages intentionally have no asserted provenance. Review and backfill incrementally as their owners work on them.
