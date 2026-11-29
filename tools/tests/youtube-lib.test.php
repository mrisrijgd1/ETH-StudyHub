<?php
// Tests for api/lib/youtube-lib.php with a fake YouTube API (no network, no key).
// Run: php tools/tests/youtube-lib.test.php
declare(strict_types=1);
require __DIR__ . '/../../api/lib/youtube-lib.php';
$fail = 0;
function ok($c, string $m): void { global $fail; echo ($c ? 'ok   ' : 'FAIL ') . $m . "\n"; if (!$c) { $fail++; } }

ok(yt_parse_url('https://www.youtube.com/playlist?list=PLyQSN7X0ro203puVhQsmCj9qhlFQ-As8e') === ['playlist', 'PLyQSN7X0ro203puVhQsmCj9qhlFQ-As8e'], 'playlist link');
ok(yt_parse_url('https://www.youtube.com/@lecturesbywalterlewin.they9259') === ['handle', 'lecturesbywalterlewin.they9259'], 'channel handle');
ok(yt_parse_url('https://youtu.be/9gUdDM6LZGo') === ['video', '9gUdDM6LZGo'], 'short video link');
ok(yt_parse_url('https://www.youtube.com/watch?v=9gUdDM6LZGo&list=PLx1234567890') === ['playlist', 'PLx1234567890'], 'video inside a playlist -> playlist');
ok(yt_parse_url('https://www.youtube.com/channel/UCiEHVhv0SBMpP75JbzJShqw') === ['channel', 'UCiEHVhv0SBMpP75JbzJShqw'], 'channel id');
ok(yt_parse_url('https://evil.example/@x') === null && yt_parse_url('javascript:alert(1)') === null && yt_parse_url('https://youtube.com.evil.io/@abc') === null, 'other hosts refused');
ok(yt_minutes('PT49M30S') === 50 && yt_minutes('PT1H2M') === 62 && yt_minutes('P0D') === null && yt_minutes(null) === null, 'durations');

$calls = [];
$fake = function (string $url) use (&$calls): ?array {
    $calls[] = $url; parse_str(parse_url($url, PHP_URL_QUERY), $q); $m = basename(parse_url($url, PHP_URL_PATH));
    if ($q['key'] !== 'K') { return null; }
    if ($m === 'playlists' && isset($q['id'])) { return ['items' => [['snippet' => ['title' => '8.01 Physics I']]]]; }
    if ($m === 'playlistItems') {
        $start = isset($q['pageToken']) ? 50 : 0; $ids = [];
        for ($i = $start; $i < min(60, $start + 50); $i++) { $ids[] = ['contentDetails' => ['videoId' => sprintf('vid%08d', $i)]]; }
        return ['items' => $ids] + ($start === 0 ? ['nextPageToken' => 'p2'] : []);
    }
    if ($m === 'videos') {
        return ['items' => array_values(array_filter(array_map(fn($id) => $id === 'vid00000003' ? null : ['id' => $id, 'snippet' => ['title' => "Lecture $id"], 'contentDetails' => ['duration' => 'PT50M']], explode(',', $q['id']))))];
    }
    if ($m === 'channels') { return ($q['forHandle'] ?? '') === '@lewin' ? ['items' => [['id' => 'UCabc', 'snippet' => ['title' => 'Lectures by Walter Lewin']]]] : ['items' => []]; }
    if ($m === 'playlists' && isset($q['channelId'])) { return ['items' => [['id' => 'PL1', 'snippet' => ['title' => '8.01'], 'contentDetails' => ['itemCount' => 35]]]]; }
    return null;
};
$r = yt_lookup($fake, 'K', 'https://www.youtube.com/playlist?list=PLabcdefghij');
ok(($r['kind'] ?? '') === 'playlist' && $r['title'] === '8.01 Physics I', 'playlist title');
ok(count($r['items']) === 59 && $r['items'][0]['min'] === 50 && $r['items'][3]['t'] === 'Lecture vid00000004', 'two pages, deleted video skipped, order kept');
$r = yt_lookup($fake, 'K', 'https://www.youtube.com/@lewin');
ok(($r['kind'] ?? '') === 'channel' && $r['playlists'][0]['count'] === 35 && str_contains($r['playlists'][0]['href'], 'list=PL1'), 'channel lists its playlists');
ok(isset(yt_lookup($fake, 'K', 'https://www.youtube.com/@nobody')['error']), 'unknown channel -> error');
ok(isset(yt_lookup($fake, 'K', 'https://example.org/x')['error']), 'not YouTube -> error');
exit($fail ? 1 : 0);
