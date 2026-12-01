<?php
// php tools/tests/restore.test.php  — restore drill: a nightly backup (api/cron.php) loaded back with api/import.php
// into an emptied database must bring every table back, row for row (incl. login list and feedback conversations).
declare(strict_types=1);
require __DIR__ . '/db-harness.inc';
$h = harness();
require __DIR__ . '/../../api/lib/shdb.php';
require __DIR__ . '/../../api/lib/feedback-lib.php';
$pdo = sh_pdo(); fb_ready($pdo);
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
function run(string $script, string $arg = ''): array {
    exec('SH_HOME=' . escapeshellarg(getenv('SH_HOME')) . ' php ' . escapeshellarg(__DIR__ . '/../../api/' . $script) . ($arg !== '' ? ' ' . escapeshellarg($arg) : '') . ' 2>&1', $o, $rc);
    return [$rc, implode("\n", $o)];
}

$u = '44444444-4444-4444-8444-444444444444'; $v = '55555555-5555-4555-8555-555555555555';
$pdo->prepare('INSERT INTO users (id, email, last_seen, created_at) VALUES (?, NULL, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3)), (?, NULL, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))')->execute([$u, $v]);
$pdo->prepare('INSERT INTO admins (user_id) VALUES (?)')->execute([$v]);
$pdo->prepare("INSERT INTO profiles (id, nickname, leaderboard, created_at) VALUES (?, 'diver', 1, UTC_TIMESTAMP(3))")->execute([$u]);
$pdo->prepare("INSERT INTO progress (user_id, page, done, rating, note, updated_at) VALUES (?, 'lesson-01.html', 1, 4, 'ünïcode ∑', UTC_TIMESTAMP(3))")->execute([$u]);
$pdo->prepare("INSERT INTO my_items (user_id, `key`, content, source, updated_at) VALUES (?, 'notes', '[{\"t\":\"a\"}]', 'site', UTC_TIMESTAMP(3))")->execute([$u]);
$pdo->prepare("INSERT INTO forum_threads (user_id, topic, title, body, anonymous, created_at) VALUES (?, 'lesson-01', 'Title', 'Body', 0, UTC_TIMESTAMP(3))")->execute([$u]);
$tid = (int)$pdo->lastInsertId();
$pdo->prepare('INSERT INTO forum_posts (thread_id, user_id, body, anonymous, created_at) VALUES (?, ?, ?, 1, UTC_TIMESTAMP(3))')->execute([$tid, $v, 'Reply']);
$pdo->prepare("INSERT INTO results (user_id, item_id, kind, score, max_score, mistakes, topics, created_at) VALUES (?, 'x', 'exam', 3.5, 10, '[]', '[\"a\"]', UTC_TIMESTAMP(3))")->execute([$u]);
$pdo->prepare("INSERT INTO dive_runs (user_id, subject, timer, depth, answers, created_at) VALUES (?, 'analysis', 60, 400, 3, UTC_TIMESTAMP(3))")->execute([$u]);
$pdo->prepare("INSERT INTO app_state (user_id, app, data, updated_at) VALUES (?, 'dive', '{\"x\":1}', UTC_TIMESTAMP(3))")->execute([$u]);
$tok = fb_create($pdo, 'Idea', '/lesson-01.html', 'en', '', 'Please add more pictures');
fb_add($pdo, (int)fb_thread_by_token($pdo, $tok)['id'], 'team', 'Thanks!');

$tables = array_merge(array_keys(SH_TABLES), ['fb_threads', 'fb_messages']);
$snap = function () use ($pdo, $tables): array {
    $o = [];
    foreach ($tables as $t) { $rows = $pdo->query("SELECT * FROM `$t`")->fetchAll(); sort($rows); $o[$t] = $rows; }
    return $o;
};
$before = $snap();

[$rc, $out] = run('cron.php');
ok($rc === 0, "backup runs ($rc): $out");
$file = sh_data_dir('backups') . '/studyhub-db-' . gmdate('Y-m-d') . '.json.gz';
ok(is_file($file), 'backup file written');

foreach ($tables as $t) { $pdo->exec("DELETE FROM `$t`"); }   // the disaster
[$rc, $out] = run('import.php', $file);
ok($rc === 0, "restore runs ($rc): $out");
$after = $snap();
foreach ($tables as $t) {
    ok(count($after[$t]) === count($before[$t]), "$t: " . count($before[$t]) . ' rows before, ' . count($after[$t]) . ' after restore');
    ok($after[$t] === $before[$t], "$t: restored rows equal the originals");
}
ok((fb_thread_by_token($pdo, $tok)['id'] ?? 0) > 0, 'a student\'s private feedback link still works after the restore');
[$rc, $out] = run('import.php', $file);
ok($rc === 0 && $snap() === $before, 'restoring twice changes nothing');

echo ($fail ? "$fail of $n failed\n" : "all $n restore checks passed\n");
exit($fail ? 1 : 0);
