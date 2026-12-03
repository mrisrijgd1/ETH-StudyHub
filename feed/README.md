# StudyHub public feed (Task 25 D, draft)

This is an unauthenticated, public-only **metadata feed**, independent of all account add-ons and the AI connector. There is no guest/account UI change. It deliberately excludes lesson bodies, exercises/solutions, private material, document files, user data, authentication and personal endpoints. A broader text feed needs an explicit source/rights review and an approved public-content projection; never reuse the connector index.

Build on a clean checkout of the public repo:

    python3 tools/build_feed.py --out /path/to/empty/staging-directory
    node --test tools/tests/public-feed.test.cjs

Output: index.json and pages/en/<slug>.json or pages/de/<slug>.json. Schema version 1, language, course, title, StudyHub-generated summary, public URL and content_scope=public-metadata. All strings must be treated as text, not HTML. Consumers can periodically request the index and follow the feed field relative to it. The builder includes only known tracked learning routes (both languages where available), excludes noindex and redirects, does not load the private library or account storage, and refuses symlink inputs and a nonempty output directory.

This is an offline builder only. Run it into a fresh temporary directory outside the site. It prints the generated record count per course and language. Do not connect it to the live site, add deployment/rebuild integration, or publish generated files. No live feed exists from this draft. The actual-checkout test runs the builder over the tracked routes, asserts the real German Linear Algebra hub is included, and reports generated counts. 

Tests cover the German Linear Algebra hub regression and full-checkout generation, as well as public route/locale selection, exclusion of private/untracked/redirect/noindex pages, deterministic index and per-page data, refusing overwrite and source symlinks. No production data or network used. The synthetic cases use made-up content; the checkout test reads public metadata only.
