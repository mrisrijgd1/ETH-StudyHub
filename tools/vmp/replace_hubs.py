#!/usr/bin/env python3
"""Replace the old-exam hub pages (exam map, exam lists, timed mocks) with a short notice. Keeps formula sheets."""
import re, os, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NOTE = {
 'en': ('<section class="box"><h2 id="old-exams">Old exams</h2>'
        '<p>Old exams and their solutions are not part of StudyHub. The VMP keeps the exam collection for ETH students: '
        '<a href="https://vmp.ethz.ch" rel="noopener">vmp.ethz.ch</a> (ETH login).</p>'
        '<p>Every lesson still has its own exercises, written by StudyHub, and the lesson plan is on the subject page.</p></section>'),
 'de': ('<section class="box"><h2 id="old-exams">Alte Prüfungen</h2>'
        '<p>Alte Prüfungen und ihre Lösungen sind nicht Teil von StudyHub. Die Prüfungssammlung für ETH-Studierende führt der VMP: '
        '<a href="https://vmp.ethz.ch" rel="noopener">vmp.ethz.ch</a> (ETH-Login).</p>'
        '<p>Jede Lektion hat weiterhin eigene Aufgaben von StudyHub, und der Lektionsplan steht auf der Fachseite.</p></section>'),
}
LEAD = {
 'docs.html': ('The official formula sheets, opening in the viewer.', 'Die offiziellen Formelsammlungen, zum Öffnen im Viewer.'),
 'phys-docs.html': ('The official formula sheets, opening in the viewer.', 'Die offiziellen Formelsammlungen, zum Öffnen im Viewer.'),
 'exam-map.html': ('Old exams are not part of StudyHub.', 'Alte Prüfungen sind nicht Teil von StudyHub.'),
 'linalg-exams.html': ('Old exams are not part of StudyHub.', 'Alte Prüfungen sind nicht Teil von StudyHub.'),
 'mock.html': ('Timed mocks will come back with exams written by StudyHub or exams a lecturer has allowed.',
               'Probeprüfungen kommen zurück, mit Prüfungen von StudyHub oder solchen, die Dozierende erlaubt haben.'),
}
for name, (le, ld) in LEAD.items():
    for lang, path in (('en', name), ('de', os.path.join('de', name))):
        p = os.path.join(ROOT, path)
        if not os.path.exists(p): continue
        s = open(p, encoding='utf-8').read()
        a = s.index('</header>', s.index('<main')) + len('</header>')
        fb = s.find('<p class="fb-line"', a)
        b = fb if fb != -1 else s.index('</main>', a)
        keep = ''
        m = re.search(r'<h2 id="formula-sheets".*?(?=<h2 |$)', s[a:b], re.S)
        if m:
            keep = m.group(0)
            # close any section/div that wrapped the heading
            keep = re.sub(r'\s*(<section[^>]*>|<div[^>]*>)\s*$', '', keep)
            opened = len(re.findall(r'<(?:section|div)\b', keep)) - len(re.findall(r'</(?:section|div)>', keep))
            if opened < 0: keep = re.sub(r'(</(?:section|div)>\s*){%d}$' % -opened, '', keep.rstrip())
        s = s[:a] + '\n' + keep + '\n' + NOTE[lang] + '\n' + s[b:]
        s = re.sub(r'(<p class="lead">).*?(</p>)', lambda m: m.group(1) + (le if lang == 'en' else ld) + m.group(2), s, count=1, flags=re.S)
        s = re.sub(r'\s*<script src="(?:\.\./)?assets/mock\.js[^"]*" defer></script>', '', s)
        s = re.sub(r'\s*<div id="sh-mock"[^>]*>.*?</div>', '', s, flags=re.S)
        open(p, 'w', encoding='utf-8').write(s)
        print('rewrote', path)
json.dump([], open(os.path.join(ROOT, 'assets', 'mock-exams.json'), 'w'))
print('emptied assets/mock-exams.json')
