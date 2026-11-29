<?php
// Study planner, own materials: turn a YouTube playlist, channel or video link into a list of videos with their length.
//   GET api/youtube.php?url=https://www.youtube.com/playlist?list=...
//   -> {"kind":"playlist","title":"...","items":[{"t":"Lecture 1","href":"https://www.youtube.com/watch?v=...","min":49}]}
//   channel link -> {"kind":"channel","title":"...","playlists":[{"id":"...","title":"...","count":35,"href":"..."}]}
// Only the pasted public link goes to Google; answers are cached for a day. See api/lib/youtube-lib.php for the key file.
declare(strict_types=1);
ini_set('display_errors', '0');
require __DIR__ . '/lib/youtube-lib.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
function yt_out(int $code, array $body): void { http_response_code($code); echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') { yt_out(405, ['error' => 'Use GET.']); }
$url = substr(trim((string)($_GET['url'] ?? '')), 0, 300);
if (!yt_parse_url($url)) { yt_out(400, ['error' => 'This is not a YouTube playlist, channel or video link.']); }

$home = getenv('SH_HOME') ?: dirname(__DIR__, 3);
$cfgFile = $home . '/studyhub-data/youtube-config.php';
$cfg = is_file($cfgFile) ? include $cfgFile : null;
if (!is_array($cfg) || empty($cfg['key'])) { yt_out(503, ['error' => 'The YouTube lookup is not set up yet. Paste the list of videos instead.']); }

$dir = sys_get_temp_dir() . '/studyhub-youtube';
if (!is_dir($dir)) { @mkdir($dir, 0700, true); }
$cache = $dir . '/' . hash('sha256', $url) . '.json';
if (is_file($cache) && time() - (int)filemtime($cache) < 86400) { header('Cache-Control: private, max-age=3600'); readfile($cache); exit; }

// at most 200 fresh lookups an hour for the whole site, to protect the daily API quota
$meter = $dir . '/meter-' . gmdate('YmdH');
$n = (int)@file_get_contents($meter);
if ($n >= 200) { yt_out(429, ['error' => 'Too many YouTube lookups right now. Please try again in an hour, or paste the list.']); }
@file_put_contents($meter, (string)($n + 1), LOCK_EX);

$r = yt_lookup('yt_http_get', (string)$cfg['key'], $url);
if (isset($r['error'])) { yt_out(404, $r); }
$json = json_encode($r, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
@file_put_contents($cache . '.tmp', $json, LOCK_EX);
@rename($cache . '.tmp', $cache);
header('Cache-Control: private, max-age=3600');
echo $json;
