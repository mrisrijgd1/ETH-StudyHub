<?php
// php tools/tests/cron.test.php  — the nightly job (api/cron.php): 2-year privacy clean-up, e-mail removal, feedback expiry, backup.
// Real MariaDB (db-harness.inc); runs cron.php exactly as the server does (command line).
declare(strict_types=1);
require __DIR__ . '/db-harness.inc';
$h = harness();
require __DIR__ . '/../../api/lib/shdb.php';
require __DIR__ . '/../../api/lib/feedback-lib.php';
$pdo = sh_pdo(); fb_ready($pdo);
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
$old = '11111111-1111-4111-8111-111111111111'; $active = '22222222-2222-4222-8222-222222222222'; $admin = '33333333-3333-4333-8333-333333333333';
$ins = $pdo->prepare('INSERT INTO users (id, email, last_seen, created_at) VALUES (?, ?, ?, ?)');
$ins->execute([$old, 'old@example.org', '2024-01-01 10:00:00', '2023-01-01 10:00:00']);   // not seen for almost 3 years
$ins->execute([$active, 'new@example.org', gmdate('Y-m-d H:i:s'), '2023-01-01 10:00:00']);
$ins->execute([$admin, null, '2023-01-01 10:00:00', '2023-01-01 10:00:00']);              // admin, also inactive
$pdo->prepare('INSERT INTO admins (user_id) VALUES (?)')->execute([$admin]);
foreach ([$old, $active] as $u) {
    $pdo->prepare('INSERT INTO progress (user_id, page, done, updated_at) VALUES (?, ?, 1, UTC_TIMESTAMP(3))')->execute([$u, 'lesson-01.html']);
    $pdo->prepare("INSERT INTO my_items (user_id, `key`, content, updated_at) VALUES (?, 'notes', '[]', UTC_TIMESTAMP(3))")->execute([$u]);
}
// feedback: one conversation older than 2 years, one recent
$pdo->exec("INSERT INTO fb_threads (id, token, status, created_at, updated_at) VALUES (1, '" . str_repeat('a', 32) . "', 'open', '2024-01-01', '2024-01-01'), (2, '" . str_repeat('b', 32) . "', 'open', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))");
$pdo->exec("INSERT INTO fb_messages (thread_id, author, body, created_at) VALUES (1, 'student', 'old', '2024-01-01'), (2, 'student', 'new', UTC_TIMESTAMP(3))");
// backups: one 40 days old (must go), one fresh (must stay)
$bdir = sh_data_dir('backups');
file_put_contents($bdir . '/studyhub-db-old.json.gz', 'x'); touch($bdir . '/studyhub-db-old.json.gz', time() - 40 * 86400);
file_put_contents($bdir . '/studyhub-db-fresh.json.gz', 'x');

function cron(): array { exec('SH_HOME=' . escapeshellarg(getenv('SH_HOME')) . ' php ' . escapeshellarg(__DIR__ . '/../../api/cron.php') . ' 2>&1', $o, $rc); return [$rc, implode("\n", $o)]; }
$cnt = fn(string $sql, array $p = []) => (function () use ($pdo, $sql, $p) { $s = $pdo->prepare($sql); $s->execute($p); return (int)$s->fetchColumn(); })();
[$rc, $out] = cron();
ok($rc === 0, "cron.php exits 0 ($rc): $out");
ok(strpos($out, 'Off-server backup: not set up yet') !== false, 'off-server step is skipped until backup-config.php exists');
ok($cnt('SELECT COUNT(*) FROM users WHERE id = ?', [$old]) === 0, 'user inactive for 2 years is deleted');
ok($cnt('SELECT COUNT(*) FROM progress WHERE user_id = ?', [$old]) === 0 && $cnt('SELECT COUNT(*) FROM my_items WHERE user_id = ?', [$old]) === 0, 'and so is all their data');
ok($cnt('SELECT COUNT(*) FROM users WHERE id = ?', [$active]) === 1 && $cnt('SELECT COUNT(*) FROM progress WHERE user_id = ?', [$active]) === 1, 'active user and their data stay');
ok($cnt('SELECT COUNT(*) FROM users WHERE id = ?', [$admin]) === 1, 'inactive admin stays');
ok($cnt('SELECT COUNT(*) FROM users WHERE email IS NOT NULL') === 0, 'no e-mail address is kept in users');
ok($cnt('SELECT COUNT(*) FROM fb_threads') === 1 && $cnt('SELECT COUNT(*) FROM fb_messages') === 1 && $cnt('SELECT thread_id FROM fb_messages') === 2, 'feedback older than 2 years deleted, recent kept');
ok(!is_file($bdir . '/studyhub-db-old.json.gz') && is_file($bdir . '/studyhub-db-fresh.json.gz'), 'backups older than 30 days removed');
$today = $bdir . '/studyhub-db-' . gmdate('Y-m-d') . '.json.gz';
ok(is_file($today) && (fileperms($today) & 0077) === 0, 'today\'s backup exists and is private (0600)');
$b = json_decode((string)gzdecode((string)file_get_contents($today)), true) ?: [];
ok(($b['tables']['users'][0]['id'] ?? '') !== '' && count($b['tables']['users']) === 2, 'backup holds the remaining users');
ok(isset($b['tables']['fb_threads'], $b['tables']['fb_messages'], $b['tables']['progress']) && count($b['tables']) >= count(SH_TABLES), 'backup holds every table incl. feedback');
[$rc2] = cron();
ok($rc2 === 0 && $cnt('SELECT COUNT(*) FROM users') === 2, 'a second run changes nothing');
// Off-server copy fails (folder unreachable): own message with the reason, local backup still made, no secrets shown.
$cfg = sh_data_dir() . '/backup-config.php';
file_put_contents($cfg, "<?php return ['url' => 'http://127.0.0.1:1/StudyHub-backups', 'user' => 'u', 'pass' => 'SECRET-app-pw', 'passphrase' => 'SECRET-passphrase-123456'];");
@unlink($today);
[$rc3, $out3] = cron();
ok($rc3 === 1, "a failed off-server copy makes cron.php exit 1 ($rc3)");
ok(strpos($out3, 'StudyHub off-server backup failed: Off-server upload failed (HTTP 0). The local backup ') !== false, "off-server failure has its own message with the reason: $out3");
ok(strpos($out3, 'nightly job failed') === false, 'and is not reported as the whole nightly job failing');
ok(is_file($today), 'the local backup is still made');
ok(strpos($out3, 'SECRET') === false, 'no password or passphrase in the output');
unlink($cfg);
echo ($fail ? "$fail of $n failed\n" : "all $n cron checks passed\n");
exit($fail ? 1 : 0);
