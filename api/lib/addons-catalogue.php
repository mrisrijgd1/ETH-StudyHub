<?php
// Fixed catalogue only. Never execute or fetch content stored in an add-on.
declare(strict_types=1);

const SH_ADDON_TYPES = ['note', 'link', 'kindle', 'page', 'deck'];
function sh_addon_text($v, int $max): bool {
    return is_string($v) && strlen($v) <= $max && trim($v) !== '' && preg_match('//u', $v) === 1;
}
function sh_addon_url($v): bool {
    if (!is_string($v) || strlen($v) > 2048 || preg_match('/[\x00-\x20\x7f\\\\]/', $v)) { return false; }
    if (!filter_var($v, FILTER_VALIDATE_URL)) { return false; }
    $p = parse_url($v);
    return is_array($p) && strtolower($p['scheme'] ?? '') === 'https' && !empty($p['host'])
        && !isset($p['user']) && !isset($p['pass']) && (!isset($p['port']) || $p['port'] === 443);
}
function sh_addons_validate($value): void {
    $bad = static function (): void { throw new ShError('Invalid catalogue add-on. Use addons types for the supported fields and limits.'); };
    if (!is_array($value) || array_keys($value) !== ['items'] || !is_array($value['items'])
        || !array_is_list($value['items']) || count($value['items']) > 30) { $bad(); }
    $encoded = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($encoded === false || strlen($encoded) > 100000) { $bad(); }
    $ids = [];
    foreach ($value['items'] as $a) {
        if (!is_array($a) || !in_array($a['type'] ?? null, SH_ADDON_TYPES, true)
            || !is_string($a['id'] ?? null) || !preg_match('/^[a-z0-9-]{1,40}$/D', $a['id'])
            || isset($ids[$a['id']]) || !sh_addon_text($a['name'] ?? null, 100)
            || !is_bool($a['on'] ?? null) || !is_array($a['pages'] ?? null)
            || !array_is_list($a['pages']) || count($a['pages']) < 1 || count($a['pages']) > 30) { $bad(); }
        $ids[$a['id']] = true;
        foreach ($a['pages'] as $p) {
            if (!is_string($p) || !preg_match('/^(?:\*|[a-z][a-z0-9-]{0,59})$/D', $p)) { $bad(); }
        }
        if (count(array_unique($a['pages'])) !== count($a['pages'])) { $bad(); }
        $type = $a['type'];
        $extra = ['note' => ['text'], 'link' => ['url'], 'kindle' => [], 'page' => ['markdown'], 'deck' => ['cards']][$type];
        $keys = array_merge(['id', 'type', 'name', 'on', 'pages'], $extra);
        if (array_diff(array_keys($a), $keys) || array_diff($keys, array_keys($a))) { $bad(); }
        if ($type === 'note' && !sh_addon_text($a['text'], 5000)) { $bad(); }
        if ($type === 'link' && !sh_addon_url($a['url'])) { $bad(); }
        if ($type === 'page' && !sh_addon_text($a['markdown'], 20000)) { $bad(); }
        if ($type === 'deck') {
            if (!is_array($a['cards']) || !array_is_list($a['cards']) || count($a['cards']) < 1 || count($a['cards']) > 100) { $bad(); }
            foreach ($a['cards'] as $card) {
                if (!is_array($card) || count($card) !== 2 || !sh_addon_text($card['front'] ?? null, 1000)
                    || !sh_addon_text($card['back'] ?? null, 3000)) { $bad(); }
            }
        }
    }
}
function sh_addons_guard(string $key, bool $hasContent, $content): void {
    if ($key === 'addons' && $hasContent) { sh_addons_validate($content); }
}
