<?php
// Nightly housekeeping on the Infomaniak server. Command line only:
//     php sites/study-hub.ch/api/cron.php
// 1. Privacy rule: people who have not used StudyHub for 2 years lose all their data (admins are kept).
//    "Used" = any signed-in visit or connector call (users.last_seen is updated on every request).
// 2. Backup: a full copy of the database into studyhub-data/backups/ (outside the website), kept 30 days.
//    Nothing goes to GitHub.
// 3. Off-server copy: once studyhub-data/backup-config.php exists, the backup is encrypted on the server and copied
//    to a WebDAV folder (ETH Polybox, Switzerland), kept 30 days there too (api/lib/offsite-backup.php). Skipped until then.
//    If only this step fails, a separate alert says so: the local backup above is then already safe.
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$stage = 'initialisation';
try {
require __DIR__ . '/lib/shdb.php';
require __DIR__ . '/lib/query.php';

$pdo = sh_pdo();
$stage = 'privacy cleanup';
// Data minimisation: the e-mail address stays with the login service only (older rows had a copy).
$pdo->exec('UPDATE users SET email = NULL WHERE email IS NOT NULL');
// Short-lived login cache (2 min): remove anything older than 10 min.
foreach (glob(sh_data_dir('cache') . '/*.json') ?: [] as $f) { if (filemtime($f) < time() - 600) { @unlink($f); } }

// 1. Two-year clean-up
$old = $pdo->query("SELECT id FROM users WHERE COALESCE(last_seen, created_at) < UTC_TIMESTAMP(3) - INTERVAL 2 YEAR
                    AND id NOT IN (SELECT user_id FROM admins)")->fetchAll(PDO::FETCH_COLUMN);
foreach ($old as $uid) {
    $pdo->beginTransaction();
    sh_delete_user($pdo, (string)$uid);
    $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$uid]);
    $pdo->commit();
}
echo 'Inactive for 2 years, deleted: ' . count($old) . "\n";

// 1b. Feedback conversations: deleted 2 years after their last message (privacy notice).
fb_ready($pdo);
$pdo->exec('DELETE m FROM fb_messages m JOIN fb_threads t ON t.id = m.thread_id WHERE t.updated_at < UTC_TIMESTAMP(3) - INTERVAL 2 YEAR');
$n = $pdo->exec('DELETE FROM fb_threads WHERE updated_at < UTC_TIMESTAMP(3) - INTERVAL 2 YEAR');
echo 'Feedback conversations older than 2 years, deleted: ' . (int)$n . "\n";

// 2. Backup
$stage = 'database backup';
$dir = sh_data_dir('backups');
$out = ['created_utc' => gmdate('c'), 'source' => 'infomaniak-mariadb', 'tables' => []];
foreach (array_keys(SH_TABLES) as $table) {
    $out['tables'][$table] = array_map(fn($r) => sh_out($table, $r), $pdo->query("SELECT * FROM `$table`")->fetchAll(PDO::FETCH_ASSOC));
}
$name = $dir . '/studyhub-db-' . gmdate('Y-m-d') . '.json.gz';
foreach (['fb_threads', 'fb_messages'] as $table) {   // feedback conversations (not in SH_TABLES on purpose)
    $out['tables'][$table] = $pdo->query("SELECT * FROM `$table`")->fetchAll(PDO::FETCH_ASSOC);
}
$bytes = gzencode(json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR), 9);
if ($bytes === false) { throw new RuntimeException('Compression failed'); }
// Publish the backup only after a complete private write. Preserve today's existing backup on failure.
$tmp = tempnam($dir, '.backup-');
if ($tmp === false) { throw new RuntimeException('Temporary backup unavailable'); }
try {
    if (dirname($tmp) !== (realpath($dir) ?: $dir) ||   // tempnam() resolves symlinks
        !chmod($tmp, 0600) ||
        file_put_contents($tmp, $bytes, LOCK_EX) !== strlen($bytes) ||
        !rename($tmp, $name)) { throw new RuntimeException('Backup write failed'); }
} finally {
    if (is_file($tmp)) { unlink($tmp); }
}
$stage = 'backup retention';
foreach (glob($dir . '/studyhub-*.json.gz') ?: [] as $f) {
    if (filemtime($f) < time() - 30 * 86400 && !unlink($f)) { throw new RuntimeException('Backup retention failed'); }
}
echo 'Backup: ' . basename($name) . ' (' . filesize($name) . " bytes)\n";
foreach ($out['tables'] as $t => $rows) { echo str_pad($t, 15) . ' ' . count($rows) . "\n"; }

// 3. Off-server copy (encrypted) to the WebDAV folder (ETH Polybox). Own alert: the local backup is already done here.
$stage = 'off-server backup';
try {
    require_once __DIR__ . '/lib/offsite-backup.php';
    $offsite = sh_offsite_config(sh_data_dir());
    if ($offsite === null) {
        echo "Off-server backup: not set up yet (no studyhub-data/backup-config.php)\n";
    } else {
        $where = (string)parse_url($offsite['url'], PHP_URL_HOST);
        echo 'Off-server backup: ' . sh_offsite_upload($offsite, basename($name), $bytes) . " copied to $where\n";
    }
} catch (Throwable $e) {
    // Only our own fixed messages (step + HTTP status, or which setting is wrong) are shown; never credentials or data.
    $why = preg_match('/^(Off-server (upload|clean-up of old copies) failed \(HTTP \d+\)|backup-config\.php[ :][\w ():\/.+-]*)$/', $e->getMessage())
        ? $e->getMessage() : 'unexpected error (encryption or PHP setup)';
    fwrite(STDERR, 'StudyHub off-server backup failed: ' . $why . '. The local backup ' . basename($name) . " is fine.\n");
    try {
        if (!function_exists('fb_mail')) { require_once __DIR__ . '/lib/feedback-lib.php'; }
        $sent = fb_mail(FB_TEAM, 'StudyHub off-server backup failed',
            'Only the encrypted off-server copy failed at ' . gmdate('c') . ': ' . $why .
            '. The local backup ' . basename($name) . ' on the server was made. HTTP 401 = check the user and app password, 403 = no WebDAV access to the folder, 404 = check the folder address, 0 = server not reachable. No student data is included.',
            '', 'StudyHub operations');
        if (!$sent) { fwrite(STDERR, "Failure alert not sent; check server mail configuration.\n"); }
    } catch (Throwable $mailError) {
        fwrite(STDERR, "Failure alert not sent; check server mail configuration.\n");
    }
    exit(1);
}
 } catch (Throwable $e) {
    // Never put exception messages, SQL, backup contents, or student records into email or cron output.
    fwrite(STDERR, 'StudyHub nightly job failed during ' . $stage . " (UTC " . gmdate('c') . ").\n");
    try {
        if (!function_exists('fb_mail')) { require_once __DIR__ . '/lib/feedback-lib.php'; }
        $sent = fb_mail(FB_TEAM, 'StudyHub nightly job failed',
            "Nightly housekeeping failed during " . $stage . " at " . gmdate('c') .
            ". Check the server job and backup status. No student data is included.", '', 'StudyHub operations');
        if (!$sent) { fwrite(STDERR, "Failure alert not sent; check server mail configuration.\n"); }
    } catch (Throwable $mailError) {
        fwrite(STDERR, "Failure alert not sent; check server mail configuration.\n");
    }
    exit(1);
}
