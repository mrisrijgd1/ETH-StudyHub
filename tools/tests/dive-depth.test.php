<?php
// php tools/tests/dive-depth.test.php  — Exam Dive leaderboard: the server only takes runs whose depth matches the
// number of correct answers (same rule as dive/game.js), and a saved run cannot be changed afterwards.
declare(strict_types=1);
require __DIR__ . '/db-harness.inc';
$h = harness();
require __DIR__ . '/../../api/lib/query.php';
$pdo = sh_pdo();
$fail = 0; $n = 0;
function ok($c, $m) { global $fail, $n; $n++; if (!$c) { $fail++; echo "FAIL: $m\n"; } }
$me = ['id' => '66666666-6666-4666-8666-666666666666'];
$try = function (array $q) use ($pdo, $me): ?string { try { sh_run($pdo, $me, $q); return null; } catch (ShError $e) { return $e->getMessage(); } };
$run = fn(int $depth, int $answers) => ['t' => 'dive_runs', 'op' => 'insert', 'v' => ['subject' => 'analysis', 'timer' => 60, 'depth' => $depth, 'answers' => $answers]];

// the PHP table must be the game's own rule
exec('node --input-type=module -e ' . escapeshellarg("import('" . realpath(__DIR__ . '/../../dive/game.js') . "').then(g => console.log(JSON.stringify([...Array(25).keys()].map(n => g.depthAfterAnswers(n)))))"), $o, $rc);
ok($rc === 0 && json_decode(implode('', $o), true) === SH_DIVE_DEPTHS, 'SH_DIVE_DEPTHS matches dive/game.js depthAfterAnswers');

ok($try($run(400, 3)) === null, 'honest run (3 answers, 400 m) is saved');
ok($try($run(11000, 24)) === null, 'perfect run (24 answers, 11000 m) is saved');
ok($try($run(11000, 3)) === 'Bad depth.', 'claiming 11000 m with 3 answers is refused');
ok($try($run(450, 3)) === 'Bad depth.', 'a depth between steps is refused');
ok($try(['t' => 'dive_runs', 'op' => 'insert', 'v' => ['subject' => 'analysis', 'timer' => 60, 'depth' => 400]]) === 'Bad depth.', 'a run without answers is refused');
$id = (int)$pdo->query('SELECT MIN(id) FROM dive_runs')->fetchColumn();
ok($try(['t' => 'dive_runs', 'op' => 'update', 'v' => ['depth' => 11000, 'answers' => 24], 'f' => [['id', 'eq', $id]]]) === 'Not allowed.', 'a saved run cannot be updated');
ok($try(['t' => 'dive_runs', 'op' => 'upsert', 'v' => ['id' => $id, 'subject' => 'analysis', 'timer' => 60, 'depth' => 11000, 'answers' => 24]]) === 'Not allowed.', 'nor overwritten by upsert');
ok((int)$pdo->query('SELECT COUNT(*) FROM dive_runs')->fetchColumn() === 2, 'only the two honest runs are stored');

echo ($fail ? "$fail of $n failed\n" : "all $n dive depth checks passed\n");
exit($fail ? 1 : 0);
