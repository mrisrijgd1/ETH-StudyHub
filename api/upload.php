<?php
// Students' own documents for the Focus area (focus.html): private PDFs, one folder per student.
// Files live outside the website in <home>/studyhub-data/uploads/<hash of user id>/ on the Swiss hosting;
// only the student who uploaded a file can list, open or delete it. No public URL, no sharing.
//   GET    api/upload.php            -> {"files":[{id,name,subject,size,created}], "used":bytes, "limit":bytes}
//   GET    api/upload.php?f=<id>     -> the PDF
//   POST   api/upload.php            multipart: file=<pdf>, subject=analysis|physics|linalg|informatik, name=<title>
//   POST   api/upload.php?delete=<id>
//   GET    api/upload.php?check=<sha256>  -> {"duplicate": null | {kind:"own",id,name,subject} | {kind:"official",path}}
//   POST   api/upload.php?snap=1     raw JPEG/PNG body (picture of a highlighted passage) -> {"id"}
//   GET    api/upload.php?snap=<id>  -> the picture
//   POST   api/upload.php?snapkeep=1 JSON {"keep":[ids]} -> removes pictures no highlight uses (older than a day)
//   GET    api/upload.php?ink=<subject>/<doc>         -> {"pages":{"<page>":[strokes]}} handwriting of one document
//   POST   api/upload.php?ink=<subject>/<doc>&p=<page> JSON {"add":[strokes],"del":[ids]} -> {"n": strokes on that page}
// The same PDF is not stored twice: a file with the same SHA-256 as one of the student's own files or an
// official StudyHub file is refused (409, with "duplicate"). Other students' files are never compared.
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
function up_dup_fail(array $dup, string $msg): void {
    http_response_code(409);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => ['message' => $msg], 'duplicate' => $dup]);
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
    if ($method === 'GET' && isset($_GET['snap'])) {
        $file = up_snap_file($dir, (string)$_GET['snap']);
        if ($file === null) { up_fail(404, 'No such picture.'); }
        header('Content-Type: ' . (substr($file, -4) === '.png' ? 'image/png' : 'image/jpeg'));
        header('Content-Length: ' . filesize($file));
        readfile($file);
        exit;
    }
    if (isset($_GET['ink'])) {
        $key = (string)$_GET['ink'];
        try {
            if ($method === 'GET') { up_json(['pages' => (object)up_ink_get($dir, $key)]); }
            if ($method === 'POST') {
                $j = json_decode((string)file_get_contents('php://input', false, null, 0, 4 * 1024 * 1024), true);
                if (!is_array($j)) { up_fail(400, 'Missing changes.'); }
                $add = isset($j['add']) && is_array($j['add']) ? $j['add'] : [];
                $del = isset($j['del']) && is_array($j['del']) ? $j['del'] : [];
                up_json(['n' => up_ink_apply($dir, $key, (int)($_GET['p'] ?? 0), $add, $del)]);
            }
        } catch (UpError $e) { up_fail(400, $e->getMessage()); }
    }
    if ($method === 'GET' && isset($_GET['check'])) {
        up_json(['duplicate' => up_find_dup($dir, strtolower((string)$_GET['check']))]);
    }
    if ($method === 'POST' && isset($_GET['snap'])) {
        $bytes = (string)file_get_contents('php://input', false, null, 0, UP_SNAP_MAX + 1);
        try { up_json(['id' => up_snap_add($dir, $bytes)]); } catch (UpError $e) { up_fail(400, $e->getMessage()); }
    }
    if ($method === 'POST' && isset($_GET['snapkeep'])) {
        $j = json_decode((string)file_get_contents('php://input', false, null, 0, 200000), true);
        $keep = is_array($j) && isset($j['keep']) && is_array($j['keep']) ? $j['keep'] : null;
        if ($keep === null) { up_fail(400, 'Missing list.'); }
        up_json(['removed' => up_snap_keep($dir, $keep)]);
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
            if ($e->dup !== null) { up_dup_fail($e->dup, $e->getMessage()); }
            up_fail(400, $e->getMessage());
        }
        up_json(['file' => $rec]);
    }
    up_fail(405, 'Method not allowed.');
} catch (Throwable $e) {
    error_log('studyhub upload: ' . $e->getMessage());
    up_fail(500, 'Server error.');
}
