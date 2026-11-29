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
// duplicates: own file again, official file, but never another student's file
$r1 = up_add($a, tmpfile_with("%PDF-1.4\ndup"), 0, 'first', 'physics');
$m = null; try { up_add($a, tmpfile_with("%PDF-1.4\ndup"), 0, 'again', 'analysis'); } catch (UpError $e) { $m = $e; }
ok($m && $m->dup && $m->dup['kind'] === 'own' && $m->dup['id'] === $r1['id'], 'own duplicate refused');
ok(count(up_index($a)) === 1, 'duplicate not stored');
$rb = null; try { $rb = up_add($b, tmpfile_with("%PDF-1.4\ndup"), 0, 'b', 'physics'); } catch (UpError $e) {}
ok($rb !== null, 'other students are not compared');
$lib = sh_data_dir('library') . '/site-official/docs'; @mkdir($lib, 0700, true);
file_put_contents($lib . '/official-x.pdf', "%PDF-1.4\nofficial");
$m = null; try { up_add($a, tmpfile_with("%PDF-1.4\nofficial"), 0, 'o', 'physics'); } catch (UpError $e) { $m = $e; }
ok($m && $m->dup && $m->dup['kind'] === 'official' && $m->dup['path'] === 'docs/official-x.pdf', 'official duplicate refused');
ok(up_find_dup($a, hash('sha256', "%PDF-1.4\ndup"))['kind'] === 'own' && up_find_dup($a, hash('sha256', 'nothing')) === null, 'check by hash');
// pictures of highlights
$jpg = "\xFF\xD8\xFF" . str_repeat('x', 200);
$png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==') . str_repeat("\0", 60);
$sid = up_snap_add($a, $png);
ok(up_valid_id($sid) && up_snap_file($a, $sid) !== null && up_snap_file($b, $sid) === null, 'picture stored, only for owner');
ok(throws(fn() => up_snap_add($a, '<svg>' . str_repeat('x', 200))) !== null, 'non-picture refused');
ok(throws(fn() => up_snap_add($a, "\x89PNG\r\n\x1a\n" . str_repeat('x', UP_SNAP_MAX))) !== null, 'too large picture refused');
$old = up_snap_add($a, $png); touch(up_snap_file($a, $old), time() - 2 * 86400);
touch(up_snap_file($a, $sid), time() - 2 * 86400);
ok(up_snap_keep($a, [$sid]) === 1 && up_snap_file($a, $old) === null && up_snap_file($a, $sid) !== null, 'unused old pictures removed');
// handwriting
$st = fn($id, $n = 3) => ['id' => $id, 't' => 'f', 'c' => '#1A1A1A', 'w' => 2.5, 'pts' => array_merge(...array_fill(0, $n, [100, 200, 50]))];
ok(up_ink_apply($a, 'analysis/script', 3, [$st('aaaaaa1'), $st('aaaaaa2')], []) === 2, 'ink stored');
ok(up_ink_apply($a, 'analysis/script', 3, [$st('aaaaaa3')], ['aaaaaa1']) === 2, 'ink merged: add and delete');
$g = up_ink_get($a, 'analysis/script');
ok(isset($g['3']) && count($g['3']) === 2 && $g['3'][0]['c'] === '#1a1a1a', 'ink read back');
ok(up_ink_get($b, 'analysis/script') === [], 'other students see no ink');
ok(throws(fn() => up_ink_apply($a, '../x', 1, [], [])) !== null && throws(fn() => up_ink_apply($a, 'analysis/script', 1, [['id' => 'zz']], [])) !== null, 'bad key or stroke refused');
ok(throws(fn() => up_ink_apply($a, 'analysis/script', 2, [$st('bbbbbb1', UP_INK_POINTS + 1)], [])) !== null, 'too long stroke refused');
ok(up_ink_apply($a, 'analysis/script', 3, [], ['aaaaaa2', 'aaaaaa3']) === 0 && up_ink_get($a, 'analysis/script') === [], 'empty page removed');
up_ink_apply($a, 'analysis/script', 4, [$st('cccccc1')], []);
up_delete_all('user-a');
ok(!is_dir($a), 'account deletion removes the folder');
echo "$n checks, $fail failed\n";
exit($fail ? 1 : 0);
