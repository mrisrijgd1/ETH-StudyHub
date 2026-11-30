# usage: python3 tools/check_page_de.py en.html de.html   (or: python3 tools/check_page_de.py --repo . serie-a01 refresher-02 ...)
import re, sys
def counts(s):
    return {
      "dollar": s.count("$"),
      "details": len(re.findall(r"<details", s)), "h2": len(re.findall(r"<h2", s)), "h3": len(re.findall(r"<h3", s)),
      "table": len(re.findall(r"<table", s)), "svg": len(re.findall(r"<svg", s)), "script": len(re.findall(r"<script", s)),
      "ids": len(re.findall(r"\sid=\"", s)),
    }
def check(en, de, name):
    a, b = counts(open(en, encoding="utf8").read()), counts(open(de, encoding="utf8").read())
    bad = [k for k in a if a[k] != b[k]]
    txt = open(de, encoding="utf8").read()
    if "«" in txt or "ß" in re.sub(r"<[^>]+>|\$[^$]*\$", "", txt): bad.append("quotes/ß")
    if '<html lang="de"' not in txt: bad.append("html lang")
    print(("OK   " if not bad else "FAIL ") + name, bad if bad else "")
    return not bad
if sys.argv[1] == "--repo":
    ok = all([check(f"{sys.argv[2]}/{n}.html", f"{sys.argv[2]}/de/{n}.html", n) for n in sys.argv[3:]])
else:
    ok = check(sys.argv[1], sys.argv[2], sys.argv[2])
sys.exit(0 if ok else 1)
