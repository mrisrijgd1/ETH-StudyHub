<?php
// Today's blocks from the student's study planner (my_items key planner_plan, made by planner/engine.js),
// so the AI's what_to_do_today follows the same plan as plan.html (Mridul 1 Dec: one plan, not three).
declare(strict_types=1);

function planner_today_tasks($plan, string $date): array {
    if (!is_array($plan) || !is_array($plan['days'] ?? null)) { return []; }
    foreach ($plan['days'] as $day) {
        if (!is_array($day) || ($day['date'] ?? null) !== $date) { continue; }
        $out = [];
        foreach (is_array($day['sessions'] ?? null) ? $day['sessions'] : [] as $s) {
            if (!is_array($s) || !is_string($s['title'] ?? null)) { continue; }
            $when = (is_string($s['from'] ?? null) && is_string($s['to'] ?? null)) ? " ({$s['from']}-{$s['to']})" : '';
            $out[] = ['why' => 'your study planner (plan.html) has this today', 'do' => $s['title'] . $when, 'minutes' => max(1, (int)($s['min'] ?? 60)), 'score' => 9];
        }
        return $out;
    }
    return [];
}
