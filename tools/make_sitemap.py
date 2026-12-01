#!/usr/bin/env python3
"""Write sitemap.xml and add missing canonical + hreflang (en/de/x-default) tags.
Run from the repo root after adding or removing pages: python3 tools/make_sitemap.py
Skips noindex pages and redirect stubs. Idempotent."""
import glob, re, sys
BASE = "https://study-hub.ch/"
def read(p): return open(p, encoding="utf8").read()
def kind(s):
    if re.search(r'<meta[^>]+name=["\']robots["\'][^>]*noindex', s, re.I): return None
    if re.search(r'http-equiv=["\']?refresh', s, re.I): return None
    return True
pages = {p: read(p) for p in sorted(glob.glob("*.html") + glob.glob("de/*.html"))}
live = {p for p, s in pages.items() if kind(s)}
url = lambda p: BASE + ("" if p == "index.html" else p)
for p in sorted(live):
    s = pages[p]; add = ""
    if not re.search(r'<link[^>]+rel=["\']canonical', s):
        add += f'<link rel="canonical" href="{url(p)}">\n'
    twin = ("de/" + p) if not p.startswith("de/") else p[3:]
    if twin in live and "hreflang" not in s:
        en, de = (p, twin) if not p.startswith("de/") else (twin, p)
        add += (f'<link rel="alternate" hreflang="en" href="{url(en)}">\n'
                f'<link rel="alternate" hreflang="de" href="{url(de)}">\n'
                f'<link rel="alternate" hreflang="x-default" href="{url(en)}">\n')
    if add:
        s2 = s.replace("</head>", add + "</head>", 1)
        if s2 == s: sys.exit(f"{p}: no </head>")
        open(p, "w", encoding="utf8").write(s2)
urls = [url(p) for p in sorted(live)] + [BASE + "chemie/"]
open("sitemap.xml", "w", encoding="utf8").write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
print(len(urls), "urls")
