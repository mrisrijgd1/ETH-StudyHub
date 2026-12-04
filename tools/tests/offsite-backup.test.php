<?php
// php tools/tests/offsite-backup.test.php — encrypted off-server backup to a WebDAV folder (Polybox) (api/lib/offsite-backup.php),
// against a fake WebDAV server on 127.0.0.1 (php -S). No real Polybox, no real data.
declare(strict_types=1);
require __DIR__ . '/../../api/lib/offsite-backup.php';
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
function throws(callable $f): bool { try { $f(); return false; } catch (Throwable $e) { return true; } }

$tmp = sys_get_temp_dir() . '/sh-offsite-' . bin2hex(random_bytes(4));
$store = $tmp . '/dav'; mkdir($store, 0700, true);
register_shutdown_function(fn() => exec('rm -rf ' . escapeshellarg($tmp)));

// Fake WebDAV: PUT stores, DELETE removes (404 if missing), Basic auth user "u" / "app-pass" required.
file_put_contents($tmp . '/router.php', '<?php
$dir = ' . var_export($store, true) . ';
if (($_SERVER["PHP_AUTH_USER"] ?? "") !== "u" || ($_SERVER["PHP_AUTH_PW"] ?? "") !== "app-pass") { http_response_code(401); exit; }
if (is_file($dir . "/fail-next")) { unlink($dir . "/fail-next"); http_response_code(507); exit; }
$f = $dir . "/" . basename(rawurldecode(parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH)));
switch ($_SERVER["REQUEST_METHOD"]) {
  case "PUT": file_put_contents($f, file_get_contents("php://input")); http_response_code(201); break;
  case "DELETE": if (is_file($f)) { unlink($f); http_response_code(204); } else { http_response_code(404); } break;
  default: http_response_code(405);
}');
$port = 39000 + random_int(0, 999);
$srv = proc_open([PHP_BINARY, '-S', "127.0.0.1:$port", $tmp . '/router.php'], [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $p);
register_shutdown_function(function () use ($srv) { proc_terminate($srv); proc_close($srv); });
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) { usleep(100000); }

// Config
$data = $tmp . '/studyhub-data'; mkdir($data, 0700);
ok(sh_offsite_config($data) === null, 'no backup-config.php: step is skipped');
file_put_contents($data . '/backup-config.php', "<?php return ['url' => 'https://x', 'user' => 'u', 'pass' => ''];");
ok(throws(fn() => sh_offsite_config($data)), 'incomplete config is refused');
file_put_contents($data . '/backup-config.php', "<?php return ['url' => 'http://example.org/dav', 'user' => 'u', 'pass' => 'p', 'passphrase' => str_repeat('a', 30)];");
ok(throws(fn() => sh_offsite_config($data)), 'plain http is refused');
file_put_contents($data . '/backup-config.php', "<?php return ['url' => 'https://x/dav', 'user' => 'u', 'pass' => 'p', 'passphrase' => 'short'];");
ok(throws(fn() => sh_offsite_config($data)), 'short passphrase is refused');
$pass = 'correct horse battery staple 42';
file_put_contents($data . '/backup-config.php', "<?php return ['url' => 'http://127.0.0.1:$port/StudyHub/', 'user' => 'u', 'pass' => 'app-pass', 'passphrase' => " . var_export($pass, true) . "];");
$c = sh_offsite_config($data);
ok($c !== null && $c['url'] === "http://127.0.0.1:$port/StudyHub", 'valid config loads');

// Encryption
$plain = gzencode('{"tables":{"users":[{"id":"x"}]}}', 9);
$blob = sh_offsite_encrypt($plain, $pass);
ok(strpos($blob, $plain) === false && strpos($blob, 'users') === false, 'encrypted file does not contain the data');
ok(sh_offsite_decrypt($blob, $pass) === $plain, 'decrypts with the passphrase');
ok(sh_offsite_encrypt($plain, $pass) !== $blob, 'fresh salt and IV every time');
ok(throws(fn() => sh_offsite_decrypt($blob, 'wrong passphrase wrong passphrase')), 'wrong passphrase fails');
$bad = $blob; $bad[strlen($bad) - 1] = chr(ord($bad[strlen($bad) - 1]) ^ 1);
ok(throws(fn() => sh_offsite_decrypt($bad, $pass)), 'a changed byte is detected');

// Upload + 30-day clean-up
$now = gmmktime(3, 0, 0, 12, 2, 2026);
$keep = 'studyhub-db-' . gmdate('Y-m-d', $now - 30 * 86400) . '.json.gz.enc';
$gone = 'studyhub-db-' . gmdate('Y-m-d', $now - 31 * 86400) . '.json.gz.enc';
$gone2 = 'studyhub-db-' . gmdate('Y-m-d', $now - 40 * 86400) . '.json.gz.enc';
foreach ([$keep, $gone, $gone2] as $f) { file_put_contents("$store/$f", 'old'); }
$name = sh_offsite_upload($c, 'studyhub-db-2026-12-02.json.gz', $plain, $now);
ok($name === 'studyhub-db-2026-12-02.json.gz.enc' && is_file("$store/$name"), 'backup uploaded');
ok(sh_offsite_decrypt((string)file_get_contents("$store/$name"), $pass) === $plain, 'uploaded copy restores to the original');
ok(is_file("$store/$keep") && !is_file("$store/$gone") && !is_file("$store/$gone2"), 'copies older than 30 days removed, 30-day copy kept');

// Restore script
$out = shell_exec('SH_BACKUP_PASSPHRASE=' . escapeshellarg($pass) . ' ' . escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg(__DIR__ . '/../decrypt-backup.php') . ' ' . escapeshellarg("$store/$name"));
ok($out === $plain, 'tools/decrypt-backup.php restores the file');

// Failures throw (so the nightly alert e-mail goes out)
touch("$store/fail-next");
ok(throws(fn() => sh_offsite_upload($c, 'studyhub-db-2026-12-03.json.gz', $plain, $now)), 'server error (full off-server folder) fails loudly');
ok(throws(fn() => sh_offsite_upload(['pass' => 'nope'] + $c, 'studyhub-db-2026-12-03.json.gz', $plain, $now)), 'wrong app password fails loudly');
ok(throws(fn() => sh_offsite_upload(['url' => 'http://127.0.0.1:1'] + $c, 'studyhub-db-2026-12-03.json.gz', $plain, $now)), 'unreachable off-server folder fails loudly');

echo ($fail ? "$fail of $n failed\n" : "all $n off-server backup checks passed\n");
exit($fail ? 1 : 0);
