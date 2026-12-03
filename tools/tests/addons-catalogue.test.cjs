const {test} = require('node:test');
const assert = require('node:assert/strict');
const {safeTex,safeLink,choose,publicBooks} = require('../../assets/addons-catalogue.js');
const base = {id:'demo',type:'note',name:'Synthetic',on:true,pages:['lesson-01'],text:'Synthetic note'};
test('catalogue is exact, disabled items never appear in lessons',()=>{
  assert.deepEqual(choose({items:[base]},'lesson-01',false),[base]);
  assert.deepEqual(choose({items:[base]},'lesson-02',false),[]);
  assert.deepEqual(choose({items:[{...base,on:false}]},'lesson-01',false),[]);
  assert.equal(choose({items:[{...base,on:false}]},'account',true).length,1);
  assert.equal(choose({items:[{...base,pages:['*']}]},'inf-01',false).length,1);
  assert.equal(choose({items:[{...base,pages:['*']}]},'serie-a01',false).length,0);
  assert.equal(choose({items:[base,base]},'lesson-01',false).length,1);
  assert.deepEqual(choose({items:[{...base,type:'code'},{...base,html:'<img>'}]},'account',true),[]);
});
test('links and public Kindle paths are closed allowlists',()=>{
  assert.equal(safeLink('https://example.org/notes'),'https://example.org/notes');
  for(const s of ['javascript:alert(1)','data:text/html,x','https://u:p@example.org','https://example.org\\@evil.org','https://example.org/\nfoo']) assert.equal(safeLink(s),null);
  const b={course:'analysis-1',title:'Synthetic public book',file:'ebooks/analysis-1.pdf',edition:'public'};
  assert.deepEqual(publicBooks([b,{...b,edition:'signed-in'},{...b,signed_in:true},{...b,file:'api/doc.php?f=ebooks/analysis-1.pdf'},{...b,file:'ebooks/physics-1.pdf'}]),[b]);
});
test('math only allows a bounded fixed command set',()=>{
  for(const s of ['x^2+1','\\frac{1}{2}','\\sqrt{x}','\\alpha\\leq\\beta']) assert.equal(safeTex(s),true,s);
  for(const s of ['\\href{https://example.org}{x}','\\htmlClass{x}{x}','\\require{html}','\\def\\x{x}','\\newcommand{\\x}{x}','\\includegraphics{x}','\\style{color:red}{x}','x%comment','{x','x\\','x'.repeat(301)]) assert.equal(safeTex(s),false,s);
});
