<?php
// Serves StudyHub's protected learning content (lessons, Serien, exercises, downloads, content data)
// only to browsers with the sign-in cookie (lib/gate.php). .htaccess sends every request that is not
// on the public list (homepages, sign-in, privacy, about, credits, help, shared design files, api/,
// AI connector) here. Without the cookie: pages go to the sign-in page, other files get 401.
declare(strict_types=1);
ini_set('display_errors', '0');
require_once __DIR__ . '/lib/gate.php';

const GATE_TYPES = [
    'html' => 'text/html; charset=utf-8', 'css' => 'text/css; charset=utf-8', 'js' => 'text/javascript; charset=utf-8',
    'mjs' => 'text/javascript; charset=utf-8', 'json' => 'application/json; charset=utf-8', 'txt' => 'text/plain; charset=utf-8',
    'md' => 'text/plain; charset=utf-8', 'xml' => 'application/xml; charset=utf-8', 'csv' => 'text/csv; charset=utf-8',
    'svg' => 'image/svg+xml', 'png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'gif' => 'image/gif',
    'webp' => 'image/webp', 'ico' => 'image/x-icon', 'pdf' => 'application/pdf', 'woff' => 'font/woff', 'woff2' => 'font/woff2',
    'otf' => 'font/otf', 'ttf' => 'font/ttf', 'mp3' => 'audio/mpeg', 'm4a' => 'audio/mp4', 'mp4' => 'video/mp4',
    'webm' => 'video/webm', 'wasm' => 'application/wasm', 'apkg' => 'application/octet-stream', 'zip' => 'application/zip',
    'epub' => 'application/epub+zip', 'webmanifest' => 'application/manifest+json', 'tex' => 'text/plain; charset=utf-8',
];

function gate_root(): string { return getenv('SH_GATE_ROOT') ?: dirname(__DIR__); }

/** Absolute file for a request path, or null (never outside the site, never hidden or server files). */
function gate_file(string $uriPath): ?string {
    $p = rawurldecode($uriPath);
    if ($p === '' || $p[0] !== '/' || strpos($p, "\0") !== false || strpos($p, '\\') !== false) { return null; }
    $parts = [];
    foreach (explode('/', substr($p, 1)) as $seg) {
        if ($seg === '' || $seg === '.') { continue; }
        if ($seg === '..' || $seg[0] === '.') { return null; }
        $parts[] = $seg;
    }
    $root = rtrim(gate_root(), '/');
    $rel = implode('/', $parts);
    $f = $root . ($rel === '' ? '' : '/' . $rel);
    if (is_dir($f)) { $f = rtrim($f, '/') . '/index.html'; }
    elseif (!is_file($f) && is_file($f . '.html')) { $f .= '.html'; }
    if (!is_file($f)) { return null; }
    $real = realpath($f);
    $realRoot = realpath($root);
    if ($real === false || $realRoot === false || strncmp($real, $realRoot . '/', strlen($realRoot) + 1) !== 0) { return null; }
    $ext = strtolower(pathinfo($real, PATHINFO_EXTENSION));
    if (!isset(GATE_TYPES[$ext])) { return null; }
    return $real;
}

$path = (string)parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
$file = gate_file($path);
header('X-Robots-Tag: noindex');
header('Vary: Cookie');
if ($file === null) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: no-store');
    echo "Not found.\n";
    exit;
}
$ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
$ok = false;
try { $ok = sh_gate_signed_in(); } catch (Throwable $e) { error_log('studyhub gate: ' . $e->getMessage()); }
if (!$ok) {
    header('Cache-Control: no-store');
    $accept = (string)($_SERVER['HTTP_ACCEPT'] ?? '');
    if ($ext === 'html' && (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET' || ($_SERVER['REQUEST_METHOD'] ?? '') === 'HEAD')
        && ($accept === '' || stripos($accept, 'text/html') !== false || stripos($accept, '*/*') !== false)) {
        $next = (string)($_SERVER['REQUEST_URI'] ?? '/');
        $signin = preg_match('~^/de/~', $path) ? '/de/signin.html' : '/signin.html';
        header('Location: ' . $signin . '?next=' . rawurlencode($next), true, 302);
        exit;
    }
    http_response_code(401);
    header('Content-Type: text/plain; charset=utf-8');
    echo "Please sign in to StudyHub.\n";
    exit;
}
// Signed in: the file as the web server would send it. no-cache = the browser (and the offline copy in
// the service worker) may keep it, but asks the server again, so a signed-out browser gets nothing new.
$mtime = filemtime($file);
$etag = '"' . dechex($mtime) . '-' . dechex(filesize($file)) . '"';
header('Content-Type: ' . GATE_TYPES[$ext]);
header('Cache-Control: no-cache');
header('ETag: ' . $etag);
header('Last-Modified: ' . gmdate('D, d M Y H:i:s', $mtime) . ' GMT');
if (trim((string)($_SERVER['HTTP_IF_NONE_MATCH'] ?? '')) === $etag) { http_response_code(304); exit; }
header('Content-Length: ' . filesize($file));
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') { readfile($file); }
