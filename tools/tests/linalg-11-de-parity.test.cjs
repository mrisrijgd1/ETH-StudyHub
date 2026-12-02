const test = require('node:test');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
test('lesson 11: actual German checker', () => {
  const result = execFileSync('python3', ['tools/check_page_de.py', 'linalg-11.html', 'de/linalg-11.html'], {cwd: path.join(__dirname, '../..'), encoding: 'utf8'});
  assert.match(result, /^OK/);
  console.log(result.trim());
});

const fs = require('node:fs');
const vm = require('node:vm');

test('lesson 11 explorer computes large rational products exactly in both languages', () => {
  for (const folder of ['', 'de/']) {
    const html = fs.readFileSync(path.join(__dirname, '../..', folder + 'linalg-11.html'), 'utf8');
    const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].find(m => m[1].includes("var ids=['a','b','c','d','x','y']"))[1];
    const elements = {};
    const values = ['99999/99991','99989/99971','99961/99929','99923/99907','99881/99877','99871/99859'];
    'abcdxy'.split('').forEach((k,i) => elements['lm-'+k] = {value:values[i],addEventListener(){}});
    for (const k of ['out','svg','r']) elements['lm-'+k] = {innerHTML:'',addEventListener(){}};
    vm.runInNewContext(script,{document:{getElementById:id=>elements[id]}},{timeout:3000});
    assert.ok(elements['lm-out'].innerHTML.includes('(199438456054682257424/99698276287210726523, 199209132871762802322/99572671961370115829)'));
    assert.ok(elements['lm-svg'].innerHTML.includes('<path'));
  }
});

test('lesson 11 explorer preserves kernel, image and distinct fibre geometry', () => {
  for (const folder of ['', 'de/']) {
    const html=fs.readFileSync(path.join(__dirname,'../..',folder+'linalg-11.html'),'utf8');
    const script=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes("var ids=['a','b','c','d','x','y']"))[1];
    const elements={}; 'abcdxy'.split('').forEach((k,i)=>elements['lm-'+k]={value:['1','2','2','4','1','1'][i],addEventListener(){}});
    for(const k of ['out','svg','r'])elements['lm-'+k]={innerHTML:'',addEventListener(){}};
    vm.runInNewContext(script,{document:{getElementById:id=>elements[id]}},{timeout:3000});
    const lines=[...elements['lm-svg'].innerHTML.matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)" style="stroke:(var\(--muted\)|currentColor|var\(--k-eps\))" stroke-width="(?:2|1.5|1)"[^>]*>/g)];
    const slope=m=>(+m[4]-+m[2])/(+m[3]-+m[1]);
    assert.ok(Math.abs(slope(lines[0])-.5)<.01 && Math.abs(slope(lines[1])-.5)<.01 && Math.abs(slope(lines[2])+2)<.01);
    assert.notEqual(lines[0][2],lines[1][2]);
    assert.match(elements['lm-out'].innerHTML,folder?/Kern/:/Kernel/);
  }
});
