(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Satzbaum=api;})(globalThis,function(){
"use strict";
const nodes=[
  {
    "id": "mws",
    "ref": "Theorem 8.29",
    "title": "Mittelwertsatz",
    "page": 371,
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
    },
    "chapter": 8,
    "chapterPage": 17,
    "chapterEnd": 18,
    "pageEnd": 372,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "rolle",
    "ref": "Satz 8.28",
    "title": "Rolle",
    "page": 371,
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
    },
    "chapter": 8,
    "chapterPage": 17,
    "chapterEnd": 17,
    "pageEnd": 371,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "regeln",
    "ref": "Proposition 8.5",
    "title": "Summen und Produkte differenzierbarer Funktionen",
    "page": 359,
    "rank": 1,
    "proof": [
      "diff"
    ],
    "defs": [],
    "intuition": "Ableitungen vertragen Summen und skalare Vielfache; für Produkte gilt die Produktregel.",
    "hypotheses": [],
    "reasons": {
      "diff": "Die Regeln folgen aus den Differenzenquotienten und Grenzwertgesetzen."
    },
    "chapter": 8,
    "chapterPage": 5,
    "chapterEnd": 6,
    "pageEnd": 360,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "extremwert",
    "ref": "Korollar 3.69",
    "title": "Annahme des Maximums und des Minimums",
    "page": 166,
    "rank": 2,
    "proof": [
      "beschr",
      "sup",
      "komposition"
    ],
    "defs": [
      "stetig",
      "maximum",
      "minimum"
    ],
    "intuition": "Beschränktheit allein genügt nicht: Auf einem kompakten Intervall erreicht eine stetige reelle Funktion ihre Schranken.",
    "hypotheses": [],
    "reasons": {
      "beschr": "Beschränktheit von f; nochmals auf den Kehrwert der Differenz zum Supremum angewendet.",
      "sup": "Das Supremum existiert und kann durch Funktionswerte beliebig angenähert werden.",
      "komposition": "Die Hilfsfunktion x ↦ 1/(S−f(x)) ist als Verknüpfung stetig."
    },
    "chapter": 3,
    "chapterPage": 40,
    "chapterEnd": 41,
    "pageEnd": 167,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "extremum",
    "ref": "Proposition 8.17",
    "title": "Notwendige Bedingung für Extremum",
    "page": 365,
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
    "reasons": {},
    "chapter": 8,
    "chapterPage": 11,
    "chapterEnd": 12,
    "pageEnd": 366,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "beschr",
    "ref": "Satz 3.67",
    "title": "Beschränktheit",
    "page": 165,
    "rank": 3,
    "proof": [
      "sup"
    ],
    "defs": [
      "stetig"
    ],
    "intuition": "Stetigkeit auf einem kompakten Intervall verhindert unbeschränkte Funktionswerte.",
    "hypotheses": [],
    "reasons": {
      "sup": "Das Supremum der Teilintervalle, auf denen f beschränkt ist, erlaubt das Fortsetzungsargument."
    },
    "chapter": 3,
    "chapterPage": 39,
    "chapterEnd": 39,
    "pageEnd": 165,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "sup",
    "ref": "Satz 2.59",
    "title": "Supremum",
    "page": 105,
    "rank": 3,
    "proof": [
      "vollst"
    ],
    "defs": [
      "schranken"
    ],
    "intuition": "Die Vollständigkeit der reellen Zahlen liefert die kleinste obere Schranke.",
    "hypotheses": [],
    "reasons": {
      "vollst": "Axiom (16) liefert ein Element zwischen der Menge und der Menge ihrer oberen Schranken."
    },
    "chapter": 2,
    "chapterPage": 35,
    "chapterEnd": 36,
    "pageEnd": 106,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "stetig",
    "ref": "Definition 3.45",
    "title": "Stetigkeit",
    "page": 153,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Funktionswerte bleiben nahe bei f(x₀), wenn das Argument genügend nahe bei x₀ liegt.",
    "hypotheses": [],
    "reasons": {},
    "chapter": 3,
    "chapterPage": 27,
    "chapterEnd": 27,
    "pageEnd": 153,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "diff",
    "ref": "Definition 8.1",
    "title": "Differenzierbarkeit",
    "page": 355,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Der Differenzenquotient besitzt einen Grenzwert.",
    "hypotheses": [],
    "reasons": {},
    "chapter": 8,
    "chapterPage": 1,
    "chapterEnd": 1,
    "pageEnd": 355,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "lokal",
    "ref": "Definition 8.16",
    "title": "Lokale Extremwerte",
    "page": 365,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Der Funktionswert wird mit den Werten in einer Umgebung verglichen.",
    "hypotheses": [],
    "reasons": {},
    "chapter": 8,
    "chapterPage": 11,
    "chapterEnd": 11,
    "pageEnd": 365,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "konstanz",
    "ref": "Korollar 8.33",
    "title": "Kriterium für Konstanz",
    "page": 373,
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
    },
    "chapter": 8,
    "chapterPage": 19,
    "chapterEnd": 19,
    "pageEnd": 373,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "monoton",
    "ref": "Korollar 8.35",
    "title": "Kriterium für Monotonie",
    "page": 374,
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
    },
    "chapter": 8,
    "chapterPage": 20,
    "chapterEnd": 20,
    "pageEnd": 374,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "hinreichend",
    "ref": "Korollar 8.37",
    "title": "Hinreichende Kriterien für lokale Extrema",
    "page": 374,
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
      "monoton": "Das Vorzeichen der zweiten Ableitung liefert die strenge Monotonie von f′ in einer Umgebung."
    },
    "chapter": 8,
    "chapterPage": 20,
    "chapterEnd": 21,
    "pageEnd": 375,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "konvex",
    "ref": "Proposition 8.40",
    "title": "Kriterium für Konvexität",
    "page": 377,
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
    },
    "chapter": 8,
    "chapterPage": 23,
    "chapterEnd": 24,
    "pageEnd": 378,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "sekante",
    "ref": "Lemma 8.39",
    "title": "Konvexität via Steigung von Sekanten",
    "page": 376,
    "rank": 0,
    "proof": [],
    "defs": [
      "konvdef"
    ],
    "intuition": "Konvexität lässt sich durch den Vergleich zweier Sekantensteigungen ausdrücken.",
    "hypotheses": [],
    "reasons": {},
    "chapter": 8,
    "chapterPage": 22,
    "chapterEnd": 23,
    "pageEnd": 377,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "konvdef",
    "ref": "Definition 8.38",
    "title": "Konvexität und Konkavität",
    "page": 375,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Die Funktionswerte liegen bei Konvexität unter den Verbindungsstrecken.",
    "hypotheses": [],
    "reasons": {},
    "chapter": 8,
    "chapterPage": 21,
    "chapterEnd": 21,
    "pageEnd": 375,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "cauchy",
    "ref": "Satz 8.48",
    "title": "Erweiterter Mittelwertsatz",
    "page": 379,
    "rank": -1,
    "proof": [
      "rolle",
      "regeln"
    ],
    "defs": [
      "stetig",
      "diff"
    ],
    "intuition": "Die Rolle-Konstruktion vergleicht die Änderungen zweier Funktionen.",
    "hypotheses": [],
    "reasons": {
      "rolle": "Die Hilfsfunktion hat gleiche Randwerte; bei nirgends verschwindender g′ erzwingt Rolle zudem g(a) ≠ g(b).",
      "regeln": "Implizit: Die Differenz skalarer Vielfacher differenzierbarer Funktionen wird abgeleitet."
    },
    "chapter": 8,
    "chapterPage": 25,
    "chapterEnd": 26,
    "pageEnd": 380,
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "lhopital",
    "ref": "Satz 8.49",
    "title": "Regel von de l’Hôpital",
    "page": 380,
    "rank": -2,
    "proof": [
      "cauchy"
    ],
    "defs": [],
    "intuition": "Der erweiterte Mittelwertsatz verbindet Quotienten von Funktionsdifferenzen mit Ableitungsquotienten.",
    "hypotheses": [],
    "reasons": {
      "cauchy": "Auf einem geeigneten Teilintervall wird der Quotient der Differenzen als Ableitungsquotient dargestellt."
    },
    "chapter": 8,
    "chapterPage": 26,
    "chapterEnd": 28,
    "pageEnd": 382,
    "sourceStatus": "proof-audit-pending"
  },
  {
    "id": "vollst",
    "ref": "Axiom (16), §2.1.3",
    "title": "Vollständigkeitsaxiom",
    "chapter": 2,
    "chapterPage": 9,
    "chapterEnd": 10,
    "page": 79,
    "pageEnd": 80,
    "rank": 5,
    "proof": [],
    "defs": [],
    "intuition": "Zwischen einer Menge und einer zweiten Menge, die oberhalb der ersten liegt, gibt es eine reelle Trennzahl.",
    "hypotheses": [],
    "reasons": {},
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "maximum",
    "ref": "Definition 2.56",
    "title": "Maximum",
    "chapter": 2,
    "chapterPage": 35,
    "chapterEnd": 35,
    "page": 105,
    "pageEnd": 105,
    "rank": 5,
    "proof": [],
    "defs": [],
    "intuition": "Die grösste Zahl muss selbst zur Menge gehören.",
    "hypotheses": [],
    "reasons": {},
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "minimum",
    "ref": "Definition 2.57",
    "title": "Minimum",
    "chapter": 2,
    "chapterPage": 35,
    "chapterEnd": 35,
    "page": 105,
    "pageEnd": 105,
    "rank": 5,
    "proof": [],
    "defs": [],
    "intuition": "Die kleinste Zahl muss selbst zur Menge gehören.",
    "hypotheses": [],
    "reasons": {},
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "schranken",
    "ref": "Definition 2.58",
    "title": "Beschränktheit und Schranken",
    "chapter": 2,
    "chapterPage": 35,
    "chapterEnd": 35,
    "page": 105,
    "pageEnd": 105,
    "rank": 5,
    "proof": [],
    "defs": [],
    "intuition": "Eine obere Schranke muss nicht selbst zur Menge gehören.",
    "hypotheses": [],
    "reasons": {},
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "komposition",
    "ref": "Proposition 3.52",
    "title": "Stetigkeit unter Verknüpfung",
    "chapter": 3,
    "chapterPage": 30,
    "chapterEnd": 30,
    "page": 156,
    "pageEnd": 156,
    "rank": 3,
    "proof": [],
    "defs": [
      "stetig"
    ],
    "intuition": "Stetigkeit bleibt unter Verkettung erhalten.",
    "hypotheses": [],
    "reasons": {},
    "sourceStatus": "proof-audit-pending"
  },
  {
    "id": "lokalfolge",
    "ref": "Korollar 8.18",
    "title": "Lokale Extremwerte",
    "chapter": 8,
    "chapterPage": 12,
    "chapterEnd": 12,
    "page": 366,
    "pageEnd": 366,
    "rank": -1,
    "proof": [
      "extremum"
    ],
    "defs": [
      "lokal",
      "diff"
    ],
    "intuition": "Die notwendige Bedingung gilt insbesondere für innere Punkte eines Intervalls.",
    "hypotheses": [],
    "reasons": {
      "extremum": "Die Proposition wird auf einen inneren Extrempunkt des Intervalls angewendet."
    },
    "sourceStatus": "primary-text-inspected"
  },
  {
    "id": "konv2",
    "ref": "Korollar 8.42",
    "title": "Konvexität und die zweite Ableitung",
    "chapter": 8,
    "chapterPage": 24,
    "chapterEnd": 24,
    "page": 378,
    "pageEnd": 378,
    "rank": -2,
    "proof": [
      "konvex",
      "monoton"
    ],
    "defs": [
      "konvdef",
      "diff"
    ],
    "intuition": "Das Vorzeichen von f″ steuert die Monotonie von f′ und damit die Konvexität.",
    "hypotheses": [],
    "reasons": {
      "konvex": "Konvexität wird über die Monotonie der ersten Ableitung charakterisiert.",
      "monoton": "Das Vorzeichen der zweiten Ableitung liefert die Monotonie der ersten."
    },
    "sourceStatus": "primary-text-inspected"
  }
];
const sources={
  "2": {
    "name": "Kapitel_02_Die_reellen_Zahlen.pdf",
    "sha": "45c8de9a57142331fba03c883428bc7a87c9c004",
    "first": 71
  },
  "3": {
    "name": "Kapitel_03_Funktionen_und_die_reellen_Zahlen.pdf",
    "sha": "cf4ab4853be5d67c31640fcb633f04880077c1b5",
    "first": 127
  },
  "8": {
    "name": "Kapitel_08_Differentialrechnung.pdf",
    "sha": "f010efa4342f824941f6eea7b695411356375d7b",
    "first": 355
  }
};
const edition="Analysis I und II · Vorlesungsskript 2026/2027 · 7. September 2026";
const fullSource={sha:"b216bdb322a74f88633f7fe5c602f7a6a89115cb",pageOffset:15,pages:829};
function sourcePage(n,full){return full?n.page+fullSource.pageOffset:n.chapterPage;}
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
function neighbors(id,mode,definitions=false){const n=byId[id];if(!n)return [];if(mode==='folgen')return nodes.filter(x=>x.proof.includes(id)||(definitions&&x.defs.includes(id))).map(x=>x.id);return [...n.proof,...(definitions?n.defs:[])];}
function visible(root,expanded,mode,definitions){const seen=new Set();function visit(id){if(seen.has(id)||!byId[id])return;seen.add(id);if(expanded.has(id))neighbors(id,mode,definitions).forEach(visit);}visit(root);return [...seen];}
function edges(ids,definitions){const v=new Set(ids);return nodes.filter(n=>v.has(n.id)).flatMap(n=>[...n.proof.map(id=>({from:id,to:n.id,type:'proof'})),...(definitions?n.defs.map(id=>({from:id,to:n.id,type:'definition'})):[])].filter(e=>v.has(e.from)));}
function validate(){if(new Set(nodes.map(n=>n.id)).size!==nodes.length)throw Error('duplicate id');const done=new Set(),active=new Set();function visit(id){if(active.has(id))throw Error('cycle '+id);if(done.has(id))return;if(!byId[id])throw Error('missing '+id);active.add(id);for(const d of byId[id].proof)visit(d);for(const d of byId[id].defs)if(!byId[d])throw Error('missing definition '+d);active.delete(id);done.add(id);}nodes.forEach(n=>visit(n.id));return true;}
return {nodes,byId,sources,edition,fullSource,sourcePage,neighbors,visible,edges,validate};
});