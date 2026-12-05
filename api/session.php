<?php
// Opens or closes access to StudyHub's learning content for this browser (see lib/gate.php).
// POST with "Authorization: Bearer <login token>": SWITCH edu-ID logins and team admins get the access cookie.
// DELETE: removes it (sign-out). GET: {"access": true|false}.
declare(strict_types=1);
ini_set('display_errors', '0');
require_once __DIR__ . '/lib/gate.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex, nofollow');

function session_out(int $code, array $body): void { http_response_code($code); echo json_encode($body); exit; }

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
// Same-site only: the cookie is set for study-hub.ch pages, never on behalf of another site.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($method !== 'GET' && $origin !== '' && !in_array($origin, ['https://study-hub.ch', 'https://www.study-hub.ch'], true)
    && getenv('SH_GATE_INSECURE') !== '1') {
    session_out(403, ['error' => ['message' => 'Wrong origin.']]);
}
try {
    if ($method === 'GET') { session_out(200, ['access' => sh_gate_signed_in()]); }
    if ($method === 'DELETE') { sh_gate_set_cookie('', 0); session_out(200, ['access' => false]); }
    if ($method !== 'POST') { session_out(405, ['error' => ['message' => 'Use POST or DELETE.']]); }
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    $token = stripos($auth, 'bearer ') === 0 ? trim(substr($auth, 7)) : '';
    $user = $token !== '' ? sh_user_from_token($token) : null;
    if (!$user) { sh_gate_set_cookie('', 0); session_out(401, ['error' => ['message' => 'Please sign in.']]); }
    $eth = ($user['provider'] ?? '') === 'custom:eduid';
    $admin = false;
    if (!$eth) { try { $admin = sh_is_admin(sh_pdo(), $user); } catch (Throwable $e) { error_log('studyhub session admin check: ' . $e->getMessage()); } }
    if (!$eth && !$admin) {
        sh_gate_set_cookie('', 0);
        session_out(403, ['error' => ['code' => 'eduid', 'message' => 'StudyHub is for ETH students: please sign in with SWITCH edu-ID.']]);
    }
    sh_gate_set_cookie(sh_gate_make($user['id']), SH_GATE_DAYS * 86400);
    session_out(200, ['access' => true, 'days' => SH_GATE_DAYS]);
} catch (Throwable $e) {
    error_log('studyhub session: ' . $e->getMessage());
    session_out(500, ['error' => ['message' => 'Server error.']]);
}
