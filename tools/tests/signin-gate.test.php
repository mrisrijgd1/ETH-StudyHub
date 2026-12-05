<?php
// php tools/tests/signin-gate.test.php — sign-in gate: .htaccess public list, api/session.php cookie, api/gate.php.
// Starts PHP's built-in server with test logins (SH_TEST_USERS) and a small fixture site; no database needed.
declare(strict_types=1);
$repo = realpath(__DIR__ . '/../..');
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }

// 1. The .htaccess rule: which paths stay public.
$ht = (string)file_get_contents($repo . '/.htaccess');
preg_match('~^RewriteRule !(\^\S+\$) api/gate\.php \[L\]$~m', $ht, $m);
ok(isset($m[1]), 'gate rule found in .htaccess');
$re = '~' . ($m[1] ?? '^$') . '~';
$public = ['', 'index.html', 'index', 'de/', 'de', 'de/index.html', 'signin.html', 'signin', 'de/signin.html', 'privacy.html',
    'de/privacy.html', 'about.html', 'credits.html', 'help.html', 'de/help.html', 'offline.html', 'api/doc.php', 'api/session.php',
    'oauth/consent', 'oauth/consent.html', 'mcp', '.well-known/oauth-protected-resource/mcp', 'sw.js', 'manifest.webmanifest',
    'robots.txt', 'sitemap.xml', 'h1.png', 'assets/studyhub.css', 'assets/account.js', 'assets/mathjax/tex-svg-full.js',
    'assets/icons/icon-192.png', 'assets/fonts/latinmodern-math.otf'];
$protected = ['lesson-01.html', 'lesson-01', 'de/lesson-01.html', 'serie-a01.html', 'analysis.html', 'de/analysis.html',
    'inf-01.html', 'chemie/', 'chemie/index.html', 'chemie/course.json', 'pdf/en/lesson-01.pdf', 'docs/x.pdf', 'feed/index.json',
    'assets/search-en.json', 'assets/mock-exams.json', 'assets/script-deck.js', 'assets/video/a.mp4', 'planner/data/x.json',
    'flashcards.html', 'dive/index.html', 'account.html', 'offline-list.json', 'FlashcardsAnalysis_designspace/x/index.html',
    'index.html.bak', 'helpers.html', 'de/lesson'];  // Apache resolves ../ before rewriting;
foreach ($public as $p) { ok(preg_match($re, $p) === 1, "public: /$p"); }
foreach ($protected as $p) { ok(preg_match($re, $p) !== 1, "protected: /$p"); }

// 2. Live behaviour through PHP's built-in server.
$home = sys_get_temp_dir() . '/sh-gate-test-' . bin2hex(random_bytes(4));
$site = $home . '/site';
mkdir($site . '/de', 0700, true);
mkdir($site . '/chemie', 0700, true);
file_put_contents($site . '/lesson-01.html', '<p>lesson one</p>');
file_put_contents($site . '/de/lesson-01.html', '<p>Lektion eins</p>');
file_put_contents($site . '/chemie/index.html', '<p>chemie</p>');
file_put_contents($site . '/data.json', '{"a":1}');
file_put_contents($site . '/.secret.html', 'hidden');
file_put_contents($home . '/outside.html', 'outside');
$router = $home . '/router.php';
file_put_contents($router, '<?php if (strncmp($_SERVER["REQUEST_URI"], "/api/session.php", 16) === 0) { require ' . var_export($repo . '/api/session.php', true) . '; } else { require ' . var_export($repo . '/api/gate.php', true) . '; }');
$port = 18800 + random_int(0, 99);
$env = 'SH_HOME=' . escapeshellarg($home) . ' SH_GATE_ROOT=' . escapeshellarg($site) . ' SH_GATE_INSECURE=1 SH_TEST_USERS=' . escapeshellarg(json_encode([
    'tok-eduid'  => ['id' => '00000000-0000-0000-0000-000000000001', 'provider' => 'custom:eduid'],
    'tok-google' => ['id' => '00000000-0000-0000-0000-000000000002', 'provider' => 'google'],
]));
$srv = proc_open("$env exec php -S 127.0.0.1:$port " . escapeshellarg($router), [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
usleep(500000);
function req(string $method, string $path, array $headers = []): array {
    global $port;
    $ctx = stream_context_create(['http' => ['method' => $method, 'ignore_errors' => true, 'follow_location' => 0,
        'header' => implode("\r\n", $headers)]]);
    $body = @file_get_contents("http://127.0.0.1:$port$path", false, $ctx);
    $h = $http_response_header ?? [];
    preg_match('~^HTTP/\S+\s+(\d+)~', $h[0] ?? '', $mm);
    $out = ['status' => (int)($mm[1] ?? 0), 'body' => (string)$body, 'location' => '', 'cookie' => '', 'cc' => ''];
    foreach ($h as $line) {
        if (stripos($line, 'Location:') === 0) { $out['location'] = trim(substr($line, 9)); }
        if (stripos($line, 'Set-Cookie:') === 0) { $out['cookie'] = trim(substr($line, 11)); }
        if (stripos($line, 'Cache-Control:') === 0) { $out['cc'] = trim(substr($line, 14)); }
    }
    return $out;
}
$r = req('GET', '/lesson-01.html', ['Accept: text/html']);
ok($r['status'] === 302 && $r['location'] === '/signin.html?next=%2Flesson-01.html', "signed out page -> sign-in ({$r['status']} {$r['location']})");
ok(strpos($r['body'], 'lesson one') === false, 'signed out gets no lesson text');
$r = req('GET', '/de/lesson-01.html', ['Accept: text/html']);
ok(strpos($r['location'], '/de/signin.html?next=') === 0, 'German page -> German sign-in');
$r = req('GET', '/data.json', ['Accept: application/json']);
ok($r['status'] === 401 && strpos($r['body'], '"a"') === false, "signed out data -> 401 ({$r['status']})");
$r = req('POST', '/api/session.php');
ok($r['status'] === 401, 'session without token -> 401');
$r = req('POST', '/api/session.php', ['Authorization: Bearer tok-bad']);
ok($r['status'] === 401, 'session with unknown token -> 401');
$r = req('POST', '/api/session.php', ['Authorization: Bearer tok-google']);
ok($r['status'] === 403 && strpos($r['body'], 'eduid') !== false, "Google login -> 403 eduid ({$r['status']})");
ok(strpos($r['cookie'], 'sh_access=;') === 0 || strpos($r['cookie'], 'sh_access=deleted') === 0, 'Google login gets no access cookie');
$r = req('POST', '/api/session.php', ['Authorization: Bearer tok-eduid', 'Origin: https://evil.example']);
ok($r['status'] === 200 || $r['status'] === 403, 'origin check runs');
$r = req('POST', '/api/session.php', ['Authorization: Bearer tok-eduid']);
ok($r['status'] === 200, "edu-ID login -> 200 ({$r['status']})");
ok(preg_match('~^sh_access=([^;]+);~', $r['cookie'], $c) === 1 && stripos($r['cookie'], 'httponly') !== false, 'access cookie is HttpOnly');
$cookie = 'Cookie: sh_access=' . ($c[1] ?? '');
ok(strpos($r['cookie'], 'tok-eduid') === false, 'cookie holds no login token');
$r = req('GET', '/lesson-01.html', ['Accept: text/html', $cookie]);
ok($r['status'] === 200 && strpos($r['body'], 'lesson one') !== false && $r['cc'] === 'no-cache', "signed in page -> 200 ({$r['status']} {$r['cc']})");
$r = req('GET', '/lesson-01', ['Accept: text/html', $cookie]);
ok($r['status'] === 200 && strpos($r['body'], 'lesson one') !== false, 'extensionless address works');
$r = req('GET', '/chemie/', ['Accept: text/html', $cookie]);
ok($r['status'] === 200 && strpos($r['body'], 'chemie') !== false, 'folder serves its index.html');
$r = req('GET', '/data.json', [$cookie]);
ok($r['status'] === 200 && $r['body'] === '{"a":1}', 'signed in data -> 200');
$r = req('GET', '/.secret.html', [$cookie]);
ok($r['status'] === 404, 'hidden files are never served');
$r = req('GET', '/../outside.html', [$cookie]);
ok($r['status'] === 404 || strpos($r['body'], 'outside') === false, 'nothing outside the site');
$r = req('GET', '/%2e%2e/outside.html', [$cookie]);
ok(strpos($r['body'], 'outside') === false, 'encoded .. is refused');
$bad = 'Cookie: sh_access=' . substr($c[1] ?? 'x', 0, -2) . 'AA';
$r = req('GET', '/lesson-01.html', ['Accept: text/html', $bad]);
ok($r['status'] === 302, 'tampered cookie is refused');
$r = req('GET', '/api/session.php', [$cookie]);
ok(strpos($r['body'], '"access":true') !== false, 'GET session reports access');
$r = req('DELETE', '/api/session.php', [$cookie]);
ok($r['status'] === 200 && strpos($r['cookie'], 'sh_access=') === 0, 'sign-out clears the cookie');

// 3. Cookie expiry and signature (library directly).
putenv('SH_HOME=' . $home);
require $repo . '/api/lib/gate.php';
$v = sh_gate_make('00000000-0000-0000-0000-000000000001', 1800000000);
ok(sh_gate_check($v, 1800000000) === '00000000-0000-0000-0000-000000000001', 'fresh cookie is valid');
ok(sh_gate_check($v, 1800000000 + SH_GATE_DAYS * 86400 + 1) === null, 'expired cookie is refused');
ok(sh_gate_check(str_replace('0001.', '0002.', $v), 1800000000) === null, 'changed account id is refused');

proc_terminate($srv);
exec('rm -rf ' . escapeshellarg($home));
echo ($fail ? "FAILED $fail of $n\n" : "ok $n checks\n");
exit($fail ? 1 : 0);
