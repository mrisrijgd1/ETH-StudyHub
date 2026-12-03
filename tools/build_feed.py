#!/usr/bin/env python3
"""Build a public-only StudyHub catalogue feed into a fresh directory.

This is deliberately a metadata projection, not the connector content index.
Never read accounts, API data, a private library, PDFs, or lesson bodies.
"""
import argparse
from collections import Counter
import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path

ORIGIN = 'https://study-hub.ch/'
ROUTES = {
    'analysis-1': r'(?:analysis|lesson-\d{2}|refresher-\d{2}|serie-a\d{2})\.html',
    'physics-1': r'(?:physics|phys-\d{2}|serie-p\d{2})\.html',
    'linear-algebra': r'(?:linalg|linalg-\d{2}|serie-l\d{2})\.html',
    'informatik': r'(?:informatik|inf-\d{2}|serie-i(?:c)?\d{1,2})\.html',
}
COURSE_NAMES = {
    'analysis-1': ('Analysis I', 'Analysis I'),
    'physics-1': ('Physics I', 'Physik I'),
    'linear-algebra': ('Linear Algebra I', 'Lineare Algebra I'),
    'informatik': ('Informatik', 'Informatik'),
    'chemie': ('General Chemistry I (PC)', 'Allgemeine Chemie I (PC)'),
}


def route(path):
    if path == 'chemie/index.html':
        return 'de', 'chemie', 'chemie'
    lang = 'de' if path.startswith('de/') else 'en'
    name = path[3:] if lang == 'de' else path
    for course, pattern in ROUTES.items():
        if re.fullmatch(pattern, name):
            return lang, course, name[:-5]
    return None


class Head(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_head = False
        self.in_title = False
        self.done = False
        self.lang = None
        self.title = []
        self.title_count = 0
        self.canonical = []
        self.noindex = False
        self.redirect = False

    def handle_starttag(self, tag, attrs):
        if self.done:
            return
        a = dict(attrs)
        if tag == 'html':
            self.lang = a.get('lang')
        if tag == 'body':
            self.done = True
        if tag == 'head':
            self.in_head = True
        if not self.in_head:
            return
        if tag == 'title':
            self.title_count += 1
            self.in_title = True
        if tag == 'link' and 'canonical' in (a.get('rel') or '').lower().split():
            self.canonical.append(a.get('href'))
        if tag == 'meta':
            if (a.get('name') or '').lower() in ('robots', 'googlebot'):
                self.noindex |= bool(re.search(r'\b(?:noindex|none)\b', a.get('content') or '', re.I))
            self.redirect |= (a.get('http-equiv') or '').lower() == 'refresh'

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'head':
            self.in_head = False
            self.done = True

    def handle_data(self, data):
        if self.in_title and self.in_head and not self.done:
            self.title.append(data)


def tracked(root):
    data = subprocess.check_output(['git', '-C', str(root), 'ls-files', '-z'])
    return sorted(set(data.decode('utf-8', errors='strict').split('\0')))


def public_record(root, path):
    info = route(path)
    if not info:
        return None
    lang, course, slug = info
    source = root / path
    if not source.is_file() or source.is_symlink() or any(p.is_symlink() for p in source.parents if p != root and root in p.parents):
        raise ValueError(f'Unsafe or missing public source: {path}')
    # Feed the bounded prefix once, not line by line: incremental raw-text
    # parsing can leave a script/style end tag buffered (observed on de/linalg.html).
    # Head ignores all events after the head/body boundary; no body data is exported.
    # Finalize explicitly so the parser flushes buffered input. If the boundary
    # is still absent, fail closed rather than accepting incomplete metadata.
    parser = Head()
    with source.open(encoding='utf-8') as f:
        parser.feed(f.read(65536))
    parser.close()
    if parser.noindex or parser.redirect:
        return None
    if not parser.done or parser.lang != lang or parser.title_count != 1:
        raise ValueError(f'Unusable public metadata: {path}')
    expected = ORIGIN + path
    if parser.canonical and parser.canonical != [expected]:
        raise ValueError(f'Unexpected canonical URL: {path}')
    title = ' '.join(''.join(parser.title).split())
    if not title or len(title) > 180 or any(ord(ch) < 32 for ch in title):
        raise ValueError(f'Unusable public title: {path}')
    name = COURSE_NAMES[course][lang == 'de']
    summary = (f'Öffentliche Lernseite zu {name} auf StudyHub.' if lang == 'de'
               else f'Public StudyHub learning page for {name}.')
    return {'schema_version': 1, 'id': f'{lang}/{slug}', 'language': lang,
            'course': course, 'title': title, 'summary': summary, 'url': expected,
            'content_scope': 'public-metadata'}


def build(root, out):
    root = Path(root).resolve()
    out = Path(out)
    if out.exists() and (not out.is_dir() or any(out.iterdir())):
        raise ValueError('Build into a fresh, empty output directory.')
    if out.is_symlink():
        raise ValueError('Output directory must not be a symlink.')
    records = [r for p in tracked(root) if (r := public_record(root, p)) is not None]
    if len({r['id'] for r in records}) != len(records):
        raise ValueError('Duplicate public feed ID.')
    out.mkdir(parents=True, exist_ok=True)

    def write(rel, value):
        dest = out / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2) + '\n', encoding='utf-8')

    items = []
    for record in records:
        rel = 'pages/' + record['id'] + '.json'
        write(rel, record)
        items.append({**record, 'feed': rel})
    write('index.json', {'schema_version': 1, 'content_scope': 'public-metadata', 'items': items})
    return len(items)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    p.add_argument('--out', required=True, type=Path, help='Fresh output directory; never overwrites existing content.')
    args = p.parse_args()
    total = build(args.root, args.out)
    index = json.loads((args.out / 'index.json').read_text(encoding='utf-8'))
    counts = Counter((r['course'], r['language']) for r in index['items'])
    print(f'{total} public metadata records generated.')
    for course in COURSE_NAMES:
        print(f'{course}: en={counts[course, "en"]} de={counts[course, "de"]}')


if __name__ == '__main__':
    main()
