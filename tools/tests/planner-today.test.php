<?php
// php tools/tests/planner-today.test.php — what_to_do_today takes today's blocks from the study planner.
declare(strict_types=1);
require __DIR__ . '/../../api/lib/planner_today.php';
$plan = ['days' => [
    ['date' => '2026-12-01', 'sessions' => [['from' => '09:00', 'to' => '10:30', 'min' => 90, 'title' => 'Analysis I: Sequences'], ['bad' => 1]]],
    ['date' => '2026-12-02', 'sessions' => [['title' => 'Physics I: Energy', 'min' => 60]]],
]];
function ok(bool $c, string $m): void { if (!$c) { fwrite(STDERR, "FAIL: $m\n"); exit(1); } }
$t = planner_today_tasks($plan, '2026-12-01');
ok(count($t) === 1 && $t[0]['do'] === 'Analysis I: Sequences (09:00-10:30)' && $t[0]['minutes'] === 90 && $t[0]['score'] === 9, 'today blocks');
ok(planner_today_tasks($plan, '2026-12-03') === [], 'no day, no tasks');
ok(planner_today_tasks(null, '2026-12-01') === [] && planner_today_tasks(['days' => 'x'], '2026-12-01') === [], 'no plan, no tasks');
echo "planner-today: ok\n";
