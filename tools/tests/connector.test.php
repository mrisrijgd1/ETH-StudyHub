<?php
// php tools/tests/connector.test.php  — the AI connector (api/mcp.php): sign-in is required, every tool answers, the locks hold
// (solutions only after an attempt, hints one at a time, mocks), and one student never sees another student's data.
// Real MariaDB (db-harness.inc) behind PHP's built-in server, test logins via SH_TEST_USERS, a tiny made-up course.
declare(strict_types=1);
require __DIR__ . '/db-harness.inc';
$h = harness();
$dir = $h['home'] . '/studyhub-data/connector'; mkdir($dir, 0700, true);
$pg = fn(string ...$p) => $p;
file_put_contents($dir . '/content.json', json_encode([
    'built' => 'test',
    'docs' => [['id' => 'lesson-99', 'title' => 'Lesson 99: Limits', 'subject' => 'analysis', 'type' => 'lesson', 'label' => 'StudyHub-written', 'url' => 'https://study-hub.ch/lesson-99.html']],
    'chunks' => [['id' => 'lesson-99#1', 'doc' => 'lesson-99', 'title' => 'Limits of sequences', 'text' => 'A sequence converges when its terms get arbitrarily close to the limit. The squeeze theorem helps.']],
    'exercises' => ['lesson-99/ex1' => ['id' => 'lesson-99/ex1', 'page' => 'lesson-99', 'subject' => 'analysis', 'kind' => 'exercise', 'title' => 'Exercise 1',
        'problem' => 'Show that 1/n converges to 0.', 'solution' => 'SECRET-SOLUTION: choose N above 1/epsilon. Use the Archimedean property. Then 1/n < epsilon for all n above N.',
        'hints' => ['Hint one: write down the definition.', 'Hint two: pick epsilon first.']]],
    'pdfs' => [
        'exam-1' => ['id' => 'exam-1', 'type' => 'exam', 'title' => 'Analysis exam 1', 'subject' => 'analysis', 'pages' => 2, 'label' => 'official', 'solution_doc' => 'exam-1-sol',
            'page_text' => ["Aufgabe 1\nCompute the limit.\nAufgabe 2\nProve it.", 'page two'], 'questions_text' => ["Aufgabe 1\nCompute the limit.\nAufgabe 2\nProve it.", 'page two']],
        'exam-1-sol' => ['id' => 'exam-1-sol', 'type' => 'solution', 'title' => 'Analysis exam 1, solutions', 'subject' => 'analysis', 'pages' => 1, 'solution_of' => 'exam-1', 'label' => 'official',
            'page_text' => ['SECRET-OFFICIAL: the limit is 3.']],
    ],
    'scripts' => new stdClass(),
]));
$port = 18900 + random_int(0, 99);
$users = ['tok-a' => ['id' => '00000000-0000-4000-8000-00000000000a', 'provider' => 'custom:eduid'], 'tok-b' => ['id' => '00000000-0000-4000-8000-00000000000b', 'provider' => 'custom:eduid'],
    'tok-g' => ['id' => '00000000-0000-4000-8000-00000000000c', 'provider' => 'google']];
$srv = proc_open('SH_HOME=' . escapeshellarg($h['home']) . ' SH_TEST_USERS=' . escapeshellarg(json_encode($users)) . ' exec php -S 127.0.0.1:' . $port . ' -t ' . escapeshellarg(__DIR__ . '/../..'),
    [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
register_shutdown_function(fn() => proc_terminate($srv));
usleep(500000);
$fail = 0; $n = 0; $rid = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
// Raw HTTP: returns [status, headers, decoded body].
function http(string $method, ?string $body, string $tok = '', string $accept = ''): array {
    global $port;
    $hd = "Content-Type: application/json\r\n" . ($tok ? "Authorization: Bearer $tok\r\n" : '') . ($accept ? "Accept: $accept\r\n" : '');
    $ctx = stream_context_create(['http' => ['method' => $method, 'ignore_errors' => true, 'header' => $hd, 'content' => $body ?? '']]);
    $b = @file_get_contents("http://127.0.0.1:$port/api/mcp.php", false, $ctx);
    preg_match('~^HTTP/\S+\s+(\d+)~', $http_response_header[0] ?? '', $m);
    return [(int)($m[1] ?? 0), implode("\n", $http_response_header ?? []), json_decode((string)$b, true)];
}
function rpc(string $tok, string $method, array $params = []): array { global $rid; return http('POST', json_encode(['jsonrpc' => '2.0', 'id' => ++$rid, 'method' => $method, 'params' => $params]), $tok)[2] ?? []; }
// A tool call: returns [isError, text]
function tool(string $tok, string $name, array $args = []): array {
    $r = rpc($tok, 'tools/call', ['name' => $name, 'arguments' => $args]);
    return [!empty($r['result']['isError']) || isset($r['error']), (string)($r['result']['content'][0]['text'] ?? json_encode($r))];
}

// 1. nobody gets in without a StudyHub sign-in
[$s, $hdr] = http('POST', '{"jsonrpc":"2.0","id":1,"method":"ping"}');
ok($s === 401 && stripos($hdr, 'WWW-Authenticate: Bearer') !== false, "no token -> 401 with WWW-Authenticate (got $s)");
ok(http('POST', '{"jsonrpc":"2.0","id":1,"method":"ping"}', 'tok-wrong')[0] === 401, 'unknown token -> 401');
ok(http('OPTIONS', null)[0] === 204, 'CORS preflight answers without a login');
[$s, , $b] = http('GET', null); ok($s === 200 && ($b['name'] ?? '') === 'StudyHub connector', 'GET shows what this is');
ok(http('GET', null, '', 'text/event-stream')[0] === 405, 'no event stream');
ok(http('POST', 'not json', 'tok-a')[0] === 400, 'broken JSON -> 400');

// 2. protocol basics
$r = rpc('tok-a', 'initialize', ['protocolVersion' => '2025-06-18']);
ok(($r['result']['serverInfo']['name'] ?? '') === 'studyhub' && str_contains($r['result']['instructions'] ?? '', 'SOLUTIONS'), 'initialize: server info and the study rules');
ok(isset(rpc('tok-a', 'ping')['result']), 'ping');
ok(($r = rpc('tok-a', 'nope'))['error']['code'] === -32601, 'unknown method -> JSON-RPC error');
$tools = rpc('tok-a', 'tools/list')['result']['tools'] ?? [];
ok(count($tools) === 21, 'tools/list: 21 tools (' . count($tools) . ')');
foreach ($tools as $t) { ok(!empty($t['name']) && !empty($t['description']) && isset($t['inputSchema']), 'tool is complete: ' . ($t['name'] ?? '?')); }
[$e, $t] = tool('tok-a', 'no_such_tool'); ok($e && str_contains($t, 'Unknown tool'), 'unknown tool is an error result');

// 3. every tool answers without a server error, also when called with nothing (a student's AI will do that)
foreach ($tools as $t) {
    [, $txt] = tool('tok-a', $t['name'], []);
    ok(!str_contains($txt, 'went wrong on the StudyHub server') && !str_contains($txt, 'Parse error'), 'no crash on empty call: ' . $t['name'] . ' -> ' . mb_substr($txt, 0, 80));
}

// 4. the locks
[$e, $t] = tool('tok-a', 'get_exercise', ['id' => 'lesson-99/ex1']);
ok(!$e && str_contains($t, '1/n converges') && !str_contains($t, 'SECRET-SOLUTION'), 'get_exercise shows the problem, not the solution');
[$e, $t] = tool('tok-a', 'read', ['id' => 'exam-1-sol']);
ok($e && str_contains($t, 'Locked') && !str_contains($t, 'SECRET-OFFICIAL'), 'official solutions are locked before an attempt');
[$e, $t] = tool('tok-a', 'get_hint', ['id' => 'lesson-99/ex1']); ok(!$e && str_contains($t, 'Hint one') && !str_contains($t, 'Hint two'), 'hint 1 only');
[$e, $t] = tool('tok-a', 'get_hint', ['id' => 'lesson-99/ex1']); ok(!$e && str_contains($t, 'Hint two'), 'hint 2 on the next request');
[$e, $t] = tool('tok-a', 'get_hint', ['id' => 'lesson-99/ex1']); ok(str_contains($t, 'have been shown') && !str_contains($t, 'SECRET-SOLUTION'), 'no hints left: points to submit_attempt, no solution');
[$e, $t] = tool('tok-b', 'get_hint', ['id' => 'lesson-99/ex1']); ok(str_contains($t, 'Hint 1'), "another student's hints start at 1");
[$e] = tool('tok-a', 'submit_attempt', ['id' => 'lesson-99/ex1', 'attempt' => 'x']); ok($e, 'a one-letter attempt does not unlock');
[$e, $t] = tool('tok-a', 'submit_attempt', ['id' => 'lesson-99/ex1', 'attempt' => 'Choose N > 1/epsilon, then 1/n < epsilon.']);
ok(!$e && str_contains($t, 'SECRET-SOLUTION'), 'an attempt unlocks the StudyHub solution');
[$e, $t] = tool('tok-b', 'get_exercise', ['id' => 'lesson-99/ex1']); ok(!str_contains($t, 'SECRET-SOLUTION'), "student B's solution is still locked");
[$e, $t] = tool('tok-a', 'submit_attempt', ['id' => 'doc:exam-1#Aufgabe 1', 'attempt' => 'The limit is 3 because of the squeeze theorem.']);
ok(!$e && str_contains($t, 'SECRET-OFFICIAL'), 'an attempt on an exam question shows its official solution');
[$e, $t] = tool('tok-a', 'read', ['id' => 'exam-1-sol']); ok(!$e && str_contains($t, 'SECRET-OFFICIAL'), 'solutions file opens after the attempt');
[$e, $t] = tool('tok-b', 'read', ['id' => 'exam-1-sol']); ok($e && str_contains($t, 'Locked'), 'and stays locked for student B');
[$e, $t] = tool('tok-a', 'search', ['query' => 'squeeze theorem']); ok(!$e && str_contains($t, 'lesson-99#1'), 'search finds a lesson chunk');

// 5. timed mock
[$e, $t] = tool('tok-b', 'start_mock', ['exam' => 'exam-1', 'minutes' => 60]); preg_match('/"mock_id": "([0-9a-f-]{36})"/', $t, $m); $mock = $m[1] ?? '';
ok(!$e && $mock !== '', 'start_mock returns a mock id');
[$e, $t] = tool('tok-a', 'submit_mock', ['mock_id' => $mock]); ok($e && str_contains($t, 'Unknown mock_id'), "student A cannot submit B's mock");
[$e, $t] = tool('tok-b', 'submit_mock', ['mock_id' => $mock, 'answers' => 'my answers']); ok(!$e && str_contains($t, 'minutes_used'), 'submit_mock');
[$e, $t] = tool('tok-b', 'submit_mock', ['mock_id' => $mock]); ok($e && str_contains($t, 'already submitted'), 'a mock is submitted only once');
[$e, $t] = tool('tok-b', 'read', ['id' => 'exam-1-sol']); ok(!$e && str_contains($t, 'SECRET-OFFICIAL'), 'a submitted mock unlocks the solutions');
[$e] = tool('tok-a', 'start_mock', ['exam' => 'exam-1-sol']); ok($e, 'a solutions file is not an exam');

// 6. personal data: saved, versioned, undoable, and private
[$e] = tool('tok-a', 'my_studyhub', ['action' => 'add', 'section' => 'notes', 'item' => ['text' => 'my private note']]); ok(!$e, 'add a note');
[$e] = tool('tok-a', 'my_studyhub', ['action' => 'set', 'section' => 'plan', 'text' => 'Monday: limits']); ok(!$e, 'set the plan');
[$e] = tool('tok-a', 'memory', ['action' => 'add', 'text' => 'memory-marker-xyz', 'kind' => 'preference']); ok(!$e, 'save a memory');
[$e] = tool('tok-a', 'progress', ['action' => 'set', 'page' => 'lesson-03', 'done' => true, 'rating' => 4]); ok(!$e, 'save progress');
[$e] = tool('tok-a', 'progress', ['action' => 'set', 'page' => 'lesson-03', 'rating' => 9]); ok($e, 'rating above 5 refused');
[$e] = tool('tok-a', 'save_result', ['item_id' => 'lesson-99/ex1', 'kind' => 'exercise', 'score' => 3, 'max_score' => 4, 'mistakes' => [['type' => 'notation', 'topic' => 'limits']]]); ok(!$e, 'save a result');
[, $t] = tool('tok-a', 'my_studyhub', ['action' => 'get']); ok(str_contains($t, 'my private note') && str_contains($t, 'Monday: limits'), 'A reads own data');
[, $t] = tool('tok-b', 'my_studyhub', ['action' => 'get']); ok(!str_contains($t, 'my private note') && !str_contains($t, 'Monday'), "B does not see A's data");
[, $t] = tool('tok-b', 'memory', ['action' => 'get']); ok(!str_contains($t, 'memory-marker-xyz'), "B does not see A's memory");
[, $t] = tool('tok-b', 'progress', []); ok(!str_contains($t, 'lesson-03'), "B does not see A's progress");
[, $t] = tool('tok-b', 'performance', []); ok(str_contains($t, '"results": 0') && !str_contains($t, 'lesson-99/ex1'), "B does not see A's results");
[, $t] = tool('tok-a', 'performance', []); ok(str_contains($t, '"results": 1') && str_contains($t, '"average_percent": 75') && str_contains($t, 'lesson-03'), 'A sees own performance (75 %, 1 page done)');
$r = rpc('tok-b', 'initialize', ['protocolVersion' => '2025-06-18']); ok(!str_contains($r['result']['instructions'] ?? '', 'memory-marker-xyz'), "A's memory never reaches B's instructions");
$r = rpc('tok-a', 'initialize', ['protocolVersion' => '2025-06-18']); ok(str_contains($r['result']['instructions'] ?? '', 'memory-marker-xyz'), "A's memory comes with A's instructions");
[, $t] = tool('tok-a', 'history', ['key' => 'plan']); ok(str_contains($t, 'version_id'), 'history lists versions');
tool('tok-a', 'my_studyhub', ['action' => 'set', 'section' => 'plan', 'text' => 'Tuesday: series']);
[$e] = tool('tok-a', 'undo', ['key' => 'plan']); [, $t] = tool('tok-a', 'my_studyhub', ['action' => 'get', 'section' => 'plan']);
ok(!$e && str_contains($t, 'Monday: limits') && !str_contains($t, 'Tuesday'), 'undo brings the old plan back');
[$e] = tool('tok-a', 'reset', ['key' => 'plan']); [, $t] = tool('tok-a', 'my_studyhub', ['action' => 'get', 'section' => 'plan']); ok(!$e && !str_contains($t, 'Monday'), 'reset empties the plan');
[$e, $t] = tool('tok-a', 'review_suggestions', []); ok($e && str_contains($t, 'Only the site owner'), 'review_suggestions is for the owner only');
[$e] = tool('tok-a', 'suggest', ['page' => 'lesson-99', 'text' => 'Typo in the second line.']); ok(!$e, 'file a suggestion');
[, $t] = tool('tok-b', 'suggest', ['action' => 'list']); ok(!str_contains($t, 'Typo'), "B does not see A's suggestions");

// Consolidated tools use the same ownership checks and keep legacy names callable.
$names = array_column($tools, 'name');
ok(in_array('versions', $names, true) && !array_intersect($names, ['history','undo','restore_version','reset','performance']), 'only consolidated tools advertised');
[$e, $t] = tool('tok-a', 'progress', ['action' => 'overview']); ok(!$e && str_contains($t, '"average_percent": 75'), 'progress overview delegates to performance');
[$e, $t] = tool('tok-b', 'progress', ['action' => 'overview']); ok(!$e && !str_contains($t, 'lesson-99/ex1'), 'overview remains isolated');
tool('tok-a', 'my_studyhub', ['action' => 'set', 'section' => 'plan', 'text' => 'new plan']);
[$e, $t] = tool('tok-a', 'versions', ['action' => 'history', 'key' => 'plan']); $versions = json_decode($t, true);
ok(!$e && !empty($versions[0]['version_id']), 'versions history returns IDs');
[$e] = tool('tok-a', 'versions', ['action' => 'reset', 'key' => 'plan']); ok($e, 'reset requires confirmation');
[, $t] = tool('tok-a', 'my_studyhub', ['action' => 'get', 'section' => 'plan']); ok(str_contains($t, 'new plan'), 'unconfirmed reset does not change plan');
[$e] = tool('tok-b', 'versions', ['action' => 'restore', 'version_id' => (int)$versions[0]['version_id']]); ok($e, 'cannot restore another student version');
[$e] = tool('tok-a', 'versions', ['action' => 'reset', 'key' => 'plan', 'confirm' => true]); ok(!$e, 'confirmed reset');
[$e] = tool('tok-a', 'versions', ['action' => 'restore', 'version_id' => (int)$versions[0]['version_id']]); ok(!$e, 'restore own version');
[, $t] = tool('tok-a', 'my_studyhub', ['action' => 'get', 'section' => 'plan']); ok(str_contains($t, 'new plan'), 'restore returns previous plan');
[$e] = tool('tok-a', 'progress', ['action' => 'invalid']); ok($e, 'unknown progress action rejected');

// Official files: SWITCH edu-ID only, like api/doc.php. A Google login still gets the StudyHub-written lessons.
[$e, $t] = tool('tok-g', 'read', ['id' => 'lesson-99']); ok(!$e && str_contains($t, 'arbitrarily close'), 'Google login reads a lesson');
[$e, $t] = tool('tok-g', 'read', ['id' => 'exam-1']); ok($e && str_contains($t, 'edu-ID'), 'Google login cannot read an official exam');
[$e, $t] = tool('tok-g', 'read', ['id' => 'exam-1@1']); ok($e && !str_contains($t, 'Compute the limit'), 'nor one page of it');
[$e, $t] = tool('tok-g', 'get_page_image', ['doc' => 'exam-1', 'page' => 1]); ok($e && str_contains($t, 'edu-ID'), 'nor its page image');
[, $t] = tool('tok-g', 'list_exams'); ok(!str_contains($t, 'exam-1'), 'official exams are not listed for a Google login');
[$e, $t] = tool('tok-a', 'read', ['id' => 'exam-1']); ok(!$e && str_contains($t, 'Compute the limit'), 'edu-ID login still reads the exam');


// Fixed personal catalogue, through actual connector HTTP calls with two synthetic accounts.
$addon = ['id'=>'sample-note','type'=>'note','name'=>'Synthetic','on'=>true,'pages'=>['lesson-01'],'text'=>'catalogue-test-marker'];
[$e,$t] = tool('tok-a','addons',['action'=>'types']); ok(!$e && json_decode($t,true)['types'] === ['note','link','kindle','page','deck'],'catalogue has exactly five types');
[$e] = tool('tok-a','addons',['action'=>'add','item'=>$addon]); ok($e,'unconfirmed catalogue write rejected');
[$e] = tool('tok-a','addons',['action'=>'add','item'=>$addon,'confirm'=>true]); ok(!$e,'confirmed catalogue add');
[$e,$t] = tool('tok-a','addons',['action'=>'list']); ok(!$e && str_contains($t,'catalogue-test-marker'),'A reads own catalogue');
[$e,$t] = tool('tok-b','addons',['action'=>'list']); ok(!$e && !str_contains($t,'catalogue-test-marker'),'B cannot read A catalogue');
[$e] = tool('tok-b','addons',['action'=>'remove','id'=>'sample-note','confirm'=>true]); ok($e,'B cannot remove A item');
[$e] = tool('tok-b','addons',['action'=>'update','id'=>'sample-note','item'=>$addon,'confirm'=>true]); ok($e,'B cannot update A item');
[$e] = tool('tok-a','addons',['action'=>'add','item'=>$addon,'confirm'=>true]); ok($e,'duplicate ID rejected');
[$e] = tool('tok-a','addons',['action'=>'update','id'=>'sample-note','item'=>array_merge($addon,['type'=>'code']),'confirm'=>true]); ok($e,'executable type rejected');
[$e] = tool('tok-a','addons',['action'=>'update','id'=>'sample-note','item'=>array_merge($addon,['text'=>'catalogue-test-updated']),'confirm'=>true]); ok(!$e,'owner updates catalogue');
[$e,$t] = tool('tok-a','versions',['action'=>'history','key'=>'addons']); $history = json_decode($t,true);
ok(!$e && count($history ?? []) >= 2 && !empty($history[1]['version_id']),'catalogue versions recorded');
if (!empty($history[1]['version_id'])) {
    [$e] = tool('tok-b','versions',['action'=>'restore','version_id'=>(int)$history[1]['version_id']]); ok($e,'B cannot restore A catalogue');
    [$e] = tool('tok-a','versions',['action'=>'restore','version_id'=>(int)$history[1]['version_id']]); ok(!$e,'A restores own catalogue');
    [$e,$t] = tool('tok-a','addons',['action'=>'list']); ok(!$e && str_contains($t,'catalogue-test-marker'),'restored catalogue content');
}
[$e] = tool('tok-a','addons',['action'=>'remove','id'=>'sample-note','confirm'=>true]); ok(!$e,'owner removes catalogue item');
[$e,$t] = tool('tok-a','addons',['action'=>'list']); ok(!$e && (json_decode($t,true)['items'] ?? null) === [],'empty catalogue');

echo ($fail ? "$fail of $n failed\n" : "all $n connector checks passed\n");
exit($fail ? 1 : 0);
