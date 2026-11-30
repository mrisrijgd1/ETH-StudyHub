<?php
// Shared by the server tests (connector, feedback, cron): starts a throw-away MariaDB (the same database as the live
// server) in a temp folder, and makes SH_HOME point at it with a db-config.php. Needs mariadbd (CI installs it).
// A test file does:  require __DIR__ . '/db-harness.inc';  $h = harness();  ... $h['pdo'], $h['home'] ...  (cleanup runs at exit)
declare(strict_types=1);
function harness(): array {
    $bin = null;
    foreach (['/usr/sbin/mariadbd', '/usr/sbin/mysqld', '/usr/bin/mariadbd', '/usr/bin/mysqld'] as $b) { if (is_file($b)) { $bin = $b; break; } }
    if (!$bin) {
        if (getenv('CI')) { fwrite(STDERR, "FAIL: mariadbd is not installed on this CI runner\n"); exit(1); }   // never skip silently in CI
        fwrite(STDERR, "SKIP: no mariadbd installed\n"); exit(0);
    }
    $home = sys_get_temp_dir() . '/sh-srv-test-' . bin2hex(random_bytes(4));
    $db = $home . '/mysql'; $run = $home . '/run';
    mkdir($home . '/studyhub-data', 0700, true); mkdir($run, 0777, true);
    $install = is_file('/usr/bin/mariadb-install-db') ? '/usr/bin/mariadb-install-db' : '/usr/bin/mysql_install_db';
    $u = posix_getpwuid(posix_geteuid())['name'];
    exec(escapeshellarg($install) . ' --no-defaults --auth-root-authentication-method=normal --user=' . escapeshellarg($u) . ' --datadir=' . escapeshellarg($db) . ' >/dev/null 2>&1', $o, $rc);
    if ($rc !== 0) { fwrite(STDERR, "mariadb-install-db failed\n"); exit(1); }
    $sock = $run . '/m.sock'; $port = 33000 + random_int(0, 999);
    $srv = proc_open([$bin, '--no-defaults', '--user=' . $u, '--datadir=' . $db, '--socket=' . $sock, '--bind-address=127.0.0.1', '--port=' . $port, '--pid-file=' . $run . '/m.pid'],
        [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
    for ($i = 0; $i < 100; $i++) { if (@fsockopen("127.0.0.1", $port)) { break; } usleep(200000); }
    $pdo = new PDO('mysql:host=127.0.0.1;port=' . $port, 'root', '', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $pdo->exec('CREATE DATABASE studyhub');
    file_put_contents($home . '/studyhub-data/db-config.php', "<?php return ['host' => '127.0.0.1;port=$port', 'name' => 'studyhub', 'user' => 'root', 'pass' => ''];");
    putenv('SH_HOME=' . $home);
    register_shutdown_function(function () use ($srv, $home) {
        proc_terminate($srv); proc_close($srv);
        exec('rm -rf ' . escapeshellarg($home));
    });
    return ['home' => $home, 'sock' => $sock, 'pdo' => $pdo];
}
