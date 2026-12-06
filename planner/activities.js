// Manual ASVZ adapter and calendar suggestions. All times in the calendar are Zurich wall minutes.
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.PlannerActivities = factory(root.PlannerEngine);
})(typeof self === 'undefined' ? this : self, function(engine) {
  'use strict';
  const {freeTime, settings, subtract, toMin, hm} = engine._;
  const sports = ['Badminton','Fitness'];
  const centres = ['Polyterrasse','Irchel','Hönggerberg','Fluntern','Gloriarank','Winterthur','Wädenswil'];
  const clock = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Zurich', year:'numeric',
    month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const dayMs = 86400000;
  function zurichInstant(date, minute) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isInteger(minute) || minute<0 || minute>=1440) return NaN;
    const local = date+' '+hm(minute);
    const utc = Date.parse(date+'T'+hm(minute)+':00Z');
    if (!Number.isFinite(utc)) return NaN;
    // Both offsets in modern Zurich. A nonexistent or repeated wall time needs a different time.
    const matches = [1,2].map(offset=>utc-offset*3600000).filter(ms=>clock.format(ms)===local);
    return matches.length===1 ? matches[0] : NaN;
  }
  function officialLink(input) {
    try {
      const u = new URL(input);
      if (u.protocol!=='https:' || !['asvz.ch','www.asvz.ch','schalter.asvz.ch'].includes(u.hostname) ||
        u.username || u.password || u.port || u.pathname.length<2 || /login|oauth|authorize/i.test(u.pathname) ||
        [...u.searchParams.keys()].some(k=>/token|code|state|email|user/i.test(k))) return '';
      return u.href;
    } catch {return '';}
  }
  function localInstant(value) {
    if(typeof value!=='string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return NaN;
    return zurichInstant(value.slice(0,10),toMin(value.slice(-5)));
  }
  function manualSession(input) {
    const url=officialLink(input.url), name=String(input.name||'').trim().slice(0,90);
    if (!input.checked || !url || !name || !sports.includes(input.sport) ||
        !Number.isFinite(zurichInstant(input.date,input.from)) || !Number.isInteger(input.to) ||
        input.to<=input.from || input.to>1380) return null;
    let lottery=null;
    if(input.lotteryFrom || input.lotteryTo){
      const from=localInstant(input.lotteryFrom),to=localInstant(input.lotteryTo);
      if(!Number.isFinite(from)||!Number.isFinite(to)||from>=to||to>zurichInstant(input.date,input.from))return null;
      lottery={from,to};
    }
    return {kind:'asvz', lottery,name,checkedAt:Number.isFinite(Date.parse(input.checkedAt))?input.checkedAt:null, sport:input.sport, centre:String(input.centre||'').slice(0,60),
      from:input.from, to:input.to, date:input.date, url, status:String(input.status||'').slice(0,140)};
  }
  function bounds(context, day) {
    const {answers,calendar,programme,previous,now} = context;
    if (!day || day.kind!=='study' || calendar.rest?.[day.date]) return [];
    const st=settings(programme,answers);
    let free=freeTime(day.date,st,calendar,programme,1);
    const old=previous?.days.find(d=>d.date===day.date);
    for (const s of [...day.sessions,...(old?.sessions||[])])
      free=subtract(free,toMin(s.from)-st.brk,toMin(s.to)+st.brk);
    const local=clock.format(now);
    if (day.date<local.slice(0,10)) return [];
    if (day.date===local.slice(0,10)) free=subtract(free,0,toMin(local.slice(-5))+1);
    return free;
  }
  function identity(x) {return JSON.stringify([x.kind,x.date,x.from,x.kind==='asvz'?x.url:x.name]);}
  function suggestions(context,date) {
    const {answers:a,calendar:cal,plan}=context, day=plan.days.find(d=>d.date===date);
    const gaps=bounds(context,day);
    const p=a.movement||{}, options=[];
    function offer(x,available=gaps) {
      const start=x.from-x.travel,end=x.to+x.travel;
      if (day.light==='before-exam' && x.strenuous || !available.some(([lo,hi])=>start>=lo&&end<=hi)) return;
      const id=identity(x);
      if (!(cal.activities||[]).some(item=>item.id===id)) options.push({...x,id});
    }
    const travel=Number.isInteger(p.travel) ? Math.max(0,Math.min(120,p.travel)) : 15;
    const session=p.session && manualSession(p.session);
    if (session && session.date===date && (p.sports||[]).includes(session.sport) &&
      (!(p.centres||[]).length || p.centres.includes(session.centre)))
      {
        const old=(cal.activities||[]).find(x=>x.kind==='asvz'&&x.url===session.url);
        const proposed={...session,travel,strenuous:true};
        if (!old) offer(proposed);
        else if (old.id!==identity(proposed) || old.to!==proposed.to || old.travel!==travel || JSON.stringify(old.lottery)!==JSON.stringify(session.lottery) || old.status!==session.status || old.name!==session.name || old.centre!==session.centre || old.sport!==session.sport) {
          if (zurichInstant(old.date,old.from-old.travel)>context.now) {
            const calendar={...cal,activities:cal.activities.filter(x=>x!==old)};
            const available=bounds({...context,calendar},day);
            if (available.some(([lo,hi])=>session.from-travel>=lo && session.to+travel<=hi) &&
                day?.light!=='before-exam') options.push({...proposed,id:identity(proposed),replaces:old.id});
          }
        }
      }
    function flexible(kind,name,length,travel,strenuous) {
      if (!name || !Number.isInteger(length) || length<5 || length>240) return;
      // Avoid suggesting the same flexible activity again after an acceptance on this day.
      if ((cal.activities||[]).some(x=>x.date===date&&x.kind===kind&&x.name===name)) return;
      for (const [lo,hi] of gaps) {
        const from=Math.ceil((lo+travel)/5)*5;
        if (from+length+travel<=hi) {offer({kind,name,date,from,to:from+length,travel,strenuous});break;}
      }
    }
    for (const own of p.own||[]) flexible('own',own.name,own.minutes,own.travel??0,own.strenuous!==false);
    const breaks=a.F6||[], recharge=a.F8||[];
    if (p.walk || (!Object.hasOwn(p,'walk') && (breaks.includes('short walk') || recharge.includes('time outside'))))
      flexible('walk','Walk',10,0,false);
    const recovery = new Set([...breaks,...recharge]);
    for (const [key,name,length] of [['fresh air','Fresh air',5],['snack or coffee','Snack break',10],
      ['talk to someone','Conversation break',10],['stretching','Stretching',5],['music','Music break',5],
      ['lying down','Rest',10],['phone or social media','Phone break',5],['friends','Time with friends',20],
      ['music or hobby','Hobby break',15],['cooking','Cooking break',30]]) {
      if(recovery.has(key)) flexible('recovery',name,length,0,false);
    }
    if (p.quiet!==false) flexible('quiet','Quiet break',5,0,false);
    return options;
  }
  function accept(context,candidate) {
    const current=suggestions(context,candidate.date).find(x=>x.id===candidate.id && x.to===candidate.to && x.travel===candidate.travel);
    if (!current) return false;
    const old=(context.calendar.activities||[]).find(x=>x.id===current.replaces);
    const {replaces,...entry}=current;
    context.calendar.activities=(context.calendar.activities||[]).filter(x=>x!==old)
      .concat({...entry,remind:old?.remind||false,optedAt:old?.optedAt,lotteryOpt:!!old?.lotteryOpt && old.lottery?.from===entry.lottery?.from && old.lottery?.to===entry.lottery?.to});
    return true;
  }
  function reminder(session,now) {
    if (session.kind!=='asvz'||!session.remind) return null;
    const start=zurichInstant(session.date,session.from), due=start-dayMs;
    if (!Number.isFinite(start)||now>=start) return null;
    return {due,phase:now>=due?'due':'scheduled',late:session.optedAt>due,url:officialLink(session.url)};
  }
  function lotteryReminder(x,now){
    if(x.kind!=='asvz'||!x.lotteryOpt||!x.lottery||x.lottery.from>=zurichInstant(x.date,x.from)-dayMs||now>=x.lottery.to)return null;
    return {due:x.lottery.from,phase:now>=x.lottery.from?'due':'scheduled',url:officialLink(x.url)};
  }
  return {lotteryReminder,sports,centres,clock,manualSession,officialLink,zurichInstant,suggestions,accept,reminder};
});
