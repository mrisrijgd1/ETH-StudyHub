<?php
// Synthetic two-account catalogue tests. No production connections or user content.
declare(strict_types=1);
require_once __DIR__ . '/../../api/lib/query.php';
$pdo = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$pdo->sqliteCreateFunction('UTC_TIMESTAMP', fn($p = null) => gmdate('Y-m-d H:i:s'), -1);
$pdo->exec('CREATE TABLE my_items (user_id TEXT, `key` TEXT, content TEXT, source TEXT, updated_at TEXT, PRIMARY KEY (user_id,`key`))');
$pdo->exec('CREATE TABLE my_versions (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT, `key` TEXT, content TEXT, source TEXT, created_at TEXT)');
$pdo->exec('CREATE TABLE admins (user_id TEXT PRIMARY KEY)');
$a = ['id'=>'11111111-1111-4111-8111-111111111111']; $b = ['id'=>'22222222-2222-4222-8222-222222222222'];
$pdo->prepare('INSERT INTO admins (user_id) VALUES (?)')->execute([$b['id']]);
$n=0; $fail=0;
function ck(bool $ok, string $label): void { global $n,$fail; ++$n; if (!$ok) { ++$fail; echo "FAIL $label\n"; } }
function rejected(callable $fn): bool { try { $fn(); return false; } catch (ShError $e) { return true; } }
$make = fn($id,$type,$extra=[]) => array_merge(['id'=>$id,'type'=>$type,'name'=>'Synthetic item','on'=>true,'pages'=>['lesson-01']],$extra);
$items = ['items'=>[$make('n','note',['text'=>'A synthetic note']),$make('l','link',['url'=>'https://example.org/notes']),
    $make('k','kindle'),$make('p','page',['markdown'=>'# Example']),$make('d','deck',['cards'=>[['front'=>'Q','back'=>'A']]])]];
$put = fn($u,$v,$owner=null) => sh_run($pdo,$u,['t'=>'my_items','op'=>'upsert','v'=>['key'=>'addons','content'=>$v,'user_id'=>$owner ?? $u['id']]]);
$get = fn($u) => sh_run($pdo,$u,['t'=>'my_items','cols'=>'content','f'=>[['key','eq','addons']],'one'=>'maybe']);
$put($a,$items);
ck($get($a)['content']===$items,'all five types round trip');
ck($get($b)===null,'admin cannot read another owner');
ck(rejected(fn()=>sh_run($pdo,null,['t'=>'my_items','cols'=>'content'])),'guest rejected');
$put($b,['items'=>[]],$a['id']);
ck($get($a)['content']===$items && $get($b)['content']===['items'=>[]],'forged owner is overwritten');
$hist=sh_run($pdo,$a,['t'=>'my_versions','cols'=>'id','f'=>[['key','eq','addons']],'one'=>'single']);
ck(rejected(fn()=>sh_run($pdo,$b,['rpc'=>'my_restore_version','a'=>['p_id'=>$hist['id']]])),'cross-account restore refused');
foreach ([
    $make('x','code',['html'=>'synthetic']),
    $make('x','hosted',['url'=>'https://example.org']),
    $make('x','link',['url'=>'javascript:alert(1)']),
    $make('x','link',['url'=>'https://user:pass@example.org']),
    $make('x','note',['text'=>'test','html'=>'test']),
    $make('x','page',['markdown'=>str_repeat('x',20001)]),
    $make('x','deck',['cards'=>[['front'=>'Q']]]),
    $make('x','note',['text'=>'test','pages'=>['../private']])
] as $bad) { ck(rejected(fn()=>$put($a,['items'=>[$bad]])),'invalid catalogue item rejected'); }
ck(rejected(fn()=>$put($a,['items'=>[$items['items'][0],$items['items'][0]]])),'duplicate ID rejected');
ck(rejected(fn()=>sh_run($pdo,$a,['t'=>'my_items','op'=>'update','v'=>['content'=>['items'=>[$make('x','code')]]],'f'=>[['key','eq','addons']]])),'generic update also validates');
ck($get($a)['content']===$items,'invalid writes leave original intact');
$put($a,['items'=>[]]);
sh_run($pdo,$a,['rpc'=>'my_restore_version','a'=>['p_id'=>$hist['id']]]);
ck($get($a)['content']===$items,'owner restores original catalogue');
sh_run($pdo,$b,['t'=>'my_items','op'=>'delete','f'=>[['key','eq','addons'],['user_id','eq',$a['id']]]]);
ck($get($a)['content']===$items,'other account cannot delete');
echo "$n checks, $fail failed\n"; exit($fail ? 1 : 0);
