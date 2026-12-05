<?php
// YouTube lookups for the study planner's "own materials" (plan.html, question G11).
// Only the public link the student pasted is sent to Google (YouTube Data API v3), never any data about the student.
// The API key lives ONLY on the server, outside the website folder, in <home>/studyhub-data/youtube-config.php:
//   <?php return ['key' => 'AIza...'];
// (created by hand in the Infomaniak File Manager; never in GitHub). Without that file the lookup is switched off.
declare(strict_types=1);

const YT_API = 'https://www.googleapis.com/youtube/v3/';
const YT_MAX_ITEMS = 500;

/** What the pasted link points to: ['playlist', id] | ['video', id] | ['handle', name] | ['channel', id] | null */
function yt_parse_url(string $url): ?array {
    $url = trim($url);
    if (!preg_match('~^https?://(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be)(/[^\s]*)?$~i', $url)) { return null; }
    $u = parse_url($url);
    $path = $u['path'] ?? '/';
    parse_str($u['query'] ?? '', $q);
    if (isset($q['list']) && is_string($q['list']) && preg_match('~^[A-Za-z0-9_-]{10,64}$~', $q['list'])) { return ['playlist', $q['list']]; }
    if (stripos($u['host'] ?? '', 'youtu.be') !== false && preg_match('~^/([A-Za-z0-9_-]{11})$~', $path, $m)) { return ['video', $m[1]]; }
    if (isset($q['v']) && is_string($q['v']) && preg_match('~^[A-Za-z0-9_-]{11}$~', $q['v'])) { return ['video', $q['v']]; }
    if (preg_match('~^/(?:shorts|embed|live)/([A-Za-z0-9_-]{11})~', $path, $m)) { return ['video', $m[1]]; }
    if (preg_match('~^/@([A-Za-z0-9._-]{3,100})~', $path, $m)) { return ['handle', $m[1]]; }
    if (preg_match('~^/channel/(UC[A-Za-z0-9_-]{22})~', $path, $m)) { return ['channel', $m[1]]; }
    return null;
}

/** ISO 8601 duration (PT1H2M3S) -> minutes, rounded up; null if unknown */
function yt_minutes(?string $d): ?int {
    if (!$d || !preg_match('~^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$~', $d, $m)) { return null; }
    $s = ((int)($m[1] ?? 0)) * 86400 + ((int)($m[2] ?? 0)) * 3600 + ((int)($m[3] ?? 0)) * 60 + (int)($m[4] ?? 0);
    return $s > 0 ? (int)ceil($s / 60) : null;
}

/** One API call. $get is injectable for tests: fn(string $url): ?array */
function yt_call(callable $get, string $key, string $method, array $params): ?array {
    $params['key'] = $key;
    return $get(YT_API . $method . '?' . http_build_query($params));
}

function yt_http_get(string $url): ?array {
    $raw = false;
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_HTTPHEADER => ['Accept: application/json'], CURLOPT_USERAGENT => 'StudyHub study planner']);
        $raw = curl_exec($c);
        if (curl_getinfo($c, CURLINFO_HTTP_CODE) !== 200) { $raw = false; }
        curl_close($c);
    } elseif (ini_get('allow_url_fopen')) {
        $raw = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 8, 'header' => "Accept: application/json\r\n"]]));
    }
    $j = $raw !== false ? json_decode((string)$raw, true) : null;
    return is_array($j) ? $j : null;
}

/** Titles and minutes of videos, in the given order */
function yt_videos(callable $get, string $key, array $ids): array {
    $out = [];
    foreach (array_chunk($ids, 50) as $chunk) {
        $j = yt_call($get, $key, 'videos', ['part' => 'snippet,contentDetails', 'id' => implode(',', $chunk), 'maxResults' => 50]);
        $by = [];
        foreach (($j['items'] ?? []) as $v) { $by[$v['id'] ?? ''] = $v; }
        foreach ($chunk as $id) {
            if (!isset($by[$id])) { continue; }   // private or deleted
            $out[] = ['t' => mb_substr((string)($by[$id]['snippet']['title'] ?? $id), 0, 120), 'href' => 'https://www.youtube.com/watch?v=' . $id,
                      'min' => yt_minutes($by[$id]['contentDetails']['duration'] ?? null)];
        }
    }
    return $out;
}

function yt_playlist(callable $get, string $key, string $id): ?array {
    $p = yt_call($get, $key, 'playlists', ['part' => 'snippet', 'id' => $id]);
    if (!$p || empty($p['items'])) { return null; }
    $ids = []; $page = null;
    do {
        $j = yt_call($get, $key, 'playlistItems', array_filter(['part' => 'contentDetails', 'playlistId' => $id, 'maxResults' => 50, 'pageToken' => $page]));
        if (!$j) { break; }
        foreach (($j['items'] ?? []) as $it) {
            $v = (string)($it['contentDetails']['videoId'] ?? '');
            if (preg_match('~^[A-Za-z0-9_-]{11}$~', $v)) { $ids[] = $v; }
        }
        $page = $j['nextPageToken'] ?? null;
    } while ($page && count($ids) < YT_MAX_ITEMS);
    return ['kind' => 'playlist', 'title' => mb_substr((string)($p['items'][0]['snippet']['title'] ?? 'YouTube playlist'), 0, 120),
            'items' => yt_videos($get, $key, array_slice($ids, 0, YT_MAX_ITEMS))];
}

/** A channel has many uploads: return its playlists, so the student picks the series they want */
function yt_channel(callable $get, string $key, array $by): ?array {
    $c = yt_call($get, $key, 'channels', ['part' => 'snippet'] + $by);
    $ch = $c['items'][0] ?? null;
    if (!$ch) { return null; }
    $lists = []; $page = null; $n = 0;
    do {
        $j = yt_call($get, $key, 'playlists', array_filter(['part' => 'snippet,contentDetails', 'channelId' => $ch['id'], 'maxResults' => 50, 'pageToken' => $page]));
        if (!$j) { break; }
        foreach (($j['items'] ?? []) as $p) {
            $lists[] = ['id' => (string)$p['id'], 'title' => mb_substr((string)($p['snippet']['title'] ?? ''), 0, 120), 'count' => (int)($p['contentDetails']['itemCount'] ?? 0),
                        'href' => 'https://www.youtube.com/playlist?list=' . $p['id']];
        }
        $page = $j['nextPageToken'] ?? null;
    } while ($page && ++$n < 4);
    return ['kind' => 'channel', 'title' => mb_substr((string)($ch['snippet']['title'] ?? 'YouTube channel'), 0, 120), 'playlists' => $lists];
}

function yt_lookup(callable $get, string $key, string $url): array {
    $what = yt_parse_url($url);
    if (!$what) { return ['error' => 'This is not a YouTube playlist, channel or video link.']; }
    [$t, $id] = $what;
    $r = $t === 'playlist' ? yt_playlist($get, $key, $id)
       : ($t === 'video' ? (function () use ($get, $key, $id) { $v = yt_videos($get, $key, [$id]); return $v ? ['kind' => 'video', 'title' => $v[0]['t'], 'items' => $v] : null; })()
       : yt_channel($get, $key, $t === 'handle' ? ['forHandle' => '@' . $id] : ['id' => $id]));
    return $r ?? ['error' => 'YouTube did not find this link, or it is private.'];
}
