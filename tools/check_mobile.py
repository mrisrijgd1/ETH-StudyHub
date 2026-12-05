"""Guest-mode 390px layout regression check; no network outside a static local server."""
import argparse
import functools
import http.server
import os
import re
from pathlib import Path
import subprocess
import tempfile
import threading
from urllib.parse import quote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEASURE = """() => ({
    viewport: document.documentElement.clientWidth,
    scroll: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0),
    hasViewport: !!document.querySelector('meta[name="viewport"]')
})"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def audit(browser, root, paths):
    handler = functools.partial(QuietHandler, directory=str(root))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    origin = f'http://127.0.0.1:{server.server_port}'
    context = browser.new_context(viewport={'width': 390, 'height': 844},
                                  is_mobile=True, has_touch=True, service_workers='block')
    context.route('**/*', lambda route: route.continue_() if
                  route.request.url.startswith(origin + '/') and route.request.method in ('GET', 'HEAD')
                  else route.abort())
    findings = {}
    try:
        for path in paths:
            if not (root / path).is_file():
                continue
            page = context.new_page()
            try:
                response = page.goto(origin + '/' + quote(path), wait_until='load', timeout=20000)
                if not response or response.status != 200:
                    raise RuntimeError('page did not load')
                if urlsplit(page.url).netloc != urlsplit(origin).netloc:
                    raise RuntimeError('page redirected outside local origin')
                page.evaluate("""() => Promise.race([
                    (async () => {
                        if (window.MathJax?.startup?.promise) await window.MathJax.startup.promise;
                        await document.fonts.ready;
                    })(),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('render timeout')), 10000))
                ])""")
                size = page.evaluate(MEASURE)
                if not size['hasViewport'] or size['viewport'] > 391 or size['scroll'] > 391:
                    findings[path] = max(size['viewport'], size['scroll'], 392 if not size['hasViewport'] else 0)
            except Exception as error:
                # A failed render is not a pass. Keep diagnostic type only; avoid dumping page data.
                findings[path] = 'render failure: ' + type(error).__name__
            finally:
                page.close()
    finally:
        context.close()
        server.shutdown()
        server.server_close()
        thread.join()
    return findings


def pages(root):
    # Meta-refresh alias pages (chemie.html -> chemie/) navigate away mid-check; the target is checked on its own.
    def redirect(p):
        return re.search(r'<meta[^>]+http-equiv=["\']?refresh', p.read_text(encoding='utf-8', errors='ignore')[:2000], re.I)
    return sorted(str(p.relative_to(root)) for p in [*root.glob('*.html'), *root.glob('de/*.html')] if not redirect(p))


def self_test(browser):
    meta = '<meta name="viewport" content="width=device-width, initial-scale=1">'
    cases = [
        (meta + '<div style="max-width:100%">OK</div>', False),
        (meta + '<div style="width:650px">Wide</div>', True),
        (meta + '<div style="overflow-x:auto;max-width:100%"><div style="width:650px">Scroll</div></div>', False),
        ('<div>Missing viewport</div>', True),
    ]
    context = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    try:
        for html, expected in cases:
            page = context.new_page()
            page.set_content(html)
            size = page.evaluate(MEASURE)
            assert (not size['hasViewport'] or size['viewport'] > 391 or size['scroll'] > 391) == expected, size
            page.close()
    finally:
        context.close()
    print('Mobile synthetic tests passed (2 invalid cases, 2 valid cases).')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', help='Report existing overflow; fail on new or worsening overflow')
    parser.add_argument('--self-test', action='store_true')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        try:
            if not args.self_test:
                from check_tour import audit_tour
                if audit_tour(browser, ROOT):
                    return 1
                from check_lesson_reader import audit_lesson_reader
                if audit_lesson_reader(browser, ROOT):
                    return 1
                from check_account import audit_account
                if audit_account(browser, ROOT):
                    return 1
                from check_navigation import audit_navigation
                if audit_navigation(browser, ROOT):
                    return 1
            self_test(browser)
            if args.self_test:
                return 0
            # Run the real homepage palette/state matrix first, using the existing offline-only browser.
            from check_homepage import audit_homepage
            if audit_homepage(browser, ROOT):
                return 1
            findings = audit(browser, ROOT, pages(ROOT))
            baseline = {}
            if args.base and findings:
                with tempfile.TemporaryDirectory() as directory:
                    worktree = Path(directory) / 'base'
                    subprocess.run(['git', 'worktree', 'add', '--detach', str(worktree), args.base], cwd=ROOT, check=True)
                    try:
                        baseline = audit(browser, worktree, sorted(findings))
                    finally:
                        subprocess.run(['git', 'worktree', 'remove', '--force', str(worktree)], cwd=ROOT, check=True)
            new = {p: v for p, v in findings.items()
                   if not isinstance(v, int) or not isinstance(baseline.get(p), int) or v > baseline[p] + 1}
            for p, v in findings.items():
                print(('NEW' if p in new else 'EXISTING') + ': ' + p + ': ' + str(v))
            print(f'{len(findings)} affected pages; {len(new)} new, worsening or failed renders.')
            return int(bool(new))
        finally:
            browser.close()


if __name__ == '__main__':
    raise SystemExit(main())
