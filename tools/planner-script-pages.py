#!/usr/bin/env python3
"""Add the official script's page range to each planner chapter (planner/data/hs26-mathphys-bsc-1.json).

The scripts themselves are not in the repo (they are served by api/doc.php behind the login, viewed on
script.html and phys-script.html, PDF page = printed page + 15). The StudyHub lessons already link to the
script pages they explain (script.html#p161). For every chapter this script takes those links in its lesson,
keeps the biggest cluster of nearby pages (a few links point far away, e.g. to an appendix) and stores
  "script": {"from": 178, "to": 206}
Run it again after lessons change:  python3 tools/planner-script-pages.py
"""
import json, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
f = root / 'planner' / 'data' / 'hs26-mathphys-bsc-1.json'
d = json.loads(f.read_text())
SCRIPT = {'ana': {'href': 'script.html', 'title': 'Analysis I script (Einsiedler–Wieser)'},
          'phy': {'href': 'phys-script.html', 'title': 'Physik I script'}}
GAP = 12   # pages: links further apart than this start a new cluster

for s in d['subjects']:
    if s['k'] not in SCRIPT:
        continue
    s['script'] = SCRIPT[s['k']]
    pat = re.compile(r'href="' + re.escape(SCRIPT[s['k']]['href']) + r'#p(\d+)"')
    for c in s['chapters']:
        p = root / c['href']
        pages = sorted(int(x) for x in pat.findall(p.read_text())) if p.exists() else []
        c.pop('script', None)
        if not pages:
            continue
        clusters, cur = [], [pages[0]]
        for x in pages[1:]:
            if x - cur[-1] > GAP:
                clusters.append(cur); cur = []
            cur.append(x)
        clusters.append(cur)
        best = max(clusters, key=len)
        c['script'] = {'from': best[0], 'to': best[-1]}
        print(s['k'], c['n'], best[0], best[-1], '(%d of %d links)' % (len(best), len(pages)))

f.write_text(json.dumps(d, indent=2, ensure_ascii=False) + '\n')
