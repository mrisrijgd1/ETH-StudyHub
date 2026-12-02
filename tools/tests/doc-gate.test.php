<?php
// php tools/tests/doc-gate.test.php  — official PDFs (api/doc.php): only SWITCH edu-ID logins get a file.
// Starts PHP's built-in server with test logins (SH_TEST_USERS); no database or Supabase needed.
declare(strict_types=1);
$home = sys_get_temp_dir() . '/sh-doc-test-' . bin2hex(random_bytes(4));
mkdir($home . '/studyhub-data/library/site-official/docs', 0700, true);
file_put_contents($home . '/studyhub-data/library/site-official/docs/exam-1.pdf', "%PDF-1.4\nofficial");
mkdir($home . '/studyhub-data/ebooks', 0700, true);
file_put_contents($home . '/studyhub-data/ebooks/analysis-1.pdf', "%PDF-1.4\nkindle");
$port = 18700 + random_int(0, 99);
$env = 'SH_HOME=' . escapeshellarg($home) . ' SH_TEST_USERS=' . escapeshellarg(json_encode([
    'tok-eduid'  => ['id' => '00000000-0000-0000-0000-000000000001', 'provider' => 'custom:eduid'],
    'tok-google' => ['id' => '00000000-0000-0000-0000-000000000002', 'provider' => 'google'],
]));
$srv = proc_open("$env exec php -S 127.0.0.1:$port -t " . escapeshellarg(__DIR__ . '/../..'), [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
usleep(400000);
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
function get(string $f, string $tok = ''): array {
    global $port;
    $ctx = stream_context_create(['http' => ['ignore_errors' => true, 'header' => $tok ? "Authorization: Bearer $tok\r\n" : '']]);
    $body = @file_get_contents("http://127.0.0.1:$port/api/doc.php?f=" . urlencode($f), false, $ctx);
    preg_match('~^HTTP/\S+\s+(\d+)~', $http_response_header[0] ?? '', $m);
    return [(int)($m[1] ?? 0), (string)$body];
}
[$s, $b] = get('docs/exam-1.pdf');               ok($s === 401, "no login -> 401 (got $s)");
[$s, $b] = get('docs/exam-1.pdf', 'tok-bad');    ok($s === 401, "unknown token -> 401 (got $s)");
[$s, $b] = get('docs/exam-1.pdf', 'tok-google'); ok($s !== 200 && strpos($b, '%PDF') === false, "Google login gets no PDF (got $s)");
[$s, $b] = get('docs/exam-1.pdf', 'tok-eduid');  ok($s === 200 && strpos($b, '%PDF') === 0, "edu-ID login gets the PDF (got $s)");
[$s, $b] = get('docs/missing.pdf', 'tok-eduid'); ok($s === 404, "missing file -> 404 (got $s)");
[$s, $b] = get('docs/../db-config.php', 'tok-eduid'); ok($s === 404, "path outside docs -> 404 (got $s)");
[$s, $b] = get('ebooks/analysis-1.pdf');              ok($s === 401, "Kindle book, no login -> 401 (got $s)");
[$s, $b] = get('ebooks/analysis-1.pdf', 'tok-google'); ok($s !== 200 && strpos($b, '%PDF') === false, "Kindle book, Google login gets nothing (got $s)");
[$s, $b] = get('ebooks/analysis-1.pdf', 'tok-eduid');  ok($s === 200 && strpos($b, "%PDF-1.4\nkindle") === 0, "Kindle book, edu-ID login gets it (got $s)");
[$s, $b] = get('ebooks/physics-1.pdf', 'tok-eduid');   ok($s === 404, "Kindle book not built yet -> 404 (got $s)");
[$s, $b] = get('ebooks/informatik.pdf', 'tok-eduid');  ok($s === 404, "no signed-in Informatik book -> 404 (got $s)");
[$s, $b] = get('ebooks/../db-config.php', 'tok-eduid'); ok($s === 404, "path outside ebooks -> 404 (got $s)");
proc_terminate($srv);
exec('rm -rf ' . escapeshellarg($home));
echo ($fail ? "$fail of $n failed\n" : "all $n passed\n");
exit($fail ? 1 : 0);
