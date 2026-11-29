<?php
// Students' own documents for the Focus area (focus.html): private PDFs, one folder per student.
// Files live outside the website in <home>/studyhub-data/uploads/<hash of user id>/ on the Swiss hosting;
// only the student who uploaded a file can list, open or delete it. No public URL, no sharing.
//   GET    api/upload.php            -> {"files":[{id,name,subject,size,created}], "used":bytes, "limit":bytes}
//   GET    api/upload.php?f=<id>     -> the PDF
//   POST   api/upload.php            multipart: file=<pdf>, subject=analysis|physics|linalg|informatik, name=<title>
//   POST   api/upload.php?delete=<id>
// Every call needs "Authorization: Bearer <login token>" (any StudyHub login).
declare(strict_types=1);
ini_set('display_errors', '0');
require_once __DIR__ . '/lib/shdb.php';
require_once __DIR__ . '/lib/upload-lib.php';

header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');

function up_fail(int $code, string $msg): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => ['message' => $msg]]);
    exit;
}
function up_json($v): void {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($v);
    exit;
}

try {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    $token = stripos($auth, 'bearer ') === 0 ? trim(substr($auth, 7)) : '';
    $user = $token !== '' ? sh_user_from_token($token) : null;
    if (!$user || empty($user['id'])) { up_fail(401, 'Please sign in to use your own documents.'); }
    $dir = up_dir((string)$user['id']);
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET' && isset($_GET['f'])) {
        $file = up_file($dir, (string)$_GET['f']);
        if ($file === null) { up_fail(404, 'No such file.'); }
        header('Content-Type: application/pdf');
        header('Content-Disposition: inline; filename="document.pdf"');
        header('Content-Length: ' . filesize($file));
        readfile($file);
        exit;
    }
    if ($method === 'GET') {
        $idx = up_index($dir);
        up_json(['files' => array_values($idx), 'used' => up_used($idx), 'limit' => UP_TOTAL, 'max_file' => UP_MAX_FILE, 'max_count' => UP_MAX_COUNT]);
    }
    if ($method === 'POST' && isset($_GET['delete'])) {
        $ok = up_delete($dir, (string)$_GET['delete']);
        if (!$ok) { up_fail(404, 'No such file.'); }
        up_json(['ok' => true]);
    }
    if ($method === 'POST') {
        $f = $_FILES['file'] ?? null;
        if (!$f || !is_array($f) || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            $err = $f['error'] ?? UPLOAD_ERR_NO_FILE;
            up_fail(400, ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) ? 'The file is too large.' : 'No file arrived.');
        }
        if (!is_uploaded_file((string)$f['tmp_name'])) { up_fail(400, 'No file arrived.'); }
        try {
            $rec = up_add($dir, (string)$f['tmp_name'], (int)$f['size'], (string)($_POST['name'] ?? ($f['name'] ?? '')), (string)($_POST['subject'] ?? ''));
        } catch (UpError $e) {
            up_fail(400, $e->getMessage());
        }
        up_json(['file' => $rec]);
    }
    up_fail(405, 'Method not allowed.');
} catch (Throwable $e) {
    error_log('studyhub upload: ' . $e->getMessage());
    up_fail(500, 'Server error.');
}
