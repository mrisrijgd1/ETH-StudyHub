<?php
// php tools/tests/feedback.test.php  — the feedback form (api/feedback.php) and the private conversation (api/feedback-chat.php).
// Real MariaDB (db-harness.inc) behind PHP's built-in server. No mail is sent: there is no mail-config.php.
declare(strict_types=1);
require __DIR__ . '/db-harness.inc';
$h = harness(); $pdo = $h['pdo']; $pdo->exec('USE studyhub');
$port = 18800 + random_int(0, 99);
$srv = proc_open('SH_HOME=' . escapeshellarg($h['home']) . ' exec php -S 127.0.0.1:' . $port . ' -t ' . escapeshellarg(__DIR__ . '/../..'),
    [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
register_shutdown_function(fn() => proc_terminate($srv));
usleep(500000);
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
// A form post: returns [status, Location header].
function post_form(array $f): array {
    global $port;
    $ctx = stream_context_create(['http' => ['method' => 'POST', 'ignore_errors' => true, 'follow_location' => 0, 'header' => "Content-Type: application/x-www-form-urlencoded\r\n", 'content' => http_build_query($f)]]);
    @file_get_contents("http://127.0.0.1:$port/api/feedback.php", false, $ctx);
    $loc = ''; foreach ($http_response_header ?? [] as $x) { if (stripos($x, 'Location:') === 0) { $loc = trim(substr($x, 9)); } }
    preg_match('~^HTTP/\S+\s+(\d+)~', $http_response_header[0] ?? '', $m);
    return [(int)($m[1] ?? 0), $loc];
}
function chat(array $q): array {
    global $port;
    $ctx = stream_context_create(['http' => ['method' => 'POST', 'ignore_errors' => true, 'header' => "Content-Type: application/json\r\n", 'content' => json_encode($q)]]);
    $b = @file_get_contents("http://127.0.0.1:$port/api/feedback-chat.php", false, $ctx);
    preg_match('~^HTTP/\S+\s+(\d+)~', $http_response_header[0] ?? '', $m);
    return [(int)($m[1] ?? 0), json_decode((string)$b, true) ?? []];
}
$count = fn(string $t) => (int)$pdo->query("SELECT COUNT(*) FROM $t")->fetchColumn();

// 1. a normal message starts a private conversation
[$s, $loc] = post_form(['kind' => 'idea', 'message' => "Please add a mock for Physics.\nThanks", 'page' => '/physics.html', 'lang' => 'en']);
ok($s === 303 && preg_match('~^/feedback-chat\.html\?new=1#([0-9a-f]{32})$~', $loc, $m), "redirect to private link (got $s $loc)");
$tok = $m[1] ?? '';
ok($count('fb_threads') === 1 && $count('fb_messages') === 1, 'one thread, one message stored');
$t = $pdo->query('SELECT * FROM fb_threads')->fetch();
ok($t['kind'] === 'Idea' && $t['page'] === '/physics.html' && $t['email'] === null && $t['last_from'] === 'student', 'thread fields (anonymous: no e-mail)');

// 2. checks on what is accepted
[$s, $loc] = post_form(['message' => '   ']);                          ok(str_contains($loc, 'status=empty'), 'empty message refused');
[$s, $loc] = post_form(['message' => 'spam', 'website' => 'http://x']);  ok(str_contains($loc, 'status=sent') && $count('fb_threads') === 1, 'bot field: looks sent, nothing stored');
post_form(['message' => 'with bad extras', 'email' => 'not-an-email', 'page' => 'javascript:alert(1)', 'kind' => 'nonsense']);
$t = $pdo->query('SELECT * FROM fb_threads ORDER BY id DESC LIMIT 1')->fetch();
ok($t['email'] === null && $t['page'] === null && $t['kind'] === 'Other', 'bad e-mail, page and kind are dropped');
$cleanup = $pdo->prepare('DELETE FROM fb_messages WHERE thread_id = ?'); $cleanup->execute([$t['id']]); $pdo->exec('DELETE FROM fb_threads WHERE id = ' . (int)$t['id']);

// 2b. optional star rating: stored as the first line; out-of-range values are ignored
post_form(['message' => 'Nice site', 'rating' => '4']);
$m4 = $pdo->query('SELECT body FROM fb_messages ORDER BY id DESC LIMIT 1')->fetchColumn();
ok(str_starts_with((string)$m4, "Rating: 4/5 ★★★★☆\n\nNice site"), 'rating 4 stored as first line');
post_form(['message' => 'No stars', 'rating' => '9']);
$m9 = $pdo->query('SELECT body FROM fb_messages ORDER BY id DESC LIMIT 1')->fetchColumn();
ok($m9 === 'No stars', 'out-of-range rating ignored');
foreach ($pdo->query("SELECT thread_id FROM fb_messages WHERE body IN ('No stars') OR body LIKE 'Rating: 4/5%'")->fetchAll(PDO::FETCH_COLUMN) as $tid) { $pdo->exec('DELETE FROM fb_messages WHERE thread_id = ' . (int)$tid); $pdo->exec('DELETE FROM fb_threads WHERE id = ' . (int)$tid); }

// 3. the private conversation: only the token opens it
[$s, $r] = chat(['token' => $tok, 'action' => 'get']);
ok($s === 200 && count($r['data']['messages']) === 1 && $r['data']['messages'][0]['from'] === 'student', 'token opens the conversation');
ok(chat(['token' => str_repeat('0', 32), 'action' => 'get'])[0] === 404, 'unknown token -> 404');
ok(chat(['token' => "' OR '1'='1", 'action' => 'get'])[0] === 404, 'malformed token -> 404');
ok(chat(['token' => '', 'action' => 'get'])[0] === 404, 'empty token -> 404');
$pdo->prepare("INSERT INTO fb_messages (thread_id, author, body, created_at) VALUES (?, 'team', 'Good idea, planned.', UTC_TIMESTAMP(3))")->execute([$t0 = (int)$pdo->query('SELECT id FROM fb_threads LIMIT 1')->fetchColumn()]);
[$s, $r] = chat(['token' => $tok, 'action' => 'get']);
ok(count($r['data']['messages']) === 2 && $r['data']['messages'][1]['from'] === 'team', 'team reply is shown');
[$s, $r] = chat(['token' => $tok, 'action' => 'send', 'message' => 'Thank you!']);
ok($s === 200 && count($r['data']['messages']) === 3, 'student can answer');
ok(chat(['token' => $tok, 'action' => 'send', 'message' => '  '])[0] === 400, 'empty answer refused');
ok(chat(['token' => $tok, 'action' => 'oops'])[0] === 400, 'unknown action refused');

// 4. delete removes the whole conversation
[$s, $r] = chat(['token' => $tok, 'action' => 'delete']);
ok($s === 200 && $count('fb_threads') === 0 && $count('fb_messages') === 0, 'student deletes the conversation for good');
ok(chat(['token' => $tok, 'action' => 'get'])[0] === 404, 'deleted conversation is gone');

// 5. flood limit: 5 per hour per visitor, the 6th is refused (the earlier posts above already used some)
$limit = glob($h['home'] . '/studyhub-data/feedback/.limit-*.json');
$used = $limit ? (int)array_sum(json_decode((string)file_get_contents($limit[0]), true)) : 0;
ok($used >= 1, "limit counter is kept as a hashed file (used $used)");
$last = '';
for ($i = 0; $i < 6; $i++) { [, $last] = post_form(['message' => "msg $i"]); }
ok(str_contains($last, 'status=limit'), 'too many messages in one hour -> limit');
ok(!preg_match('/\d+\.\d+\.\d+\.\d+/', (string)file_get_contents($limit[0] ?? $h['home'] . '/studyhub-data/feedback/.limit-' . date('Y-m-d-H') . '.json')), 'the IP address is not stored in plain form');

echo ($fail ? "$fail of $n failed\n" : "all $n feedback checks passed\n");
exit($fail ? 1 : 0);
