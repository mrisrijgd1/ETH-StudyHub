#!/usr/bin/env python3
"""Build the Chemie I (PC) lesson pages from tools/chem/src/{en,de}/NN.html.

Usage: python3 tools/chem/build.py            (run from the repository root)

Each source file is the body of one lesson (everything between the lesson header and the
footer). The builder wraps it in the current Physics lesson shell (head, design styles, reader),
adds the header, the contents list (from the h2/h3 ids) and the footer, and writes
chem-NN.html and de/chem-NN.html. It also builds the moves page and the course hub.
Template pages: phys-05.html and de/phys-05.html (re-run after the shared head changes).
"""
import json, os, re, sys, html

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
LESSONS = json.load(open(os.path.join(HERE, 'lessons.json'), encoding='utf-8'))
MOVES = json.load(open(os.path.join(HERE, 'moves.json'), encoding='utf-8'))
N = len(LESSONS)

T = {
  'en': dict(subject='Chemie I (PC)', lesson='Lesson', of='of', home='Chemie home', contents='Contents',
             nav='Lesson navigation', modes='Subject modes', lessons='Lessons', practice='Exams &amp; library',
             moves='Moves', script='Script', flash='Flashcards', fb='Give feedback',
             desc='Chemie I (PC) lesson {n}: {t}. Study help for ETH Zurich first-year students, following the official course script.'),
  'de': dict(subject='Chemie I (PC)', lesson='Lektion', of='von', home='Chemie-Start', contents='Inhalt',
             nav='Navigation der Lektion', modes='Bereiche im Fach', lessons='Lektionen', practice='Prüfungen &amp; Bibliothek',
             moves='Moves', script='Skript', flash='Lernkarten', fb='Feedback geben',
             desc='Chemie I (PC) Lektion {n}: {t}. Lernhilfe für ETH-Erstsemester, nach dem offiziellen Vorlesungsskript.'),
}

CHEM_CSS = """<style>
/* Chemie additions: periodic-table chips, reaction lines, small tables, the score box */
.lessons{list-style:none;padding:0;display:grid;gap:.7rem}
.lcard{background:var(--surface);border:1px solid var(--rule);border-left:3px solid var(--story-edge);border-radius:0 8px 8px 0;padding:.8rem 1.1rem;display:flex;flex-direction:column;gap:.35rem}
.lcard>a{text-decoration:none;display:flex;flex-direction:column;gap:.1rem}
.lcard .lnum{font-family:var(--font-util);font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}
.lcard .ltitle{font-family:var(--font-display);font-size:1.15rem;color:var(--ink)}
.lcard>a:hover .ltitle{text-decoration:underline}
.lcard p{color:var(--muted);font-size:.93rem;margin:0}
.rxn{display:block;overflow-x:auto;text-align:center;margin:.4rem 0}
.chip{display:inline-block;border:1px solid var(--rule);border-radius:6px;padding:0 .35rem;font-family:var(--font-util);font-size:.85em}
.score-box{border:1px solid var(--rule);border-left:4px solid var(--accent);border-radius:10px;padding:.8rem 1rem;margin:.8rem 0}
.score-box label{display:flex;justify-content:space-between;gap:1rem;align-items:center;padding:.2rem 0}
.score-box input{width:4.5rem;font:inherit;padding:.15rem .3rem;border:1px solid var(--rule);border-radius:6px;background:transparent;color:inherit}
.score-box output{display:block;margin-top:.4rem;font-weight:600}
.sim{border:1px solid var(--rule,#ccd);border-radius:12px;padding:.7rem;margin:.6rem 0}
.sim-ctl{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem;align-items:center;margin-bottom:.4rem}
.sim-ctl label{display:block;font-size:.85rem;min-width:9rem;flex:1}
.sim-ctl input[type=range]{display:block;width:100%;accent-color:var(--accent,#5b5bd6)}
.sim svg{width:100%;height:auto;display:block}
.sim svg text{font:13px system-ui,sans-serif;fill:currentColor}
.sim-read{font-family:var(--font-util);font-size:.9rem;margin-top:.3rem}
.mc{list-style:upper-alpha}
main td,main th{overflow-wrap:anywhere;hyphens:auto}
.badday{display:flex;gap:.7rem;align-items:flex-start;margin:1rem 0;padding:.75rem 1rem;border-radius:12px;background:color-mix(in srgb,var(--accent,#5b5bd6) 9%,transparent);border:1px solid color-mix(in srgb,var(--accent,#5b5bd6) 35%,transparent)}.badday .bd-ico{font-size:1.3rem;line-height:1.3}.badday strong{color:var(--accent,#5b5bd6)}
</style>
"""

SCORE_JS = """<script>
(function(){document.querySelectorAll('.score-box').forEach(function(box){
  var key='sh-chem-score:'+location.pathname.replace(/^.*\\//,'')+':'+(box.id||'');
  var ins=[].slice.call(box.querySelectorAll('input[data-max]')),out=box.querySelector('output');
  var pass=+box.dataset.pass,must=box.dataset.must,mustMin=+box.dataset.mustMin,de=document.documentElement.lang==='de';
  try{var saved=JSON.parse(localStorage.getItem(key)||'[]');ins.forEach(function(x,i){if(saved[i]!=null&&saved[i]!=='')x.value=saved[i];});}catch(e){}
  function upd(){var tot=0,max=0,ok=true;ins.forEach(function(x){var m=+x.dataset.max,v=Math.max(0,Math.min(m,Math.floor(2*(+x.value||0))/2));max+=m;tot+=v;if(x.name===must&&v<mustMin)ok=false;});
    var done=tot>=pass&&ok;out.textContent=tot+' / '+max+' · '+(done?(de?'Geschafft: du bist fertig mit dieser Lektion.':'Done: you have finished this lesson.'):(de?'Noch nicht ganz: wiederhole die Teile, die gefehlt haben, wenn du so weit bist.':'Not yet: redo the parts you missed when you are ready.'));
    try{localStorage.setItem(key,JSON.stringify(ins.map(function(x){return x.value;})));}catch(e){}}
  ins.forEach(function(x){x.addEventListener('input',upd);});upd();});})();
</script>
"""


SPLIT_TOKENS = ('=', r'\iff', r'\implies', r'\approx', r'\to', r'\Rightarrow', r'\quad', r'\qquad', '<', '>', r'\le', r'\ge', r'\lt', r'\gt')


def split_inline(tex, limit=34):
    """Cut a long inline formula at top-level relation signs into pieces that can wrap."""
    if len(tex) <= limit:
        return [tex]
    parts, depth, cur, i = [], 0, '', 0
    while i < len(tex):
        c = tex[i]
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
        hit = None
        if depth == 0 and cur.strip() and len(cur) > 8:
            for tkn in SPLIT_TOKENS:
                if tex.startswith(tkn, i) and (tkn[0] != '\\' or not tex[i + len(tkn):i + len(tkn) + 1].isalpha()):
                    hit = tkn
                    break
        if hit and not cur.rstrip().endswith(('\\left', '&')) and r'\begin' not in cur:
            parts.append(cur)
            cur = ''
        cur += c
        i += 1
    parts.append(cur)
    # merge tiny pieces back
    out = []
    for q in parts:
        if out and (len(out[-1]) + len(q) <= limit):
            out[-1] += q
        else:
            out.append(q)
    return [q.strip() for q in out if q.strip()]


def wrap_inline_math(body):
    def rep(m):
        tex = m.group(1)
        if r'\begin' in tex:
            return m.group(0)
        pieces = []
        for q in split_inline(tex):
            if len(q) > 40:
                bits, depth, cur2 = [], 0, ''
                for k, ch in enumerate(q):
                    if ch == '{': depth += 1
                    elif ch == '}': depth -= 1
                    if depth == 0 and cur2 and (q.startswith('\\cdot', k) or ch == '+'):
                        bits.append(cur2); cur2 = ''
                    cur2 += ch
                bits.append(cur2)
                acc = ''
                for b in bits:
                    if acc and len(acc) + len(b) > 34:
                        pieces.append(acc); acc = ''
                    acc += b
                if acc:
                    pieces.append(acc)
            else:
                pieces.append(q)
        return ' '.join('$%s$' % q for q in pieces)
    # inline $...$ but not $$...$$
    return re.sub(r'(?<![\\$])\$(?!\$)([^$]+?)(?<!\\)\$(?!\$)', rep, body)


def slug_ids(body):
    """Return [(level, id, text)] for h2/h3 headings with ids."""
    out = []
    for m in re.finditer(r'<h([23])[^>]*\bid="([^"]+)"[^>]*>(.*?)</h\1>', body, re.S):
        txt = re.sub(r'<[^>]+>', '', m.group(3))
        txt = re.sub(r'\s+', ' ', txt).strip()
        out.append((int(m.group(1)), m.group(2), txt))
    return out


def toc(body, lang):
    items = slug_ids(body)
    s = ['<details class="toc" open><summary>%s</summary><ol>' % T[lang]['contents']]
    open_sub = False
    first = True
    for lvl, i, txt in items:
        if lvl == 2:
            if open_sub:
                s.append('</ol>'); open_sub = False
            if not first:
                s.append('</li>')
            s.append('<li><a href="#%s">%s</a>' % (i, html.escape(txt, quote=False)))
            first = False
        else:
            if first:
                s.append('<li>'); first = False
            if not open_sub:
                s.append('<ol>'); open_sub = True
            s.append('<li><a href="#%s">%s</a></li>' % (i, html.escape(txt, quote=False)))
    if open_sub:
        s.append('</ol>')
    if not first:
        s.append('</li>')
    s.append('</ol></details>')
    return '\n'.join(s)


def template(lang):
    p = os.path.join(ROOT, 'phys-05.html' if lang == 'en' else 'de/phys-05.html')
    t = open(p, encoding='utf-8').read()
    head = t[:t.find('<body')]
    foot_start = t.find('<nav class="site foot"')
    tail = t[t.find('</nav>\n</main>', foot_start) + len('</nav>\n</main>'):]
    fbrow = re.search(r'<span class="fb-row".*?</span>', t[foot_start:], re.S).group(0)
    return head, tail, fbrow


def shell_header(lang, active):
    pre = '' if lang == 'en' else '../'
    if lang == 'en':
        nav = ('<nav class="study-nav" aria-label="Main"><span class="study-nav-item">Subjects</span>'
               '<a class="study-nav-item" href="chemie/?lang=en#review">Flashcards</a>'
               '<a class="study-nav-item" href="practice.html">Practice</a><span class="study-nav-item">About</span></nav>')
    else:
        nav = ('<nav class="study-nav" aria-label="Hauptmenü"><span class="study-nav-item">Fächer</span>'
               '<a class="study-nav-item" href="../chemie/?lang=de#review">Lernkarten</a>'
               '<a class="study-nav-item" href="practice.html">Üben</a><span class="study-nav-item">Über</span></nav>')
    L = T[lang]
    modes = [('chemie.html#lessons', 'lessons', L['lessons']),
             ('chem-moves.html', 'practice', L['moves']),
             (pre + 'chemie/?lang=%s#exams' % lang, 'exams', L['practice'])]
    m = ''.join('<a href="%s" data-mode="%s"%s>%s</a>' % (h, d, ' aria-current="page"' if d == active else '', x)
                for h, d, x in modes)
    return ('<body class="studyhub-app sh-unified" data-subject="chemie">\n'
            '<header class="study-shell" data-lang="%s"><div class="study-upper"><a href="index.html" class="study-brand">'
            'StudyHub<span aria-hidden="true"> ✦</span></a>%s<div class="study-utilities"></div></div>'
            '<nav class="study-modes" aria-label="%s">%s</nav></header>\n' % (lang, nav, L['modes'], m))


def fix_head(head, lang, name, title, desc):
    head = re.sub(r'<title>.*?</title>', '<title>%s</title>' % html.escape(title, quote=False), head, flags=re.S)
    head = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>' + html.escape(title).replace('\\', r'\\'), head)
    head = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + html.escape(desc).replace('\\', r'\\'), head)
    head = head.replace('phys-05.html', name)
    return head


def page(lang, name, title, desc, header_html, body, footer_links, active='lessons'):
    head, tail, fbrow = template(lang)
    if lang == 'de':
        fbrow = fbrow.replace('feedback.html', 'feedback.html')
    head = fix_head(head, lang, name, title, desc)
    head = head.replace('</head>', CHEM_CSS + '</head>') if '</head>' in head else head + CHEM_CSS
    nav = '<nav class="site foot" aria-label="%s">\n%s\n%s\n</nav>' % (T[lang]['nav'], '\n'.join(footer_links), fbrow)
    return (head + shell_header(lang, active) + '\n<main>\n' + header_html + '\n' + body.strip() + '\n\n' + nav +
            '\n</main>' + ('\n' + SCORE_JS if 'score-box' in body else '') + tail)


def build_lesson(i, lang):
    L = LESSONS[i]
    n = i + 1
    nn = '%02d' % n
    src = os.path.join(HERE, 'src', lang, nn + '.html')
    if not os.path.exists(src):
        return False
    body = wrap_inline_math(open(src, encoding='utf-8').read())
    meta = L[lang]
    tr = T[lang]
    header = ('<header>\n<span class="eyebrow">%s · %s %d %s %d</span>\n<h1>%s</h1>\n'
              '<p class="lesson-chapter-subtitle"><strong>%s</strong></p>\n<p class="lead">%s</p>\n</header>\n%s'
              % (tr['subject'], tr['lesson'], n, tr['of'], N, meta['title'], meta['subtitle'], meta['lead'], toc(body, lang)))
    links = []
    if n > 1:
        links.append('<a href="chem-%02d.html">← %s %d: %s</a>' % (n - 1, tr['lesson'], n - 1, LESSONS[i - 1][lang]['title']))
    links.append('<a href="chemie.html">%s</a>' % tr['home'])
    if n < N:
        links.append('<a href="chem-%02d.html">%s %d: %s →</a>' % (n + 1, tr['lesson'], n + 1, LESSONS[i + 1][lang]['title']))
    name = 'chem-%s.html' % nn
    out = page(lang, name, meta['title'], tr['desc'].format(n=n, t=meta['title']), header, body, links)
    dest = os.path.join(ROOT, name if lang == 'en' else 'de/' + name)
    open(dest, 'w', encoding='utf-8').write(out)
    return True


def build_moves(lang):
    tr = T[lang]
    used = {}
    for i in range(N):
        src = os.path.join(HERE, 'src', lang, '%02d.html' % (i + 1))
        if os.path.exists(src):
            for mid in set(re.findall(r'chem-moves\.html#(m-[a-z0-9-]+)', open(src, encoding='utf-8').read())):
                used.setdefault(mid, []).append(i + 1)
    if lang == 'en':
        header = ('<header>\n<span class="eyebrow">Chemie I (PC) · Moves</span>\n<h1>The moves of PC Chemie</h1>\n'
                  '<p class="lead">The same dozen techniques solve almost every exam task in this course. Each lesson names the moves it uses; here each one is on a card, with the lessons where it comes back.</p>\n</header>')
        intro = '<p>Learn a move once, then recognise it. Under exam pressure, ask: which of these cards does this part need?</p>'
        lw = 'Used in lessons'
    else:
        header = ('<header>\n<span class="eyebrow">Chemie I (PC) · Moves</span>\n<h1>Die Moves der PC Chemie</h1>\n'
                  '<p class="lead">Dieselben gut zehn Techniken lösen fast jede Prüfungsaufgabe dieses Kurses. Jede Lektion nennt die Moves, die sie braucht; hier steht jeder auf einer Karte, mit den Lektionen, in denen er wiederkommt.</p>\n</header>')
        intro = '<p>Lerne einen Move einmal, dann erkenne ihn wieder. Frag dich unter Prüfungsdruck: Welche dieser Karten braucht diese Teilaufgabe?</p>'
        lw = 'Kommt vor in Lektion'
    cards = []
    for mv in MOVES:
        mid = 'm-' + mv['id']
        ls = sorted(used.get(mid, []))
        lnk = ', '.join('<a class="xl" href="chem-%02d.html">%d</a>' % (k, k) for k in ls) or '–'
        cards.append('<div class="mcard" id="%s"><h3>%s</h3>%s<p class="muted">%s: %s</p></div>'
                     % (mid, mv[lang]['name'], mv[lang]['body'], lw, lnk))
    body = intro + '\n<div class="movecards">\n' + '\n'.join(cards) + '\n</div>'
    out = page(lang, 'chem-moves.html', 'Moves · Chemie I (PC)', tr['desc'].format(n='moves', t='Moves'), header, body,
               ['<a href="chemie.html">%s</a>' % tr['home']], active='practice')
    open(os.path.join(ROOT, 'chem-moves.html' if lang == 'en' else 'de/chem-moves.html'), 'w', encoding='utf-8').write(out)


def build_hub(lang):
    tr = T[lang]
    src = os.path.join(HERE, 'src', lang, 'hub.html')
    if not os.path.exists(src):
        return
    body = open(src, encoding='utf-8').read()
    cards = []
    for i, L in enumerate(LESSONS):
        m = L[lang]
        cards.append('<li class="lcard"><a href="chem-%02d.html"><span class="lnum">%s %d · %s</span>'
                     '<span class="ltitle">%s</span></a><p>%s</p></li>'
                     % (i + 1, tr['lesson'], i + 1, L['script'], m['title'], m['subtitle']))
    body = body.replace('<!--LESSONS-->', '<ol class="lessons">\n' + '\n'.join(cards) + '\n</ol>')
    m = re.search(r'<header>.*?</header>', body, re.S)
    header, body = m.group(0), body[m.end():]
    title = 'Chemie I (PC)' + (' · Lessons' if lang == 'en' else ' · Lektionen')
    out = page(lang, 'chemie.html', title, tr['desc'].format(n='', t='course home').replace(' lesson :', ':').replace(' Lektion :', ':'),
               header, body, ['<a href="index.html">StudyHub</a>'])
    open(os.path.join(ROOT, 'chemie.html' if lang == 'en' else 'de/chemie.html'), 'w', encoding='utf-8').write(out)


def build_skipped(lang):
    """Collect every lesson's "What we skipped" list into skipped.html#chemie (between the CHEM-SKIPPED markers)."""
    tr = T[lang]
    rows = []
    for i in range(N):
        src = os.path.join(HERE, 'src', lang, '%02d.html' % (i + 1))
        if not os.path.exists(src):
            continue
        body = open(src, encoding='utf-8').read()
        m = re.search(r'<h2 id="skipped">.*?</h2>(.*?)(?=<h2|\Z)', body, re.S)
        if not m:
            continue
        ul = re.search(r'<ul>(.*?)</ul>', m.group(1), re.S)
        for li in re.findall(r'<li>(.*?)</li>', ul.group(1) if ul else '', re.S):
            rows.append('<tr><td>%s</td><td><a class="xl" href="chem-%02d.html#skipped">%s %d</a></td></tr>'
                        % (li.strip(), i + 1, tr['lesson'], i + 1))
    if lang == 'en':
        head = ('<h2 id="chemie">Chemie I (PC): parts left out</h2>\n<p>From the "What we skipped" boxes of the '
                '<a href="chemie.html">Chemie lessons</a>. Where a lesson gives a priority, it is in the text.</p>')
        th = '<tr><th>Skipped</th><th>Where</th></tr>'
    else:
        head = ('<h2 id="chemie">Chemie I (PC): ausgelassene Themen</h2>\n<p>Aus den Kästen „Was wir ausgelassen haben“ der '
                '<a href="chemie.html">Chemie-Lektionen</a>. Wo eine Lektion eine Priorität nennt, steht sie im Text.</p>')
        th = '<tr><th>Ausgelassen</th><th>Wo</th></tr>'
    block = ('<!--CHEM-SKIPPED-->\n' + head + '\n<div class="table-wrap"><table>\n' + th + '\n' + '\n'.join(rows) +
             '\n</table></div>\n<!--/CHEM-SKIPPED-->')
    dest = os.path.join(ROOT, 'skipped.html' if lang == 'en' else 'de/skipped.html')
    page_html = open(dest, encoding='utf-8').read()
    if '<!--CHEM-SKIPPED-->' in page_html:
        page_html = re.sub(r'<!--CHEM-SKIPPED-->.*?<!--/CHEM-SKIPPED-->', lambda _: block, page_html, flags=re.S)
    else:
        k = page_html.index('<nav class="site foot"')
        page_html = page_html[:k] + block + '\n\n' + page_html[k:]
    open(dest, 'w', encoding='utf-8').write(page_html)


if __name__ == '__main__':
    built = []
    for lang in ('en', 'de'):
        for i in range(N):
            if build_lesson(i, lang):
                built.append((lang, i + 1))
        build_moves(lang)
        build_hub(lang)
        build_skipped(lang)
    print('built', len(built), 'lesson pages:', built)
