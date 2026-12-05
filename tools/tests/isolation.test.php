<?php
// php tools/tests/isolation.test.php  — two made-up students: B can never read, change or delete A's rows in any
// table through the data API (api/db.php -> sh_run), whatever filters or keys B sends. Uploads, ink and pictures
// live in a folder per student (hash of the id).
declare(strict_types=1);
require __DIR__ . '/db-harness.inc';
$h = harness();
require __DIR__ . '/../../api/lib/query.php';
require __DIR__ . '/../../api/lib/upload-lib.php';
$pdo = sh_pdo();
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
$A = ['id' => '0aaaaaaa-0000-4000-8000-00000000000a']; $B = ['id' => '0bbbbbbb-0000-4000-8000-00000000000b'];
$q = function (?array $u, array $req) use ($pdo) { try { return sh_run($pdo, $u, $req); } catch (ShError $e) { return 'ERR'; } catch (PDOException $e) { return 'DBERR'; } };

// A writes one row in every table a student can write.
$rows = [
    'profiles' => ['nickname' => 'alice'], 'progress' => ['page' => 'lesson-01.html', 'done' => true, 'note' => 'A-SECRET'],
    'forum_threads' => ['topic' => 't', 'title' => 'A title', 'body' => 'A-SECRET'], 'my_items' => ['key' => 'notes', 'content' => ['A-SECRET']],
    'item_state' => ['item_id' => 'x', 'hints_shown' => 1], 'attempts' => ['item_id' => 'x', 'attempt' => 'A-SECRET'],
    'results' => ['item_id' => 'x', 'score' => 1, 'max_score' => 2, 'summary' => 'A-SECRET'], 'mocks' => ['exam_id' => 'e', 'minutes' => 10, 'feedback' => 'A-SECRET'],
    'suggestions' => ['page' => 'p', 'body' => 'A-SECRET body'], 'dive_runs' => ['subject' => 'analysis', 'timer' => 60, 'depth' => 400, 'answers' => 3],
    'app_state' => ['app' => 'dive', 'data' => ['A-SECRET']],
];
foreach ($rows as $t => $v) { ok($q($A, ['t' => $t, 'op' => 'insert', 'v' => $v]) !== 'ERR', "A writes $t"); }
$ids = []; foreach (['forum_threads', 'attempts', 'results', 'suggestions', 'dive_runs'] as $t) { $ids[$t] = (int)$pdo->query("SELECT id FROM `$t`")->fetchColumn(); }
$mock = (string)$pdo->query('SELECT id FROM mocks')->fetchColumn();
$before = []; foreach (array_keys(SH_TABLES) as $t) { $before[$t] = $pdo->query("SELECT * FROM `$t`")->fetchAll(); }

foreach (array_merge(array_keys($rows), ['my_versions']) as $t) {
    $own = SH_TABLES[$t]['own'];
    $r = $q($B, ['t' => $t, 'op' => 'select']);
    ok($r === [] , "B sees nothing of A in $t");
    $r = $q($B, ['t' => $t, 'op' => 'select', 'f' => [[$own, 'eq', $A['id']]]]);
    ok($r === [], "B asking for A's id in $t still sees nothing");
}
// B tries to change / delete / take over A's rows.
$q($B, ['t' => 'progress', 'op' => 'update', 'v' => ['note' => 'B'], 'f' => [['user_id', 'eq', $A['id']]]]);
$q($B, ['t' => 'progress', 'op' => 'upsert', 'v' => ['user_id' => $A['id'], 'page' => 'lesson-01.html', 'note' => 'B']]);
$q($B, ['t' => 'profiles', 'op' => 'upsert', 'v' => ['id' => $A['id'], 'nickname' => 'alice']]);
$q($B, ['t' => 'profiles', 'op' => 'update', 'v' => ['id' => $B['id']], 'f' => [['id', 'eq', $A['id']]]]);
$q($B, ['t' => 'my_items', 'op' => 'upsert', 'v' => ['key' => 'notes', 'content' => ['B']]]);
$q($B, ['t' => 'mocks', 'op' => 'upsert', 'v' => ['id' => $mock, 'exam_id' => 'e', 'feedback' => 'B']]);
$q($B, ['t' => 'results', 'op' => 'upsert', 'v' => ['id' => $ids['results'], 'item_id' => 'x', 'summary' => 'B']]);
foreach (['forum_threads', 'attempts', 'results', 'suggestions', 'dive_runs'] as $t) { $q($B, ['t' => $t, 'op' => 'delete', 'f' => [['id', 'eq', $ids[$t]]]]); }
foreach (array_keys($rows) as $t) { $q($B, ['t' => $t, 'op' => 'delete']); }
$q($B, ['rpc' => 'my_restore_version', 'a' => ['p_id' => (int)$pdo->query('SELECT MIN(id) FROM my_versions')->fetchColumn()]]);
$q($B, ['rpc' => 'delete_my_data']);
foreach (array_keys(SH_TABLES) as $t) {
    $mine = array_values(array_filter($pdo->query("SELECT * FROM `$t`")->fetchAll(), fn($r) => ($r[SH_TABLES[$t]['own']] ?? '') !== $B['id']));
    ok($mine == $before[$t], "A's rows in $t are untouched after B's attempts");
}
ok($q($B, ['t' => 'users', 'op' => 'select']) === 'ERR', 'the login list is not reachable');
ok($q(null, ['t' => 'progress', 'op' => 'select']) === 'ERR', 'no login, no data');
ok(!str_contains(json_encode($q(null, ['rpc' => 'leaderboard_list'])), 'A-SECRET') && $q(null, ['rpc' => 'suggestions_admin_list']) === 'ERR'
    && $q($B, ['rpc' => 'suggestions_admin_list']) === [] && $q($B, ['rpc' => 'feedback_admin_list']) === [], 'admin lists stay closed to students');

// Files: one folder per student.
ok(up_dir($A['id']) !== up_dir($B['id']), 'each student has an own upload folder');
$tmp = tempnam(sys_get_temp_dir(), 'pdf'); file_put_contents($tmp, "%PDF-1.4\nA-SECRET");
$rec = up_add(up_dir($A['id']), $tmp, 20, 'a', 'analysis');
ok(up_file(up_dir($B['id']), $rec['id']) === null && up_index(up_dir($B['id'])) === [], "B cannot open or list A's PDF by its id");
ok(up_delete(up_dir($B['id']), $rec['id']) === false && up_file(up_dir($A['id']), $rec['id']) !== null, "B cannot delete A's PDF");
up_ink_apply(up_dir($A['id']), 'analysis/doc1', 1, [['id' => 'stroke1', 't' => 'f', 'c' => '#000000', 'w' => 1, 'pts' => [1, 2, 3]]], []);
ok(up_ink_get(up_dir($B['id']), 'analysis/doc1') === [], "B does not see A's handwriting on the same document");
ok(up_find_dup(up_dir($B['id']), $rec['sha']) === null, "B's duplicate check never reveals A's file");

echo ($fail ? "$fail of $n failed\n" : "all $n isolation checks passed\n");
exit($fail ? 1 : 0);
