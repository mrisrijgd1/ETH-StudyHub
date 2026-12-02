const test = require('node:test');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
test('lesson 12: actual German checker', () => {
  const result = execFileSync('python3', ['tools/check_page_de.py', 'linalg-12.html', 'de/linalg-12.html'], {cwd: path.join(__dirname, '../..'), encoding: 'utf8'});
  assert.match(result, /^OK/);
  console.log(result.trim());
});

const fs = require('node:fs');
const vm = require('node:vm');

test('lesson 12 explorer interpolates large rational coordinates exactly in both languages', () => {
  for (const folder of ['', 'de/']) {
    const html = fs.readFileSync(path.join(__dirname, '../..', folder + 'linalg-12.html'), 'utf8');
    const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].find(m => m[1].includes("var N=document.getElementById('lg-n')"))[1];
    const elements = {'lg-n':{value:'4',addEventListener(){}},'lg-r':{addEventListener(){}},'lg-out':{innerHTML:''},'lg-svg':{innerHTML:''}};
    const points=['9973/9979','9967/9965','9949/9941','9929/9923'];
    points.forEach((t,i)=>{
      elements['lg-t'+i]={value:t,addEventListener(){}};
      elements['lg-y'+i]={value:String(i+1),addEventListener(){}};
      elements['lg-l'+i]={style:{}};
    });
    vm.runInNewContext(script,{document:{getElementById:id=>elements[id]}},{timeout:3000});
    points.forEach((t,i)=>assert.ok(elements['lg-out'].innerHTML.includes('p('+t+') = '+(i+1))));
    assert.equal((elements['lg-svg'].innerHTML.match(/<circle /g)||[]).length,4);
  }
});

test('lesson 12 explorer evaluates the known quadratic and rejects repeated nodes in both languages', () => {
  for(const folder of ['', 'de/']) {
    const html=fs.readFileSync(path.join(__dirname,'../..',folder+'linalg-12.html'),'utf8');
    const script=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes("var N=document.getElementById('lg-n')"))[1];
    const e={'lg-n':{value:'3',addEventListener(){}},'lg-r':{addEventListener(){}},'lg-out':{innerHTML:''},'lg-svg':{innerHTML:''}};
    for(let i=0;i<4;i++){e['lg-t'+i]={value:String(i),addEventListener(){}};e['lg-y'+i]={value:String(i*i+i+1),addEventListener(){}};e['lg-l'+i]={style:{}};}
    const run=()=>vm.runInNewContext(script,{document:{getElementById:id=>e[id]}},{timeout:3000});
    run();assert.match(e['lg-out'].innerHTML,/x² \+ x \+ 1/);assert.match(e['lg-out'].innerHTML,folder?/Lagrange-Polynome/:/Lagrange polynomials/);
    e['lg-t1'].value='0';run();assert.match(e['lg-out'].innerHTML,folder?/dasselbe t/:/same t/);assert.equal(e['lg-svg'].innerHTML,'');
  }
});
