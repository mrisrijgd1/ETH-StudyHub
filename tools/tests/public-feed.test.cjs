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

test('de/linalg.html regression: multi-line raw-text head completes; body metadata ignored',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'sh-feed-linalg-'));
  try {
    assert.equal(run('git',['-C',root,'init','-q']).status,0);
    fs.mkdirSync(path.join(root,'de'));
    // Synthetic analogue of the actual hub: inline appearance script, MathJax
    // script, sizeable multi-line style, then the canonical and head boundary.
    const prefix='<!doctype html>\n<html lang="de">\n<head>\n'+
      '<script defer src="../assets/account.js"></script>\n'+
      '<script>(function(){var x="</not-a-script>";if(1<2){return x;}})();</script>\n'+
      '<title>Lineare Algebra I</title>\n'+
      '<script>\nwindow.MathJax = {tex: {inlineMath: [["$","$"]]}};\n</script>\n'+
      '<style>\n'+'.sample { color: inherit; }\n'.repeat(700)+'</style>\n'+
      '<link rel="canonical" href="https://study-hub.ch/de/linalg.html">\n';
    fs.writeFileSync(path.join(root,'de/linalg.html'),prefix+'</head>\n<body><title>NOT HEAD</title><meta name="robots" content="noindex">PRIVATE BODY MARKER</body>');
    // Exclusion metadata after scripts/styles must still be read.
    fs.writeFileSync(path.join(root,'de/linalg-01.html'),prefix.replace('de/linalg.html','de/linalg-01.html')+'<meta name="robots" content="noindex">\n</head><body>EXCLUDED</body>');
    assert.equal(run('git',['-C',root,'add','.']).status,0);
    const out=path.join(root,'out'), result=run('python3',[builder,'--root',root,'--out',out]);
    assert.equal(result.status,0,result.stderr);
    assert.match(result.stdout,/linear-algebra: en=0 de=1/);
    const raw=fs.readFileSync(path.join(out,'index.json'),'utf8'), idx=JSON.parse(raw);
    assert.equal(idx.items.length,1);
    assert.equal(idx.items[0].id,'de/linalg');
    assert.equal(idx.items[0].title,'Lineare Algebra I');
    assert.equal(idx.items[0].url,'https://study-hub.ch/de/linalg.html');
    assert.ok(!/NOT HEAD|PRIVATE BODY MARKER|EXCLUDED/.test(raw));
    // A malformed, unclosed head still fails closed.
    fs.writeFileSync(path.join(root,'de/linalg.html'),prefix+'<script>unterminated');
    assert.notEqual(run('python3',[builder,'--root',root,'--out',path.join(root,'bad')]).status,0);
  } finally {fs.rmSync(root,{recursive:true,force:true});}
});
test('full repository checkout: generate every public metadata record and report actual totals',()=>{
  const root=path.resolve(__dirname,'../..'), tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sh-feed-full-'));
  try {
    const out=path.join(tmp,'out'), result=run('python3',[builder,'--root',root,'--out',out]);
    assert.equal(result.status,0,result.stderr);
    const index=JSON.parse(fs.readFileSync(path.join(out,'index.json'),'utf8'));
    const hub=index.items.find(x=>x.id==='de/linalg');
    assert.ok(hub,'real de/linalg.html must be included, not silently skipped');
    assert.equal(hub.url,'https://study-hub.ch/de/linalg.html');
    assert.equal(hub.language,'de');
    assert.equal(hub.course,'linear-algebra');
    const counts={};
    for(const x of index.items){
      assert.deepEqual(Object.keys(x).sort(),['content_scope','course','feed','id','language','schema_version','summary','title','url'].sort());
      assert.equal(x.content_scope,'public-metadata');
      assert.match(x.url,/^https:\/\/study-hub\.ch\/(?:de\/)?[a-z0-9-]+\.html$|^https:\/\/study-hub\.ch\/chemie\/index\.html$/);
      assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out,x.feed),'utf8')),Object.fromEntries(Object.entries(x).filter(([k])=>k!=='feed')));
      const c=counts[x.course]??={en:0,de:0};c[x.language]++;
    }
    assert.equal(new Set(index.items.map(x=>x.id)).size,index.items.length);
    assert.match(result.stdout,new RegExp('^'+index.items.length+' public metadata records generated\\.', 'm'));
    for(const [course,c] of Object.entries(counts))assert.ok(result.stdout.includes(`${course}: en=${c.en} de=${c.de}`));
    const commit=run('git',['-C',root,'rev-parse','HEAD']);
    assert.equal(commit.status,0,commit.stderr);
    console.log('Full checkout '+commit.stdout.trim()+'\n'+result.stdout.trim());
  } finally {fs.rmSync(tmp,{recursive:true,force:true});}
});
