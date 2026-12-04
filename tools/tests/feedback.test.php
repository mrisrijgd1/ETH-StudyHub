<?php
// php tools/tests/feedback.test.php  — the feedback form (api/feedback.php) and the private conversation (api/feedback-chat.php).
// Real MariaDB (db-harness.inc) behind PHP's built-in server. No mail is sent: there is no mail-config.php.
declare(strict_types=1);
require __DIR__ . '/db-harness.inc';
$h = harness(); $pdo = $h['pdo']; $pdo->exec('USE studyhub');
require_once __DIR__ . '/../../api/lib/feedback-lib.php';
$port = 18800 + random_int(0, 99);
$studentId = '11111111-1111-4111-8111-111111111111';
$otherId = '22222222-2222-4222-8222-222222222222';
$teamId = '33333333-3333-4333-8333-333333333333';
putenv('SH_TEST_USERS=' . json_encode(['student-token' => ['id' => $studentId], 'other-token' => ['id' => $otherId], 'team-token' => ['id' => $teamId]]));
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
function chat(array $q, string $access = ''): array {
    global $port;
    $ctx = stream_context_create(['http' => ['method' => 'POST', 'ignore_errors' => true, 'header' => "Content-Type: application/json\r\n" . ($access ? "Authorization: Bearer $access\r\n" : ''), 'content' => json_encode($q)]]);
    $b = @file_get_contents("http://127.0.0.1:$port/api/feedback-chat.php", false, $ctx);
    preg_match('~^HTTP/\S+\s+(\d+)~', $http_response_header[0] ?? '', $m);
    return [(int)($m[1] ?? 0), json_decode((string)$b, true) ?? []];
}
function rpc(string $name, array $args, string $access): array {
    global $port;
    $ctx = stream_context_create(['http' => ['method' => 'POST', 'ignore_errors' => true,
        'header' => "Content-Type: application/json\r\nAuthorization: Bearer $access\r\n",
        'content' => json_encode(['rpc' => $name, 'a' => $args])]]);
    $b = @file_get_contents("http://127.0.0.1:$port/api/db.php", false, $ctx);
    preg_match('~^HTTP/\\S+\\s+(\\d+)~', $http_response_header[0] ?? '', $m);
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

// Each scenario gets a fresh quota in this harness's temporary data directory.
// The same loopback visitor does not represent the same student across scenarios.
function reset_feedback_quota(string $testHome): void {
    foreach (glob($testHome . '/studyhub-data/feedback/.limit-*.json') ?: [] as $file) {
        if (!unlink($file)) { throw new RuntimeException('Could not reset feedback test quota'); }
    }
}
reset_feedback_quota($h['home']);

// 3b. A signed-in student can attach an older private conversation to their account.
[$s, $r] = rpc('feedback_claim', ['p_token' => $tok], 'student-token');
ok($s === 200 && empty($r['error']), 'student claims own private link');
$pdo->prepare('INSERT INTO profiles (id, nickname, leaderboard, created_at) VALUES (?, ?, 0, UTC_TIMESTAMP(3))')->execute([$studentId, 'Jamie']);
rpc('is_admin', [], 'team-token');
$pdo->prepare('INSERT INTO admins (user_id) VALUES (?)')->execute([$teamId]);
[$s, $r] = rpc('feedback_my_list', [], 'student-token');
ok($s === 200 && count($r['data']) === 1 && $r['data'][0]['token'] === $tok, 'owner sees own conversation on another device');
[$s, $r] = rpc('feedback_my_list', [], 'other-token');
ok($s === 200 && count($r['data']) === 0, 'another student sees no conversations');
ok(chat(['token' => $tok, 'action' => 'get'])[0] === 403, 'claimed link requires sign-in');
ok(chat(['token' => $tok, 'action' => 'get'], 'other-token')[0] === 403, 'another account cannot read a claimed conversation');
ok(chat(['token' => $tok, 'action' => 'get'], 'student-token')[0] === 200, 'owner can read conversation');
[$s, $r] = rpc('feedback_admin_list', [], 'team-token');
ok($s === 200 && $r['data'][0]['author_name'] === 'Jamie', 'team sees author profile name');
ok(rpc('feedback_admin_list', [], 'other-token')[1]['data'] === [], 'student cannot list team inbox');
$studentMessageId = (int)$pdo->query("SELECT id FROM fb_messages WHERE author = 'student' ORDER BY id LIMIT 1")->fetchColumn();
[$s, $r] = rpc('feedback_admin_reply', ['p_id' => $t0, 'p_reply_to' => $studentMessageId, 'p_message' => 'We will add it.'], 'team-token');
ok($s === 200 && empty($r['error']), 'team replies to chosen message');
[$s, $r] = chat(['token' => $tok, 'action' => 'get'], 'student-token');
$messages = $r['data']['messages'] ?? [];
$last = $messages[array_key_last($messages)] ?? [];
ok($s === 200 && ($last['reply_to_id'] ?? null) === $studentMessageId && ($last['from'] ?? null) === 'team',
    "student sees which message the answer addresses (HTTP $s)");
$teamMessageId = $last['id'] ?? 0;
[$s, $r] = chat(['token' => $tok, 'action' => 'send', 'message' => 'Great.', 'reply_to' => $teamMessageId], 'student-token');
$messages = $r['data']['messages'] ?? [];
$last = $messages[array_key_last($messages)] ?? [];
ok($teamMessageId > 0 && $s === 200 && ($last['reply_to_id'] ?? null) === $teamMessageId,
    "student can answer one team message (HTTP $s)");
ok(chat(['token' => $tok, 'action' => 'send', 'message' => 'No', 'reply_to' => $studentMessageId], 'student-token')[0] === 400, 'student cannot reply to a student message');
// A second thread's message may never be used as a target in the first.
$foreignToken = fb_create($pdo, 'Idea', '', 'en', '', 'Foreign thread');
$foreign = fb_thread_by_token($pdo, $foreignToken);
$foreignMessageId = (int)$pdo->query('SELECT id FROM fb_messages WHERE thread_id = ' . (int)$foreign['id'] . ' LIMIT 1')->fetchColumn();
[$s, $r] = rpc('feedback_admin_reply', ['p_id' => $t0, 'p_reply_to' => $foreignMessageId, 'p_message' => 'Wrong thread'], 'team-token');
ok($s === 400, 'cross-thread reply target rejected');
$pdo->prepare('DELETE FROM fb_messages WHERE thread_id = ?')->execute([(int)$foreign['id']]);
$pdo->prepare('DELETE FROM fb_threads WHERE id = ?')->execute([(int)$foreign['id']]);

// 4. delete removes the whole conversation
[$s, $r] = chat(['token' => $tok, 'action' => 'delete'], 'student-token');
ok($s === 200 && $count('fb_threads') === 0 && $count('fb_messages') === 0, 'student deletes the conversation for good');
ok(chat(['token' => $tok, 'action' => 'get'])[0] === 404, 'deleted conversation is gone');

// 5. Separate flood-limit scenario: five are accepted and the sixth stores nothing.
reset_feedback_quota($h['home']);
for ($i = 0; $i < 5; $i++) {
    [$s, $loc] = post_form(['message' => "msg $i"]);
    ok($s === 303 && str_contains($loc, '/feedback-chat.html?new=1#'), "message below quota is accepted (HTTP $s)");
}
[$s, $loc] = post_form(['message' => 'over quota']);
ok($s === 303 && str_contains($loc, 'status=limit'), 'sixth message in one hour -> limit');
ok($count('fb_threads') === 5 && $count('fb_messages') === 5, 'rate-limited message is not stored');
$limit = glob($h['home'] . '/studyhub-data/feedback/.limit-*.json') ?: [];
$quotaJson = $limit ? (string)file_get_contents($limit[0]) : '';
$counts = json_decode($quotaJson, true);
ok(is_array($counts) && array_sum($counts) === 5, 'limit counter persists accepted messages');
ok($quotaJson !== '' && !preg_match('/\d+\.\d+\.\d+\.\d+/', $quotaJson), 'the IP address is not stored in plain form');

echo ($fail ? "$fail of $n failed\n" : "all $n feedback checks passed\n");
exit($fail ? 1 : 0);
