const test=require('node:test'), assert=require('node:assert/strict');
const A=require('../../assets/addons-catalogue.js');
const make=(type,extra={})=>({id:type,type,name:'Synthetic',on:true,pages:['lesson-01'],...extra});
test('eligible routes only',()=>{assert.equal(A.context('/de/lesson-01.html').course,'analysis-1');assert.equal(A.context('/de/account.html').account,true);for(const p of ['/docs.html','/pdf.html','/api/doc.php','/script.html','/focus.html','/index.html','/chemie/index.html'])assert.equal(A.context(p),null);});
test('empty, disabled, irrelevant and unsupported items',()=>{const ctx=A.context('/lesson-01.html');assert.deepEqual(A.select({items:[]},ctx),[]);const a=make('note',{text:'Synthetic note'}),b=make('link',{url:'https://example.org',on:false}),c=make('kindle',{pages:['phys-02']});assert.deepEqual(A.select({items:[a,b,c]},ctx),[a]);assert.deepEqual(A.select({items:[a,b,c]},A.context('/account.html')),[a,b,c]);assert.deepEqual(A.select({items:[make('code',{html:'synthetic'}),make('hosted',{url:'https://example.org'})]},ctx),[]);});
test('link validation',()=>{for(const v of ['javascript:alert(1)','https://user:pass@example.org','https://example.org:8443'])assert.equal(A.url(v),null);assert.equal(A.url('https://example.org'),'https://example.org/');});
test('public exact book paths only',()=>{const b={course:'analysis-1',file:'ebooks/analysis-1.pdf',edition:'public',title:'Public'};assert.deepEqual(A.books([b,{...b,file:'api/doc.php?f=ebooks/analysis-1.pdf'},{...b,edition:'signed-in'},{...b,file:'https://example.org/ebooks/analysis-1.pdf'},{...b,file:'ebooks/../private.pdf'}],'analysis-1'),[b]);assert.equal(A.books([{...b,file:'ebooks/analysis-1.epub'}],'analysis-1').length,1);});
test('bounded maths subset',()=>{for(const s of ['x^2+1','\\frac{1}{2}','\\sqrt{x}'])assert.equal(A.safeMath(s),true,s);for(const s of ['\\href{https://example.org}{x}','\\require{html}','\\def\\x{x}','x{','x'.repeat(401),'{'.repeat(9)+'x'+'}'.repeat(9)])assert.equal(A.safeMath(s),false,s);});
test('guest never queries data or modifies DOM',()=>{let calls=0;const w={location:{pathname:'/lesson-01.html'},SH:{user:null,authPending:false,sb:{from(){calls++;}}},document:{documentElement:{lang:'en'},addEventListener(){},querySelector(){throw Error('guest DOM');}},addEventListener(){}};A.start(w);assert.equal(calls,0);});

test('wildcard targets lessons only and never returns a signed-in book',()=>{const a=make('note',{text:'Synthetic',pages:['*']});assert.equal(A.select({items:[a]},A.context('/lesson-01.html')).length,1);assert.equal(A.select({items:[a]},A.context('/analysis.html')).length,0);assert.equal(A.select({items:[a]},A.context('/serie-a01.html')).length,0);assert.deepEqual(A.books([{course:'analysis-1',file:'ebooks/analysis-1.pdf',edition:'public',signed_in:true,title:'Synthetic'}],'analysis-1'),[]);});

test('auth reset invalidates outstanding owner response before deferred auth publish',async()=>{
  const note=make('note',{text:'Synthetic previous-owner marker'});const events={},requests=[];let dom=0;
  const w={location:{pathname:'/lesson-01.html'},SH:{user:{id:'synthetic-A'},authPending:false,accountDataPending:false,sb:{from(){const q={select(){return q},eq(){return q},maybeSingle(){return new Promise(resolve=>requests.push(resolve));}};return q;}}},
    document:{documentElement:{lang:'en'},visibilityState:'visible',addEventListener(k,fn){events[k]=fn;},querySelector(){dom++;throw Error('unexpected mount');}},addEventListener(k,fn){events[k]=fn;}};
  A.start(w);assert.equal(requests.length,1);
  events['sh-addons-reset']();events.visibilitychange();assert.equal(requests.length,1);
  requests[0]({data:{content:{items:[note]}},error:null});await Promise.resolve();await Promise.resolve();assert.equal(dom,0);
  w.SH.user={id:'synthetic-B'};events['sh-auth']();assert.equal(requests.length,2);
  requests[1]({data:{content:{items:[]}},error:null});await Promise.resolve();await Promise.resolve();assert.equal(dom,0);
});
