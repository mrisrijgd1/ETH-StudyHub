<?php
// Test login for AI testers on test.study-hub.ch ONLY (Plan C, approved by Mridul 5 Dec 2026). See lib/test-login.php.
// Anywhere else, or without a valid, unexpired key file on the test hosting, this answers 404 as if it did not exist.
// Never copied to the live site (deploy-infomaniak.yml leaves it out).
//
// GET  -> a small form for a browser-based AI tester.
// POST key=<test key> (form or JSON {"key": ...}) -> sets the sign-in cookie for the made-up test account.
//      A form post is sent on to the homepage; a JSON post gets {"access": true, "token": "shtest...."},
//      a short-lived login token for the data API ("Authorization: Bearer <token>").
// DELETE -> signs the test account out.
declare(strict_types=1);
ini_set('display_errors', '0');
require_once __DIR__ . '/lib/test-login.php';

header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex, nofollow');

function tl_out(int $code, array $body): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body);
    exit;
}

try {
    $cfg = sh_test_login_config();
    if (!$cfg) { http_response_code(404); header('Content-Type: text/plain; charset=utf-8'); echo "Not found.\n"; exit; }

    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($method !== 'GET' && $origin !== '' && $origin !== 'https://' . SH_TEST_LOGIN_HOST && getenv('SH_GATE_INSECURE') !== '1') {
        tl_out(403, ['error' => ['message' => 'Wrong origin.']]);
    }

    if ($method === 'GET') {
        header('Content-Type: text/html; charset=utf-8');
        echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
           . '<meta name="robots" content="noindex,nofollow"><title>StudyHub test login</title></head>'
           . '<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem">'
           . '<h1>StudyHub test login</h1><p>Test site only (made-up data). For AI testers who were given a test key.</p>'
           . '<form method="post"><label for="key">Test key</label><br>'
           . '<input id="key" name="key" type="password" autocomplete="off" style="width:100%;padding:.5rem;margin:.5rem 0" required>'
           . '<br><button type="submit" style="padding:.5rem 1rem">Sign in as the test account</button></form></body></html>';
        exit;
    }
    if ($method === 'DELETE') { sh_gate_set_cookie('', 0); tl_out(200, ['access' => false]); }
    if ($method !== 'POST') { tl_out(405, ['error' => ['message' => 'Use GET, POST or DELETE.']]); }

    $json = stripos((string)($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json') === 0;
    if ($json) {
        $in = json_decode((string)file_get_contents('php://input'), true);
        $key = is_array($in) ? (string)($in['key'] ?? '') : '';
    } else {
        $key = (string)($_POST['key'] ?? '');
    }
    if (sh_test_login_too_many(false)) { tl_out(429, ['error' => ['message' => 'Too many wrong keys. Try again in an hour.']]); }
    if (!sh_test_login_key_ok($cfg, $key)) {
        sh_test_login_too_many(true);
        sleep(1);
        tl_out(401, ['error' => ['message' => 'Wrong test key.']]);
    }
    $now = time();
    $days = max(1, (int)ceil(($cfg['expires'] - $now) / 86400));
    sh_gate_set_cookie(sh_gate_make(SH_TEST_LOGIN_USER, $now), min(SH_GATE_DAYS, $days) * 86400);
    if (!$json) { http_response_code(303); header('Location: /'); exit; }
    tl_out(200, ['access' => true, 'token' => sh_test_login_token($cfg, $now), 'user' => SH_TEST_LOGIN_USER,
                 'note' => 'Made-up test account on test.study-hub.ch. Token lasts at most 12 hours.']);
} catch (Throwable $e) {
    error_log('studyhub test-login: ' . $e->getMessage());
    tl_out(500, ['error' => ['message' => 'Server error.']]);
}
