<?php
// Sign-in gate for StudyHub's learning content (approved by Mridul, 4 Dec 2026, #177 comment 7425298545).
// A signed-in ETH student (SWITCH edu-ID) or team admin gets a signed, HttpOnly cookie from api/session.php.
// api/gate.php checks that cookie before it hands out any protected file. The cookie holds no token:
// only the account id, an expiry time and an HMAC made with a random server key that never leaves
// <home>/studyhub-data/gate/ (created on first use, never in GitHub).
declare(strict_types=1);
require_once __DIR__ . '/shdb.php';

const SH_GATE_COOKIE = 'sh_access';
const SH_GATE_DAYS = 30;
// The made-up Plan C test account (lib/test-login.php). Its cookie counts only while the test login is on.
const SH_TEST_LOGIN_USER = '7e570000-0000-4000-8000-00000000a1a1';

function sh_gate_key(): string {
    $f = sh_data_dir('gate') . '/key';
    $k = is_file($f) ? (string)file_get_contents($f) : '';
    if (strlen($k) < 32) {
        $k = random_bytes(32);
        $tmp = $f . '.' . bin2hex(random_bytes(4));
        file_put_contents($tmp, $k, LOCK_EX);
        @chmod($tmp, 0600);
        if (!is_file($f) || strlen((string)file_get_contents($f)) < 32) { rename($tmp, $f); } else { @unlink($tmp); }
        $k = (string)file_get_contents($f);
    }
    return $k;
}

function sh_gate_b64(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }

function sh_gate_make(string $uid, ?int $now = null): string {
    $exp = ($now ?? time()) + SH_GATE_DAYS * 86400;
    $body = $uid . '.' . $exp;
    return $body . '.' . sh_gate_b64(hash_hmac('sha256', $body, sh_gate_key(), true));
}

/** The account id in a valid, unexpired cookie value, or null. */
function sh_gate_check(string $v, ?int $now = null): ?string {
    if (!preg_match('/^([0-9a-f-]{36})\.(\d{9,11})\.([A-Za-z0-9_-]{43})$/', $v, $m)) { return null; }
    if ((int)$m[2] < ($now ?? time())) { return null; }
    $want = sh_gate_b64(hash_hmac('sha256', $m[1] . '.' . $m[2], sh_gate_key(), true));
    return hash_equals($want, $m[3]) ? $m[1] : null;
}

function sh_gate_signed_in(): bool {
    $v = (string)($_COOKIE[SH_GATE_COOKIE] ?? '');
    $uid = $v !== '' ? sh_gate_check($v) : null;
    if ($uid === null) { return false; }
    if ($uid === SH_TEST_LOGIN_USER) {
        // Test account: only on the test site, only while its key file is valid (never on the live site,
        // where lib/test-login.php is not even copied).
        $lib = __DIR__ . '/test-login.php';
        if (!is_file($lib)) { return false; }
        require_once $lib;
        return sh_test_login_config() !== null;
    }
    return true;
}

function sh_gate_set_cookie(string $value, int $maxAge): void {
    // Tests run over plain http with SH_GATE_INSECURE=1; the live site always sets Secure.
    $secure = getenv('SH_GATE_INSECURE') !== '1';
    setcookie(SH_GATE_COOKIE, $value, [
        'expires' => $maxAge > 0 ? time() + $maxAge : 1,
        'path' => '/', 'secure' => $secure,
        'httponly' => true, 'samesite' => 'Lax',
    ]);
}
