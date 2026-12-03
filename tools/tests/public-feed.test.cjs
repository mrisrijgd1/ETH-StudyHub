// Synthetic fixture only: no production, personal files, or private library.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const {spawnSync} = require('node:child_process');
const builder = path.join(__dirname, '../build_feed.py');
const run = (cmd,args) => spawnSync(cmd,args,{encoding:'utf8'});
const html = (lang,title,canonical,extra='') => `<html lang="${lang}"><head><title>${title}</title>${canonical ? `<link rel="canonical" href="https://study-hub.ch/${canonical}">` : ''}${extra}</head><body>DO NOT EXPORT BODY</body></html>`;
test('public projection: deterministic, tracked routes only, no bodies/private/account data',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'sh-feed-'));
  try {
    function put(p,s){const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s);}
    assert.equal(run('git',['-C',root,'init','-q']).status,0);
    put('lesson-01.html',html('en','Original &amp; title','lesson-01.html'));
    put('de/lesson-01.html',html('de','Deutscher Titel','de/lesson-01.html'));
    put('phys-02.html',html('en','Do not index','phys-02.html','<meta name="robots" content="noindex">'));
    put('de/phys-02.html',html('de','Redirect','de/phys-02.html','<meta http-equiv="refresh" content="0;url=/phys-02.html">'));
    put('chemie/index.html',html('de','Chemie',null));
    for(const f of ['account.html','my.html','docs.html','script.html','private/lesson-01.html','api/lesson-01.html','connector/lesson-01.html'])put(f,'DO NOT EXPORT PRIVATE');
    assert.equal(run('git',['-C',root,'add','.']).status,0);
    put('lesson-99.html',html('en','Untracked','lesson-99.html'));
    const out=path.join(root,'out'), out2=path.join(root,'out2');
    for(const dest of [out,out2]) {const p=run('python3',[builder,'--root',root,'--out',dest]);assert.equal(p.status,0,p.stderr);}
    const raw=fs.readFileSync(path.join(out,'index.json'),'utf8'), index=JSON.parse(raw);
    assert.equal(index.items.length,3);assert.equal(index.content_scope,'public-metadata');
    assert.equal(index.items.find(x=>x.id==='en/lesson-01').title,'Original & title');
    for(const x of index.items){const s=fs.readFileSync(path.join(out,x.feed),'utf8');assert.ok(!s.includes('DO NOT EXPORT'));assert.deepEqual(JSON.parse(s),Object.fromEntries(Object.entries(x).filter(([k])=>k!=='feed')));}
    assert.ok(!/DO NOT EXPORT|Untracked|Redirect|Do not index/.test(raw));assert.equal(raw,fs.readFileSync(path.join(out2,'index.json'),'utf8'));
    assert.notEqual(run('python3',[builder,'--root',root,'--out',out]).status,0,'must refuse overwrite');
    fs.symlinkSync(path.join(root,'account.html'),path.join(root,'lesson-02.html'));assert.equal(run('git',['-C',root,'add','lesson-02.html']).status,0);
    assert.notEqual(run('python3',[builder,'--root',root,'--out',path.join(root,'out3')]).status,0,'must reject symlink');
  } finally {fs.rmSync(root,{recursive:true,force:true});}
});
