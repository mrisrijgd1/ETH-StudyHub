<?php
// php tools/tests/test-login.test.php — Plan C test login (api/test-login.php, lib/test-login.php).
// Proves: it works only for the host test.study-hub.ch with a valid, unexpired key file of at most 14 days;
// a wrong key, another host (the live site), no key file, an expired or too-long key file all get nothing;
// the test cookie and token stop working once the key file is gone; and the live-site copy (without the
// test-login files, as deploy-infomaniak.yml leaves them out) accepts neither.
declare(strict_types=1);
$repo = realpath(__DIR__ . '/../..');
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }

$KEY = str_repeat('k', 20) . bin2hex(random_bytes(16));
$home = sys_get_temp_dir() . '/sh-testlogin-' . bin2hex(random_bytes(4));
$site = $home . '/site';
mkdir($site, 0700, true);
file_put_contents($site . '/lesson-01.html', '<p>lesson one</p>');
mkdir($home . '/studyhub-data/test-login', 0700, true);
$cfgFile = $home . '/studyhub-data/test-login/config.json';
function cfg(int $created, int $expires, ?string $key = null): void {
    global $cfgFile, $KEY;
    file_put_contents($cfgFile, json_encode(['key_sha256' => hash('sha256', $key ?? $KEY), 'created' => $created, 'expires' => $expires]));
}

// The "live site" copy: api/ without the two test-login files, exactly what deploy-infomaniak.yml copies.
$live = $home . '/live';
exec('cp -r ' . escapeshellarg($repo . '/api') . ' ' . escapeshellarg($live));
@unlink($live . '/test-login.php');
@unlink($live . '/lib/test-login.php');
ok(!is_file($live . '/test-login.php') && !is_file($live . '/lib/test-login.php'), 'live copy has no test-login files');

$router = $home . '/router.php';
file_put_contents($router, '<?php
$api = strncmp($_SERVER["REQUEST_URI"], "/live/", 6) === 0 ? ' . var_export($live, true) . ' : ' . var_export($repo . '/api', true) . ';
$u = preg_replace("~^/live~", "", $_SERVER["REQUEST_URI"]);
if (strncmp($u, "/api/test-login.php", 19) === 0) { if (!is_file("$api/test-login.php")) { http_response_code(404); exit; } require "$api/test-login.php"; }
elseif (strncmp($u, "/whoami", 7) === 0) {
    require_once "$api/lib/shdb.php";
    $a = $_SERVER["HTTP_AUTHORIZATION"] ?? ""; $t = stripos($a, "bearer ") === 0 ? trim(substr($a, 7)) : "";
    header("Content-Type: application/json"); echo json_encode(sh_user_from_token($t));
}
else { $_SERVER["REQUEST_URI"] = $u; require "$api/gate.php"; }');
$port = 18900 + random_int(0, 99);
$env = 'SH_HOME=' . escapeshellarg($home) . ' SH_GATE_ROOT=' . escapeshellarg($site) . ' SH_GATE_INSECURE=1 SH_TEST_USERS=' . escapeshellarg('{}');
$srv = proc_open("$env exec php -S 127.0.0.1:$port " . escapeshellarg($router), [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
usleep(500000);

function req(string $method, string $path, string $host, array $headers = [], string $body = ''): array {
    global $port;
    $headers[] = "Host: $host";
    $ctx = stream_context_create(['http' => ['method' => $method, 'ignore_errors' => true, 'follow_location' => 0,
        'header' => implode("\r\n", $headers), 'content' => $body]]);
    $b = @file_get_contents("http://127.0.0.1:$port$path", false, $ctx);
    $h = $http_response_header ?? [];
    preg_match('~^HTTP/\S+\s+(\d+)~', $h[0] ?? '', $mm);
    $out = ['status' => (int)($mm[1] ?? 0), 'body' => (string)$b, 'cookie' => '', 'location' => ''];
    foreach ($h as $line) {
        if (stripos($line, 'Set-Cookie:') === 0) { $out['cookie'] = trim(explode(';', substr($line, 11))[0]); }
        if (stripos($line, 'Location:') === 0) { $out['location'] = trim(substr($line, 9)); }
    }
    return $out;
}
function login(string $host, string $key, string $prefix = ''): array {
    return req('POST', $prefix . '/api/test-login.php', $host, ['Content-Type: application/json'], json_encode(['key' => $key]));
}
$T = 'test.study-hub.ch'; $LIVE = 'study-hub.ch';
$now = time();

// Off: no key file.
@unlink($cfgFile);
ok(req('GET', '/api/test-login.php', $T)['status'] === 404, 'no key file -> 404');
ok(login($T, $KEY)['status'] === 404, 'no key file -> POST 404');

// On, valid for 7 days.
cfg($now, $now + 7 * 86400);
ok(req('GET', '/api/test-login.php', $LIVE)['status'] === 404, 'live host -> 404 even with a key file');
ok(login($LIVE, $KEY)['status'] === 404, 'live host -> POST 404');
ok(login('www.study-hub.ch', $KEY)['status'] === 404, 'www live host -> 404');
ok(login('test.study-hub.ch.evil.example', $KEY)['status'] === 404, 'look-alike host -> 404');
$g = req('GET', '/api/test-login.php', $T);
ok($g['status'] === 200 && strpos($g['body'], '<form') !== false, 'test host -> form');
ok(login($T, 'short')['status'] === 401, 'short key -> 401');
$w = login($T, str_repeat('x', 40));
ok($w['status'] === 401 && $w['cookie'] === '', 'wrong key -> 401, no cookie');
$r = login($T, $KEY);
$j = json_decode($r['body'], true);
ok($r['status'] === 200 && ($j['access'] ?? false) === true, 'right key -> access');
ok(strpos($r['cookie'], 'sh_access=7e570000-') === 0, 'right key -> test-account cookie');
$tok = (string)($j['token'] ?? '');
ok(strpos($tok, 'shtest.') === 0, 'right key -> shtest token');
$form = req('POST', '/api/test-login.php', $T, ['Content-Type: application/x-www-form-urlencoded'], 'key=' . urlencode($KEY));
ok($form['status'] === 303 && $form['location'] === '/' && $form['cookie'] !== '', 'form post -> cookie + homepage');

// The cookie opens lessons on the test host; the token works for the data API as the made-up account.
ok(req('GET', '/lesson-01.html', $T, ['Cookie: ' . $r['cookie']])['status'] === 200, 'test cookie opens a lesson on the test host');
$who = json_decode(req('GET', '/whoami', $T, ["Authorization: Bearer $tok"])['body'], true);
ok(($who['id'] ?? '') === '7e570000-0000-4000-8000-00000000a1a1' && ($who['provider'] ?? '') === 'test', 'token -> test account, provider test');
ok(json_decode(req('GET', '/whoami', $LIVE, ["Authorization: Bearer $tok"])['body'], true) === null, 'token on live host -> nobody');
ok(json_decode(req('GET', '/whoami', $T, ['Authorization: Bearer ' . substr($tok, 0, -2) . 'AA'])['body'], true) === null, 'forged token -> nobody');
ok(req('GET', '/lesson-01.html', $LIVE, ['Cookie: ' . $r['cookie']])['status'] !== 200, 'test cookie on live host -> no lesson');

// The live-site copy has no test login at all.
ok(login($T, $KEY, '/live')['status'] === 404, 'live copy: endpoint missing');
ok(json_decode(req('GET', '/live/whoami', $T, ["Authorization: Bearer $tok"])['body'], true) === null, 'live copy: token -> nobody');
ok(req('GET', '/live/lesson-01.html', $T, ['Cookie: ' . $r['cookie']])['status'] !== 200, 'live copy: test cookie -> no lesson');

// Expired, too long, created in the future: all off. And the old cookie/token stop working.
cfg($now - 8 * 86400, $now - 86400);
ok(login($T, $KEY)['status'] === 404, 'expired key file -> 404');
ok(req('GET', '/lesson-01.html', $T, ['Cookie: ' . $r['cookie']])['status'] !== 200, 'expired: old cookie -> no lesson');
ok(json_decode(req('GET', '/whoami', $T, ["Authorization: Bearer $tok"])['body'], true) === null, 'expired: old token -> nobody');
cfg($now, $now + 15 * 86400);
ok(login($T, $KEY)['status'] === 404, 'key file longer than 14 days -> 404');
cfg($now + 3600, $now + 86400);
ok(login($T, $KEY)['status'] === 404, 'key file created in the future -> 404');
@unlink($cfgFile);
ok(req('GET', '/lesson-01.html', $T, ['Cookie: ' . $r['cookie']])['status'] !== 200, 'key file removed: old cookie -> no lesson');

// Guessing: after 10 wrong keys in an hour, even the right key is refused.
cfg($now, $now + 86400);
for ($i = 0; $i < 9; $i++) { login($T, str_repeat('y', 40)); }   // 2 wrong keys above + 9 = 11
ok(login($T, $KEY)['status'] === 429, '10 wrong keys -> locked for the hour');

proc_terminate($srv);
exec('rm -rf ' . escapeshellarg($home));
echo ($fail ? "$fail of $n failed\n" : "all $n passed\n");
exit($fail ? 1 : 0);
