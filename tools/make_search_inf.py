# Adds the Informatik pages (informatik.html, inf-method.html, inf-01..14) to assets/search-en.json.
# Reuses the page_entries() of the old index builder; run from the repo root, safe to run again.
# No German Informatik pages exist yet, so search-de.json is untouched.
# Entry = [kind, subject, title, where, url, snippet_or_answer_html, words]
import os, re, json, sys, unicodedata
from bs4 import BeautifulSoup
SKIP = {'pdf.html', 'script.html', 'phys-script.html', 'design-previews.html', 'final-preview.html', 'toolbox.html',
        'account.html', 'community.html', 'download.html', 'tips.html', 'help.html', 'path.html', 'more.html', 'flashcards.html'}
STOP = set('the and for with that this from are was were has have had not but you your its into also than then them they there their what when which where who how why can will would should could may might must one two any all each such only over under about after before between both does did done each very more most some same other these those our out off per via und der die das den dem des ein eine einer eines einem einen ist sind mit für von auf aus bei bis nach oder wie wir ihr sie es zu im in an am als auch nicht noch nur so dass wenn dann man kann wird werden hat haben sein war'.split())

def fold(s):
    s = s.lower().replace('ß', 'ss')
    return ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.combining(c))

def words(*texts, cap=500):
    t = ' '.join(texts)
    t = re.sub(r'\\(?:begin|end)\{[^}]*\}', ' ', t)
    t = re.sub(r'\\[a-zA-Z]+', ' ', t)
    out, seen = [], set()
    for w in re.findall(r'[a-z0-9]+', fold(t)):
        if len(w) < 2 or w in STOP or w in seen: continue
        seen.add(w); out.append(w)
        if len(out) >= cap: break
    return ' '.join(out)

def clean(s):
    return re.sub(r'\s+', ' ', s).strip()

def snippet(text, n=200):
    text = clean(text)
    if len(text) <= n: return text
    cut = n
    if text[:cut].count('$') % 2:  # don't cut inside inline math
        j = text.find('$', cut)
        cut = j + 1 if 0 <= j < n + 120 else text.rfind('$', 0, cut)
    k = text.rfind(' ', 0, cut) if text[cut - 1:cut] != '$' else cut
    return text[:k if k > 40 else cut].rstrip(' ,;:') + ' …'

def subject(f):
    if f.startswith('phys') or f == 'physics.html': return 'p'
    if f.startswith(('lesson-', 'refresher-')) or f in ('analysis.html', 'exam-map.html', 'docs.html', 'skipped.html', 'moves.html'): return 'a'
    return 'g'

def kind_of(hid, title):
    t = title.lower()
    if re.match(r'ex-|bonus|ct-', hid) or t.startswith(('exercise', 'aufgabe', 'übung', 'coding task')): return 'ex'
    if hid.startswith('we-') or t.startswith(('worked example', 'beispiel', 'durchgerechnetes')): return 'ex'
    if hid.startswith('proof') or t.startswith(('proof', 'beweis')): return 'proof'
    if hid.startswith('recipe') or t.startswith(('recipe', 'rezept')): return 'recipe'
    return 'sec'

HEAD = re.compile(r'<h([23])\b[^>]*\bid="([^"]+)"[^>]*>(.*?)</h\1>', re.S)

def page_entries(f, html):
    soup_title = re.search(r'<title>(.*?)</title>', html, re.S)
    ptitle = clean(BeautifulSoup(soup_title.group(1), 'html.parser').get_text()) if soup_title else f
    ptitle = re.sub(r'\s*[·|–-]\s*StudyHub\s*$', '', ptitle)
    eb = re.search(r'<span class="eyebrow">(.*?)</span>', html, re.S)
    eb = clean(BeautifulSoup(eb.group(1), 'html.parser').get_text()) if eb else ''
    mm = re.search(r'·\s*((?:Lesson|Lektion|Refresher unit|Repetitionseinheit|Einheit)\s*\d+)', eb)
    if mm and not ptitle.startswith(('Unit', 'Einheit')): ptitle = mm.group(1) + ' · ' + ptitle
    m = re.search(r'<main\b[^>]*>(.*)</main>', html, re.S)
    if not m: return []
    main = m.group(1)
    main = re.sub(r'(?s)<(script|style|nav|aside)\b.*?</\1>', ' ', main)
    sub, out = subject(f), []
    # the page itself (title + lead)
    lead = re.search(r'<p class="lead">(.*?)</p>', main, re.S)
    lt = clean(BeautifulSoup(lead.group(1), 'html.parser').get_text()) if lead else ''
    out.append(['page', sub, ptitle, '', f, snippet(lt), words(ptitle, lt)])
    heads = list(HEAD.finditer(main))
    for i, h in enumerate(heads):
        hid = h.group(2)
        title = clean(BeautifulSoup(h.group(3), 'html.parser').get_text())
        if not title or hid in ('contents', 'toc', 'inhalt'): continue
        end = heads[i + 1].start() if i + 1 < len(heads) else len(main)
        chunk = BeautifulSoup(main[h.end():end], 'html.parser')
        if hid.startswith('words-for') or title.startswith(('Words for', 'Wörter', 'Begriffe')):
            for tr in chunk.select('tbody tr'):
                td = [clean(c.get_text()) for c in tr.find_all('td')]
                if len(td) >= 2 and td[0]:
                    out.append(['word', sub, '%s · %s' % (td[0], td[1]), ptitle, '%s#%s' % (f, hid), '', words(td[0], td[1])])
            continue
        if f == 'moves.html':
            continue
        for d in chunk.select('details'):
            d.decompose()  # folded solutions are not shown in snippets, but still searchable below
        text = chunk.get_text(' ')
        full = BeautifulSoup(main[h.end():end], 'html.parser').get_text(' ')
        if not clean(full) and not title: continue
        out.append([kind_of(hid, title), sub, title, ptitle, '%s#%s' % (f, hid), snippet(text), words(title, full)])
    if f == 'moves.html':
        for c in re.finditer(r'<div class="mcard" id="([^"]+)">(.*?)</div>\s*(?=<div class="mcard"|</div>)', main, re.S):
            cs = BeautifulSoup(c.group(2), 'html.parser')
            hd = cs.find(['h3', 'h4', 'strong'])
            name = clean(hd.get_text()) if hd else c.group(1)
            if hd: hd.decompose()
            out.append(['move', 'a', name, ptitle, '%s#%s' % (f, c.group(1)), snippet(cs.get_text(' '), 240), words(name, cs.get_text(' '))])
    return out

def card_entries(html, where):
    out = []
    s = BeautifulSoup(html, 'html.parser')
    for c in s.select('#fc-pool .fc'):
        t = c.get('data-t')
        if t == 'move': continue  # moves come from the moves library
        q, a = c.select_one('.q'), c.select_one('.a')
        if not q or not a: continue
        l = c.get('data-l', '1')
        for x in a.select('a'):
            x.unwrap()
        out.append([t, 'a', clean(q.decode_contents()), where + ' · %s' % l, 'flashcards.html#l%s-%s' % (l, l),
                    clean(a.decode_contents()), words(q.get_text(' '), a.get_text(' '))])
    return out

if __name__ == '__main__':
    P = 'assets/search-en.json'
    keep = [e for e in json.load(open(P, encoding='utf-8')) if not re.match(r'(inf-\d\d|informatik|inf-method)\.html', e[4])]
    new = []
    for f in ['informatik.html', 'inf-method.html'] + ['inf-%02d.html' % n for n in range(1, 15)]:
        new += [e for e in page_entries(f, open(f, encoding='utf-8').read()) if e[6]]
    json.dump(keep + new, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(new), 'Informatik entries;', len(keep + new), 'total')
