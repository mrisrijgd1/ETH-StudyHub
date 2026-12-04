<?php
// Off-server copy of the nightly database backup to a WebDAV folder (today: ETH Polybox), encrypted before it leaves the server.
// (kDrive WebDAV is not available on kSuite Standard, so Polybox replaced it on 2 Dec 2026; any WebDAV folder works.)
// Used by api/cron.php. Settings live only in <home>/studyhub-data/backup-config.php (made by hand, never in GitHub):
//   <?php return ['url' => 'https://polybox.ethz.ch/remote.php/dav/files/<ETH username>/<folder>', 'user' => '<ETH username>',
//                 'pass' => '<Polybox app password>', 'passphrase' => '<long random passphrase, kept in the password manager>'];
// Restore: php tools/decrypt-backup.php <file.enc> > backup.json.gz  (asks for the passphrase).
declare(strict_types=1);

const SH_OFFSITE_MAGIC = "SHBK1\0";
const SH_OFFSITE_DAYS = 30;          // copies older than this are deleted in the off-server folder
const SH_OFFSITE_KDF_ROUNDS = 200000;

/** The off-server settings, or null when the off-server folder is not set up yet (then the nightly job just skips this step). */
function sh_offsite_config(string $dataDir): ?array {
    $f = $dataDir . '/backup-config.php';
    if (!is_file($f)) { return null; }
    $c = include $f;
    foreach (['url', 'user', 'pass', 'passphrase'] as $k) {
        if (!is_array($c) || !is_string($c[$k] ?? null) || $c[$k] === '') { throw new RuntimeException('backup-config.php is incomplete'); }
    }
    if (!preg_match('#^https://#', $c['url']) && !preg_match('#^http://127\.0\.0\.1[:/]#', $c['url'])) {   // plain http only for local tests
        throw new RuntimeException('backup-config.php: url must start with https://');
    }
    if (strlen($c['passphrase']) < 20) { throw new RuntimeException('backup-config.php: passphrase too short (20+ characters)'); }
    $c['url'] = rtrim($c['url'], '/');
    return $c;
}

/** AES-256-GCM with a key derived from the passphrase (PBKDF2-SHA256). Output: magic | salt | iv | tag | ciphertext. */
function sh_offsite_encrypt(string $plain, string $passphrase): string {
    $salt = random_bytes(16); $iv = random_bytes(12); $tag = '';
    $key = hash_pbkdf2('sha256', $passphrase, $salt, SH_OFFSITE_KDF_ROUNDS, 32, true);
    $ct = openssl_encrypt($plain, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag, SH_OFFSITE_MAGIC, 16);
    if ($ct === false || strlen($tag) !== 16) { throw new RuntimeException('Encryption failed'); }
    return SH_OFFSITE_MAGIC . $salt . $iv . $tag . $ct;
}

function sh_offsite_decrypt(string $blob, string $passphrase): string {
    $m = strlen(SH_OFFSITE_MAGIC);
    if (strlen($blob) < $m + 44 || substr($blob, 0, $m) !== SH_OFFSITE_MAGIC) { throw new RuntimeException('Not a StudyHub backup file'); }
    $salt = substr($blob, $m, 16); $iv = substr($blob, $m + 16, 12); $tag = substr($blob, $m + 28, 16);
    $key = hash_pbkdf2('sha256', $passphrase, $salt, SH_OFFSITE_KDF_ROUNDS, 32, true);
    $plain = openssl_decrypt(substr($blob, $m + 44), 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag, SH_OFFSITE_MAGIC);
    if ($plain === false) { throw new RuntimeException('Wrong passphrase or damaged file'); }
    return $plain;
}

/** One WebDAV request; returns the HTTP status code (0 when the server could not be reached). */
function sh_offsite_request(array $c, string $method, string $name, string $body = ''): int {
    $headers = 'Authorization: Basic ' . base64_encode($c['user'] . ':' . $c['pass']) . "\r\n";
    if ($method === 'PUT') { $headers .= "Content-Type: application/octet-stream\r\nContent-Length: " . strlen($body) . "\r\n"; }
    $ctx = stream_context_create(['http' => ['method' => $method, 'header' => $headers, 'content' => $body,
        'ignore_errors' => true, 'timeout' => 120, 'follow_location' => 0]]);
    $fp = @fopen($c['url'] . '/' . rawurlencode($name), 'rb', false, $ctx);
    if ($fp === false) { return 0; }
    $status = (stream_get_meta_data($fp)['wrapper_data'] ?? [])[0] ?? '';
    fclose($fp);
    return preg_match('#^HTTP/\S+\s+(\d{3})#', (string)$status, $mm) ? (int)$mm[1] : 0;
}

/**
 * Encrypts $plain, uploads it as <name>.enc, then deletes the copies from SH_OFFSITE_DAYS+1 to SH_OFFSITE_DAYS+14 days ago
 * (so a few missed nights are caught up). Throws on any failure, so the nightly job's alert e-mail goes out.
 */
function sh_offsite_upload(array $c, string $baseName, string $plain, ?int $now = null): string {
    $now ??= time();
    $name = $baseName . '.enc';
    $code = sh_offsite_request($c, 'PUT', $name, sh_offsite_encrypt($plain, $c['passphrase']));
    if (!in_array($code, [200, 201, 204], true)) { throw new RuntimeException('Off-server upload failed (HTTP ' . $code . ')'); }
    for ($d = SH_OFFSITE_DAYS + 1; $d <= SH_OFFSITE_DAYS + 14; $d++) {
        $old = 'studyhub-db-' . gmdate('Y-m-d', $now - $d * 86400) . '.json.gz.enc';
        $code = sh_offsite_request($c, 'DELETE', $old);
        if (!in_array($code, [200, 204, 404], true)) { throw new RuntimeException('Off-server clean-up of old copies failed (HTTP ' . $code . ')'); }
    }
    return $name;
}
