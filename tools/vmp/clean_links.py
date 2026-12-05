#!/usr/bin/env python3
"""After exam_items.py remove: drop contents-list entries that point to removed exercises, list other dangling in-page links."""
import re, glob, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
n = 0; left = []
for p in sorted(glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'de', '*.html'))):
    s = open(p, encoding='utf-8').read()
    ids = set(re.findall(r'id="([^"]+)"', s))
    def drop(m):
        global n
        if m.group(1) in ids: return m.group(0)
        n += 1; return ''
    t = re.sub(r'\s*<li><a href="#([^"]+)">(?:(?!</?li\b|<ol|<ul).)*?</a></li>', drop, s, flags=re.S)
    if t != s: open(p, 'w', encoding='utf-8').write(t)
    for h in re.findall(r'href="#([^"]+)"', t):
        if h not in ids: left.append((os.path.relpath(p, ROOT), h))
print('removed', n, 'contents entries')
for p, h in left: print('dangling\t%s\t#%s' % (p, h))

# links from other pages to removed exercises: keep the link to the page, drop the anchor that no longer exists
import subprocess
ids_cache, base_cache = {}, {}
def ids_of(path):
    if path not in ids_cache:
        ids_cache[path] = set(re.findall(r'id="([^"]+)"', open(path, encoding='utf-8').read())) if os.path.exists(path) else None
    return ids_cache[path]
def base_ids(path):
    # ids the page had before the removal (origin/main): only anchors that existed there and are gone now were removed by us
    if path not in base_cache:
        old = subprocess.run(['git', '-C', ROOT, 'show', 'origin/main:' + os.path.relpath(path, ROOT)], capture_output=True, text=True).stdout
        base_cache[path] = set(re.findall(r'id="([^"]+)"', old))
    return base_cache[path]
m = 0
for p in sorted(glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'de', '*.html'))):
    s = open(p, encoding='utf-8').read()
    def fix(mt):
        global m
        target = os.path.normpath(os.path.join(os.path.dirname(p), mt.group(2)))
        ids = ids_of(target)
        if ids is None or mt.group(3) in ids or mt.group(3) not in base_ids(target): return mt.group(0)
        m += 1
        return mt.group(1) + mt.group(2) + mt.group(4)
    t = re.sub(r'(href=")([^"#:]+\.html)#([^"]+)(")', fix, s)
    if t != s: open(p, 'w', encoding='utf-8').write(t)
print('dropped', m, 'anchors to removed exercises on other pages')
