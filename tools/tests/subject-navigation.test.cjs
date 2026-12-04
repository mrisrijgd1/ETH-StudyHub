const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..','..');
const src = fs.readFileSync(path.join(root,'assets/studyhub.js'),'utf8');
const fcAppPath = 'FlashcardsAnalysis_designspace/Analysis_Lerplatform/';
const routing = src.slice(src.indexOf('// BEGIN SUBJECT ROUTING'),src.indexOf('// END SUBJECT ROUTING'));
const {resolveStudySubject,subjectDestinations} = new Function('fcAppPath',routing+';return {resolveStudySubject,subjectDestinations}')(fcAppPath);
const translated = new Set(fs.readdirSync(path.join(root,'de')).filter(n=>n.endsWith('.html')));
const subjects = ['analysis','linalg','physics','informatik','chemie'];
for(const subject of subjects) for(const de of [false,true]) {
  test(subject+' '+(de?'DE':'EN')+' all intentions resolve to the same subject and existing destination',()=>{
    for(const [intent,href] of Object.entries(subjectDestinations(subject,de,translated))){
      const u = new URL(href,'https://example.invalid/');
      const rel = u.pathname.slice(1);
      assert.equal(resolveStudySubject(rel,u.hash,u.search),subject,intent+': '+href);
      assert.ok(fs.existsSync(path.join(root,rel.endsWith('/')?rel+'index.html':rel)),href);
      if(intent==='practice'&&subject!=='chemie'){
        const html=fs.readFileSync(path.join(root,rel),'utf8');
        assert.ok(html.includes('id="'+subject+'"'),href);
      }
    }
  });
}
test('no fabricated subject for general pages and unknown paths',()=>{
  for(const [p,h,q] of [['index.html','',''],['de/practice.html','#all',''],['mock.html','','?s=chemie'],['mock.html','','?s=unknown'],[fcAppPath+'index.html','',''],[fcAppPath+'constructor/index.html','','']]){
    assert.equal(resolveStudySubject(p,h,q),null,p);
  }
});
test('legacy cards, language and login-return context',()=>{
  assert.equal(resolveStudySubject('flashcards.html','#i1-14','?lang=de'),'informatik');
  assert.equal(resolveStudySubject('flashcards.html','#access_token=fake','','#p1-16'),'physics');
  assert.equal(resolveStudySubject('de/practice.html','#chemie',''),'chemie');
  assert.equal(resolveStudySubject('de/skipped.html','#linalg',''),'linalg');
  assert.equal(resolveStudySubject(fcAppPath+'physik/index.html','','?lang=de'),'physics');
  assert.equal(resolveStudySubject('de/linalg-11.html','',''),'linalg');
});
test('missing German translation keeps a same-subject fallback with explicit language',()=>{
  const d=subjectDestinations('physics',true,new Set());
  assert.equal(d.learn,'physics.html?lang=de');
  assert.equal(d.practice,'practice.html?lang=de#physics');
  assert.equal(d.exams,'mock.html?lang=de&s=physics');
  assert.equal(subjectDestinations('constructor',false,translated).learn,null);
});
