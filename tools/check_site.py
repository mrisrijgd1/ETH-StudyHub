#!/usr/bin/env python3
"""Offline checks for root/de HTML pages. New violations fail CI; existing ones stay visible."""
import argparse
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
import posixpath
import subprocess
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

BASE = 'https://study-hub.ch/'
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
ROOT = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.links, self.canonical, self.alternates, self.ids = [], [], [], set()
        self.noindex = self.redirect = False
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            self.ids.add(a['id'])
        if tag == 'a' and a.get('name'):
            self.ids.add(a['name'])
        if tag == 'meta':
            self.noindex |= (a.get('name', '').lower() == 'robots' and
                             'noindex' in a.get('content', '').lower())
            self.redirect |= a.get('http-equiv', '').lower() == 'refresh'
        rel = (a.get('rel') or '').lower().split()
        if tag == 'link' and 'canonical' in rel:
            self.canonical.append(a.get('href', ''))
            return
        if tag == 'link' and 'alternate' in rel and a.get('hreflang'):
            self.alternates.append((a['hreflang'], a.get('href', '')))
            return
        for key in ('href', 'src'):
            if a.get(key):
                self.links.append(a[key])


def public_page(path):
    return path.endswith('.html') and (path.count('/') == 0 or path.startswith('de/') and path.count('/') == 1)


def url(path):
    return BASE + ('' if path == 'index.html' else path)


def target(page, raw):
    """Resolve local links, including same-origin absolute URLs, without fetching them."""
    try:
        u = urlsplit(raw)
    except ValueError:
        return None
    if u.scheme and u.scheme not in ('http', 'https') or u.netloc and u.netloc.lower() != 'study-hub.ch':
        return None
    path = unquote(u.path)
    if not path and not u.netloc:
        p = page
    elif path.startswith('/') or u.netloc:
        p = path.lstrip('/')
    else:
        p = posixpath.join(posixpath.dirname(page), path)
    p = posixpath.normpath(p)
    if p == '.':
        p = 'index.html'
    elif path.endswith('/'):
        p = posixpath.join(p, 'index.html')
    return p, unquote(u.fragment)


def private_pdf(p):
    # These are deliberately absent from the public checkout. Access is checked by doc-gate.test.php.
    return p in ('script.pdf', 'phys-script.pdf', 'linalg-script.pdf') or p.startswith('docs/') and p.lower().endswith('.pdf')


def audit(paths, read):
    pages = {p: Page(read(p)) for p in sorted(paths) if public_page(p)}
    live = {p for p, d in pages.items() if not d.noindex and not d.redirect}
    problems = set()
    for p, d in pages.items():
        if p in live:
            if d.canonical != [url(p)]:
                problems.add(f'canonical {p}: {d.canonical!r}')
            twin = p[3:] if p.startswith('de/') else 'de/' + p
            if twin in live:
                en, de = (twin, p) if p.startswith('de/') else (p, twin)
                expected = sorted([('en', url(en)), ('de', url(de)), ('x-default', url(en))])
                if sorted(d.alternates) != expected:
                    problems.add(f'hreflang {p}: {d.alternates!r}')
        if d.redirect:
            continue
        for raw in d.links:
            pair = target(p, raw)
            if pair is None:
                continue
            t, fragment = pair
            if private_pdf(t):
                continue
            if t not in paths:
                # Some directory links omit the trailing slash; the static server redirects to index.html.
                index = t + '/index.html'
                if index in paths:
                    t = index
                else:
                    problems.add(f'link {p} -> {raw}: missing {t}')
                    continue
            # Anchor names in dynamic PDF views are printed-page references, not HTML IDs.
            if fragment and t in pages and not pages[t].redirect:
                if t.removeprefix('de/') in ('script.html', 'phys-script.html', 'linalg-script.html', 'pdf.html') and fragment.startswith('p'):
                    continue
                # My StudyHub sections (my-plan, my-history, my-suggestions, ...) are rendered by assets/my.js.
                if t.removeprefix('de/') == 'account.html' and fragment.startswith('my-'):
                    continue
                if fragment not in pages[t].ids:
                    problems.add(f'anchor {p} -> {raw}: missing #{fragment}')
    expected = {url(p) for p in live} | {BASE + 'chemie/'}
    try:
        actual = [e.text for e in ET.fromstring(read('sitemap.xml')).findall('s:url/s:loc', NS)]
    except (ET.ParseError, OSError, KeyError) as exc:
        problems.add(f'sitemap unreadable: {type(exc).__name__}')
    else:
        problems.update(f'sitemap missing {x}' for x in expected - set(actual))
        problems.update(f'sitemap extra {x}' for x in set(actual) - expected)
        problems.update(f'sitemap duplicate {x}' for x, n in Counter(actual).items() if n > 1)
    return problems


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True)


def snapshot(ref=None):
    if ref:
        paths = set(git('ls-tree', '-r', '--name-only', ref).splitlines())
        return audit(paths, lambda p: git('show', f'{ref}:{p}'))
    paths = set(git('ls-files').splitlines())
    return audit(paths, lambda p: (ROOT / p).read_text(encoding='utf-8'))


def self_test():
    def page(name, body, alt=''):
        return f'<link rel="canonical" href="{url(name)}">{alt}{body}'
    sm = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>{u}</loc></url>' for u in [BASE, BASE+'de/index.html', BASE+'chemie/']) + '</urlset>'
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="{u}">' for l, u in [('en', BASE), ('de', BASE+'de/index.html'), ('x-default', BASE)])
    files = {'index.html': page('index.html','<a href="de/index.html#ok">German</a><a href="docs/private.pdf">Private</a>',alt), 'de/index.html': page('de/index.html','<p id="ok">Hallo</p><a href="../index.html">Home</a>',alt), 'sitemap.xml': sm}
    assert audit(set(files), files.__getitem__) == set()
    files['index.html'] += '<a href="missing.html">broken</a><a href="de/index.html#wrong">broken anchor</a>'
    errors = audit(set(files), files.__getitem__)
    assert len(errors) == 2 and any(e.startswith('link ') for e in errors) and any(e.startswith('anchor ') for e in errors), errors
    files['de/index.html'] = files['de/index.html'].replace('hreflang="de"', 'hreflang="fr"')
    assert any(e.startswith('hreflang ') for e in audit(set(files), files.__getitem__))
    files['sitemap.xml'] = sm.replace(BASE+'de/index.html',BASE+'missing.html')
    errors = audit(set(files), files.__getitem__)
    assert any(e.startswith('sitemap missing') for e in errors) and any(e.startswith('sitemap extra') for e in errors)
    assert target('de/a.html', 'https://study-hub.ch/#hi') == ('index.html','hi')
    assert target('de/a.html', '../dive/') == ('dive/index.html','')
    assert target('de/a.html', 'https://example.org/a') is None
    print('site audit synthetic checks passed')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base', help='Git base commit; report existing issues but fail only new ones')
    p.add_argument('--self-test', action='store_true')
    a = p.parse_args()
    if a.self_test:
        self_test()
        return 0
    head = snapshot()
    base = snapshot(a.base) if a.base else set()
    for problem in sorted(head):
        print(('existing: ' if problem in base else 'NEW: ') + problem)
    print(f'{len(head)} issues; {len(head-base)} new; {len(base-head)} resolved')
    return int(bool(head-base))

if __name__ == '__main__':
    raise SystemExit(main())
