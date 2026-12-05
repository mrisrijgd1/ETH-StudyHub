# Personal add-ons via the connector: proposal (24 Nov 2026)

Status: PROPOSAL for Mridul, nothing built. Thread "Design personal add-ons via the connector".

## Idea (Mridul, 24 Nov)
Each user can add features only they see (e.g. Send-to-Kindle button), built by their own AI through the StudyHub connector.
Small add-ons stored by StudyHub, big ones stored on the user's side; the user keeps getting StudyHub updates.
Replaces download.html section 3 "Make your own version with Claude".

## What exists today
- Connector `design` tool + assets/overlay.js: safe tokens only (theme, colours, font, size, density, width, hide sections),
  saved in my_items key "design", versioned (undo/history/reset). This is the seed: add-ons extend the same pattern.

## Safety rules for any option
- Add-on code never runs on the study-hub.ch page itself (it could read the login token or other data).
- Add-ons only ever load for their owner. No sharing between users in v1.
- No official PDFs, script pages or handwritten notes inside add-ons; library stays behind the connector's locks.
- Every change undoable (same history as design).

## Options
A. Add-on catalogue (safe blocks). Fixed list of add-on types the site knows: pinned note/box in a lesson, hide or reorder
   sections, own page in Markdown + maths, own flashcard deck, extra button (e.g. Send to Kindle, open in my notes app).
   Stored as checked JSON in the user's account. New connector tool `addons` (add/list/change/remove). Safest, small, but
   only what we planned for.
B. Own code in a sandbox. The AI writes a small HTML/JS add-on (size cap, e.g. 200 KB) stored in the account. It runs in a
   sandboxed frame on a separate origin, talks to the page through a narrow message API (read this lesson's text, read my
   notes, show a panel/button). Can't reach login or other users. Much more freedom.
C. Own hosting for big add-ons. Same sandbox as B, but StudyHub only stores a link to the add-on on the user's own space
   (e.g. their GitHub Pages). Unlimited size, they keep updating it, our site updates underneath.

## Recommendation
Phase 1: A, with Send to Kindle as the first catalogue add-on (built in thread "Send StudyHub lessons to Kindle").
Phase 2: B + C together (same sandbox, two storage places), then replace download.html section 3 with
"Build your own add-on with your AI". Keep sections 1-2 (offline download) unless Mridul says otherwise.
Storage: user data is moving to Infomaniak MariaDB (api/db.php), so add-ons go in a table there, not Supabase.

## PAUSED 24 Nov 21:39 (Mridul: stop, credits). Mridul chose A + B + C now, plus D = live content feed for own sites.
WIP pushed to branch claude/project-thread-6yhcut (repo ETH-StudyHub), no PR yet, not tested:
- assets/addons.js done (types note/link/kindle/code/hosted, sandbox frame without allow-same-origin, postMessage API, manage list).
- account.js loads addons.js; account.js?v bumped to ad1124a on all pages; account.html "Your add-ons" section (EN only);
  shdb.php allows my_items key 'addons'; my.js history key 'addons'.
TODO: connector tool `addons` in connector/supabase/functions/studyhub-mcp (tools.ts + personal.ts; actions types/list/add/update/remove,
same checks as cleanOne in addons.js, rule 6 mention); feed (D): tools/build_feed.py -> feed/index.json + feed/<page>.json, CORS header in
.htaccess, deploy step; replace download.html section 3 with "Build your own add-on / own site with your AI"; browser test; PR + merge.
Kindle interface agreed with Kindle thread: ebooks/index.json entries {course, title, file, bytes, updated, volume?}, courses
analysis-1 / physics-1 / linear-algebra / informatik. v1 button = download + open amazon.com/sendtokindle; email later (SMTP = Mridul's call).
VISION RULE (Mridul 24 Nov 21:41): add-ons must not break simplicity / "never too much choice" / one house voice (direction.md, STANDARD.md).
On resume: keep add-ons connector-driven and out of the default UI; guests and users without add-ons see NOTHING new.
So hide the account.html "Your add-ons" section unless the user has at least one add-on (currently it shows to everyone: fix).
KINDLE FORMAT (26 Nov): ebooks may become ebooks/<course>.pdf with index.json "format":"pdf"|"epub". On resume: addons.js kindle() regex must accept .pdf too (currently only .epub).
### B16 Personal add-ons via the connector (L; owner MA; handed over from the add-ons thread 30 Nov)
Handoff: /mnt/project-files/handoffs/personal-addons-proposal.md (full TODO list). WIP branch claude/project-thread-6yhcut on ETH-StudyHub (no PR, untested; rebase on main first, since main moved a lot since 24 Nov, and re-bump account.js ?v).
Decided by Mridul: A (ready-made types: note, link button, Send to Kindle) + B (own code in sandboxed frame, stored in account) + C (own code hosted on the user's own space, link only) + D (live content feed so people can build their own site that auto-updates). Replaces download.html section 3 "Make your own version with Claude".
HIDDEN rule (Mridul 24 + 25 Nov): add-ons are connector-only and invisible by default. Guests and users without add-ons see nothing new; the "Your add-ons" section on account.html appears only when the user has at least one.
Safety: add-on code never runs on the study-hub.ch page (sandbox without allow-same-origin), loads only for its owner, reads only what it declared; stored in Infomaniak MariaDB (my_items key "addons", versioned).
Kindle button: uses B15's ebooks/index.json; must accept format pdf (current WIP regex only allows .epub).
Done when: connector tool `addons` (types/list/add/update/remove), feed built at deploy with CORS, download.html section 3 replaced, browser-tested signed in and as guest, passes the "Every feature" bar (B14). Under a feature freeze to 19 Feb this moves to LATER.

