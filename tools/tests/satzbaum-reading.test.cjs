const {test}=require('node:test');const assert=require('node:assert/strict');const G=require('../../satzbaum-preview/graph.js'),R=require('../../satzbaum-preview/reading.js');
test('all 25 entries indexed and have reading aids',()=>{assert.equal(new Set(R.chapters.flatMap(c=>c.ids)).size,G.nodes.length);assert.equal(R.chapters.flatMap(c=>c.ids).length,G.nodes.length);for(const n of G.nodes)assert.ok(R.data[n.id])});
test('inline dependency links point to real entries',()=>{for(const d of Object.values(R.data))for(const [id] of [...(d.terms||[]),...(d.steps||[]).flatMap(s=>s[3])])assert.ok(G.byId[id]);assert.deepEqual(R.references(G,'mws'),[])});
test('graph focus and reading deep links preserve theorem',()=>{for(const n of G.nodes)for(const view of ['read','graph'])assert.deepEqual(R.parseHash(G,R.hashFor(n.id,view)),{id:n.id,view});assert.equal(R.parseHash(G,'#unknown').id,'mws')});
test('vicinity is direct dependencies and consequences',()=>{assert.deepEqual(R.vicinity(G,'mws').below,['rolle','regeln']);assert.ok(R.vicinity(G,'mws').above.includes('monoton'));assert.equal(R.vicinity(G,'mws').below.includes('sup'),false)});
test('search finds both mean value theorems',()=>{assert.equal(R.search(G,'mittelwertsatz').length,2)});
test('original page mapping retained',()=>{assert.equal(G.sourcePage(G.byId.mws,true),386);assert.equal(G.sourcePage(G.byId.mws,false),17)});
