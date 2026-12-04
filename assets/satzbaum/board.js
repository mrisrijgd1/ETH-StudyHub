(() => {
  "use strict";
  const G = window.Satzbaum;
  const NS = "http://www.w3.org/2000/svg";
  const shortTitles = {
    rolle: "Satz von Rolle", regeln: "Ableitungsregeln", extremwert: "Extremwertsatz",
    extremum: "Innere Extremstelle", beschr: "Beschränktheit", sup: "Supremum",
    konstanz: "Konstanz", monoton: "Monotonie", hinreichend: "Lokale Extrema",
    konvex: "Konvexitätskriterium", sekante: "Sekantenkriterium", konvdef: "Konvexität",
    vollst: "Vollständigkeitsaxiom", komposition: "Stetige Verknüpfung", lokalfolge: "Extremstellen",
    konv2: "Zweite Ableitung", schranken: "Schranken", lhopital: "Regel von de l’Hôpital"
  };
  Object.assign(shortTitles, {
    "r4-12":"Riemann-Kriterium", "r5-3":"Cauchy-Schwarz", "r5-53":"Stetige Operationen",
    "r6-14":"Limes superior und inferior", "r7-35":"Absolute Umordnung", "r7-48":"Stetiger Grenzwert",
    "r7-49":"Grenzwert im Integral", "r8-60":"Homogene DGL", "r8-61":"Inhomogene DGL",
    "r9-33":"Uneigentliches Integral"
  });
  const name = id => shortTitles[id] || G.byId[id].title;
  const key = edge => [edge.from, edge.to, edge.type].join("/");
  const allIds = G.nodes.map(n => n.id);
  const defReasons = {
    stetig: "Die Stetigkeit auf dem ganzen Intervall gehört zu den Voraussetzungen.",
    diff: "Die Differenzierbarkeit im Innern des Intervalls gehört zu den Voraussetzungen.",
    maximum: "Der Extremwertsatz sichert ein Maximum. Dieser Begriff verlangt, dass der grösste Wert tatsächlich angenommen wird.",
    minimum: "Der Extremwertsatz sichert ein Minimum. Dieser Begriff verlangt, dass der kleinste Wert tatsächlich angenommen wird.",
    lokal: "Der Begriff des lokalen Extremums legt fest, mit welchen benachbarten Funktionswerten verglichen wird.",
    konvdef: "Die definierende Ungleichung für Konvexität bestimmt, welche Eigenschaft hier nachgewiesen wird.",
    schranken: "Das Supremum ist die kleinste obere Schranke. Der Begriff der oberen Schranke steckt deshalb direkt in seiner Charakterisierung."
  };
  const specificTerms = {
    "diff/extremum": "Nur wenn die Ableitung an der inneren Extremstelle existiert, müssen die beiden einseitigen Grenzwerte übereinstimmen.",
    "diff/konstanz": "Das Kriterium vergleicht die Konstanz einer Funktion mit dem Verschwinden ihrer Ableitung.",
    "diff/konv2": "Die zweite Ableitung ist die Ableitung von f′. Ihr Vorzeichen gibt Auskunft über die Monotonie von f′.",
    "diff/lokalfolge": "Das Korollar unterscheidet zwischen nicht differenzierbaren inneren Extremstellen und solchen mit Ableitung null.",
    "stetig/komposition": "Die Stetigkeit der inneren und der äusseren Funktion wird an den jeweils passenden Stellen vorausgesetzt.",
    "diff/konvex": "Das Kriterium vergleicht die Konvexität von f mit der Monotonie der Ableitung f′.",
    "diff/monoton": "Das Vorzeichen der Ableitung wird über den Mittelwertsatz auf die Änderung von f übertragen.",
    "diff/hinreichend": "Die Kriterien untersuchen, wie sich die Ableitungen von f an und um eine mögliche Extremstelle verhalten."
  };
  function explanation(edge) {
    if (edge.type === "proof") {
      if (edge.from === "rolle" && edge.to === "mws") return "Die Hilfsfunktion hat an beiden Enden denselben Wert. Rolle liefert eine Stelle mit $F'(\\xi)=0$. Dort hat f dieselbe Steigung wie die Sekante.";
      if (edge.from === "regeln" && edge.to === "mws") return "Die Ableitungsregeln erlauben, den affinen Term von f abzuziehen und die Hilfsfunktion abzuleiten. So lässt sich aus $F'(\\xi)=0$ die gesuchte Steigung von f bestimmen.";
      return G.byId[edge.to].reasons[edge.from];
    }
    return specificTerms[edge.from + "/" + edge.to] || defReasons[edge.from] ||
      G.byId[edge.to].title + " verwendet den Begriff «" + G.byId[edge.from].title + "».";
  }
  function svg(tag, attributes = {}, text) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function activate(el, action) {
    el.addEventListener("click", action);
    el.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); action(event); }
    });
  }
  // Distances follow real proof links. Shared prerequisites occupy one place.
  function layers(focus, direction, includeTerms, depth) {
    const seen = new Set([focus]), rows = [[focus]], parents = new Map();
    for (let i = 0; i < depth; i++) {
      const next = [];
      for (const id of rows[i]) for (const child of G.neighbors(id, direction, includeTerms)) {
        if (seen.has(child)) continue;
        seen.add(child); next.push(child); parents.set(child, id);
      }
      if (!next.length) break;
      rows.push(next);
    }
    return {rows, parents};
  }
  function layoutTree(focus, direction, terms, depth) {
    const {rows, parents} = layers(focus, direction, terms, depth);
    const children = new Map();
    for (const [child, parent] of parents) {
      if (!children.has(parent)) children.set(parent, []);
      children.get(parent).push(child);
    }
    const placed = new Map(); let leaves = 0;
    function place(id, level) {
      const subs = children.get(id) || [];
      const xx = subs.map(child => place(child, level + 1));
      const x = xx.length ? (xx[0] + xx[xx.length - 1]) / 2 : 110 + leaves++ * 208;
      placed.set(id, {id, x, y:60 + level * 121});
      return x;
    }
    place(focus, 0);
    const points = rows.flat().map(id => placed.get(id));
    return {points, horizontal:false, edges:G.edges(points.map(n=>n.id), terms)};
  }
  function layoutPath(focus, direction, terms, depth) {
    const ids = [focus], edges = [];
    const distances = new Map();
    function reach(id) {
      if (!distances.has(id)) distances.set(id,1+Math.max(0,...G.neighbors(id,direction,false).map(reach)));
      return distances.get(id);
    }
    while (ids.length <= depth) {
      const at = ids[ids.length-1], options = G.neighbors(at, direction, terms).filter(id => !ids.includes(id));
      // Take a long proof chain; preserve the catalogue order when paths tie.
      options.sort((a,b) => reach(b)-reach(a));
      if (!options.length) break;
      const next = options[0];
      const link = G.edges([at,next], terms).find(e => e.from === (direction === "folgen" ? at : next) && e.to === (direction === "folgen" ? next : at));
      if (!link) break;
      ids.push(next); edges.push(link);
    }
    const points = ids.map((id, i) => ({id, x:i%2 ? 324 : 200, y:58+i*107}));
    return {points, edges, horizontal:false};
  }
  function layoutAround(focus, terms) {
    const left = G.neighbors(focus,"grundlagen",terms), right = G.neighbors(focus,"folgen",terms);
    const height = Math.max(180, (Math.max(left.length,right.length)-1)*93);
    const col = (ids, x) => ids.map((id,i) => ({id,x,y:58+height/2+(i-(ids.length-1)/2)*93}));
    const points = [{id:focus,x:375,y:58+height/2},...col(left,112),...col(right,638)];
    const edges = G.edges(points.map(n=>n.id),terms).filter(e=>e.from===focus||e.to===focus);
    return {points,edges,horizontal:true};
  }
  let overview;
  function layoutAll() {
    if(overview)return overview;
    const edges = G.edges(allIds, true), ranks = new Map();
    function rank(id) {
      if (!ranks.has(id)) ranks.set(id, Math.max(0,...edges.filter(e=>e.from===id).map(e=>rank(e.to)+1)));
      return ranks.get(id);
    }
    const rows = [];
    for (const id of allIds) (rows[rank(id)] ||= []).push(id);
    const order = new Map();
    for (const row of rows) {
      const center = id => {
        const parents = edges.filter(e=>e.from===id && order.has(e.to));
        return parents.length ? parents.reduce((s,e)=>s+order.get(e.to),0)/parents.length : 0;
      };
      row.sort((a,b)=>center(a)-center(b));
      row.forEach((id,i)=>order.set(id,i-(row.length-1)/2));
    }
    return overview = {points:rows.flatMap((row,level)=>row.map((id,i)=>({id,x:210*(i-(row.length-1)/2),y:58+level*114}))),edges,horizontal:false};
  }
  function bounds(points) {
    const xs=points.map(p=>p.x), ys=points.map(p=>p.y);
    return {x:(Math.min(...xs)+Math.max(...xs))/2, y:(Math.min(...ys)+Math.max(...ys))/2,
      width:Math.max(420,Math.max(...xs)-Math.min(...xs)+235), height:Math.max(205,Math.max(...ys)-Math.min(...ys)+100)};
  }
  function words(text, size) {
    const lines=[""];
    for (const word of text.split(" ")) {
      const prev=lines[lines.length-1];
      if (prev && (prev+" "+word).length>size) lines.push(word);
      else lines[lines.length-1]=(prev+" "+word).trim();
    }
    return lines;
  }
  function connector(a,b,horizontal) {
    if (horizontal) {
      const s = Math.sign(b.x-a.x), x1=a.x+101*s, x2=b.x-101*s, mid=(x1+x2)/2;
      return 'M '+x1+' '+a.y+' C '+mid+' '+a.y+', '+mid+' '+b.y+', '+x2+' '+b.y;
    }
    const sign=Math.sign(b.y-a.y)||1, dx=b.x-a.x;
    const x1=a.x+Math.min(38,Math.max(-38,dx*.12)), x2=b.x-Math.min(46,Math.max(-46,dx*.19));
    const y1=a.y+29*sign, y2=b.y-34*sign, bend=(y2-y1)*.55;
    return 'M '+x1+' '+y1+' C '+(x1+dx*.03)+' '+(y1+bend)+', '+(x2-dx*.09)+' '+(y2-bend*.8)+', '+x2+' '+y2;
  }
  function createBoard({drawing, viewport, navigate, showRelation, onChange}) {
    const state={id:"mws",layout:"tree",direction:"grundlagen",terms:false,overview:false,zoom:1,panX:0,panY:0,edge:null};
    let current, box, focusBox, viewWidth, viewHeight, fitting=false, drag=null, suppressClick=false;
    const range=document.getElementById("zoomRange");
    const maxZoom=6;
    let minZoom=.01;
    function local(depth) {
      if(state.layout==="around") return layoutAround(state.id,state.terms);
      if(state.layout==="path") return layoutPath(state.id,state.direction,state.terms,depth===2?3:7);
      return layoutTree(state.id,state.direction,state.terms,depth);
    }
    const camera = () => {
      if(!viewport.clientWidth || !viewport.clientHeight)return;
      const aspect=viewport.clientWidth/viewport.clientHeight;
      const fitWidth=b=>Math.max(b.width,b.height*aspect);
      const baseWidth=fitWidth(focusBox);
      const fitZoom=baseWidth/fitWidth(box);
      minZoom=Math.min(.01,fitZoom/2);
      if(fitting)state.zoom=fitZoom;
      viewWidth=baseWidth/state.zoom;
      viewHeight=viewWidth/aspect;
      const limit=(value,max)=>Math.max(-max,Math.min(max,value));
      state.panX=limit(state.panX,box.width/2+viewWidth*.22);
      state.panY=limit(state.panY,box.height/2+viewHeight*.22);
      drawing.setAttribute("viewBox",[box.x+state.panX-viewWidth/2,box.y+state.panY-viewHeight/2,viewWidth,viewHeight].join(" "));
      const percent=(100*state.zoom).toLocaleString("de-CH",{maximumFractionDigits:1})+" %";
      document.getElementById("zoomValue").value=percent;
      range.value=Math.log(state.zoom/minZoom)/Math.log(maxZoom/minZoom);
      range.setAttribute("aria-valuetext",percent);
      document.getElementById("zoomOut").disabled=state.zoom<=minZoom;
      document.getElementById("zoomIn").disabled=state.zoom>=maxZoom;
    };
    function nodeGroup(p) {
      const focused=p.id===state.id;
      const definition=/^(Definition|Axiom)/.test(G.byId[p.id].ref);
      const consequence=state.layout==="around" && !state.overview && G.neighbors(state.id,"folgen",state.terms).includes(p.id);
      const cls=focused?"focus":definition?"term":consequence?"consequence":"normal";
      const weight=G.byId[p.id].importance;
      const description=definition?"Begriff":{central:"Tragendes Resultat",regular:"Resultat",support:"Ergänzender Eintrag"}[weight];
      const g=svg("g",{class:"graph-node "+cls+" "+weight,role:"button",tabindex:"0","aria-label":G.byId[p.id].ref+" "+name(p.id)+" lesen · "+description,transform:"translate("+p.x+" "+p.y+")","data-node":p.id});
      if(focused) g.setAttribute("aria-current","true");
      g.append(svg("title",{},G.byId[p.id].ref+" · "+G.byId[p.id].title+" · "+description),svg("rect",{x:-99,y:-33,width:198,height:65,rx:4,class:"target-area"}));
      const title=name(p.id), lines=words(title,focused?21:18), long=lines.some(l=>l.length>16);
      const base=long?21:24;
      const font=focused?(long?25:30):weight==="support"?base*.83:weight==="central"?base*1.08:base;
      const y=focused?4:5;
      if(focused) {
        const rx=Math.max(72,Math.min(111,Math.max(...lines.map(l=>l.length))*font*.245+18));
        const ry=lines.length>1?42:35;
        g.append(svg("path",{class:"chalk-ring",d:'M '+(-rx-1)+' 1 C '+(-rx-6)+' '+(-ry*.9)+', '+(-rx*.35)+' '+(-ry-4)+', 5 '+(-ry)+' S '+(rx+5)+' '+(-ry*.70)+', '+rx+' 1 S '+(rx*.40)+' '+(ry+3)+', -8 '+ry+' S '+(-rx-1)+' '+(ry*.73)+', '+(-rx-1)+' -2'}));
      }
      const top=y-(lines.length-1)*9;
      g.append(svg("text",{class:"node-ref",y:top-18,"text-anchor":"middle"},G.byId[p.id].ref));
      lines.forEach((line,i)=>g.append(svg("text",{class:"node-title",y:top+8+i*20,"font-size":font,"text-anchor":"middle"},line)));
      activate(g,()=>{if(!suppressClick)navigate(p.id);});
      return g;
    }
    function draw(centerFocus=false) {
      const nearby=local(2);
      current=state.overview?layoutAll():local(3);
      box=bounds(current.points);
      const nearbyIds=new Set(nearby.points.map(p=>p.id));
      focusBox=state.overview?bounds(nearby.points):bounds(current.points.filter(p=>nearbyIds.has(p.id)));
      if(centerFocus){
        state.panX=focusBox.x-box.x;
        state.panY=focusBox.y-box.y;
      }
      const map=new Map(current.points.map(p=>[p.id,p]));
      const defs=svg("defs");
      for(const type of ["proof","definition","chosen"]) {
        const m=svg("marker",{id:"tip-"+type,viewBox:"0 0 12 12",markerWidth:9,markerHeight:9,refX:9.4,refY:6,orient:"auto",markerUnits:"userSpaceOnUse"});
        m.append(svg("path",{d:"M 2 1.5 L 9.5 6 L 2 10.5",class:"tip "+type}));defs.append(m);
      }
      const edges=svg("g",{"aria-label":"Verbindungen"}),nodes=svg("g",{"aria-label":"Einträge"});
      for(const edge of current.edges) {
        const selected=state.edge===key(edge), type=selected?"chosen":edge.type;
        const g=svg("g",{class:"graph-edge "+edge.type+(selected?" selected":""),role:"button",tabindex:"0","aria-pressed":String(selected),"aria-label":"Beziehung: "+name(edge.from)+" → "+name(edge.to),"data-edge":key(edge)});
        const d=connector(map.get(edge.from),map.get(edge.to),current.horizontal);
        g.append(svg("title",{},name(edge.from)+" → "+name(edge.to)),svg("path",{class:"edge-hit",d}),svg("path",{class:"edge-line",d,"marker-end":"url(#tip-"+type+")"}));
        if (state.id==="mws" && state.layout==="tree" && state.direction==="grundlagen" && !state.terms && !state.overview && edge.from==="rolle" && edge.to==="mws") {
          const a=map.get(edge.from),b=map.get(edge.to);
          g.append(svg("text",{class:"edge-annotation",x:(a.x+b.x)/2-11,y:(a.y+b.y)/2-1,"text-anchor":"end"},"liefert ξ"));
        }
        activate(g,()=>{if(!suppressClick)selectEdge(edge);});edges.append(g);
      }
      current.points.forEach(p=>nodes.append(nodeGroup(p)));
      drawing.replaceChildren(defs,edges,nodes); camera();
      const extra=state.overview?"Gesamtansicht":state.layout==="path"?"Ein Beweisweg":state.layout==="around"?"Direkte Beziehungen":state.direction==="grundlagen"?"Beweisgrundlagen":"Folgerungen";
      document.getElementById("graphCount").textContent=extra+" · "+current.points.length+" von "+G.nodes.length;
      document.getElementById("scopeSwitch").hidden=state.layout==="around"||state.overview;
      document.getElementById("includeTerms").checked=state.terms||state.overview;
      document.getElementById("includeTerms").disabled=state.overview;
      onChange?.(current,state);
    }
    function selectEdge(edge) {
      if(state.edge===key(edge)) {clearEdge();return;}
      state.edge=key(edge);
      for(const g of drawing.querySelectorAll("[data-edge]")) {
        const selected=g.dataset.edge===state.edge;
        g.classList.toggle("selected",selected);g.setAttribute("aria-pressed",String(selected));
        g.querySelector(".edge-line").setAttribute("marker-end","url(#tip-"+(selected?"chosen":g.classList.contains("definition")?"definition":"proof")+")");
      }
      showRelation(edge);
    }
    function clearEdge() {state.edge=null;showRelation(null);if(current)draw();}
    function reset(update) {
      Object.assign(state,{overview:false,zoom:1,edge:null},update);
      fitting=false;
      showRelation(null);draw(true);
    }
    function zoomTo(value,anchorX=0,anchorY=0) {
      const next=Math.max(minZoom,Math.min(maxZoom,value));
      if(!Number.isFinite(next)||next===state.zoom)return;
      const ratio=state.zoom/next;
      state.panX+=anchorX*viewWidth*(1-ratio);
      state.panY+=anchorY*viewHeight*(1-ratio);
      state.zoom=next;
      fitting=false;
      camera();
    }
    function anchor(x,y){
      const r=drawing.getBoundingClientRect();
      return [(x-r.left)/r.width-.5,(y-r.top)/r.height-.5];
    }
    const zoomBy=factor=>zoomTo(state.zoom*factor);
    document.getElementById("zoomIn").onclick=()=>zoomBy(1.12);
    document.getElementById("zoomOut").onclick=()=>zoomBy(1/1.12);
    range.oninput=()=>zoomTo(minZoom*Math.pow(maxZoom/minZoom,range.valueAsNumber));
    range.onkeydown=e=>{
      const factor={ArrowRight:1.05,ArrowUp:1.05,ArrowLeft:1/1.05,ArrowDown:1/1.05};
      if(factor[e.key]){e.preventDefault();zoomBy(factor[e.key]);}
    };
    document.getElementById("fitAll").onclick=()=>{
      fitting=true;
      state.overview=true;
      state.panX=state.panY=0;
      draw();
    };
    document.getElementById("focusSelection").onclick=()=>reset({});
    document.getElementById("includeTerms").onchange=e=>reset({terms:e.target.checked});
    drawing.addEventListener("keydown",e=>{
      if(e.key==="Escape"){clearEdge();return;}
      const keyPan={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
      if(keyPan[e.key]){e.preventDefault();state.panX+=keyPan[e.key][0]*viewWidth;state.panY+=keyPan[e.key][1]*viewHeight;camera();}
      if(["+","=","-"].includes(e.key)){e.preventDefault();zoomBy(e.key==="-"?1/1.12:1.12);}
    });
    const fingers=new Map();
    let pinch=null;
    drawing.addEventListener("wheel",e=>{
      e.preventDefault();
      const unit=e.deltaMode===1?16:e.deltaMode===2?viewport.clientHeight:1;
      const delta=Math.max(-140,Math.min(140,e.deltaY*unit));
      zoomTo(state.zoom*Math.exp(-delta*.002),...anchor(e.clientX,e.clientY));
    },{passive:false});
    function gesture(){
      const [a,b]=fingers.values();
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)};
    }
    drawing.addEventListener("pointerdown",e=>{
      if(e.button!==0)return;
      if(e.pointerType==="touch"){
        fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(fingers.size>=2){
          if(fingers.size===2){
            pinch=gesture();
            for(const id of fingers.keys())drawing.setPointerCapture(id);
          }
          drag=null;suppressClick=true;return;
        }
      }
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:state.panX,py:state.panY,moved:false};
    });
    drawing.addEventListener("pointermove",e=>{
      if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pinch&&fingers.size===2){
        const next=gesture();
        const [x,y]=anchor(pinch.x,pinch.y);
        if(pinch.distance>0 && next.distance>0)zoomTo(state.zoom*next.distance/pinch.distance,x,y);
        state.panX+=(pinch.x-next.x)*viewWidth/viewport.clientWidth;
        state.panY+=(pinch.y-next.y)*viewHeight/viewport.clientHeight;
        pinch=next;camera();
        return;
      }
      if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<5)return;
      if(!drag.moved){drawing.setPointerCapture(e.pointerId);drawing.classList.add("panning");}
      drag.moved=true;state.panX=drag.px-dx*viewWidth/viewport.clientWidth;state.panY=drag.py-dy*viewHeight/viewport.clientHeight;camera();
    });
    function finishPointer(e){
      const wasPinching=Boolean(pinch);
      fingers.delete(e.pointerId);
      pinch=fingers.size===2?gesture():null;
      if(!wasPinching&&(!drag||drag.id!==e.pointerId)&&!suppressClick)return;
      suppressClick=wasPinching||Boolean(drag?.moved)||suppressClick;drag=null;drawing.classList.remove("panning");
      if(drawing.hasPointerCapture(e.pointerId))drawing.releasePointerCapture(e.pointerId);
      if(!fingers.size)setTimeout(()=>{suppressClick=false;},0);
    }
    drawing.addEventListener("pointerup",finishPointer);
    drawing.addEventListener("pointercancel",finishPointer);
    new ResizeObserver(()=>{if(current)camera();}).observe(viewport);
    return {state,reset,draw,selectEdge,clearEdge};
  }
  window.StudyBoard={name,key,explanation,createBoard};
})();
