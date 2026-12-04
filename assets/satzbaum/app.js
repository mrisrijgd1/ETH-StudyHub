(() => {
  "use strict";
  const G = window.Satzbaum, R = window.SatzbaumReading, B = window.StudyBoard;
  G.validate();
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) {
      if (tag === "p" && text.includes("$")) appendReadingText(n,text);
      else n.textContent = text;
    }
    if (cls) n.className = cls;
    return n;
  };
  const icons = {
    bookmark:'<path d="M6 3.5h12v17l-6-4.3-6 4.3z"/>',
    comment:'<path d="M20 4H4v12h4v4l5-4h7z"/>',
    tree:'<circle cx="12" cy="4" r="2.1"/><circle cx="5" cy="18" r="2.1"/><circle cx="18.8" cy="16" r="2.1"/><path d="M12 6c0 5.4-7 3.4-7 9.7m7-8.9c.5 3.6 6.8 2.7 6.8 7"/>',
    path:'<circle cx="5" cy="18" r="2"/><circle cx="18" cy="5" r="2"/><path d="M7 18h5a3 3 0 0 0 0-6h-1a3 3 0 0 1 0-6h4"/>',
    orbit:'<circle cx="12" cy="12" r="2"/><path d="M8.5 4.8c5.6-2.7 11.2-1.9 12.3 1.7s-2.3 8.7-7.7 11.6-11.2 2-12.2-1.5c-.7-2.5 1-5.9 4.3-8.6"/><circle cx="6.8" cy="5.9" r="1.7"/>',
    board:'<rect x="3" y="4.5" width="18" height="13" rx="1.2"/><path d="M8 20h8m-4-2.5V20M6.5 13l3-4 3.5 2 3.5-3"/>',
    book:'<path d="M12 6.5C9 4.2 5 4 2.7 4.8v13.4c2.6-.7 6.2-.4 9.3 2 3.1-2.4 6.7-2.7 9.3-2V4.8c-2.3-.8-6.3-.6-9.3 1.7Zm0 0v13.6"/>',
    index:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4" cy="6" r=".7"/><circle cx="4" cy="12" r=".7"/><circle cx="4" cy="18" r=".7"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>',
    back:'<path d="M19 12H5m5-6-6 6 6 6"/>',next:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',
    external:'<path d="M13 4h7v7m0-7-11 11m1-10H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>',
    fit:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    pointer:'<path d="m5 3 13.4 10.2-6.2.8-2.6 5.7L5 3Z"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',link:'<path d="M3 16c6 0 6-8 12-8h5m-4-4 4 4-4 4"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>'
  };
  function icon(id) {
    const s=document.createElementNS("http://www.w3.org/2000/svg","svg");
    s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");s.setAttribute("class","icon");
    s.innerHTML=icons[id];return s;
  }
  document.querySelectorAll("[data-icon]").forEach(n=>n.replaceChildren(icon(n.dataset.icon)));
  function button(label, action, cls="plain", glyph) {
    const b=el("button",undefined,cls);b.type="button";
    if(glyph)b.append(icon(glyph));
    b.append(document.createTextNode(label));b.addEventListener("click",action);return b;
  }
  const nTitle=id=>id==="rolle"?"Satz von Rolle":G.byId[id].title;
  const page=n=>"S. "+n.page+(n.page===n.pageEnd?"":"–"+n.pageEnd);
  const siteRoot = new URL("../../", document.currentScript.src);
  const studyUrl = path => new URL(path, siteRoot).href;

  // Keep shared links from the previous family tree working on both entry pages.
  const formerNodes = {
    "ax": "vollst",
    "ind": "r2-15",
    "comp": "r1-40",
    "eqc": "r1-67",
    "arch": "r2-68",
    "dense": "r2-70",
    "nest": "r2-77",
    "unc": "r2-81",
    "bw": "r2-75",
    "ivt": "r3-58",
    "inv": "r3-62",
    "bdd": "beschr",
    "ext": "extremwert",
    "heine": "r3-75",
    "eps": "r4-12",
    "mono": "r4-24",
    "monoint": "r4-31",
    "contint": "r4-42",
    "luniq": "r5-22",
    "cbdd": "r5-27",
    "seq": "r5-49",
    "sand": "r6-2",
    "monc": "r6-5",
    "lims": "r6-14",
    "cau": "r6-26",
    "rsum": "r6-47",
    "t0": "r7-2",
    "cmp": "r7-29",
    "leib": "r7-25",
    "abs": "r7-28",
    "root": "r7-30",
    "ucont": "r7-48",
    "swap": "r7-49",
    "rad": "r7-56",
    "expadd": "r7-68",
    "tint": "r7-85",
    "prod": "regeln",
    "chain": "r8-8",
    "dinv": "r8-14",
    "ez": "extremum",
    "mvt": "mws",
    "msign": "monoton",
    "convex": "konvex",
    "jensen": "r8-44",
    "cmvt": "cauchy",
    "lhop": "lhopital",
    "ftc1": "r9-2",
    "ftc2": "r9-4",
    "tdiff": "r9-11",
    "itest": "r9-35",
    "taylor": "r9-46",
    "lagr": "r9-47",
    "lin1": "r8-61"
  };
  const formerLessons = {
    "tri": "lesson-05.html#proof-a",
    "lowup": "lesson-09.html#proof-a",
    "mtest": "lesson-15.html#proof-d",
    "dcont": "lesson-17.html#proof-a",
    "parts": "lesson-19.html#proof-d",
    "subst": "lesson-19.html#proof-e",
    "xa": "lesson-20.html#proof-a",
    "hdt": "lesson-21.html#proof-e",
    "lin2": "lesson-22.html#proof-d",
    "la_ax": "linalg-05.html#s2-the-definition",
    "la_vrules": "linalg-05.html#proof-a",
    "la_subtest": "linalg-05.html#proof-d",
    "la_eqc": "linalg-03.html#proof-h",
    "la_int": "linalg-06.html#proof-a",
    "la_span": "linalg-06.html#proof-b",
    "la_indep": "linalg-06.html#proof-c",
    "la_deplist": "linalg-06.html#proof-d",
    "la_coord": "linalg-06.html#proof-e",
    "la_drop": "linalg-07.html#proof-a",
    "la_exch": "linalg-07.html#proof-b",
    "la_samelen": "linalg-07.html#proof-c",
    "la_contains": "linalg-07.html#proof-d",
    "la_extend": "linalg-07.html#proof-e",
    "la_equil": "linalg-07.html#proof-f",
    "la_sumspan": "linalg-08.html#proof-a",
    "la_dimf": "linalg-08.html#proof-b",
    "la_direct": "linalg-08.html#proof-c",
    "la_compl": "linalg-08.html#proof-d",
    "la_affine": "linalg-09.html#proof-a",
    "la_coset": "linalg-09.html#proof-b",
    "la_quot": "linalg-09.html#proof-c",
    "la_dimq": "linalg-09.html#proof-d",
    "la_funcbasis": "linalg-10.html#proof-b",
    "la_funcext": "linalg-10.html#proof-c",
    "la_dualbasis": "linalg-10.html#proof-e",
    "la_dualinf": "linalg-10.html#proof-g",
    "la_linbasis": "linalg-11.html#proof-b",
    "la_linext": "linalg-11.html#proof-c",
    "la_matcomp": "linalg-11.html#proof-e",
    "la_homiso": "linalg-11.html#proof-f",
    "la_kerim": "linalg-11.html#proof-g",
    "la_isothm": "linalg-11.html#proof-h",
    "la_prod": "linalg-12.html#proof-a",
    "la_dimiso": "linalg-12.html#proof-d",
    "la_dimhom": "linalg-12.html#proof-e",
    "la_lagr": "linalg-12.html#proof-f",
    "la_trans": "linalg-13.html#proof-a",
    "la_transinv": "linalg-13.html#proof-b",
    "la_cob": "linalg-13.html#proof-d",
    "la_sim": "linalg-13.html#proof-e",
    "la_bidual": "linalg-14.html#proof-a",
    "la_dualmap": "linalg-14.html#proof-b",
    "la_transpose": "linalg-14.html#proof-d",
    "la_ann": "linalg-14.html#proof-e",
    "la_kerdual": "linalg-14.html#proof-f",
    "la_imspan": "linalg-15.html#proof-a",
    "la_rn": "linalg-15.html#proof-b",
    "la_tsr": "linalg-15.html#proof-c",
    "la_onesided": "linalg-15.html#proof-d",
    "la_rankcomp": "linalg-15.html#proof-e",
    "la_normal": "linalg-15.html#proof-f",
    "la_rowop": "linalg-16.html#proof-a",
    "la_echelon": "linalg-16.html#proof-b",
    "la_rcgauss": "linalg-16.html#proof-c",
    "la_rcnormal": "linalg-16.html#proof-d",
    "la_rcdual": "linalg-16.html#proof-e",
    "la_free": "linalg-17.html#proof-a",
    "la_partic": "linalg-17.html#proof-b",
    "la_invequiv": "linalg-17.html#proof-c",
    "la_elem": "linalg-17.html#proof-d",
    "la_prodelem": "linalg-17.html#proof-e",
    "la_gj": "linalg-17.html#proof-f",
    "la_detrow": "linalg-18.html#proof-a",
    "la_dettri": "linalg-18.html#proof-b",
    "la_detinv": "linalg-18.html#proof-c",
    "la_detprod": "linalg-18.html#proof-d",
    "la_detuniq": "linalg-18.html#proof-e",
    "la_sign": "linalg-19.html#proof-a",
    "la_signmult": "linalg-19.html#proof-b",
    "la_leib": "linalg-19.html#proof-d",
    "la_dett": "linalg-20.html#proof-a",
    "la_exp": "linalg-20.html#proof-c",
    "la_cramer": "linalg-20.html#proof-d",
    "la_diag": "linalg-21.html#proof-a",
    "la_eigind": "linalg-21.html#proof-b",
    "la_eigdet": "linalg-21.html#proof-c",
    "la_charpoly": "linalg-21.html#proof-d"
  };
  const initialKey = location.hash.slice(1);
  if (Object.hasOwn(formerLessons, initialKey)) {
    const lesson = formerLessons[initialKey];
    location.replace(lesson.startsWith("linalg-") ? studyUrl(lesson) : new URL(lesson, location.href).href);
    return;
  }
  const readHash=()=>{const key=location.hash.slice(1).split("/")[0];if(Object.hasOwn(formerNodes,key)) return formerNodes[key];const initial=R.parseHash(G,location.hash);return G.byId[initial.id]&&typeof G.byId[initial.id]==="object"?initial.id:"mws";};
  const assetBase=new URL(".",document.currentScript.src);
  const hashSection=()=>location.hash.endsWith("/beweis")?"proof":"statement";
  const sectionHash=(id,section)=>R.hashFor(id,"read")+(section==="proof"?"/beweis":"");
  const current={id:readHash(),section:hashSection()};
  const hasProof=d=>Boolean(d.steps?.length||d.sketch?.length);
  const sections=new Set(["statement","proof","connections"]);
  const layouts=new Set(["tree","path","around"]);
  const trails=[];
  const openKeys=new Set();
  const sources=new Map();let fullSource=null,sourceQueue=Promise.resolve();
  const board=B.createBoard({drawing:$("treeDrawing"),viewport:$("canvas"),navigate:id=>navigate(id),showRelation,onChange:updateBoard});
  function updateBoard(graph,state) {
    document.querySelectorAll("[data-layout]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.layout===state.layout)));
    document.querySelectorAll("[data-direction]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.direction===state.direction)));
    if(current.section==="connections")renderConnections();
  }
  function showRelation(edge) {
    const host=$("relation");host.replaceChildren();host.hidden=!edge;
    if(!edge)return;
    const heading=el("div",undefined,"relation-head");
    const title=el("div",undefined,"relation-pair");title.append(icon("link"),el("strong",B.name(edge.from)+" → "+B.name(edge.to)));
    const close=button("",()=>board.clearEdge(),"icon-btn","close");close.setAttribute("aria-label","Beziehung schliessen");
    heading.append(title,close);
    host.append(heading,el("p",B.explanation(edge)));
    if(matchMedia("(max-width: 700px)").matches && host.getBoundingClientRect().bottom>innerHeight)host.scrollIntoView({block:"nearest"});
  }
  function selectSection(section) {
    current.section=sections.has(section)?section:"statement";
    history.replaceState({...history.state,section:current.section},"",sectionHash(current.id,current.section));
    renderBook();
    $("bookBody").focus({preventScroll:true});
  }
  function navigate(id,section="statement",remember=true) {
    if(!Object.hasOwn(G.byId,id))return;
    if(remember && (id!==current.id || section!==current.section)){
      trails.push({id:current.id,section:current.section,layout:board.state.layout,direction:board.state.direction,terms:board.state.terms});
      history.pushState({satzbaum:true,section},"",sectionHash(id,section));
    }
    current.id=id;current.section=section;hideResults();renderBook();board.reset({id});updateBack();
  }
  function updateBack() {$("back").disabled=!trails.length;}
  $("back").onclick=()=>{if(trails.length)history.back();};
  window.addEventListener("popstate",ev=>{
    const id=readHash(), prev=trails[trails.length-1];
    if(prev?.id===id){
      trails.pop();current.id=id;current.section=prev.section;renderBook();board.reset({id,layout:prev.layout,direction:prev.direction,terms:prev.terms});
    }else{current.id=id;current.section=ev.state?.section||hashSection();board.reset({id});renderBook();}
    hideResults();updateBack();
  });
  function refButton(id) {
    const n=G.byId[id],b=button("",()=>navigate(id),"entry");
    b.replaceChildren(el("span",nTitle(id)),el("small",n.ref+" · "+page(n)),icon("chevron"));
    return b;
  }
  function typeset(tex, display) {
    const math = document.createElementNS("http://www.w3.org/1998/Math/MathML", "math");
    math.setAttribute("display",display ? "block" : "inline");
    // Markup is compiled from the local, reviewed TeX catalogue at build time.
    math.innerHTML = window.StudyMath[tex];
    return math;
  }
  function appendReadingText(parent, value) {
    value.split(/(\$[^$]+\$)/g).forEach(piece => {
      if (piece.startsWith("$") && piece.endsWith("$")) {
        const inline = el("span",undefined,"inline-math");
        inline.append(typeset(piece.slice(1,-1),false));parent.append(inline);
      } else parent.append(document.createTextNode(piece));
    });
  }
  function formula(value,id,primary=false) {
    const box=el("div",undefined,primary?"equation main-equation":"equation");
    for (const tex of value) {
      const row=el("div",undefined,"equation-row");
      const print=el("span",undefined,"math-print"), ink=el("span",undefined,"math-ink");
      ink.append(typeset(tex,true));print.append(ink);row.append(print);box.append(row);
    }
    return box;
  }
  // Fit each complete expression to its actual column, including nested proof disclosures.
  let frame=0;
  function fitReadingMath() {
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(() => {
      for(const math of document.querySelectorAll(".equation-row math,.inline-math math")){
        const host=math.closest(".equation-row") || math.closest("p");
        const width=host?.getBoundingClientRect().width || 0;
        if(!width)continue;
        math.style.removeProperty("font-size");
        const print=math.closest(".math-print");
        const ink=print?.firstElementChild;
        if(print){print.style.width="";ink.style.transform="";}
        const natural=math.getBoundingClientRect().width;
        const room=Math.max(1,width-4);
        if(natural>room){
          const size=parseFloat(getComputedStyle(math).fontSize);
          const fit=size*room/natural;
          const minimum=parseFloat(getComputedStyle(document.documentElement).fontSize)*1.15;
          math.style.fontSize=(print?Math.max(Math.min(size,minimum),fit):fit)+"px";
          const measured=math.getBoundingClientRect().width;
          if(print && measured>room){
            print.style.width=room+"px";
            ink.style.transform="scaleX("+room/measured+")";
          }
        }
      }
    });
  }
  new ResizeObserver(fitReadingMath).observe($("bookBody"));
  new MutationObserver(fitReadingMath).observe($("bookBody"),{childList:true,subtree:true});
  document.addEventListener("toggle",fitReadingMath,true);
  document.fonts.ready.then(fitReadingMath);
  function disclosure(label,content,key) {
    const d=el("details",undefined,"disclosure"),s=el("summary");s.append(el("span",label),icon("down"));d.append(s);
    let built=false;
    const populate=()=>{if(!built&&d.open){built=true;content(d);}};
    if(key && openKeys.has(key)){d.open=true;populate();}
    d.addEventListener("toggle",()=>{if(key){if(d.open)openKeys.add(key);else openKeys.delete(key);}populate();});
    return d;
  }
  function inline(id,label,path) {
    if(path.includes(id))return refButton(id);
    const n=G.byId[id],data=R.data[id];
    return disclosure(label+" · "+n.ref,d=>{
      const nest=el("div",undefined,"inline-reading");nest.append(el("h4",nTitle(id)),el("p",data.statement||n.intuition));
      if(data.formula)nest.append(formula(data.formula,id,true));
      if(hasProof(data)){
        nest.append(el("h4","Beweisskizze"),proofSteps(id,[...path,id]),studyLinks(n));
      }
      nest.append(button("Auf der Tafel öffnen",()=>navigate(id),"text-action","tree"));d.append(nest);
    },path.join("/")+"/"+id+"/"+label);
  }
  function proofSteps(id,path) {
    const data=R.data[id],root=el("div");
    if(data.steps?.length){
      const ol=el("ol",undefined,"proof-steps");
      for(const [title,body,eq,refs] of data.steps){
        const li=el("li");li.append(el("h4",title),el("p",body));
        if(eq)li.append(formula(eq,id));for(const [target,label] of refs)li.append(inline(target,label,path));ol.append(li);
      }root.append(ol);
    }else if(data.sketch){
      for(const paragraph of data.sketch)root.append(el("p",paragraph));
    }else if(/^Axiom/.test(G.byId[id].ref))root.append(el("p","Dieses Axiom wird im Skript als Grundlage vorausgesetzt."));
    else if(/^Definition/.test(G.byId[id].ref))root.append(el("p","Dieser Eintrag legt einen Begriff fest. Unter «Bezüge» siehst du, welche Sätze ihn verwenden."));
    else root.append(el("p","Den vollständigen Beweis findest du auf der Originalseite."));
    for(const target of R.references(G,id))root.append(inline(target,nTitle(target),path));
    return root;
  }
  function displayStatement(n,d){
    const box=$("bookBody");
    box.append(el("p",d.statement||"Die vollständige Aussage mit allen Voraussetzungen steht auf der Originalseite.","statement"));
    if(d.formula)box.append(formula(d.formula,n.id,true));
    box.append(el("h3","Die Idee"),el("p",n.intuition));
    if(d.example)box.append(disclosure("Beispiel",p=>p.append(el("p",d.example)),n.id+"/example"));
    if(d.terms?.length)box.append(disclosure("Begriffe nachschlagen",p=>{for(const [id,label] of d.terms)p.append(inline(id,label,[n.id]));},n.id+"/terms"));
    const action=button(hasProof(d)?"Beweis lesen":"Bezüge ansehen",()=>selectSection(hasProof(d)?"proof":"connections"),"primary-action");
    action.append(icon("next"));box.append(action);
  }
  function studyLinks(n){
    const data=R.data[n.id],nav=el("nav",undefined,"study-links");
    nav.setAttribute("aria-label","Lernmaterial zu "+n.ref);
    const card=el("a",data.cardId?"Zur Flashcard":"Zur Satzbaum-Flashcard");
    card.href=data.cardId
      ? studyUrl("FlashcardsAnalysis_designspace/Analysis_Lerplatform/analysis/index.html?lang=de#/session/card/"+encodeURIComponent(data.cardId))
      : new URL("karten/"+n.id+".html",assetBase).href;
    const lesson=el("a",data.lesson.label);
    lesson.href=studyUrl(data.lesson.url.replace("https://study-hub.ch/",""));
    nav.append(card,lesson);
    return nav;
  }
  function proof(n){
    const host=$("bookBody");
    const result=hasProof(R.data[n.id]);
    host.append(el("h3",result?"Beweisskizze":"Zum Begriff"),studyLinks(n),proofSteps(n.id,[n.id]));
    if(n.id==="mws")host.append(disclosure("Selbst prüfen",d=>{d.append(el("p","Warum wird von f ein affiner Term abgezogen?"),disclosure("Antwort anzeigen",a=>a.append(el("p","Damit die Randwerte gleich werden und der Satz von Rolle anwendbar ist."))));},n.id+"/check"));
    host.append(button(result?"Originalstelle im Skript öffnen":"Definition oder Axiom im Skript öffnen",openSource,"text-action","external"));
  }
  function renderConnections() {
    const host=$("bookBody");host.replaceChildren();
    const all=G.edges(G.nodes.map(n=>n.id),true),focus=current.id;
    const groups=[["Im Beweis verwendet",all.filter(e=>e.to===focus&&e.type==="proof")],["Begriffe",all.filter(e=>e.to===focus&&e.type==="definition")],["Wird verwendet in",all.filter(e=>e.from===focus)]];
    for(const [label,edges] of groups){if(!edges.length)continue;host.append(el("h3",label));
      for(const edge of edges){
        const id=edge.from===focus?edge.to:edge.from;
        host.append(disclosure(B.name(id)+" · "+G.byId[id].ref,d=>{
          d.append(el("p",B.explanation(edge)),button("Auf der Tafel öffnen",()=>navigate(id),"text-action","tree"));
        },focus+"/link/"+B.key(edge)));
      }
    }
    if(!host.children.length)host.append(el("p","Für diesen Eintrag sind keine Beziehungen erfasst."));
  }
  function renderBook(){
    const n=G.byId[current.id],d=R.data[n.id];
    $("sourcePage").textContent=page(n);$("cite").textContent=n.ref+"   ·   Kapitel "+n.chapter;
    $("bookTitle").textContent=nTitle(n.id);
    updateBookmark();
    document.querySelectorAll("[data-section]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.section===current.section)));
    $("bookBody").replaceChildren();$("bookBody").tabIndex=-1;
    if(current.section==="statement")displayStatement(n,d);
    else if(current.section==="proof")proof(n);else renderConnections();
    $("book").scrollTop=0;$("bookBody").scrollTop=0;
    document.title=nTitle(n.id)+" · Satzbaum | StudyHub";
  }
  $("mobileRead").onclick=()=>{$("bookTitle").focus({preventScroll:true});$("book").scrollIntoView({block:"start"});};
  document.querySelectorAll("[data-layout]").forEach(b=>b.onclick=()=>{if(layouts.has(b.dataset.layout))board.reset({layout:b.dataset.layout});});
  document.querySelectorAll("[data-direction]").forEach(b=>b.onclick=()=>board.reset({direction:b.dataset.direction}));
  document.querySelectorAll("[data-section]").forEach(b=>b.onclick=()=>selectSection(b.dataset.section));
  const bookmarkPrefix = "studyhub.satzbaum.bookmark.";
  const sessionBookmarks = new Set();
  let canStore = true;
  // Same StudyHub login and private Swiss data client as Exam Dive. Guests stay local.
  const authKey = "sb-qgntwqqmpdiwexnwsmnm-auth-token";
  const itemPrefix = "satzbaum:bookmark:";
  const accountBookmarks = new Set();
  let accountClient, busy = false, loadedAccount = false, signedIn = false;
  try { signedIn = Boolean(localStorage.getItem(authKey)); } catch {}
  function bookmarkStatus(message) {
    $("bookmarkStatus").textContent = message;
    $("bookmarkStatus").hidden = !message;
  }
  async function refreshAccountBookmarks() {
    if (!signedIn || busy) return;
    busy = true;
    updateBookmark();
    try {
      if (!accountClient) {
        const {account} = await import(new URL("dive/auth.js", siteRoot).href);
        accountClient = await account();
        if (!accountClient) throw new Error("account unavailable");
      }
      const keys = G.nodes.map(node => itemPrefix + node.id);
      const {data, error} = await accountClient.sb.from("item_state")
        .select("item_id").eq("user_id", accountClient.user.id).in("item_id", keys);
      if (error || !Array.isArray(data)) throw new Error("list unavailable");
      accountBookmarks.clear();
      for (const row of data) accountBookmarks.add(row.item_id.slice(itemPrefix.length));
      loadedAccount = true;
      bookmarkStatus("");
    } catch {
      bookmarkStatus("Die Merkliste im Konto ist gerade nicht erreichbar. Öffne sie erneut, um es nochmals zu versuchen.");
    } finally {
      busy = false;
      updateBookmark();
      if ($("directory").open && !$("savedList").hidden) showDirectory(true);
    }
  }
  function isSaved(id) {
    if (signedIn) return accountBookmarks.has(id);
    if (canStore) {
      try { return localStorage.getItem(bookmarkPrefix + id) === "1"; }
      catch { canStore = false; }
    }
    return sessionBookmarks.has(id);
  }
  function updateBookmark() {
    const saved = isSaved(current.id);
    const control = $("bookmark");
    control.disabled = busy;
    control.setAttribute("aria-pressed", String(saved));
    control.title = saved ? "Lesezeichen entfernen" : "Satz merken";
    control.setAttribute("aria-label", control.title);
  }
  $("bookmark").onclick = async () => {
    const id = current.id;
    if (signedIn) {
      if (busy) return;
      if (!loadedAccount) { await refreshAccountBookmarks(); if (!loadedAccount || id !== current.id) return; }
      const remove = accountBookmarks.has(id);
      busy = true;
      updateBookmark();
      try {
        const {data} = await accountClient.sb.auth.getSession();
        if (data?.session?.user?.id !== accountClient.user.id) { location.reload(); return; }
        const rows = accountClient.sb.from("item_state"), item = itemPrefix + id;
        const {error} = remove
          ? await rows.delete().eq("user_id", accountClient.user.id).eq("item_id", item)
          : await rows.upsert({item_id: item, updated_at: new Date().toISOString()});
        if (error) throw new Error("write failed");
        if (remove) accountBookmarks.delete(id);
        else accountBookmarks.add(id);
        bookmarkStatus("");
      } catch {
        bookmarkStatus("Das Lesezeichen konnte nicht im Konto geändert werden. Versuche es nochmals.");
      } finally {
        busy = false;
        updateBookmark();
      }
      return;
    }
    const saved = !isSaved(id);
    if (saved) sessionBookmarks.add(id);
    else sessionBookmarks.delete(id);
    if (canStore) {
      try {
        if (saved) localStorage.setItem(bookmarkPrefix + id, "1");
        else localStorage.removeItem(bookmarkPrefix + id);
      } catch { canStore = false; }
    }
    updateBookmark();
  };
  function showDirectory(savedOnly) {
    $("showChapters").setAttribute("aria-pressed", String(!savedOnly));
    $("showSaved").setAttribute("aria-pressed", String(savedOnly));
    $("chapters").hidden = savedOnly;
    const list = $("savedList");
    list.hidden = !savedOnly;
    if (!savedOnly) return;
    list.replaceChildren();
    if (signedIn && !loadedAccount) {
      list.append(el("p", busy ? "Gemerkte Sätze werden geladen …" : $("bookmarkStatus").textContent));
      return;
    }
    for (const {ids} of R.chapters) {
      for (const id of ids.filter(isSaved)) {
        const entry = refButton(id);
        entry.addEventListener("click", () => $("directory").close());
        list.append(entry);
      }
    }
    if (!list.childElementCount) list.append(el("p", "Tippe im Lehrbuch auf das Lesezeichen neben der Satznummer, um einen Satz hier abzulegen."));
  }
  $("showChapters").onclick = () => showDirectory(false);
  $("showSaved").onclick = () => { showDirectory(true); refreshAccountBookmarks(); };
  window.addEventListener("pageshow", () => refreshAccountBookmarks());
  window.addEventListener("focus", () => refreshAccountBookmarks());
  window.addEventListener("storage", event => {
    if (event.key === authKey || event.key === null) {
      // Rebind the list on account switches, including sign-in in another tab.
      const owner = value => { try { return JSON.parse(value)?.user?.id || ""; } catch { return ""; } };
      if (event.key === null || owner(event.oldValue) !== owner(event.newValue)) { location.reload(); return; }
    }
    if (!event.key.startsWith(bookmarkPrefix)) return;
    updateBookmark();
    if ($("directory").open && !$("savedList").hidden) showDirectory(true);
  });
  $("discuss").onclick = () => {
    const n = G.byId[current.id];
    const label = n.ref + " · " + nTitle(n.id);
    $("discussionRef").textContent = label;
    const number = n.ref.match(/\d+\.\d+/);
    const topic = "Satzbaum-" + (number ? number[0].replace(".", "-") : n.id);
    const forum = new URL("de/community.html", siteRoot);
    forum.searchParams.set("topic", topic);
    forum.hash = "forum";
    $("forumLink").href = forum.href;
    const report = new URL("de/feedback.html", siteRoot);
    report.searchParams.set("satz", n.id);
    report.searchParams.set("stelle", label);
    if (current.section === "proof") report.searchParams.set("beweis", "1");
    $("mistakeLink").href = report.href;
    $("discussion").showModal();
  };
  $("openIndex").onclick=()=>{
    showDirectory(false);
    const host=$("chapters");host.replaceChildren();
    for(const chapter of R.chapters){
      const heading="Kapitel "+G.byId[chapter.ids[0]].chapter+" · "+chapter.name;
      const fold=disclosure(heading,box=>{
        for(const id of chapter.ids){const b=refButton(id);b.addEventListener("click",()=>$("directory").close());box.append(b);}
      });fold.open=chapter.ids.includes(current.id);host.append(fold);
    }$("directory").showModal();
  };
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
  function hideResults(){ $("results").hidden=true;$("search").setAttribute("aria-expanded","false");}
  function search(){
    const field=$("search"),host=$("results"), q=field.value.trim().toLocaleLowerCase("de-CH");host.replaceChildren();
    if(!q){hideResults();return;}
    const matches=new Set(R.search(G,q));
    const hits=G.nodes.filter(n=>matches.has(n)||B.name(n.id).toLocaleLowerCase("de-CH").includes(q));
    host.hidden=false;field.setAttribute("aria-expanded","true");
    if(!hits.length){host.append(el("p","Kein passender Eintrag. Versuche einen Namen oder eine Skriptnummer."));return;}
    hits.forEach(n=>{const b=refButton(n.id);b.addEventListener("click",()=>{field.value="";$("bookTitle").focus({preventScroll:true});});host.append(b);});
  }
  $("search").oninput=search;$("search").onfocus=search;
  document.querySelector(".search").addEventListener("keydown",e=>{
    const items=[...$("results").querySelectorAll("button")],i=items.indexOf(document.activeElement);
    if(e.key==="Escape"){hideResults();return;}
    if($("results").hidden)return;
    if(e.key==="Enter"&&i<0&&items.length){e.preventDefault();items[0].click();}
    if(e.key==="ArrowDown"&&items.length){e.preventDefault();items[Math.min(i+1,items.length-1)].focus();}
    if(e.key==="ArrowUp"&&i>=0){e.preventDefault();(i?items[i-1]:$("search")).focus();}
  });
  document.addEventListener("click",e=>{if(!e.target.closest(".search"))hideResults();});
  document.addEventListener("keydown",e=>{
    if(e.key==="/"&&!document.querySelector("dialog[open]")&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();$("search").focus();}
    if(e.key==="Escape"&&!$("relation").hidden)board.clearEdge();
  });
  function originalUrl(n){const url=fullSource||sources.get(n.chapter);return url?url+"#page="+G.sourcePage(n,Boolean(fullSource)):null;}
  function renderSource(){
    const host=$("sourcePreview"),n=G.byId[current.id],url=originalUrl(n);host.replaceChildren();
    if(!url){
      const online=el("a",n.ref+" · "+page(n)+" im StudyHub-Skript öffnen");
      online.href=studyUrl("de/script.html#p"+n.page);
      host.append(online);return;
    }
    const link=el("a",n.ref+" · "+page(n)+" im neuen Tab öffnen");link.href=url;link.target="_blank";link.rel="noopener";
    const frame=el("iframe");frame.title=nTitle(n.id)+" – Originalskript";frame.src=url;frame.loading="lazy";host.append(link,frame);
  }
  function openSource(){renderSource();if(!$("source").open)$("source").showModal();}
  $("originalLink").onclick=openSource;$("sourceButton").onclick=openSource;
  async function gitBlobSha(file){
    const bytes=new Uint8Array(await file.arrayBuffer()),head=new TextEncoder().encode("blob "+bytes.length+"\0");
    const blob=new Uint8Array(head.length+bytes.length);blob.set(head);blob.set(bytes,head.length);
    return [...new Uint8Array(await crypto.subtle.digest("SHA-1",blob))].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  async function loadSources(files){
    $("sourcestatus").textContent="Originaldatei wird geprüft …";const feedback=[];
    for(const file of files){try{
      const sha=await gitBlobSha(file);
      if(sha===G.fullSource.sha){if(fullSource)URL.revokeObjectURL(fullSource);fullSource=URL.createObjectURL(file);feedback.push("Vollständiges Skript bestätigt.");continue;}
      const chapter=Object.entries(G.sources).find(([,s])=>s.sha===sha);
      if(!chapter){feedback.push(file.name+" passt nicht zur Ausgabe vom 7. September 2026.");continue;}
      const ch=Number(chapter[0]);if(sources.has(ch))URL.revokeObjectURL(sources.get(ch));sources.set(ch,URL.createObjectURL(file));feedback.push("Kapitel "+ch+" bestätigt.");
    }catch{feedback.push("Die Datei konnte nicht geprüft werden. Öffne die Vorschau über HTTPS oder localhost.");}}
    $("sourcestatus").textContent=feedback.join(" ");renderSource();
  }
  $("sourcefiles").onchange=e=>{const files=[...e.target.files];if(files.length)sourceQueue=sourceQueue.then(()=>loadSources(files));};
  renderBook();board.reset({id:current.id});updateBack();hideResults();
  refreshAccountBookmarks();
})();
