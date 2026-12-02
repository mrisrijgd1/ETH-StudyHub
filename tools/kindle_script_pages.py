#!/usr/bin/env python3
"""Puts official script pages into the signed-in Kindle book (tools/make_kindle.js --private calls this).
The book has one blank placeholder page per cited script page, named "script-p<printed page>". Each one gets the
real script page drawn on it, scaled to the Kindle page, so the links in the lessons land on it.
Usage: kindle_script_pages.py <book.pdf> <script.pdf> <offset> <printed page> ...  (PDF page = printed + offset)"""
import sys
from pypdf import PdfReader, PdfWriter, Transformation

book, script, offset, wanted = sys.argv[1], sys.argv[2], int(sys.argv[3]), [int(x) for x in sys.argv[4:]]
w = PdfWriter(clone_from=book)
src = PdfReader(script)
dests = {}
for name, d in w.named_destinations.items():
    name = str(name).lstrip('/')
    if name.startswith('script-p'):
        dests[name] = w.get_destination_page_number(d)
missing = 0
for n in wanted:
    key = 'script-p%d' % n
    if key not in dests:
        print('  no placeholder for', key); missing += 1; continue
    i = n + offset - 1
    if not 0 <= i < len(src.pages):
        print('  script page %d is outside the script' % n); continue
    sp, page = src.pages[i], w.pages[dests[key]]
    sw, sh = float(sp.mediabox.width), float(sp.mediabox.height)
    if sp.get('/Rotate', 0) in (90, 270):
        sw, sh = sh, sw
    pw, ph = float(page.mediabox.width), float(page.mediabox.height)
    s = min(pw / sw, ph / sh)
    page.merge_transformed_page(sp, Transformation().scale(s).translate((pw - sw * s) / 2 - float(sp.mediabox.left) * s,
                                                                       (ph - sh * s) / 2 - float(sp.mediabox.bottom) * s), over=True)
with open(book, 'wb') as f:
    w.write(f)
print('  script pages placed: %d of %d' % (len(wanted) - missing, len(wanted)))
sys.exit(1 if missing else 0)
