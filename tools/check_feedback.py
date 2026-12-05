"""Offline browser journeys for feedback, using real pages and disposable account/API fixtures."""
import functools
import http.server
import json
import threading
from urllib.parse import quote, urlsplit

from check_account import FIXTURE

TOKEN = 'a' * 32
NOW = '2026-12-04T10:00:00Z'


def audit_feedback(browser, root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
    worker = threading.Thread(target=server.serve_forever, daemon=True)
    worker.start()
    origin = f'http://127.0.0.1:{server.server_port}'
    failures = []
    checks = 0

    def open_page(state, url, width, gate=False):
        messages = [
            {'id': 11, 'from': 'student', 'body': 'Please add a Physics exercise.', 'reply_to_id': None, 'at': NOW},
            {'id': 12, 'from': 'team', 'body': 'We will review it.', 'reply_to_id': 11, 'at': NOW},
        ]
        row = {'id': 4, 'kind': 'Idea', 'page': '/physics.html', 'lang': 'en', 'author_name': 'Jamie',
               'has_email': False, 'status': 'open', 'last_from': 'student', 'n': 2,
               'created_at': NOW, 'updated_at': NOW}
        def route_api(route):
            nonlocal checks
            request = route.request
            data = json.loads(request.post_data or '{}')
            if request.url.endswith('/__feedback_rpc'):
                name, args, user = data.get('name'), data.get('args') or {}, data.get('uid')
                if name == 'feedback_my_list':
                    value = [{'id': 4, 'token': TOKEN, 'kind': 'Idea', 'status': 'open', 'last_from': 'team',
                              'created_at': NOW, 'updated_at': NOW}] if user == 'synthetic-student' else []
                elif name == 'feedback_admin_list':
                    value = [row] if user == 'synthetic-team' else []
                elif name == 'feedback_admin_thread':
                    value = list(messages) if user == 'synthetic-team' and args.get('p_id') == 4 else []
                elif name == 'feedback_admin_reply':
                    assert user == 'synthetic-team' and args.get('p_id') == 4 and args.get('p_reply_to') == 11
                    messages.append({'id': 20 + len(messages), 'from': 'team', 'body': args['p_message'], 'reply_to_id': 11, 'at': NOW})
                    value = {'emailed': False}
                    checks += 1
                else:
                    value = None
                route.fulfill(json={'data': value, 'error': None})
                return
            assert request.url.endswith('/api/feedback-chat.php')
            owner = request.headers.get('authorization') == 'Bearer synthetic-synthetic-student'
            if data.get('token') != TOKEN:
                route.fulfill(status=404, json={'data': None, 'error': 'notfound'})
            elif not owner:
                route.fulfill(status=403, json={'data': None, 'error': 'signin'})
                checks += 1
            else:
                if data.get('action') == 'send':
                    assert data.get('reply_to') == 12
                    messages.append({'id': 20 + len(messages), 'from': 'student', 'body': data['message'], 'reply_to_id': 12, 'at': NOW})
                    checks += 1
                route.fulfill(json={'data': {'kind': 'Idea', 'status': 'open', 'email': False,
                                              'owned': True, 'messages': list(messages)}, 'error': None})

        context = browser.new_context(viewport={'width': width, 'height': 844}, is_mobile=width == 390,
                                      has_touch=width == 390, service_workers='block')
        context.route('**/*', lambda route: route.continue_() if route.request.url.startswith(origin + '/')
                      and route.request.method in ('GET', 'HEAD', 'POST') else route.abort())
        context.route('**/__feedback_rpc', route_api)
        context.route('**/api/feedback-chat.php', route_api)
        if gate:
            def gate_page(route):
                if 'sh_access=synthetic' in route.request.headers.get('cookie', ''):
                    route.continue_()
                    return
                requested = urlsplit(route.request.url)
                path = requested.path + ('?' + requested.query if requested.query else '')
                route.fulfill(status=302, headers={'Location': '/signin.html?next=' + quote(path, safe='')})

            def gate_session(route):
                if route.request.method == 'POST' and route.request.headers.get('authorization') == 'Bearer synthetic-synthetic-student':
                    route.fulfill(status=204, headers={'Set-Cookie': 'sh_access=synthetic; Path=/; HttpOnly; SameSite=Lax'})
                else:
                    route.fulfill(status=403)

            context.route('**/feedback-chat.html*', gate_page)
            context.route('**/api/session.php', gate_session)
        context.add_init_script(script='(' + FIXTURE + ')(' + json.dumps(state) + ');')
        page = context.new_page()
        page_errors = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.goto(origin + '/' + url, wait_until='domcontentloaded', timeout=30000)
        return context, page, page_errors

    def assert_page(context, page, errors, label, width):
        nonlocal checks
        assert not errors, f'{label}: page errors: {errors}'
        document_width = page.evaluate('document.documentElement.scrollWidth')
        assert document_width <= width + 1, f'{label}: overflow {document_width} > {width}'
        checks += 2
        context.close()

    try:
        for width in (390, 1280):
            for de in (False, True):
                language = 'de/' if de else ''
                label = f'admin {language or "en"} {width}'
                context, page, errors = open_page('feedback-team', language + 'account.html', width)
                try:
                    page.locator('[data-account-tab="workspace"]').click()
                    page.wait_for_selector('#fb-list .fb-thread-choice', timeout=15000)
                    assert 'Jamie' in page.locator('#fb-list').inner_text()
                    page.locator('#fb-list .fb-thread-choice').click()
                    page.locator('[data-fbr="11"]').click()
                    page.locator('#fb-message').fill('Targeted team answer')
                    page.locator('#fb-send').click()
                    answer = page.locator('#fb-detail .fb-team .fb-message-body').filter(has_text='Targeted team answer')
                    answer.wait_for()
                    assert answer.count() == 1, f'{label}: expected one targeted team reply, got {answer.count()}'
                    if width == 1280:
                        columns = page.locator('.fb-layout').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").map(parseFloat)')
                        assert abs(columns[0] - columns[1]) <= 2, f'unequal columns: {columns}'
                    assert_page(context, page, errors, label, width)
                    checks += 3
                    print(f'FEEDBACK PASS: {label}', flush=True)
                except Exception as error:
                    failures.append(f'{label}: {type(error).__name__}: {error}; page errors={errors}')
                    context.close()
        for de in (False, True):
            language = 'de/' if de else ''
            label = f'student {language or "en"}'
            context, page, errors = open_page('feedback-student', language + 'account.html', 390)
            try:
                page.locator('[data-account-tab="workspace"]').click()
                panel = page.locator('#my-own-feedback details.account-disclosure')
                panel.locator('summary').click()
                link = page.locator('#my-own-fb a[href*="feedback-chat.html"]')
                link.wait_for(timeout=15000)
                assert 'Idea' in page.locator('#my-own-fb').inner_text(), f'{label}: own feedback missing from inbox'
                link.click()
                assert page.url.endswith('/feedback-chat.html' + ('?lang=de' if de else '') + '#' + TOKEN), f'{label}: wrong conversation link: {page.url}'
                page.wait_for_selector('.reply-pick', timeout=15000)
                assert 'Jamie' not in page.locator('#fc-list').inner_text(), f'{label}: profile name exposed in student conversation'
                team_label = page.locator('#fc-list .team .who').first.text_content() or ''
                assert team_label.startswith(('StudyHub-Team' if de else 'StudyHub team') + ' · '), f'{label}: team label missing in {team_label!r}'
                page.locator('.reply-pick').first.click()
                page.locator('#fc-msg').fill('Thanks')
                page.locator('#fc-form button[type=submit]').click()
                reply = page.locator('#fc-list .txt').filter(has_text='Thanks')
                reply.wait_for()
                assert reply.count() == 1, f'{label}: expected one sent reply, got {reply.count()}'
                page.reload()
                reply.wait_for()
                assert reply.count() == 1, f'{label}: reply not retained after reload'
                assert_page(context, page, errors, label, 390)
                checks += 4
                print(f'FEEDBACK PASS: {label}', flush=True)
            except Exception as error:
                failures.append(f'{label}: {type(error).__name__}: {error}; url={page.url}; inbox={page.locator("#my-own-fb").inner_text() if page.locator("#my-own-fb").count() else "absent"}; page errors={errors}')
                context.close()
        context, page, errors = open_page('feedback-other', 'account.html', 390)
        try:
            page.locator('[data-account-tab="workspace"]').click()
            page.wait_for_function("document.querySelector('#my-own-fb')?.textContent.includes('No feedback sent yet.')", timeout=15000)
            assert 'Idea' not in page.locator('#my-own-fb').inner_text(), 'other account sees list'
            page.goto(origin + '/feedback-chat.html#' + TOKEN)
            page.wait_for_selector('#fc-status:not([hidden])', timeout=15000)
            assert not page.locator('#fc-conv').is_visible(), 'other account sees conversation'
            assert_page(context, page, errors, 'other account', 390)
            checks += 2
        except Exception as error:
            failures.append(f'other account: {error}')
            context.close()
        # Use the actual sign-in page from main and a disposable gate cookie.
        # The server redirect cannot contain the URL fragment; the browser must carry it through login.
        context, page, errors = open_page('feedback-student-gate', 'feedback-chat.html#' + TOKEN, 390, gate=True)
        try:
            page.wait_for_url('**/signin.html?next=*', timeout=15000)
            assert page.url.endswith('#' + TOKEN), f'private link fragment lost on gate redirect: {page.url}'
            page.locator('#gate-signin').click()
            page.wait_for_url('**/feedback-chat.html#' + TOKEN, timeout=15000)
            page.wait_for_selector('#fc-list .team .who', timeout=15000)
            team_label = page.locator('#fc-list .team .who').first.text_content() or ''
            assert team_label.startswith('StudyHub team · '), f'team label missing after login: {team_label!r}'
            assert_page(context, page, errors, 'login return to own conversation', 390)
            checks += 4
            print('FEEDBACK PASS: login return to own conversation', flush=True)
        except Exception as error:
            failures.append(f'login return: {type(error).__name__}: {error}; url={page.url}; page errors={errors}')
            context.close()
    finally:
        server.shutdown()
        server.server_close()
        worker.join()
    print(f'Feedback browser: {checks} checks, {len(failures)} findings', flush=True)
    for finding in failures:
        print('FEEDBACK FAIL: ' + finding, flush=True)
    return bool(failures)
