# StudyHub public feed (Task 25 D, draft)

This is an unauthenticated, public-only **metadata feed**, independent of all account add-ons and the AI connector. There is no guest/account UI change. It deliberately excludes lesson bodies, exercises/solutions, private material, document files, user data, authentication and personal endpoints. A broader text feed needs an explicit source/rights review and an approved public-content projection; never reuse the connector index.

Build on a clean checkout of the public repo:

    python3 tools/build_feed.py --out /path/to/empty/staging-directory
    node --test tools/tests/public-feed.test.cjs

Output: index.json and pages/en/<slug>.json or pages/de/<slug>.json. Schema version 1, language, course, title, StudyHub-generated summary, public URL and content_scope=public-metadata. All strings must be treated as text, not HTML. Consumers can periodically request the index and follow the feed field relative to it. The builder includes only known tracked learning routes (both languages where available), excludes noindex and redirects, does not load the private library or account storage, and refuses symlink inputs and a nonempty output directory.

Release gate: inspect the generated records on the full current main checkout, review metadata for rights/public status, then approve generation and promotion of the complete fresh output under /feed/ on each main rebuild. The scoped .htaccess provides anonymous JSON CORS without credentials when enabled by hosting; verify response headers on staging. Do not modify workflows, deploy, or publish actual generated files from this draft. Atomic replacement/retirement of old generated files and the user-facing download page copy remain separate approved integration work; no live feed exists from this draft alone.

Synthetic tests cover public route/locale selection, exclusion of private/untracked/redirect/noindex pages, deterministic index and per-page data, refusing overwrite and source symlinks. No production data or network used.
