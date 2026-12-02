'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), os=require('node:os'),path=require('node:path');
const {inspect,compare,freshness}=require('../bilingual-content.cjs');
const {blob,audit,recordSource}=require('../check_bilingual.cjs');
const page='lesson-01.html';
const wrap=(lang,s)=>'<html lang="'+lang+'"><main>'+s+'</main></html>';
const en=wrap('en','<h2 id="glossary">Glossary</h2><table><tr><th>English</th><th>Deutsch</th></tr><tr><td>vector</td><td>Vektor</td></tr></table><h2 id="s1">Theory</h2><p>This is an English sentence with many words. $$x=1$$</p><pre data-run="1"><code><span>x</span>&lt;2</code></pre><a href="lesson-02.html#p">next</a><h3 id="ex-1">Exercise 1 (2 points)</h3><details><summary>Solution</summary><p>We get $x=1$.</p></details>');
const de=wrap('de','<h2 id="glossary">Glossar</h2><table><tr><th>Deutsch</th><th>English</th></tr><tr><td>Vektor</td><td>vector</td></tr></table><h2 id="s1">Theorie</h2><p>Das ist ein deutscher Satz mit vielen Wörtern. $$x=1$$</p><pre data-run="1"><code><span>x</span>&lt;2</code></pre><a href="../lesson-02.html#p">weiter</a><h3 id="ex-1">Aufgabe 1 (2 Punkte)</h3><details><summary>Lösung</summary><p>Wir erhalten $x=1$.</p></details>');
const check=d=>compare(inspect(en,page),inspect(d,'de/'+page));
test('equivalent pair, reversed glossary and relative links',()=>assert.deepEqual(check(de),[]));
for(const [from,to,code] of [
  ['$$x=1$$','$$x=2$$','FORMULA'],['&lt;2','&lt;3','CODE'],['data-run="1"','data-run="0"','CODE'],
  ['#p','#q','LINK'],['Lösung','Hinweis','FOLD_OR_SOLUTION'],['Wir erhalten $x=1$.','','FOLD_OR_SOLUTION'],
  ['2 Punkte','3 Punkte','POINTS'],['Vektor','Matrix','GLOSSARY'],['id="ex-1"','id="ex-2"','HEADINGS'],
  ['Das ist ein deutscher Satz mit vielen Wörtern.','This is an English sentence with many words.','UNCHANGED_PROSE']
])test('detect '+code+' '+from,()=>assert.ok(check(de.replace(from,to)).some(i=>i.code===code)));
test('reordered section IDs with identical counts',()=>{
  const x=wrap('en','<h2 id="a">A</h2><h2 id="b">B</h2>');
  const y=wrap('de','<h2 id="b">B</h2><h2 id="a">A</h2>');
  assert.ok(compare(inspect(x,page),inspect(y,'de/'+page)).some(i=>i.code==='HEADINGS'));
});
test('raw scripts, styles and SVG do not contribute math or headings',()=>{
  const html=wrap('en','<script>let x="$x$";</script><style>.x{content:"$y$"}</style><svg><text>$z$</text></svg><p>$a$</p>');
  assert.deepEqual(inspect(html,page).sections['@start'].math,[['inline','a']]);
});
test('Git blob hash uses raw bytes and git header',()=>assert.equal(blob(Buffer.from('hello\n')),'ce013625030ba8dba906f756967f9e9ca394464a'));
test('provenance requires explicit matching source and detects source/translation changes',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'sh-bilingual-'));
  try{
    fs.mkdirSync(path.join(root,'de'));fs.writeFileSync(path.join(root,page),en);fs.writeFileSync(path.join(root,'de',page),de);
    assert.equal(audit(root,page).status,'untracked');
    assert.throws(()=>recordSource(root,page,'a'.repeat(40)),/does not match/);
    recordSource(root,page,blob(Buffer.from(en)));
    assert.equal(audit(root,page).status,'current');
    fs.appendFileSync(path.join(root,'de',page),' ');assert.equal(audit(root,page).status,'changed-translation');
    fs.appendFileSync(path.join(root,page),' ');assert.equal(audit(root,page).status,'stale-source');
    fs.unlinkSync(path.join(root,'de',page));assert.equal(audit(root,page).status,'missing-pair');
    assert.throws(()=>audit(root,'../lesson-01.html'));
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('invalid metadata is never current',()=>assert.equal(freshness({},'a','b'),'invalid'));

test('proof scaffolding, scoring, short labels and paragraph omissions',()=>{
  const a=wrap('en','<h2 id="x">Theory</h2><div class="frame"><p>Given the condition, prove the result.</p></div><p><strong>Scoring yourself:</strong> 10 of 15.</p><details><summary>Answer</summary><p>Yes.</p></details>');
  const b=wrap('de','<h2 id="x">Theorie</h2><div class="frame"><p>Unter der Voraussetzung zeige die Behauptung.</p></div><p><strong>Selbstbewertung:</strong> 10 von 15.</p><details><summary>Antwort</summary><p>Ja.</p></details>');
  const check=x=>compare(inspect(a,page),inspect(x,'de/'+page));
  assert.deepEqual(check(b),[]);
  for(const [from,to,code] of [['class="frame"','class="box"','PROOF_STRUCTURE'],['10 von 15','9 von 15','SCORING'],['Antwort','Answer','ENGLISH_LABEL'],['<p>Unter der Voraussetzung zeige die Behauptung.</p>','','PARAGRAPHS']]){
    assert.ok(check(b.replace(from,to)).some(i=>i.code===code));
  }
});
test('empty glossary entry is reported',()=>assert.ok(check(de.replace('>Vektor<','><')).some(i=>i.code==='GLOSSARY_EMPTY')));
