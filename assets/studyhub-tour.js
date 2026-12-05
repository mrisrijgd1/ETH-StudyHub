/* Opt-in StudyHub tour; no account data or settings are written. */
(function(){
const rows=[
  [
    "courses",
    "index.html",
    "#course-grid-panel a[href='analysis.html']",
    "Find your subject",
    "Choose a subject on the home page to see lessons, practice and exam tools. They open after you sign in with SWITCH edu-ID.",
    "Finde dein Fach",
    "Wähle auf der Startseite ein Fach für Lektionen, Übungen und Prüfungsvorbereitung. Sie öffnen sich nach der Anmeldung mit SWITCH edu-ID."
  ],
  [
    "lesson",
    "lesson-01.html#we-1",
    "#we-1 ~ ol.gq details > summary",
    "Read a lesson actively",
    "The intuitive story sits beside formal mathematics. Try a worked example before opening its answer; the contents take you back to any section.",
    "Lerne aktiv mit einer Lektion",
    "Die anschauliche Geschichte steht neben der formalen Mathematik. Versuche ein Musterbeispiel, bevor du die Antwort öffnest; das Inhaltsverzeichnis führt dich zurück."
  ],
  [
    "review",
    "analysis.html",
    "main a.tool[href='flashcards.html']",
    "Recall what you learned",
    "Use flashcards for quick recall of terms and proof moves. Find refreshers in Practice when you need to write a proof, derivation or program.",
    "Rufe Gelerntes ab",
    "Nutze Lernkarten für Begriffe und Beweiskniffe. In «Üben» findest du Repetitionseinheiten, wenn du einen Beweis, eine Herleitung oder ein Programm schreiben willst."
  ],
  [
    "practice",
    "practice.html#analysis",
    "main a.tool[href='serie-a01.html']",
    "Practise with real structure",
    "Try a Serie on paper, then unfold a hint or solution. Timed mocks are here too: check access to the paper (ETH sign-in may be required) before starting the timer.",
    "Übe mit echten Aufgaben",
    "Versuche eine Serie auf Papier und öffne dann einen Hinweis oder die Lösung. Hier sind auch Probeprüfungen; prüfe vor dem Start der Uhr den Zugang zur Prüfung (ETH-Anmeldung kann nötig sein)."
  ],
  [
    "dive",
    "dive/",
    "#btn-dive",
    "Try Exam Dive",
    "Choose a subject and chapters, then start a short dive and read the explanations. Follow the app’s sign-in and language controls; the tour changes neither.",
    "Probiere Exam Dive",
    "Wähle ein Fach und Kapitel, starte einen kurzen Tauchgang und lies die Erklärungen. Anmeldung und Sprache steuerst du in der App; die Tour ändert beides nicht."
  ],
  [
    "planner",
    "plan.html",
    "#app button.btn",
    "Get a study plan",
    "Use Start or Continue to make a plan, or return to your existing plan; the calendar helps you decide what to do next.",
    "Erstelle einen Lernplan",
    "Nutze «Start» oder «Continue» für einen Plan oder kehre zu deinem bestehenden Plan zurück. Der Lernplaner ist derzeit eine gemeinsame englische Seite."
  ],
  [
    "account",
    "account.html#done",
    ".account-nav a[data-account-tab='progress']",
    "See your progress",
    "My StudyHub groups progress, results, learning materials and settings, synced to your edu-ID account on every device.",
    "Sieh deinen Fortschritt",
    "Mein StudyHub vereint Fortschritt, Resultate, Lernmaterialien und Einstellungen, synchronisiert mit deinem edu-ID-Konto auf allen Geräten."
  ],
  [
    "offline",
    "account.html#offline",
    "summary#offline",
    "Save for offline",
    "In My StudyHub → Settings, open Offline access and choose the language you need. Save public materials and test them offline; restricted official files are not included.",
    "Speichere für unterwegs",
    "Öffne in Mein StudyHub → Einstellungen die Offline-Nutzung und wähle die gewünschte Sprache. Speichere öffentliche Materialien und teste sie offline; geschützte Originaldateien sind nicht enthalten."
  ],
  [
    "ai",
    "connect.html#setup",
    "#mcp-url + button",
    "Connect your own AI",
    "The setup explains provider-specific steps and permissions; a StudyHub account is required to connect. Once connected, ask for one hint and try the next step yourself.",
    "Verbinde deine eigene KI",
    "Die Einrichtung erklärt die Schritte und Berechtigungen je nach Anbieter; zum Verbinden brauchst du ein StudyHub-Konto. Bitte danach um einen Hinweis und versuche den nächsten Schritt selbst."
  ],
  [
    "design",
    "account.html#account-appearance",
    "button[data-account-profile='appearance']",
    "Make reading comfortable",
    "More → Design changes the whole look: a style (Standard, Script, Storybook, Easy reading, Quiet, Exam sheet or Compact), light or dark, and colours. My StudyHub → Settings has more reading options. Sign in to change them; the tour leaves settings alone.",
    "Passe das Lesen an",
    "Mehr → Design ändert das ganze Aussehen: einen Stil (Standard, Skript, Märchenbuch, Leicht lesbar, Ruhig, Prüfungsblatt oder Kompakt), hell oder dunkel und die Farben. Mein StudyHub → Einstellungen hat weitere Leseoptionen. Melde dich dafür an; die Tour lässt deine Einstellungen unverändert."
  ],
  [
    "forum",
    "community.html#forum",
    "#sh-forum select.f-topic",
    "Ask the community",
    "Read the discussions and post (anonymously if you prefer). Share your own attempt and the exact step you are stuck on, not a protected exam paper.",
    "Frag die Community",
    "Lies die Diskussionen und schreib selbst (auf Wunsch anonym). Teile deinen eigenen Versuch und die Stelle, an der du hängen bleibst, keine geschützte Prüfung."
  ],
  [
    "help",
    "help.html",
    "main a[href*='beratung-coaching/sessions']",
    "Find help beyond the site",
    "Help links to student support at ETH and UZH, including counselling and places to talk. Read it without signing in.",
    "Finde Hilfe ausserhalb der Website",
    "Die Hilfeseite verlinkt Unterstützung an ETH und UZH, darunter Beratung und Gesprächsangebote. Du kannst sie ohne Anmeldung lesen."
  ],
  [
    "feedback",
    "feedback.html",
    "main textarea[name='message']",
    "Report a mistake or idea",
    "Give feedback with the page and exact line; guests can use the form too. Keep the private reply link if one is offered.",
    "Melde einen Fehler oder eine Idee",
    "Gib beim Feedback die Seite und die genaue Stelle an; auch Gäste können das Formular nutzen. Bewahre einen privaten Antwortlink auf, falls du einen erhältst."
  ],
  [
    "credits",
    "credits.html",
    "main a[href='about.html']",
    "See who made StudyHub",
    "Credits introduces the team; About explains the source of the material and how StudyHub relates to the official course.",
    "Sieh, wer StudyHub macht",
    "Team und Dank stellt das Team vor; «Über» erklärt die Herkunft der Materialien und das Verhältnis zum offiziellen Kurs."
  ],
  [
    "privacy",
    "privacy.html",
    "#account",
    "Know what is saved",
    "This is the account-data section of Privacy. Read it before uploading personal notes or connecting an AI; guest and signed-in use are explained separately.",
    "Wisse, was gespeichert wird",
    "Das ist der Abschnitt zu Kontodaten im Datenschutz. Lies ihn vor dem Hochladen persönlicher Notizen oder dem Verbinden einer KI; Gastnutzung und Anmeldung werden getrennt erklärt."
  ]
];
const core=function core(rows){
 const key="studyhub.tour.v1", shared=new Set(["planner","dive"]),byId=id=>rows.findIndex(r=>r[0]===id);
 const pathFor=(i,lang)=>{const r=rows[i];if(!r)throw RangeError("Invalid stop");return (lang==="de"&&!shared.has(r[0])?"de/":"")+r[1];};
 const route=(root,i,lang)=>{const u=new URL(pathFor(i,lang),root);u.searchParams.set("sh-tour",rows[i][0]);u.searchParams.set("sh-tour-lang",lang);return u;};
 const norm=p=>p.replace(/\/index\.html$/,"/").replace(/\/$/,"");
 const parse=(url,root)=>{const u=new URL(url),i=byId(u.searchParams.get("sh-tour")),lang=u.searchParams.get("sh-tour-lang");return i>=0&&["en","de"].includes(lang)&&u.origin===new URL(root).origin&&norm(u.pathname)===norm(route(root,i,lang).pathname)?{i,lang}:null;};
 const read=store=>{try{const x=JSON.parse(store.getItem(key));return x&&byId(x.id)>=0&&!x.done?byId(x.id):null;}catch(_){return null;}};
 const write=(store,i,done=false)=>{try{store.setItem(key,JSON.stringify({id:rows[i][0],done}));return true;}catch(_){return false;}};
 const skip=i=>Math.min(rows.length,(Math.floor(i/5)+1)*5);
 const clean=url=>{const u=new URL(url);u.searchParams.delete("sh-tour");u.searchParams.delete("sh-tour-lang");return u;};
 return {pathFor,route,parse,read,write,skip,clean};
};
if(typeof module==='object'&&module.exports){module.exports={rows,core};return;}
(function run(rows,core){
 "use strict";
 const src=document.currentScript;if(!src)return;
 const root=new URL("../",src.src),c=core(rows),state=c.parse(location.href,root);
 const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
 const entry=document.getElementById("sh-tour-entry");
 if(entry&&typeof HTMLDialogElement!=="undefined"&&typeof HTMLDialogElement.prototype.showModal==="function"){
  const lang=document.documentElement.lang.startsWith("de")?"de":"en",start=entry.querySelector("[data-tour-start]"),resume=entry.querySelector("[data-tour-resume]");
  function initEntry(){
   const saved=c.read(storage);
   if(resume){resume.hidden=saved===null;if(saved!==null)resume.href=c.route(root,saved,lang).href;}
   if(start){start.hidden=false;entry.hidden=false;
    if(location.hash==="#sh-tour-entry"){
     // Native fragment navigation may run after the deferred script. Restore focus after load/pageshow too.
     const focus=()=>{if(location.hash==="#sh-tour-entry"&&[document.body,document.documentElement,entry,start].includes(document.activeElement))start.focus({preventScroll:true});};
     focus();requestAnimationFrame(focus);
     if(document.readyState!=="complete")addEventListener("load",()=>requestAnimationFrame(focus),{once:true});
    }
   }
  }
  initEntry();addEventListener("pageshow",initEntry);
 }
 if(!state)return;
 const {i,lang}=state,de=lang==="de",L=(en,ger)=>de?ger:en,row=rows[i],chapter=Math.floor(i/5);
 const chapters=[L("Start","Start"),L("Your workspace","Dein Lernbereich"),L("People & trust","Menschen und Vertrauen")],storageOK=c.write(storage,i);
 const make=(tag,attrs={},value)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(value!==undefined)e.textContent=value;return e;};
 const button=(label,cls)=>make("button",{type:"button",class:cls||""},label);
 const d=make("dialog",{id:"sh-tour-dialog",lang,"aria-labelledby":"sh-tour-title","aria-describedby":"sh-tour-copy"});
 if(typeof d.showModal!=="function")return;
 const cut=make("div",{class:"sh-tour-cut","aria-hidden":"true",hidden:""}),coach=make("section",{class:"sh-tour-coach"}),head=make("div",{class:"sh-tour-head"});
 const progress=make("span",{class:"sh-tour-progress"},`${chapters[chapter]} · ${i+1}/${rows.length}`),exit=button(L("Exit tour","Tour verlassen"),"sh-tour-quiet");head.append(progress,exit);
 const meter=make("progress",{max:String(rows.length),value:String(i+1),"aria-label":L("Tour progress","Tourfortschritt")});
 const title=make("h2",{id:"sh-tour-title",tabindex:"-1"},row[de?5:3]),copy=make("p",{id:"sh-tour-copy"},row[de?6:4]);
 const status=make("p",{class:"sh-tour-status",role:"status"},L("Finding the control…","Bedienelement wird gesucht …"));
 const label=make("label",{class:"sh-tour-jump"},L("All stops","Alle Stationen")),select=make("select",{"aria-label":L("Jump to a stop","Zu einer Station springen")});
 chapters.forEach((name,n)=>{const group=make("optgroup",{label:name});rows.slice(n*5,n*5+5).forEach((r,j)=>group.append(make("option",{value:String(n*5+j)},`${n*5+j+1}. ${r[de?5:3]}`)));select.append(group);});select.value=String(i);label.append(select);
 const nav=make("div",{class:"sh-tour-nav"}),back=button(L("Back","Zurück")),next=button(i===rows.length-1?L("Finish","Fertig"):L("Next","Weiter"),"sh-tour-primary");back.disabled=i===0;nav.append(back,next);
 const actions=make("div",{class:"sh-tour-tools"}),skip=button(L("Skip chapter","Kapitel überspringen"),"sh-tour-quiet"),use=button(L("Use this page","Diese Seite nutzen"),"sh-tour-quiet"),replay=button(L("Replay","Neu starten"),"sh-tour-quiet");actions.append(skip,use,replay);
 const local=make("p",{class:"sh-tour-local"},storageOK?L("Tour progress stays in this browser.","Der Tourfortschritt bleibt in diesem Browser."):L("Browser storage is unavailable. You can continue, but cannot resume after exit.","Browserspeicher nicht verfügbar. Du kannst weitermachen, aber nach dem Verlassen nicht fortsetzen."));
 coach.append(head,meter,title,copy,status,label,nav,actions,local);d.append(cut,coach);document.body.append(d);
 let target=null,closed=false,finished=false,frame=0,observer=null,resizer=null,attempts=0;
 const visible=e=>{if(!e||!e.isConnected||!e.getClientRects().length)return false;for(let n=e;n&&n!==document.documentElement;n=n.parentElement){const s=getComputedStyle(n);if(n.hidden||s.display==="none"||s.visibility==="hidden"||Number(s.opacity)===0)return false;}return true;};
 const find=()=>{let a=[...document.querySelectorAll(row[2])].filter(visible);if(row[0]==="planner")a=a.filter(e=>/^(Start|Continue the questionnaire|Show my plan)$/.test(e.textContent.trim()));return a[0]||null;};
 function say(message){if(status.textContent!==message)status.textContent=message;}
 function fallback(message){cut.hidden=true;d.dataset.spot="none";coach.style.removeProperty("max-height");say(message);}
 const missing=()=>L("This control is not visible here. Read the tip and continue; sign-in, loading or page changes may affect availability.","Dieses Bedienelement ist hier nicht sichtbar. Lies den Hinweis und gehe weiter; Anmeldung, Laden oder Seitenänderungen können die Verfügbarkeit beeinflussen.");
 const tooSmall=()=>L("The control is on this page but cannot fit beside the tour at this size. Use this page to explore it.","Das Bedienelement ist auf dieser Seite, passt aber bei dieser Grösse nicht neben die Tour. Nutze die Seite, um es anzusehen.");
 function syncTarget(){
  const found=find();
  if(found!==target){if(target)resizer?.unobserve(target);target=found;if(target)resizer?.observe(target);attempts=0;}
  return target;
 }
 function place(){
  frame=0;if(closed||finished)return;
  if(!syncTarget()){fallback(missing());return;}
  if(target.matches(":disabled,[aria-disabled='true']")){fallback(L("This control is currently disabled. Read the tip and continue; no action is required.","Dieses Bedienelement ist derzeit deaktiviert. Lies den Hinweis und gehe weiter; du musst nichts tun."));return;}
  const w=d.clientWidth,h=d.clientHeight,m=12,pad=5;
  let r=target.getBoundingClientRect();
  // If a late anchor jump or layout shift moved the real control off-screen, realign it.
  if((r.top<-.5||r.bottom>h+.5||r.left<-.5||r.right>w+.5)&&attempts<3){
   attempts++;target.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});queue();return;
  }
  r=target.getBoundingClientRect();
  if(r.top<-.5||r.bottom>h+.5||r.left<-.5||r.right>w+.5||r.width<1||r.height<1){fallback(tooSmall());return;}
  // Full-width controls must be fully exposed, including at viewport edges.
  const x=Math.max(0,r.left-pad),y=Math.max(0,r.top-pad),right=Math.min(w,r.right+pad),bottom=Math.min(h,r.bottom+pad);
  say(row[0]==="privacy"?L("Highlighted: the account-data section.","Hervorgehoben: der Abschnitt zu Kontodaten."):L("Highlighted on the real page. Controls are read-only during the tour.","Auf der echten Seite hervorgehoben. Während der Tour sind Bedienelemente gesperrt."));
  const ideal=Math.min(coach.scrollHeight+2,h-2*m),cw=Math.min(420,w-2*m);
  const spaces={top:y-2*m,bottom:h-bottom-2*m,left:x-2*m,right:w-right-2*m};
  let side=null,limit=0;
  // Prefer a full-height side panel on wide screens, then the larger vertical space.
  if(w>=900&&(spaces.left>=cw||spaces.right>=cw)){side=spaces.right>=spaces.left?"right":"left";limit=h-2*m;}
  else{side=spaces.bottom>=spaces.top?"bottom":"top";limit=spaces[side];}
  // Keep the coach at its natural height where possible; otherwise it scrolls internally.
  if(limit<Math.min(ideal,240)&&attempts<3){
   attempts++;const desired=side==="bottom"?m:Math.max(m,h-m-r.height);
   window.scrollBy({top:r.top-desired,behavior:"instant"});queue();return;
  }
  if(limit<Math.min(ideal,180)){fallback(tooSmall());return;}
  d.dataset.spot=side;
  coach.style.maxHeight=Math.floor(limit)+"px";
  const a=coach.getBoundingClientRect();
  if(!(a.bottom<=y||a.top>=bottom||a.right<=x||a.left>=right)){fallback(tooSmall());return;}
  Object.assign(cut.style,{left:x+"px",top:y+"px",width:(right-x)+"px",height:(bottom-y)+"px"});cut.hidden=false;
 }
 function queue(){if(!closed&&!finished&&!frame)frame=requestAnimationFrame(place);}
 function align(){if(syncTarget())target.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});attempts=0;queue();}
 function resize(){attempts=0;queue();}
 function cleanup(){closed=true;if(frame)cancelAnimationFrame(frame);observer?.disconnect();resizer?.disconnect();removeEventListener("resize",resize);removeEventListener("scroll",queue,true);d.close();d.remove();}
 function leave(toEntry){const focus=target;cleanup();if(toEntry){location.replace(new URL((de?"de/":"")+"start.html#sh-tour-entry",root));return;}history.replaceState(history.state,"",c.clean(location.href));const e=visible(focus)?focus:document.querySelector("main h1, main, h1");if(e){if(!e.matches("a[href],button,input,select,textarea,summary,[tabindex]"))e.setAttribute("tabindex","-1");e.focus();}}
 function go(n){if(n<0||n>rows.length)return;if(n===rows.length){finish();return;}if(n!==i)location.assign(c.route(root,n,lang));}
 function finish(){finished=true;c.write(storage,i,true);cut.hidden=true;d.dataset.spot="none";coach.style.removeProperty("max-height");progress.textContent=L("Tour complete","Tour abgeschlossen");meter.value=rows.length;title.textContent=L("You know where to look.","Du weisst, wo du suchen kannst.");copy.textContent=L("You’re done when you can find a lesson, practise and locate help. One lesson is enough for today; replay any time.","Du bist fertig, wenn du eine Lektion, Übungen und Hilfe finden kannst. Eine Lektion reicht für heute; wiederhole die Tour jederzeit.");status.hidden=true;label.hidden=true;back.hidden=true;skip.hidden=true;next.textContent=L("Back to Start here","Zurück zu Hier anfangen");next.onclick=()=>leave(true);title.focus();}
 exit.onclick=()=>leave(true);use.onclick=()=>leave(false);replay.onclick=()=>{if(i===0){if(finished)location.reload();return;}go(0);};back.onclick=()=>go(i-1);next.onclick=()=>go(i+1);skip.onclick=()=>go(c.skip(i));select.onchange=()=>go(Number(select.value));
 d.addEventListener("cancel",e=>{e.preventDefault();leave(true);});
 d.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();leave(true);}else if(e.target!==select&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&!finished){if(e.key==="ArrowRight"){e.preventDefault();go(i+1);}else if(e.key==="ArrowLeft"){e.preventDefault();go(i-1);}}});
 d.showModal();title.focus({preventScroll:true});addEventListener("resize",resize);addEventListener("scroll",queue,true);
 if(typeof ResizeObserver==="function"){resizer=new ResizeObserver(queue);resizer.observe(coach);}
 align();
 // Observe real-page changes, never the coach's own DOM writes. Keep watching after initial load.
 observer=new MutationObserver(records=>{if(records.some(r=>!d.contains(r.target))){const prev=target;syncTarget();if(target!==prev&&target)align();else queue();}});
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class","style","open","disabled","aria-disabled"]});
 if(document.fonts?.ready)document.fonts.ready.then(queue);
 addEventListener("load",queue,{once:true});
 addEventListener("pageshow",e=>{if(e.persisted&&!closed&&!finished){c.write(storage,i);align();}});
})(rows,core);
})();
