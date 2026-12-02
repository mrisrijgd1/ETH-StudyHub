<?php
// Tests the HTTP guard and safe failure reporting without a real DB or SMTP credentials.
declare(strict_types=1);
$root = realpath(__DIR__ . '/../..');
$home = sys_get_temp_dir() . '/studyhub-cron-guard-' . bin2hex(random_bytes(8));
mkdir($home, 0700);
$env = array_merge(getenv(), ['SH_HOME' => $home]);
$fail = 0;
function check(bool $ok, string $label): void {
    global $fail;
    echo ($ok ? 'OK: ' : 'FAIL: ') . $label . "\n";
    if (!$ok) { ++$fail; }
}
$socket = stream_socket_server('tcp://127.0.0.1:0', $errno, $errstr);
if (!$socket) { throw new RuntimeException('Cannot allocate local test port'); }
$address = stream_socket_get_name($socket, false);
fclose($socket);
$null = ['file', '/dev/null', 'w'];
$server = proc_open([PHP_BINARY, '-S', $address, '-t', $root], [0 => ['pipe', 'r'], 1 => $null, 2 => $null], $pipes, $root, $env);
if (!is_resource($server)) { throw new RuntimeException('Cannot start local PHP server'); }
fclose($pipes[0]);
try {
    for ($i = 0; $i < 50; ++$i) {
        $conn = @stream_socket_client('tcp://' . $address, $errno, $errstr, 0.1);
        if ($conn) { fclose($conn); break; }
        usleep(100000);
    }
    foreach (['GET', 'POST'] as $method) {
        $ctx = stream_context_create(['http' => ['method' => $method, 'ignore_errors' => true, 'timeout' => 5]]);
        $body = @file_get_contents('http://' . $address . '/api/cron.php', false, $ctx);
        check($body === '' && preg_match('~^HTTP/\S+ 404\b~', $http_response_header[0] ?? '') === 1, "HTTP $method blocked");
    }
    check(!is_dir($home . '/studyhub-data'), 'HTTP requests did not initialise data directory');
    $job = proc_open([PHP_BINARY, $root . '/api/cron.php'], [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $io, $root, $env);
    if (!is_resource($job)) { throw new RuntimeException('Cannot start CLI job'); }
    fclose($io[0]); $out = stream_get_contents($io[1]); fclose($io[1]);
    $err = stream_get_contents($io[2]); fclose($io[2]);
    check(proc_close($job) !== 0, 'missing DB configuration returns failure');
    check(str_contains($err, 'failed during initialisation') && str_contains($err, 'Failure alert not sent'), 'safe failure and missing mail configuration reported');
    check(!str_contains($out . $err, 'db-config.php') && !str_contains($out . $err, 'Stack trace'), 'no configuration or exception detail printed');
} finally {
    proc_terminate($server); proc_close($server);
    if (is_dir($home . '/studyhub-data')) { rmdir($home . '/studyhub-data'); }
    rmdir($home);
}
exit($fail ? 1 : 0);
