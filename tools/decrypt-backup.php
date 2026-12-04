<?php
// Restore helper for the encrypted off-server backups in the WebDAV folder, ETH Polybox (made by api/cron.php, see api/lib/offsite-backup.php).
//   php tools/decrypt-backup.php studyhub-db-2026-12-02.json.gz.enc > studyhub-db-2026-12-02.json.gz
// Asks for the passphrase (or reads it from the SH_BACKUP_PASSPHRASE environment variable). The output is the normal
// nightly backup (gzip JSON), which tools/tests/restore.test.php and api/import.php understand.
declare(strict_types=1);
require __DIR__ . '/../api/lib/offsite-backup.php';
if ($argc !== 2 || !is_file($argv[1])) { fwrite(STDERR, "usage: php tools/decrypt-backup.php <file.enc> > backup.json.gz\n"); exit(2); }
$pass = getenv('SH_BACKUP_PASSPHRASE');
if ($pass === false || $pass === '') {
    fwrite(STDERR, 'Passphrase: ');
    @shell_exec('stty -echo 2>/dev/null');
    $pass = rtrim((string)fgets(STDIN), "\r\n");
    @shell_exec('stty echo 2>/dev/null');
    fwrite(STDERR, "\n");
}
try {
    fwrite(STDOUT, sh_offsite_decrypt((string)file_get_contents($argv[1]), $pass));
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . "\n"); exit(1);
}
