(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Satzbaum=api;})(globalThis,function(){
"use strict";
const nodes=[
  {
    "id": "mws",
    "ref": "Theorem 8.29",
    "title": "Mittelwertsatz",
    "page": 385,
    "rank": 0,
    "proof": [
      "rolle",
      "regeln"
    ],
    "defs": [
      "stetig",
      "diff"
    ],
    "intuition": "Die Sekantensteigung wird im Innern als Tangentensteigung angenommen.",
    "hypotheses": [
      "a < b; reellwertige Funktion auf [a,b]",
      "Stetigkeit auf [a,b]",
      "Differenzierbarkeit auf (a,b)"
    ],
    "reasons": {
      "rolle": "Die Hilfsfunktion F(x) = f(x) − ((f(b)−f(a))/(b−a))(x−a) hat gleiche Randwerte. Rolle liefert F′(ξ)=0.",
      "regeln": "Die Summenregel und skalare Multiplikation liefern die Ableitung der Hilfsfunktion."
    }
  },
  {
    "id": "rolle",
    "ref": "Satz 8.28",
    "title": "Rolle",
    "page": 384,
    "rank": 1,
    "proof": [
      "extremwert",
      "extremum"
    ],
    "defs": [
      "stetig",
      "diff"
    ],
    "intuition": "Gleiche Randwerte erzwingen eine waagrechte Tangente.",
    "hypotheses": [
      "a < b; reellwertige Funktion auf [a,b]",
      "Stetigkeit auf [a,b]",
      "Differenzierbarkeit auf (a,b)",
      "f(a) = f(b)"
    ],
    "reasons": {
      "extremwert": "Minimum und Maximum werden angenommen.",
      "extremum": "Liegt eine Extremstelle im Innern, verschwindet die Ableitung dort."
    }
  },
  {
    "id": "regeln",
    "ref": "Proposition 8.5",
    "title": "Ableitungsregeln",
    "page": 372,
    "rank": 1,
    "proof": [
      "diff"
    ],
    "defs": [],
    "intuition": "Ableitungen vertragen Summen und skalare Vielfache; für Produkte gilt die Produktregel.",
    "hypotheses": [],
    "reasons": {
      "diff": "Die Regeln folgen aus den Differenzenquotienten und Grenzwertgesetzen."
    }
  },
  {
    "id": "extremwert",
    "ref": "Korollar 3.69",
    "title": "Extremwertsatz",
    "page": 181,
    "rank": 2,
    "proof": [
      "beschr",
      "sup"
    ],
    "defs": [
      "stetig"
    ],
    "intuition": "Beschränktheit allein genügt nicht: Auf einem kompakten Intervall erreicht eine stetige reelle Funktion ihre Schranken.",
    "hypotheses": [],
    "reasons": {
      "beschr": "Beschränktheit von f; nochmals auf den Kehrwert der Differenz zum Supremum angewendet.",
      "sup": "Das Supremum existiert und kann durch Funktionswerte beliebig angenähert werden."
    }
  },
  {
    "id": "extremum",
    "ref": "Proposition 8.17",
    "title": "Notwendige Bedingung für Extremum",
    "page": 378,
    "rank": 2,
    "proof": [],
    "defs": [
      "lokal",
      "diff"
    ],
    "intuition": "An einer differenzierbaren lokalen Extremstelle mit beidseitiger Häufung haben die einseitigen Differenzenquotienten entgegengesetzte Vorzeichen.",
    "hypotheses": [
      "Lokales Extremum",
      "Differenzierbarkeit bei x₀",
      "Rechts- und linksseitiger Häufungspunkt"
    ],
    "reasons": {}
  },
  {
    "id": "beschr",
    "ref": "Satz 3.67",
    "title": "Beschränktheit",
    "page": 180,
    "rank": 3,
    "proof": [],
    "defs": [
      "stetig"
    ],
    "intuition": "Stetigkeit auf einem kompakten Intervall verhindert unbeschränkte Funktionswerte.",
    "hypotheses": [],
    "reasons": {}
  },
  {
    "id": "sup",
    "ref": "Satz 2.59",
    "title": "Existenz des Supremums",
    "page": 120,
    "rank": 3,
    "proof": [],
    "defs": [],
    "intuition": "Die Vollständigkeit der reellen Zahlen liefert die kleinste obere Schranke.",
    "hypotheses": [],
    "reasons": {}
  },
  {
    "id": "stetig",
    "ref": "Definition 3.45",
    "title": "Stetigkeit",
    "page": 168,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Funktionswerte bleiben nahe bei f(x₀), wenn das Argument genügend nahe bei x₀ liegt.",
    "hypotheses": [],
    "reasons": {}
  },
  {
    "id": "diff",
    "ref": "Definition 8.1",
    "title": "Differenzierbarkeit",
    "page": 368,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Der Differenzenquotient besitzt einen Grenzwert.",
    "hypotheses": [],
    "reasons": {}
  },
  {
    "id": "lokal",
    "ref": "Definition 8.16",
    "title": "Lokale Extremwerte",
    "page": 378,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Der Funktionswert wird mit den Werten in einer Umgebung verglichen.",
    "hypotheses": [],
    "reasons": {}
  },
  {
    "id": "konstanz",
    "ref": "Korollar 8.33",
    "title": "Kriterium für Konstanz",
    "page": 386,
    "rank": -1,
    "proof": [
      "mws"
    ],
    "defs": [
      "diff"
    ],
    "intuition": "Bei verschwindender Ableitung sind je zwei Funktionswerte gleich.",
    "hypotheses": [],
    "reasons": {
      "mws": "Auf [x₁,x₂] ist die Differenz der Funktionswerte gleich f′(ξ)(x₂−x₁)."
    }
  },
  {
    "id": "monoton",
    "ref": "Korollar 8.35",
    "title": "Kriterium für Monotonie",
    "page": 387,
    "rank": -1,
    "proof": [
      "mws"
    ],
    "defs": [
      "diff"
    ],
    "intuition": "Das Vorzeichen der Ableitung kontrolliert das Vorzeichen der Differenz zweier Funktionswerte.",
    "hypotheses": [],
    "reasons": {
      "mws": "Der Faktor x₂−x₁ ist positiv; das Vorzeichen wird von f′(ξ) bestimmt."
    }
  },
  {
    "id": "hinreichend",
    "ref": "Korollar 8.37",
    "title": "Hinreichende Kriterien für lokale Extrema",
    "page": 387,
    "rank": -2,
    "proof": [
      "mws",
      "monoton"
    ],
    "defs": [
      "lokal",
      "diff"
    ],
    "intuition": "Vorzeichenwechsel der Ableitung und Kriterien mit der zweiten Ableitung lokalisieren Extrema.",
    "hypotheses": [],
    "reasons": {
      "mws": "Vergleich der Funktionswerte mit dem Wert an der Extremstelle.",
      "monoton": "Die zweite Ableitung liefert Monotonie der ersten Ableitung."
    }
  },
  {
    "id": "konvex",
    "ref": "Proposition 8.40",
    "title": "Kriterium für Konvexität",
    "page": 390,
    "rank": -1,
    "proof": [
      "mws",
      "sekante"
    ],
    "defs": [
      "konvdef"
    ],
    "intuition": "Die Monotonie der Ableitung steuert die Ordnung der Sekantensteigungen.",
    "hypotheses": [],
    "reasons": {
      "mws": "Zwei benachbarte Sekanten werden durch Ableitungswerte dargestellt.",
      "sekante": "Die Ordnung der Sekantensteigungen charakterisiert Konvexität."
    }
  },
  {
    "id": "sekante",
    "ref": "Lemma 8.39",
    "title": "Konvexität via Sekanten",
    "page": 389,
    "rank": 0,
    "proof": [],
    "defs": [
      "konvdef"
    ],
    "intuition": "Konvexität lässt sich durch den Vergleich zweier Sekantensteigungen ausdrücken.",
    "hypotheses": [],
    "reasons": {}
  },
  {
    "id": "konvdef",
    "ref": "Definition 8.38",
    "title": "Konvexität und Konkavität",
    "page": 388,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Die Funktionswerte liegen bei Konvexität unter den Verbindungsstrecken.",
    "hypotheses": [],
    "reasons": {}
  },
  {
    "id": "cauchy",
    "ref": "Satz 8.48",
    "title": "Erweiterter Mittelwertsatz",
    "page": 392,
    "rank": -1,
    "proof": [
      "rolle"
    ],
    "defs": [
      "stetig",
      "diff"
    ],
    "intuition": "Die Rolle-Konstruktion vergleicht die Änderungen zweier Funktionen.",
    "hypotheses": [],
    "reasons": {
      "rolle": "Eine Linearkombination der beiden Funktionen besitzt gleiche Randwerte."
    }
  },
  {
    "id": "lhopital",
    "ref": "Satz 8.49",
    "title": "Regel von de l’Hôpital",
    "page": 393,
    "rank": -2,
    "proof": [
      "cauchy"
    ],
    "defs": [],
    "intuition": "Der erweiterte Mittelwertsatz verbindet Quotienten von Funktionsdifferenzen mit Ableitungsquotienten.",
    "hypotheses": [],
    "reasons": {
      "cauchy": "Auf einem geeigneten Teilintervall wird der Quotient der Differenzen als Ableitungsquotient dargestellt."
    }
  }
];
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
function neighbors(id,mode,definitions=false){const n=byId[id];if(!n)return [];if(mode==='folgen')return nodes.filter(x=>x.proof.includes(id)||(definitions&&x.defs.includes(id))).map(x=>x.id);return [...n.proof,...(definitions?n.defs:[])];}
function visible(root,expanded,mode,definitions){const seen=new Set();function visit(id){if(seen.has(id)||!byId[id])return;seen.add(id);if(expanded.has(id))neighbors(id,mode,definitions).forEach(visit);}visit(root);return [...seen];}
function edges(ids,definitions){const v=new Set(ids);return nodes.filter(n=>v.has(n.id)).flatMap(n=>[...n.proof.map(id=>({from:id,to:n.id,type:'proof'})),...(definitions?n.defs.map(id=>({from:id,to:n.id,type:'definition'})):[])].filter(e=>v.has(e.from)));}
function validate(){if(new Set(nodes.map(n=>n.id)).size!==nodes.length)throw Error('duplicate id');const done=new Set(),active=new Set();function visit(id){if(active.has(id))throw Error('cycle '+id);if(done.has(id))return;if(!byId[id])throw Error('missing '+id);active.add(id);for(const d of byId[id].proof)visit(d);for(const d of byId[id].defs)if(!byId[d])throw Error('missing definition '+d);active.delete(id);done.add(id);}nodes.forEach(n=>visit(n.id));return true;}
return {nodes,byId,neighbors,visible,edges,validate};
});