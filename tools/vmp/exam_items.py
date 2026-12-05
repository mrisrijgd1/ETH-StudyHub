#!/usr/bin/env python3
"""Find every old-exam item in the StudyHub pages (EN + DE) and say which exam and lecturer it comes from.

    python3 tools/vmp/exam_items.py report              # table of all items (TSV)
    python3 tools/vmp/exam_items.py remove LECTURER...  # delete those lecturers' items from the pages
    python3 tools/vmp/exam_items.py remove --all        # delete every old-exam item

Written for the VMP removal (Dec 2026). An item = one exercise (h3 id="ex-..."/"bonus...") up to the next heading
or the end of its box. Items written by StudyHub or taken from this semester's sheets/quizzes are never touched.
EXAM_LECTURER maps an exam id to its lecturer; fix it there if a lecturer turns out to be wrong.
"""
import re, sys, glob, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# exam id -> lecturer (ETH course catalogue / exam title pages, checked 5 Dec 2026)
EXAM_LECTURER = {}
for s in ('HS21', 'FS22', 'mock HS21', '2011 summer', '2012 winter', '2017 summer', '2018 winter'):
    EXAM_LECTURER['Analysis ' + s] = 'Einsiedler'
for s in ('HS22', 'FS23'): EXAM_LECTURER['Analysis ' + s] = 'Felder'
for s in ('HS23', 'FS24', 'FS26'): EXAM_LECTURER['Analysis ' + s] = 'Figalli'
EXAM_LECTURER['Analysis HS24'] = 'Kobel-Keller'
EXAM_LECTURER['Analysis older Einsiedler exams'] = 'Einsiedler'
EXAM_LECTURER['Analysis PVK HS25'] = 'PVK Schoppe'
EXAM_LECTURER['Analysis practice 2018/19'] = 'practice exams (author unknown)'
for s in ('HS23', 'FS24', 'FS25', 'HS25', 'FS26'): EXAM_LECTURER['Physics ' + s] = 'Ensslin'
EXAM_LECTURER['Physics FS23'] = 'Wegscheider'
for s in ('HS19', 'FS20', 'HS20', 'FS21'): EXAM_LECTURER['Physics ' + s] = 'Grange'
EXAM_LECTURER['Physics Probeklausur HS26'] = 'Rupp (course material)'
for s in ('HS16', 'FS17', 'HS17', 'FS18'): EXAM_LECTURER['LA ' + s] = 'Akveld'
for s in ('HS18', 'FS19', 'HS21'): EXAM_LECTURER['LA ' + s] = 'Pink'
EXAM_LECTURER['LA FS20'] = 'Willwacher'
for s in ('HS20', 'mock HS20'): EXAM_LECTURER['LA ' + s] = 'Akka'
for s in ('HS18', 'FS19'): EXAM_LECTURER['Informatik ' + s] = 'Schwerhoff + Friedrich Wicker'

SUBJ = [('lesson-', 'Analysis'), ('refresher-', 'Analysis'), ('serie-a', 'Analysis'), ('phys-', 'Physics'),
        ('serie-p', 'Physics'), ('linalg-', 'LA'), ('serie-l', 'LA'), ('inf-', 'Informatik'), ('serie-i', 'Informatik'),
        ('chem-', 'Chemie')]
MONTHS = {'january': 1, 'januar': 1, 'february': 2, 'februar': 2, 'spring': 2, 'winter': 2, 'august': 8, 'summer': 8, 'sommer': 8}

def subject(path):
    b = os.path.basename(path)
    for p, s in SUBJ:
        if b.startswith(p): return s
    return None

def lecturer(exam):
    if exam in EXAM_LECTURER: return EXAM_LECTURER[exam]
    subj, _, rest = exam.partition(' ')
    if subj == 'Informatik' and rest.startswith('IFMP'): return 'Gärtner'
    if subj == 'Chemie':
        y = re.search(r'\d{4}', rest)
        if not y: return 'Chemie (year not stated)'
        y = int(y.group())
        return 'Wörner' if y >= 2018 else 'Merkt (probably)'
    if subj == 'Physics': return 'older Physics exams (lecturer not printed)'
    if subj == 'LA': return 'older Linear Algebra exams (lecturer not printed)'
    if subj == 'Informatik': return 'older Informatik exams (lecturer not looked up)'
    return 'unknown'

STUDYHUB = re.compile(r"Written by StudyHub|Von StudyHub|Made and marked by StudyHub|in the style of|im Stil|StudyHub's|von StudyHub", re.I)
CHECK = re.compile(r'exam format|Prüfungsformat|exam style|Prüfungsstil|real exam question|echten Prüfungsaufgabe', re.I)
COURSE = re.compile(r'Übungsblatt|exercise sheet|Serie\s*\d|Hausquiz|Quiz\s*\d|Lernblatt|Probequiz', re.I)
REAL = re.compile(r'real (mock[- ])?exam|echte[nr]? (Probe)?[Pp]rüfung|Original|old(er)? .{0,20}exam|Klausur|Basisprüfung|Konzeptfrage|IFMP', re.I)

def exams_in(text, subj):
    t = text
    found = set()
    if subj == 'Analysis':
        if re.search(r'mock(-exam)? HS21|HS21 mock|Probeprüfung HS21', t): found.add('mock HS21')
        if re.search(r'PVK', t): found.add('PVK HS25')
        if re.search(r'Einsiedler-style|unofficial practice|inoffizielle', t, re.I): found.add('practice 2018/19')
        if re.search(r'(2011|summer 2011|2011 summer)', t): found.add('2011 summer')
        if re.search(r'2012', t): found.add('2012 winter')
        if re.search(r'2017', t): found.add('2017 summer')
        if re.search(r'winter 2018|2018 winter|Winter 2018|Winterprüfung 2018', t): found.add('2018 winter')
        if re.search(r'older Einsiedler|ältere[n]? Einsiedler', t): found.add('older Einsiedler exams')
        t2 = re.sub(r'mock(-exam)? HS21|HS21 mock|PVK[^,;)]*', '', t)
        for s in re.findall(r'\b((?:HS|FS)2[1-6])\b', t2): found.add(s)
    elif subj == 'Physics':
        if re.search(r'Probeklausur|practice exam HS26|Rupp', t): found.add('Probeklausur HS26')
        for s in re.findall(r'\b((?:HS|FS)\d{2})\b', t): found.add(s)
    elif subj == 'LA':
        if re.search(r'mock exam HS20|Probeprüfung HS20|Akka.{0,20}mock|mock.{0,30}Akka', t): found.add('mock HS20')
        for s in re.findall(r'\b((?:HS|FS)\d{2})\b', t): found.add(s)
    elif subj == 'Informatik':
        for w, y in re.findall(r'(?:Informatik exam|Informatikprüfung)\s+(summer|winter|Sommer|Winter)\s+(20\d\d)', t):
            y = int(y); w = w.lower()
            sess = ('FS%02d' % (y % 100)) if w in ('summer', 'sommer') else ('HS%02d' % (y % 100))
            found.add(sess)
        for y in re.findall(r'IFMP[^0-9]{0,20}(?:\w+ )?(20\d\d)', t): found.add('IFMP ' + y)
        for m, y in re.findall(r'(January|August|Januar)\s+(20\d\d)', t): found.add('IFMP ' + y)
        for s in re.findall(r'\b((?:HS|FS)\d{2})\b', t): found.add(s)
    elif subj == 'Chemie':
        for w, y in re.findall(r'(January|February|August|spring|winter|summer|Februar|Januar|Sommer)\s+(20\d\d)', t, re.I):
            found.add('%s-%02d' % (y, MONTHS[w.lower()]))
        for s, y in re.findall(r'\b(HS|FS)\s?(20\d\d)\b', t): found.add('%s %s' % (s, y))
        for y in re.findall(r'Probeklausur HS(20\d\d)', t): found.add('Probe ' + y)
        if not found and REAL.search(t): found.add('year not stated')
        return {'Chemie ' + f if not f.startswith('year') else 'Chemie ' + f for f in found}
    return {subj + ' ' + f for f in found}

HEAD = re.compile(r'<h3 id="((?:ex|bonus|exam|we|ct|task)[^"]*)"[^>]*>(.*?)</h3>', re.S)
BOUND = re.compile(r'<h[23]\b|</section>')
DIVTAG = re.compile(r'<(/?)div\b[^>]*>')

def region(s, start):
    """from the heading to the next h2/h3, or the end of the div that holds the heading (whole box if the heading opens it)"""
    nxt = BOUND.search(s, start + 4)
    end = nxt.start() if nxt else len(s)
    depth = 0
    for m in DIVTAG.finditer(s, start, end):
        if m.group(1): 
            if depth == 0:
                end = m.start(); break
            depth -= 1
        else: depth += 1
    # heading is the first thing in a <div class="box">: take the whole box
    pre = s[:start].rstrip()
    m = re.search(r'<div class="box[^"]*">\s*$', pre)
    if m and s[end:end + 6] == '</div>':
        return m.start(), end + 6
    return start, end

def items(path):
    s = open(path, encoding='utf-8').read()
    subj = subject(path)
    if not subj: return s, []
    out = []
    for h in HEAD.finditer(s):
        a, b = region(s, h.start())
        head = re.sub('<[^>]+>', '', h.group(2))
        body = s[h.end():b]
        src = re.search(r'<p class="examsrc">(.*?)</p>', body[:3000], re.S)
        srct = re.sub('<[^>]+>', '', src.group(1)) if src else ''
        links = ' '.join(re.findall(r'href="([^"]*\.pdf[^"]*)"', s[h.start():h.end()] + (src.group(0) if src else '')))
        info = head + ' | ' + srct + ' | ' + links
        if STUDYHUB.search(srct + head) and not REAL.search(srct): kind = 'studyhub'
        else:
            ex = exams_in(head + ' ' + srct + ' ' + links, subj)
            if ex: kind = 'exam'
            elif COURSE.search(head + srct): kind = 'course'
            elif REAL.search(srct + head): kind = 'exam'
            elif CHECK.search(srct + head): kind = 'check'
            else: kind = 'other'
        if kind in ('check', 'other', 'studyhub', 'course'):
            inner = exams_in(re.sub('<[^>]+>', ' ', body), subj) if kind != 'studyhub' else set()
            if kind == 'check' and inner: kind = 'mixed'
        exams = sorted(exams_in(head + ' ' + srct + ' ' + links, subj)) if kind == 'exam' else []
        if kind == 'exam' and not exams: exams = [subj + ' (exam not identified)']
        out.append(dict(page=os.path.relpath(path, ROOT), id=h.group(1), start=a, end=b, head=head.strip(), src=srct.strip(),
                        kind=kind, exams=exams, lecturers=sorted({lecturer(e) for e in exams})))
    return s, out

def pages():
    return sorted(glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'de', '*.html')))

def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'report'
    if cmd == 'report':
        print('page\tid\tkind\tlecturers\texams\theading')
        for p in pages():
            for it in items(p)[1]:
                if it['kind'] in ('exam', 'check', 'mixed'):
                    print('\t'.join([it['page'], it['id'], it['kind'], '; '.join(it['lecturers']), '; '.join(it['exams']), it['head'][:90]]))
    elif cmd == 'remove':
        want = sys.argv[2:]
        n = 0
        for p in pages():
            s, its = items(p)
            cut = [it for it in its if it['kind'] == 'exam' and ('--all' in want or any(l in want for l in it['lecturers']))]
            if not cut: continue
            for it in sorted(cut, key=lambda x: -x['start']):
                s = s[:it['start']] + '<!-- removed: old exam item (VMP, Dec 2026) -->' + s[it['end']:]
                n += 1
            open(p, 'w', encoding='utf-8').write(s)
        print('removed', n, 'items')
    elif cmd == 'refs':
        # every exam mention left on a page outside the old-exam items (prose, 'exam' boxes, 'Related exam' lines)
        pat = re.compile(r'\b(?:HS|FS)\d{2}\b|Einsiedler (?:HS|FS|mock)|Figalli|Felder|Kobel-Keller|PVK|IFMP|Klausur|real exam|echte[nr]? Prüfung|old exam|alte[nr]? Prüfung|Altprüfung|exam (?:summer|winter) 20|Informatikprüfung')
        tot = 0
        for p in pages():
            s, its = items(p)
            spans = [(it['start'], it['end']) for it in its if it['kind'] == 'exam']
            txt = s
            for a, b in sorted(spans, reverse=True): txt = txt[:a] + txt[b:]
            txt = re.sub(r'<script.*?</script>|<style.*?</style>|<head.*?</head>', '', txt, flags=re.S)
            hits = pat.findall(re.sub('<[^>]+>', ' ', txt))
            if hits:
                tot += len(hits)
                print('%s\t%d\t%s' % (os.path.relpath(p, ROOT), len(hits), ', '.join(sorted(set(hits))[:12])))
        print('total\t%d' % tot)
    else:
        sys.exit(__doc__)

if __name__ == '__main__':
    main()
