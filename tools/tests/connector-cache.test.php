<?php
// Synthetic course data only; no real PDFs, database or network.
declare(strict_types=1);
$home = sys_get_temp_dir() . '/studyhub-index-' . bin2hex(random_bytes(8));
function sh_home(): string { global $home; return $home; }
function sh_data_dir(string $sub): string {
    $dir = sh_home() . '/studyhub-data/' . $sub;
    if (!is_dir($dir)) { mkdir($dir, 0700, true); }
    return $dir;
}
require __DIR__ . '/../../api/lib/mcp_content.php';
function check(bool $ok, string $msg): void {
    if (!$ok) { throw new RuntimeException($msg); }
    echo "PASS: $msg\n";
}
function clean(string $p): void {
    foreach (scandir($p) ?: [] as $f) {
        if ($f === '.' || $f === '..') { continue; }
        $x = "$p/$f"; if (is_dir($x)) { clean($x); } else { unlink($x); }
    }
    rmdir($p);
}
function fixture(string $title): array {
    return ['built' => $title, 'docs' => [['id' => 'lesson-99', 'title' => $title]],
        'chunks' => [['id' => 'lesson-99#1', 'doc' => 'lesson-99', 'title' => $title, 'text' => 'Limits']],
        'pdfs' => ['exam-1' => ['id' => 'exam-1']], 'scripts' => [], 'exercises' => []];
}
try {
    $p = sh_data_dir('connector') . '/content.json';
    file_put_contents($p, json_encode(fixture('First')));
    $a = mcp_content();
    $cache = glob(sh_data_dir('cache') . '/mcp-content-*.ser');
    check(count($cache) === 1 && $a['docById']['lesson-99'] === 0, 'cache built');
    check((fileperms($cache[0]) & 0777) === 0600, 'cache private');
    check(mcp_content() === $a, 'warm cache matches cold load');
    $hidden = mcp_hide_official($a);
    check(!$hidden['pdfs'] && isset(mcp_content()['pdfs']['exam-1']), 'per-user hiding does not poison shared cache');
    $mtime = filemtime($p);
    file_put_contents($p . '.new', json_encode(fixture('Other')));
    touch($p . '.new', $mtime); rename($p . '.new', $p);
    check(mcp_content()['built'] === 'Other', 'same-size and same-mtime replacement invalidates cache');
    $lib = sh_data_dir('connector-library') . '/index.json';
    file_put_contents($lib, json_encode(['docs' => [['id' => 'lib-test', 'title' => 'Private']], 'chunks' => []]));
    $b = mcp_content();
    check(isset($b['pdfs']['lib-test']), 'new library generation included');
    $key = mcp_index_stamp([$p, $lib]);
    $current = sh_data_dir('cache') . '/mcp-content-' . $key . '.ser';
    file_put_contents($current, 'truncated');
    check(mcp_content() === $b, 'corrupt cache rebuilt');
    file_put_contents($lib, '{bad json');
    $failed = false;
    try { mcp_content(); } catch (JsonException $e) { $failed = true; }
    check($failed, 'malformed source fails rather than caching missing library');
    check(!is_file(sh_data_dir('cache') . '/mcp-content-' . mcp_index_stamp([$p, $lib]) . '.ser'), 'no partial generation published');
} finally { if (is_dir($home)) { clean($home); } }
