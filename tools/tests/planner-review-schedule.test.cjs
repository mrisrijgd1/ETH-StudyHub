const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../../planner/engine'), F=require('../../planner/review-schedule');
const P=require('../../planner/data/hs26-mathphys-bsc-1.json'),I=require('../../planner/data/flashcard-review-index.json');
const now=Date.parse('2027-01-07T15:00:00Z'),today='2027-01-07';
const a=I.subjects.analysis.decks[0].cards[0].id,b=I.subjects.analysis.decks[0].cards[1].id;
const log=[['2027-01-03','g'],['2027-01-06','g']].map(([d,r])=>[Date.parse(d+'T15:00:00Z'),a,r]);
const fixture=JSON.stringify({v:1,users:{own:{cards:{[a]:{h:['g','g'],last:log[1][0]},[b]:{h:['g','g'],last:0,migrated:true}},log},other:{cards:{[b]:{h:['g'],last:now}},log:[[now,b,'g']]}}});
const snapshot=(id='own')=>F.snapshot(I,P,id,k=>k.startsWith('studyhub-analysis')?fixture:null,today,'en',now);
test('only exact account ratings; no migrated history or other profiles; real dates and links',()=>{
 const get=(z,id)=>z.cards.find(c=>c.key.endsWith(':'+id));const z=snapshot();
 assert.equal(z.cards.length,467);
 assert.equal(get(z,a).due,'2027-01-13');assert.equal(get(z,a).ready,true);
 assert.equal(get(z,b).due,null);
 assert.equal(get(snapshot('other'),a).due,null);
 assert.equal(snapshot('guest'),null);
 assert.match(get(z,a).href,/\/analysis\/\?lang=en#\/session\/card\//);
 assert.ok(z.unsupported.some(n=>/Informatik/i.test(n)));
});
test('same-day retries do not meet spaced recall; incomplete schedule does not claim coverage',()=>{
 const sameDay=new Date(now-3600000).getTime();
 const z=F.snapshot(I,P,'own',k=>k.startsWith('studyhub-analysis')?JSON.stringify({v:1,users:{own:{cards:{[a]:{h:['g','g'],last:now}},log:[[sameDay,a,'g'],[now,a,'g']]}}}):null,today,'en',now);
 assert.equal(z.cards.find(c=>c.key.endsWith(':'+a)).ready,false);
 const q=F.allocate(z,['ana:deck:1'],[{date:today,capacity:1}],'2027-01-10',{ana:'2027-01-12',phy:'2027-01-13'});
 assert.equal(q.rows[today].length,1);assert.ok(q.leftBeforeGoal>0);assert.ok(q.rows[today].every(c=>c.deck!=='ana:deck:1'));
});
test('calendar reserves reviews, respects rest/exams/eve and reconciles with mocks',()=>{
 const settings={B5_inf:'2027-01-12',B5_ana:'2027-01-19',B5_phy:'2027-01-20',FC_EXCLUDE:['ana:deck:1']},cal={rest:{'2027-01-13':true}};
 const p=E.makePlan(P,settings,cal,{today,flashcardReview:snapshot()});
 assert.ok(p.days.filter(d=>d.kind==='study').every(d=>d.sessions.some(s=>s.kind==='flashcards')));
 assert.ok(p.days.filter(d=>d.kind!=='study').every(d=>!d.sessions.length));
 assert.equal(p.flashcardReview.goal,'2027-01-12');
 assert.ok(p.days.find(d=>d.date==='2027-01-18').minutes<=180);
 assert.ok(p.days.flatMap(d=>d.sessions).filter(s=>s.kind==='flashcards').every(s=>s.links.every(l=>!/kapitel-1\/session/.test(l.href)||!l.href.includes('/analysis/'))));
 assert.deepEqual(E.check(p,P,settings,cal),[]);
});
