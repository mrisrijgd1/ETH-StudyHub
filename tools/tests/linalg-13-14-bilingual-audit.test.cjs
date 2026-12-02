const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..');
const large=['9999/9973','9967/9949','9941/9929','9923/9907','9901/9887','9883/9871','9859/9857','9851/9839'];
const specs={
13:{prefix:'cb',keys:['a11','a12','a21','a22','b11','b12','b21','b22'],cases:[
[large,['83969174159052701510589163151/28141795889030700353164469964','✓']],
[['2','1','1','2','1','1','1','-1'],['(3, 0 ; 0, 1)']],
[['2','0','0','3','1','2','2','4'],['Not a basis','Keine Basis']],
[['1/0','0','0','1','1','0','0','1'],['Please type numbers','Bitte gib Zahlen ein']]]},
14:{prefix:'dm',keys:['a11','a12','a21','a22','p','q'],cases:[
[large.slice(0,6),['19390360831007794/9664002103344109','19297066647353066/9619384400198711']],
[['1','2','2','4','2','-1'],['T*ψ = 0']],
[['0','0','0','0','3','1'],['2 − 0 = 2']],
[['1','0','0','1','0','0'],['everywhere','überall']],
[['1/0','0','0','1','1','0'],['Please type numbers','Bitte gib Zahlen ein']]]}};
for(const [n,{prefix,keys,cases}] of Object.entries(specs)){
 const load=lang=>fs.readFileSync(path.join(root,lang==='de'?'de':'', 'linalg-'+n+'.html'),'utf8');
 const math=s=>[...s.matchAll(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g)].map(m=>m[0]);
 test('L'+n+' exact bilingual math and structure',()=>{const en=load('en'),de=load('de');assert.deepEqual(math(en),math(de));for(const p of ['\\$','<details','<h2','<h3','<table','<svg','<script','\\sid="'])assert.equal((en.match(new RegExp(p,'g'))||[]).length,(de.match(new RegExp(p,'g'))||[]).length,p);assert.match(de,/<html lang="de"/);assert.doesNotMatch(de.replace(/<[^>]+>|\$[^$]*\$/g,''),/ß|«/);});
 for(const lang of ['en','de'])test('L'+n+' '+lang+' exact rational explorer',()=>{
 const html=load(lang),code=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes("var R=document.getElementById('"+prefix+"-r')"))[1];
 for(const [values,expected] of cases){const e={};keys.forEach((k,i)=>e[prefix+'-'+k]={value:values[i],addEventListener(){}});for(const k of ['out','svg','r'])e[prefix+'-'+k]={innerHTML:'',addEventListener(){}};vm.runInNewContext(code,{document:{documentElement:{lang},getElementById:id=>e[id]}});const output=e[prefix+'-out'].innerHTML+' '+e[prefix+'-svg'].innerHTML;
 if(expected[0]==='Not a basis'||expected[0]==='Please type numbers'||expected[0]==='everywhere')assert.ok(output.includes(expected[lang==='en'?0:1]),output);else for(const x of expected)assert.ok(output.includes(x),output);
 }
 });
}
