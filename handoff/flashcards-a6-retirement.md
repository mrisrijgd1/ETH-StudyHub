# A6 — Legacy flashcards retirement preflight (draft, no cutover)

This is preparation for stage 6 of the approved flashcards unification, not permission to redirect or remove either legacy page. The maintainer's decision in mailbox #177 (2 Dec 2026) requires the final review before retiring anything old. All public-repo changes remain unmerged for that review.

## Run locally in a full StudyHub checkout

- `node tools/flashcards-retirement-preflight.cjs --self-test` runs the built-in synthetic assertions.
- `node tools/flashcards-retirement-preflight.cjs` reports a deterministic inventory of candidate references in tracked text files, with filenames, line numbers and rule names, not source text.
- `node tools/flashcards-retirement-preflight.cjs --check` exits 1 if candidates in code/tests or unreadable tracked text files remain. Documentation references are advisory. Even an empty report requires manual review; the script never grants retirement approval. It is not wired into CI.

The scanner inspects known literal URLs, storage/checkpoint names and the old card-pool marker. It is intentionally conservative (comments and unrelated occurrences of the same token can be flagged). It cannot prove the absence of dynamic references, external bookmarks, database-stored links, server rewrite rules outside the checkout, or browser cache state. It scans recognized text extensions in the working tree for tracked paths, not Git history, ignored/private content or untracked files. Run it again on a clean current checkout before release.

## Confirmed dependency groups

| Group | Current source and obligation |
| --- | --- |
| Analysis runtime | Synced `fc/config_analysis.js` reads both old HTML decks. Upstream draft #30 deliberately still loads legacy HTML first, even in structured test mode; a redirect or deletion breaks the parity/fallback path. |
| Legacy URLs | `assets/studyhub.js` currently sends ordinary legacy Analysis links to proof practice but retains English Physics and Informatik hashes. Preserve language, explicit range, filters, browser history, and login-return hash. Do not create a redirect loop. |
| Physics | English legacy page uses `physics-cards` checkpoint with queue IDs, done count and revealed status, plus resume=1. Preserve exact old resume behavior or provide a verified compatibility path; never treat a resume key as an existing rating. |
| Informatik | English legacy page remains the active historical 52-card deck. Provisional upstream #27 is not a replacement runtime. Preserve all coverage and IDs; new synchronized state needs the approved backend registration and privacy disclosure before use. |
| Preferences | `fc-range`, subject-specific ranges and `fc-subj` are still referenced. Preserve valid guest and signed-in behavior without importing another user's state. |
| Incoming links | Analysis refresher pages (both languages), practice, Informatik, course hubs, toolbox, planner and offline page require deliberate route review. The existing English and German Analysis links and old bookmarks must continue to work. |
| Derived resources | `offline-list.json`, `sitemap.xml`, search and connector classification/indexing, service-worker behavior and version stamps need a coordinated update and regenerated artifacts where applicable. |
| Tests | `tools/tests/informatik-cards.test.cjs` currently asserts that old Informatik hashes stay on the old page. Replace only after an equivalent or stronger behavioral test of the verified replacement exists. |

The scanner was evaluated in isolated JavaScript against 14 actual public-repo files on the draft branch, including both legacy pages, the shared navigation, synced Analysis config, connector classifier, offline list/page, sitemap, planner, Informatik test, both refresher-02 pages, practice and Informatik hub. All 14 had candidate dependencies; 18 self-test assertions passed after reading the committed script. This is not a full checkout or native CLI/browser run.

## Release gates — none are certified by this PR

1. Review and integrate upstream #23–#30 and subsequent migration/subject PRs in dependency order. A1c/A1d academic corrections and independent review, full native checkout tests, runtime parity and real browser verification must be complete. Do not mistake upstream #30's test-only fallback for production-ready independent loading.
2. Demonstrate all supported old URLs, bookmark hashes and login return flows (Analysis EN/DE, English Physics and Informatik; no invented German legacy content). Test explicit ranges, chapter/section/card routes, sessions, return navigation, list/review behavior, MathJax, relative links, and offline reload. Preserve the legacy pages until the maintainer confirms the compatibility design.
3. Verify the current learning state and Physics checkpoints using disposable synthetic accounts only: reload, sign-out/in, account switching, second device, failed sync, and no accidental rating transfer. Review the new Informatik app_state registration and privacy disclosure in their own small PR. No real student data.
4. Verify all six STANDARD.md feature gates: 390/1280 px EN/DE, guests and sign-in, persistence, console/overflow and all appearance variants, clear guidance, server-enforced ownership and accurate privacy, and repeatable tests. Keep flame, rich fields, subject goals and streaks, existing mastery and review rules.
5. Refresh the inventory and review every candidate (including deliberate compatibility references). Generate offline lists if pages change, refresh affected asset stamps, check search/connector index and sitemap, and confirm the test site before any production rollout. Never bypass the existing upstream synchronization; no protected-file edits outside the approved reviewed PRs.
6. Maintainer final sign-off is a separate manual gate. Only then prepare a small cutover PR with approved redirects/compatibility and updated tests; no self-merge or deployment. Keep an explicit rollback plan and restore old route/content behavior if any regression appears.

## Rollback

This draft adds only an offline inspection script and this handoff. Close it or revert the two additions; no application behavior, state, API, workflow, privacy text, redirect or deployment changes. For a future reviewed cutover, retain the pre-cutover source commit and tested rollback PR; restore old HTML, incoming routes, offline/search/index artifacts and cache versions together. A code revert alone cannot undo a real data migration, which is why that migration must have a separately reviewed non-destructive rollback. Do not remove or rewrite student records.

No private academic content or student data is included.
