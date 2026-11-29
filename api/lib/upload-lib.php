<?php
// Storage for students' own PDFs (api/upload.php). One folder per student under studyhub-data/uploads/,
// named by a hash of the user id; index.json in it lists the files. Limits are set here.
declare(strict_types=1);

const UP_MAX_FILE = 20 * 1024 * 1024;    // per file
const UP_TOTAL = 200 * 1024 * 1024;      // per student
const UP_MAX_COUNT = 50;                 // files per student
const UP_SUBJECTS = ['analysis', 'physics', 'linalg', 'informatik'];

const UP_SNAP_MAX = 400 * 1024;          // one picture of a highlighted passage
const UP_SNAP_TOTAL = 60 * 1024 * 1024;  // all pictures of one student
const UP_SNAP_COUNT = 4000;

final class UpError extends Exception {
    public ?array $dup = null;   // set when the same file is already there
}

function up_root(): string { return sh_data_dir('uploads'); }
function up_dir(string $uid): string {
    $d = up_root() . '/' . hash('sha256', 'studyhub-upload:' . $uid);
    if (!is_dir($d)) { @mkdir($d, 0700, true); }
    return $d;
}
function up_index(string $dir): array {
    $f = $dir . '/index.json';
    if (!is_file($f)) { return []; }
    $v = json_decode((string)file_get_contents($f), true);
    return is_array($v) ? $v : [];
}
function up_save_index(string $dir, array $idx): void {
    $tmp = $dir . '/index.json.tmp';
    file_put_contents($tmp, json_encode($idx, JSON_UNESCAPED_UNICODE), LOCK_EX);
    rename($tmp, $dir . '/index.json');
}
function up_used(array $idx): int { $n = 0; foreach ($idx as $r) { $n += (int)($r['size'] ?? 0); } return $n; }
function up_valid_id(string $id): bool { return (bool)preg_match('/^[a-f0-9]{16}$/', $id); }
function up_file(string $dir, string $id): ?string {
    if (!up_valid_id($id)) { return null; }
    $idx = up_index($dir);
    if (!isset($idx[$id])) { return null; }
    $f = $dir . '/' . $id . '.pdf';
    return is_file($f) ? $f : null;
}
function up_clean_name(string $name): string {
    $name = preg_replace('/\.pdf$/i', '', trim($name)) ?? '';
    $name = preg_replace('/[\x00-\x1f\x7f<>]/u', '', $name) ?? '';
    $name = trim(preg_replace('/\s+/u', ' ', $name) ?? '');
    if ($name === '') { $name = 'Document'; }
    return mb_substr($name, 0, 80);
}
// $tmp: the uploaded file (already checked to be an upload by the caller); it is moved into the folder.
function up_add(string $dir, string $tmp, int $size, string $name, string $subject): array {
    if (!in_array($subject, UP_SUBJECTS, true)) { throw new UpError('Unknown subject.'); }
    $size = (int)@filesize($tmp) ?: $size;
    if ($size <= 0) { throw new UpError('The file is empty.'); }
    if ($size > UP_MAX_FILE) { throw new UpError('The file is larger than ' . (UP_MAX_FILE >> 20) . ' MB.'); }
    $head = (string)@file_get_contents($tmp, false, null, 0, 1024);
    if (strpos($head, '%PDF-') === false) { throw new UpError('Only PDF files can be uploaded.'); }
    $sha = (string)hash_file('sha256', $tmp);
    $lock = fopen($dir . '/.lock', 'c');
    flock($lock, LOCK_EX);
    try {
        $idx = up_index($dir);
        $dup = up_find_dup($dir, $sha, $idx);
        if ($dup !== null) {
            $e = new UpError($dup['kind'] === 'own' ? 'You already uploaded this file.' : 'StudyHub already has this file.');
            $e->dup = $dup; throw $e;
        }
        if (count($idx) >= UP_MAX_COUNT) { throw new UpError('You already have ' . UP_MAX_COUNT . ' documents. Delete one first.'); }
        if (up_used($idx) + $size > UP_TOTAL) { throw new UpError('Not enough space left (' . (UP_TOTAL >> 20) . ' MB in total). Delete a document first.'); }
        $id = bin2hex(random_bytes(8));
        $dest = $dir . '/' . $id . '.pdf';
        if (!(is_uploaded_file($tmp) ? move_uploaded_file($tmp, $dest) : rename($tmp, $dest))) { throw new UpError('Could not store the file.'); }
        @chmod($dest, 0600);
        $rec = ['id' => $id, 'name' => up_clean_name($name), 'subject' => $subject, 'size' => $size, 'sha' => $sha, 'created' => gmdate('c')];
        $idx[$id] = $rec;
        up_save_index($dir, $idx);
        return $rec;
    } finally {
        flock($lock, LOCK_UN); fclose($lock);
    }
}
// Same bytes as one of the student's own files, or as an official StudyHub file?
// Other students' files are never compared (that would tell who uploaded what).
function up_find_dup(string $dir, string $sha, ?array &$idx = null): ?array {
    if (!preg_match('/^[a-f0-9]{64}$/', $sha)) { return null; }
    $own = $idx ?? up_index($dir); $changed = false;
    foreach ($own as $id => $r) {
        if (empty($r['sha'])) {           // files from before hashes were kept
            $f = $dir . '/' . $id . '.pdf';
            if (!is_file($f)) { continue; }
            $own[$id]['sha'] = (string)hash_file('sha256', $f); $changed = true;
        }
        if ($own[$id]['sha'] === $sha) {
            if ($changed && $idx === null) { up_save_index($dir, $own); }
            if ($idx !== null) { $idx = $own; }
            return ['kind' => 'own', 'id' => $r['id'], 'name' => $r['name'], 'subject' => $r['subject']];
        }
    }
    if ($changed) { if ($idx !== null) { $idx = $own; } else { up_save_index($dir, $own); } }
    $off = up_official_hashes();
    if (isset($off[$sha])) { return ['kind' => 'official', 'path' => $off[$sha]]; }
    return null;
}
// sha256 => path for the official files (studyhub-data/library/site-official), cached by size and time.
function up_official_hashes(): array {
    $base = sh_data_dir('library') . '/site-official';
    if (!is_dir($base)) { return []; }
    $cacheFile = up_root() . '/official-hashes.json';
    $cache = is_file($cacheFile) ? (json_decode((string)file_get_contents($cacheFile), true) ?: []) : [];
    $new = []; $out = []; $changed = false;
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base, FilesystemIterator::SKIP_DOTS));
    foreach ($it as $f) {
        if (!$f->isFile() || strtolower($f->getExtension()) !== 'pdf') { continue; }
        $rel = substr($f->getPathname(), strlen($base) + 1);
        $stamp = $f->getSize() . ':' . $f->getMTime();
        $c = $cache[$rel] ?? null;
        if (!$c || ($c['t'] ?? '') !== $stamp) { $c = ['t' => $stamp, 'h' => (string)hash_file('sha256', $f->getPathname())]; $changed = true; }
        $new[$rel] = $c; $out[$c['h']] = $rel;
    }
    if ($changed || count($new) !== count($cache)) {
        $tmp = $cacheFile . '.tmp';
        file_put_contents($tmp, json_encode($new), LOCK_EX); rename($tmp, $cacheFile);
    }
    return $out;
}

/* Pictures of highlighted passages (so formulas look as in the PDF). snap-<16 hex>.jpg next to the PDFs. */
function up_snap_add(string $dir, string $bytes): string {
    $n = strlen($bytes);
    if ($n < 100 || $n > UP_SNAP_MAX) { throw new UpError('The picture is too large.'); }
    $jpg = strncmp($bytes, "\xFF\xD8\xFF", 3) === 0; $png = strncmp($bytes, "\x89PNG\r\n\x1a\n", 8) === 0;
    if (!$jpg && !$png) { throw new UpError('Only JPEG or PNG pictures.'); }
    if (function_exists('getimagesizefromstring') && @getimagesizefromstring($bytes) === false) { throw new UpError('Not a picture.'); }
    $lock = fopen($dir . '/.lock', 'c');
    flock($lock, LOCK_EX);
    try {
        $all = glob($dir . '/snap-*.*') ?: [];
        $used = 0; foreach ($all as $f) { $used += (int)@filesize($f); }
        if (count($all) >= UP_SNAP_COUNT || $used + $n > UP_SNAP_TOTAL) { throw new UpError('No space left for pictures of highlights.'); }
        $id = bin2hex(random_bytes(8));
        $dest = $dir . '/snap-' . $id . ($png ? '.png' : '.jpg');
        if (file_put_contents($dest, $bytes, LOCK_EX) !== $n) { @unlink($dest); throw new UpError('Could not store the picture.'); }
        @chmod($dest, 0600);
        return $id;
    } finally {
        flock($lock, LOCK_UN); fclose($lock);
    }
}
function up_snap_file(string $dir, string $id): ?string {
    if (!up_valid_id($id)) { return null; }
    foreach (['jpg', 'png'] as $x) { $f = $dir . '/snap-' . $id . '.' . $x; if (is_file($f)) { return $f; } }
    return null;
}
// Remove pictures no highlight uses any more ($keep = ids still in the notes). Pictures younger than a day
// stay, so a highlight that was just undone can still be brought back.
function up_snap_keep(string $dir, array $keep, int $graceSec = 86400): int {
    $keep = array_flip(array_filter(array_map('strval', $keep), 'up_valid_id'));
    $n = 0;
    foreach (glob($dir . '/snap-*.*') ?: [] as $f) {
        if (!preg_match('~/snap-([a-f0-9]{16})\.(jpg|png)$~', $f, $m)) { continue; }
        if (isset($keep[$m[1]]) || (time() - (int)@filemtime($f)) < $graceSec) { continue; }
        if (@unlink($f)) { $n++; }
    }
    return $n;
}
function up_delete(string $dir, string $id): bool {
    if (!up_valid_id($id)) { return false; }
    $lock = fopen($dir . '/.lock', 'c');
    flock($lock, LOCK_EX);
    try {
        $idx = up_index($dir);
        if (!isset($idx[$id])) { return false; }
        @unlink($dir . '/' . $id . '.pdf');
        unset($idx[$id]);
        up_save_index($dir, $idx);
        return true;
    } finally {
        flock($lock, LOCK_UN); fclose($lock);
    }
}
// Deleting the account removes every uploaded file of that student.
function up_delete_all(string $uid): void {
    $d = up_root() . '/' . hash('sha256', 'studyhub-upload:' . $uid);
    if (!is_dir($d)) { return; }
    foreach (glob($d . '/{,.}*', GLOB_BRACE) ?: [] as $f) { if (is_file($f)) { @unlink($f); } }
    @rmdir($d);
}
