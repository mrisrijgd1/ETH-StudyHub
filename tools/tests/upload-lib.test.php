<?php
// php tools/tests/upload-lib.test.php  — storage of students' own PDFs (api/lib/upload-lib.php), no server needed.
declare(strict_types=1);
$home = sys_get_temp_dir() . '/sh-up-test-' . bin2hex(random_bytes(4));
mkdir($home, 0700, true);
putenv('SH_HOME=' . $home);
require __DIR__ . '/../../api/lib/shdb.php';
require __DIR__ . '/../../api/lib/upload-lib.php';
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
function tmpfile_with(string $s): string { $f = tempnam(sys_get_temp_dir(), 'up'); file_put_contents($f, $s); return $f; }
function throws(callable $f): ?string { try { $f(); } catch (UpError $e) { return $e->getMessage(); } return null; }

$a = up_dir('user-a'); $b = up_dir('user-b');
ok($a !== $b && is_dir($a), 'one folder per user');
ok(strpos($a, 'user-a') === false, 'folder name does not show the user id');
$r = up_add($a, tmpfile_with("%PDF-1.4\nhello"), 0, 'Mein Skript.pdf', 'analysis');
ok($r['name'] === 'Mein Skript' && $r['subject'] === 'analysis' && strlen($r['id']) === 16, 'record');
ok(up_file($a, $r['id']) !== null, 'owner finds file');
ok(up_file($b, $r['id']) === null, 'other user cannot open it');
ok(up_file($a, '../index') === null && up_file($a, 'zzzz') === null, 'bad ids refused');
ok(throws(fn() => up_add($a, tmpfile_with('<html>not a pdf'), 0, 'x', 'analysis')) !== null, 'non-PDF refused');
ok(throws(fn() => up_add($a, tmpfile_with('%PDF-1.4'), 0, 'x', 'chemistry')) !== null, 'unknown subject refused');
ok(throws(fn() => up_add($a, tmpfile_with(''), 0, 'x', 'analysis')) !== null, 'empty refused');
$big = tmpfile_with('%PDF-1.4'); $h = fopen($big, 'a'); ftruncate($h, UP_MAX_FILE + 1); fclose($h);
ok(throws(fn() => up_add($a, $big, 0, 'x', 'analysis')) !== null, 'too large refused');
ok(up_clean_name("  <b>x</b>\n\n  y.PDF ") === 'bx/b y', 'name cleaned');
ok(up_clean_name('') === 'Document', 'empty name');
ok(count(up_index($a)) === 1 && up_used(up_index($a)) > 0, 'index and used');
ok(up_delete($b, $r['id']) === false, 'other user cannot delete');
ok(up_delete($a, $r['id']) === true && up_file($a, $r['id']) === null, 'owner deletes');
up_add($a, tmpfile_with("%PDF-1.4\nx"), 0, 'y', 'physics');
up_delete_all('user-a');
ok(!is_dir($a), 'account deletion removes the folder');
echo "$n checks, $fail failed\n";
exit($fail ? 1 : 0);
