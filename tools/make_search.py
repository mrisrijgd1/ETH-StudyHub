# Whole-site search index for the header search (assets/search-en.json, assets/search-de.json).
# Indexes every content page (page + its h2/h3 sections, exercises, proofs, words, moves), for English and German.
# The flashcard entries (flashcards.html, built from the card deck) are kept as they are.
# Run from the repo root after adding or removing pages: python3 tools/make_search.py   (safe to run again)
# Entry = [kind, subject, title, where, url, snippet_or_answer_html, words]; German urls are relative to de/.
import os, re, json, sys
sys.path.insert(0, os.path.dirname(__file__))
import make_search_inf as base

SKIP = base.SKIP | {'my.html', 'focus.html', 'plan.html', 'signin.html', 'offline.html', 'pdf.html', '404.html',
                    'chemie.html', 'tree.html', 'design-previews.html', 'final-preview.html', 'guest.html'}
SKIP_DIRS = ('FlashcardsAnalysis_designspace/', 'assets/', 'planner/', 'dive/', 'chemie/', 'oauth/', 'node_modules/',
             'docs/', 'pdf/', 'feed/', 'handoff/', 'tools/', 'api/', 'Jamie/')


def subject(f):
    f = os.path.basename(f)
    if f.startswith(('linalg', 'serie-l')): return 'l'
    if f.startswith(('inf-', 'serie-i')) or f == 'informatik.html': return 'i'
    if f.startswith('chem'): return 'c'
    if f.startswith('serie-p'): return 'p'
    if f.startswith('serie-a') or f in ('tree.html', 'script.html', 'flashcards.html'): return 'a'
    return base_subject(f)


base_subject = base.subject
base.subject = subject


def is_redirect(html):
    return bool(re.search(r'http-equiv="refresh"|location\.replace\(', html[:3000]))


# Hub and tool pages: findable by their title and lead only.
PAGE_ONLY = {'help.html', 'community.html', 'more.html', 'tips.html', 'path.html', 'toolbox.html', 'download.html',
             'flashcards.html', 'feedback.html', 'account.html', 'index.html', 'script.html', 'phys-script.html',
             'linalg-script.html', 'tree.html'}
# Not for search engines, but useful to find on the site.
INDEX_ANYWAY = {'docs.html', 'phys-docs.html'}
# Extra search words for pages whose title alone does not say what they are.
ALIASES = {'tree.html': 'theorem tree family stammbaum der satze satzbaum', 'toolbox.html': 'werkzeugkasten',
           'realm.html': 'realm map weltkarte reich karte'}


def pages(lang):
    root = 'de' if lang == 'de' else '.'
    for f in sorted(os.listdir(root)):
        if not f.endswith('.html') or (f in SKIP and f not in PAGE_ONLY): continue
        yield f, os.path.join(root, f)


def main():
    for lang in ('en', 'de'):
        path = 'assets/search-%s.json' % lang
        index = json.load(open(path, encoding='utf-8'))
        # Every page is rebuilt from its HTML; only the flashcard entries (made from the card deck) are kept.
        index = [e[:7] for e in index if e[4].split('#')[0] == 'flashcards.html' and e[0] != 'page']
        covered = set()
        for e in index:  # subjects for Linear Algebra, Informatik and the Serien (older entries said 'g')
            sub = subject(e[4].split('#')[0])
            if sub != 'g' and e[4].split('#')[0] != 'flashcards.html': e[1] = sub
        added = []
        for f, p in pages(lang):
            if f in covered and f not in PAGE_ONLY: continue
            html = open(p, encoding='utf-8', errors='ignore').read()
            if is_redirect(html) or ('name="robots" content="noindex' in html and f not in PAGE_ONLY | INDEX_ANYWAY): continue
            entries = base.page_entries(f, html)
            if entries and f in ALIASES and f not in PAGE_ONLY: entries[0][6] += ' ' + ALIASES[f]
            if f in PAGE_ONLY:  # one entry, findable by its title, lead and headings
                heads = ' '.join(re.sub(r'<[^>]+>', ' ', h) for h in re.findall(r'<h[23]\b[^>]*>(.*?)</h[23]>', html, re.S))
                entries = entries[:1]
                if not entries:  # app pages without <main>: title and description only
                    t = re.search(r'<title>(.*?)</title>', html, re.S); dsc = re.search(r'<meta name="description" content="([^"]*)"', html)
                    title = re.sub(r'\s*[·|–-]\s*StudyHub\s*$', '', base.clean(t.group(1))) if t else f
                    entries = [['page', subject(f), title, '', f, dsc.group(1) if dsc else '', '']]
                if entries: entries[0][6] = base.words(entries[0][2], entries[0][5], heads, ALIASES.get(f, ''))
            for e in entries:
                if e[6]:
                    e[1] = subject(f)
                    added.append(e)
        json.dump(index + added, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(lang, len(added), 'entries added for', len({e[4].split('#')[0] for e in added}), 'pages;', len(index + added), 'total')


if __name__ == '__main__':
    main()
