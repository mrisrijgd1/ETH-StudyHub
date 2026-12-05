<?php
// Test login for AI testers (Plan C), approved by Mridul on 5 Dec 2026: AI testers get past the edu-ID
// sign-in ONLY on the test site test.study-hub.ch, which holds made-up data. There is no bypass on the live site.
//
// It works only when ALL of these hold, otherwise it acts as if it did not exist:
//   1. the request is for the host test.study-hub.ch;
//   2. <home>/studyhub-data/test-login/config.json exists on that hosting (written by deploy-test.yml from the
//      GitHub secret TEST_LOGIN_KEY; it holds only a SHA-256 hash of the key, never the key itself);
//   3. the config has not expired, and it was never set to last longer than SH_TEST_LOGIN_MAX_DAYS.
// On top of that, deploy-infomaniak.yml never copies this file or api/test-login.php to study-hub.ch.
//
// The test account is one fixed, made-up account (SH_TEST_LOGIN_USER in gate.php). It is not an admin and its login
// provider is "test", so it never gets the official PDFs (api/doc.php wants an edu-ID login).
declare(strict_types=1);
require_once __DIR__ . '/gate.php';

const SH_TEST_LOGIN_HOST = 'test.study-hub.ch';
const SH_TEST_LOGIN_MAX_DAYS = 14;
const SH_TEST_LOGIN_TOKEN_HOURS = 12;

/** True only on the test site's own address. */
function sh_test_login_host_ok(): bool {
    $h = strtolower(trim((string)($_SERVER['HTTP_HOST'] ?? '')));
    $h = preg_replace('/:\d+$/', '', $h);
    return $h === SH_TEST_LOGIN_HOST;
}

/** The valid config (['key_sha256' => hex, 'expires' => unix time]) or null when the test login is off. */
function sh_test_login_config(?int $now = null): ?array {
    if (!sh_test_login_host_ok()) { return null; }
    $f = sh_home() . '/studyhub-data/test-login/config.json';
    if (!is_file($f)) { return null; }
    $c = json_decode((string)file_get_contents($f), true);
    if (!is_array($c)) { return null; }
    $hash = (string)($c['key_sha256'] ?? '');
    $exp = (int)($c['expires'] ?? 0);
    $made = (int)($c['created'] ?? 0);
    $now = $now ?? time();
    if (!preg_match('/^[0-9a-f]{64}$/', $hash)) { return null; }
    if ($exp <= $now || $made <= 0 || $made > $now + 60) { return null; }
    if ($exp - $made > SH_TEST_LOGIN_MAX_DAYS * 86400) { return null; }   // never longer than 14 days
    return ['key_sha256' => $hash, 'expires' => $exp];
}

function sh_test_login_key_ok(array $cfg, string $key): bool {
    if (strlen($key) < 32 || strlen($key) > 512) { return false; }
    return hash_equals($cfg['key_sha256'], hash('sha256', $key));
}

/** A short-lived login token for the data API: "shtest.<expiry>.<hmac>", signed with the gate key. */
function sh_test_login_token(array $cfg, ?int $now = null): string {
    $exp = min(($now ?? time()) + SH_TEST_LOGIN_TOKEN_HOURS * 3600, $cfg['expires']);
    $body = 'shtest.' . $exp;
    return $body . '.' . sh_gate_b64(hash_hmac('sha256', $body . '.' . SH_TEST_LOGIN_USER, sh_gate_key(), true));
}

/** The test user for a valid test token, or null (also null whenever the test login is off). */
function sh_test_login_user(string $token, ?int $now = null): ?array {
    if (!preg_match('/^shtest\.(\d{9,11})\.([A-Za-z0-9_-]{43})$/', $token, $m)) { return null; }
    $cfg = sh_test_login_config($now);
    if (!$cfg || (int)$m[1] < ($now ?? time())) { return null; }
    $want = sh_gate_b64(hash_hmac('sha256', 'shtest.' . $m[1] . '.' . SH_TEST_LOGIN_USER, sh_gate_key(), true));
    return hash_equals($want, $m[2]) ? ['id' => SH_TEST_LOGIN_USER, 'provider' => 'test'] : null;
}

/** Slows down key guessing: at most 10 wrong keys per hour on this hosting, then everything is refused. */
function sh_test_login_too_many(bool $record): bool {
    $f = sh_data_dir('test-login') . '/failures';
    $hour = (int)floor(time() / 3600);
    $c = is_file($f) ? json_decode((string)file_get_contents($f), true) : null;
    $n = (is_array($c) && (int)($c['hour'] ?? -1) === $hour) ? (int)($c['n'] ?? 0) : 0;
    if ($record) { $n++; @file_put_contents($f, json_encode(['hour' => $hour, 'n' => $n]), LOCK_EX); }
    return $n >= 10;
}
