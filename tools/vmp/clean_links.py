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
