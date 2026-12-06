/* Planner's read-only bridge to real card attempts and adaptive spacing.
   Retrieval practice: doi:10.1126/science.1152408. Spacing depends on the
   retention horizon: doi:10.1111/j.1467-9280.2008.02209.x.
   The thresholds and pacing below are product heuristics, not a fitted
   forgetting curve or a claim that the student remembers a card. */
(function(root,factory){
 if(typeof module==="object"&&module.exports) module.exports=factory();
 else root.PlannerReview=factory();
})(typeof globalThis==="object"?globalThis:this,function(){
 "use strict";
 const BASE="FlashcardsAnalysis_designspace/Analysis_Lerplatform/";
 const MAP={ana:"analysis",phy:"physik"};
 const KEY={analysis:"studyhub-analysis-flashcards-v1",physik:"studyhub-physik-flashcards-v1"};
 const DATE=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Zurich",year:"numeric",month:"2-digit",day:"2-digit"});
 const codes=["a","u","g"];
 function day(t){const values=Object.fromEntries(DATE.formatToParts(t).map(x=>[x.type,x.value]));return values.year+"-"+values.month+"-"+values.day;}
 function add(iso,n){const x=new Date(iso+"T00:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);}
 function snapshot(index,programme,uid,read,today,lang,now=Date.now()){
  if(typeof uid!=="string"||!uid||uid==="guest")return null;
  const decks=[],cards=[],unsupported=[];
  for(const subj of programme.subjects||[]){
   const subject=MAP[subj.k],d=subject&&index?.subjects?.[subject];
   if(!d){unsupported.push(subj.name);continue;}
   let state=null;
   try{const raw=JSON.parse(read(KEY[subject])||"null"),u=raw?.users;if(raw?.v===1&&u&&Object.hasOwn(u,uid))state=u[uid];}catch(_){}
   const log=Object.create(null);
   for(const l of Array.isArray(state?.log)?state.log:[]){
    if(!Array.isArray(l)||!Number.isFinite(l[0])||l[0]<1||l[0]>now||typeof l[1]!=="string"||!codes.includes(l[2]))continue;
    const date=day(l[0]), entries=log[l[1]]||(log[l[1]]=new Map());
    if(!entries.has(date)||entries.get(date)[0]<=l[0])entries.set(date,l);
   }
   for(const deck of d.decks){
    const n=deck.chapterId;if(!Number.isSafeInteger(n)||n<1)continue;
    const key=subj.k+":deck:"+n, title=(lang==="de"?deck.title:deck.titleEn)||deck.title;
    const base=BASE+subject+"/?lang="+(lang==="de"?"de":"en")+"#";
    decks.push({key,title,subject:subj.name,href:base+"/kapitel-"+n+"/session",supplemental:!!deck.supplemental});
    for(const card of deck.cards){
     if(typeof card.id!=="string"||!card.id)continue;
     const record=state?.cards&&Object.hasOwn(state.cards,card.id)?state.cards[card.id]:null;
     const attempts=[...(log[card.id]?.values()||[])].sort((a,b)=>a[0]-b[0]);
     const history=Array.isArray(record?.h)?record.h.filter(x=>codes.includes(x)):[];
     const valid=record&&!record.migrated&&Number.isFinite(record.last)&&record.last>0&&record.last<=now&&history.length;
     let due=null,ready=false,risk=0,reviewedToday=false;
     if(valid){
      const last=day(record.last),rating=history.at(-1);
      reviewedToday=last===today;
      let streak=0;for(let i=attempts.length-1;i>=0&&attempts[i][2]==="g";i--)streak++;
      if(attempts.at(-1)?.[2]!=="g"||day(attempts.at(-1)[0])!==last||rating!=="g")streak=0;
      const interval=rating==="a"?1:rating==="u"?2:[1,3,7,14,21][Math.min(4,streak)];
      due=add(last,interval);ready=streak>=2;risk=rating==="a"?2:rating==="u"?1:0;
     }
     cards.push({key:key+":"+card.id,deck:key,k:subj.k,label:(lang==="de"?card.title:card.titleEn)||card.title||card.id,
      href:base+"/session/card/"+encodeURIComponent(card.id),due,ready,risk,reviewedToday});
    }
   }
  }
  return {cards,decks,unsupported,today};
 }
 function allocate(input,excluded,slots,goal,exams){
  if(!input)return null;
  const omit=new Set(Array.isArray(excluded)?excluded:[]),cards=input.cards.filter(c=>!omit.has(c.deck));
  const due=cards.filter(c=>c.due).sort((a,b)=>a.due.localeCompare(b.due)||b.risk-a.risk);
  const fresh=cards.filter(c=>!c.due),introduction=add(goal,-4),remaining=new Set(cards.map(c=>c.key)),rows={};
  let leftBeforeGoal=0;
  for(const [i,s] of slots.entries()){
   const active=c=>(!s.subjects || s.subjects.includes(c.k))&&remaining.has(c.key)&&s.date<(exams[c.k]||"9999-12-31");
   const laterBefore=slots.slice(i).filter(x=>x.date<=introduction).length;
   const unseen=fresh.filter(active);
   const assigned=due.filter(c=>active(c)&&c.due<=s.date&&!(s.date===input.today&&c.reviewedToday)).slice(0,s.capacity);
   const allowance=s.date<goal?Math.ceil(unseen.length/Math.max(1,laterBefore)):0;
   assigned.push(...unseen.slice(0,Math.min(allowance,s.capacity-assigned.length)));
   assigned.forEach(c=>remaining.delete(c.key));rows[s.date]=assigned;
   if(s.date<goal)leftBeforeGoal=fresh.filter(c=>remaining.has(c.key)).length;
  }
  if(!slots.some(s=>s.date<goal))leftBeforeGoal=fresh.length;
  return {rows,total:cards.length,readiness:cards.filter(c=>c.ready).length,dueNow:cards.filter(c=>c.due&&c.due<=input.today&&input.today<(exams[c.k]||"9999-12-31")),reviewedToday:cards.filter(c=>c.reviewedToday).length,leftBeforeGoal,goal,unsupported:input.unsupported};
 }
 // Rebuild card queues within already-reserved minutes, never reset other
 // sessions, past days or schedule times when a flashcard is rated.
 function refreshPlan(plan,data,excluded,today,lang){
  if(!plan||!data||!plan.flashcardReview)return plan;
  const dates=Object.fromEntries(plan.exams.map(x=>[x.k,x.date]));
  const goal=plan.flashcardReview.goal;
  const slots=plan.days.filter(d=>d.date>=today).map(d=>({date:d.date,capacity:d.sessions.find(s=>s.kind==="flashcards")?.min||0,subjects:d.sessions.find(s=>s.kind==="flashcards")?.subjects})).filter(s=>s.capacity);
  const queue=allocate(data,excluded,slots,goal,dates);
  const de=lang==="de";
  const days=plan.days.map(d=>{
   if(!Object.hasOwn(queue.rows,d.date))return d;
   const chosen=queue.rows[d.date];
   return {...d,sessions:d.sessions.map(s=>s.kind!=="flashcards"?s:{...s,
    title:chosen.length?(de?chosen.length+" Lernkarten wiederholen":"Review "+chosen.length+" cards"):(de?"Keine Lernkarten in diesem Block fällig":"No cards queued in this block"),
    tasks:chosen.length?[de?"Rufe die Antwort ab, bevor du sie anschaust. Bewerte sie in den Lernkarten.":"Recall each answer before looking. Rate it in Flashcards."]:[de?"Die nächste Wiederholung wird automatisch geplant.":"Your next review is scheduled automatically."],
    links:chosen.map(c=>({t:c.label,href:c.href}))})};
  });
  return {...plan,days,flashcardReview:{...plan.flashcardReview,total:queue.total,readiness:queue.readiness,leftBeforeGoal:queue.leftBeforeGoal}};
 }
 return {snapshot,allocate,add,day,refreshPlan,isStorageKey:key=>Object.values(KEY).includes(key)};
});
