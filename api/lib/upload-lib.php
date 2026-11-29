<?php
// Storage for students' own PDFs (api/upload.php). One folder per student under studyhub-data/uploads/,
// named by a hash of the user id; index.json in it lists the files. Limits are set here.
declare(strict_types=1);

const UP_MAX_FILE = 20 * 1024 * 1024;    // per file
const UP_TOTAL = 200 * 1024 * 1024;      // per student
const UP_MAX_COUNT = 50;                 // files per student
const UP_SUBJECTS = ['analysis', 'physics', 'linalg', 'informatik'];

final class UpError extends Exception {}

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
    $lock = fopen($dir . '/.lock', 'c');
    flock($lock, LOCK_EX);
    try {
        $idx = up_index($dir);
        if (count($idx) >= UP_MAX_COUNT) { throw new UpError('You already have ' . UP_MAX_COUNT . ' documents. Delete one first.'); }
        if (up_used($idx) + $size > UP_TOTAL) { throw new UpError('Not enough space left (' . (UP_TOTAL >> 20) . ' MB in total). Delete a document first.'); }
        $id = bin2hex(random_bytes(8));
        $dest = $dir . '/' . $id . '.pdf';
        if (!(is_uploaded_file($tmp) ? move_uploaded_file($tmp, $dest) : rename($tmp, $dest))) { throw new UpError('Could not store the file.'); }
        @chmod($dest, 0600);
        $rec = ['id' => $id, 'name' => up_clean_name($name), 'subject' => $subject, 'size' => $size, 'created' => gmdate('c')];
        $idx[$id] = $rec;
        up_save_index($dir, $idx);
        return $rec;
    } finally {
        flock($lock, LOCK_UN); fclose($lock);
    }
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
