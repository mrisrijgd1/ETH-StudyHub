<?php
// Synthetic documents only; no database, private PDFs or network needed.
require __DIR__ . '/../../api/lib/mcp_content.php';
function check_dedupe(bool $ok, string $label): void {
    if (!$ok) { fwrite(STDERR, "FAIL: $label\n"); exit(1); }
    echo "PASS: $label\n";
}
$exam = ['id'=>'inf-hs25', 'subject'=>'informatik', 'type'=>'exam', 'sha256'=>str_repeat('a', 64), 'title'=>'Exam', 'pages'=>1, 'page_text'=>['question'], 'solution_doc'=>'inf-hs25-sol'];
$sol = ['id'=>'inf-hs25-sol', 'subject'=>'informatik', 'type'=>'exam', 'sha256'=>str_repeat('b', 64), 'title'=>'Solutions', 'pages'=>1, 'page_text'=>['answer'], 'solution_of'=>'inf-hs25'];
$c = ['docs'=>[$exam,$sol], 'chunks'=>[], 'pdfs'=>['inf-hs25'=>$exam,'inf-hs25-sol'=>$sol], 'scripts'=>[]];
$lib = ['docs'=>[
    array_replace($exam, ['id'=>'lib-inf-old']),
    array_replace($exam, ['id'=>'lib-inf-old2']),
    array_replace($sol, ['id'=>'lib-inf-sol','type'=>'solution','solution_of'=>null]),
    array_replace($exam, ['id'=>'lib-unique','sha256'=>str_repeat('c',64)]),
    array_replace($exam, ['id'=>'lib-unhashed','sha256'=>null]),
    array_replace($exam, ['id'=>'lib-other','subject'=>'physics']),
    array_replace($exam, ['id'=>'lib-wrong-role','type'=>'solution']),
], 'chunks'=>[['doc'=>'lib-inf-old'],['doc'=>'lib-inf-sol'],['doc'=>'lib-unique']]];
mcp_merge_library($c,$lib);
check_dedupe(count($c['docs']) === 6, 'only matching duplicates removed from discovery');
check_dedupe(array_column($c['chunks'],'doc') === ['lib-unique'], 'duplicate search chunks removed');
check_dedupe($c['pdfs']['lib-inf-old']['duplicate_of'] === 'inf-hs25', 'legacy exam ID retained');
check_dedupe($c['pdfs']['lib-inf-sol']['solution_of'] === 'inf-hs25', 'solution alias inherits canonical lock');
check_dedupe(mcp_exam_ids($c,'lib-inf-sol') === ['inf-hs25','lib-inf-old','lib-inf-old2'], 'historical attempts and mocks remain eligible');
check_dedupe(mcp_exam_ids($c,'lib-inf-old') === mcp_exam_ids($c,'inf-hs25-sol'), 'canonical and alias IDs resolve consistently');
check_dedupe(isset(mcp_read($c,'lib-inf-sol@1',null,fn()=>false)['error']), 'solution text remains locked');
check_dedupe(isset(mcp_page_image($c,'lib-inf-sol',1,fn()=>false)['error']), 'solution image remains locked');
check_dedupe(str_contains(mcp_read($c,'lib-inf-old@1',null,fn()=>false)['text'],'question'), 'legacy exam readable');
check_dedupe(str_contains(mcp_read($c,'lib-inf-sol@1',null,fn()=>true)['text'],'answer'), 'unlocked solution alias readable');
$hidden = mcp_hide_official($c);
check_dedupe(isset($hidden['_hidden']['lib-inf-old']) && isset($hidden['_hidden']['lib-inf-sol']) && !$hidden['pdfs'], 'non-edu-ID users cannot read aliases');
check_dedupe(count(mcp_related_official($c,'HS25','informatik')) === 1, 'related official results exclude aliases and solutions');
