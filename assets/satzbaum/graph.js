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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
  },
  {
    "id": "regeln",
    "ref": "Proposition 8.5",
    "title": "Summen und Produkte differenzierbarer Funktionen",
    "page": 359,
    "rank": 1,
    "proof": [
      "diff",
      "r5-30"
    ],
    "defs": [],
    "intuition": "Ableitungen vertragen Summen und skalare Vielfache; für Produkte gilt die Produktregel.",
    "hypotheses": [],
    "reasons": {
      "diff": "Die Regeln folgen aus den Differenzenquotienten und Grenzwertgesetzen.",
      "r5-30": "Die Rechenregeln für Grenzwerte führen die umgeformten Differenzenquotienten auf die Ableitungen der einzelnen Faktoren zurück."
    },
    "chapter": 8,
    "chapterPage": 5,
    "chapterEnd": 6,
    "pageEnd": 360,
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
  },
  {
    "id": "stetig",
    "ref": "Definition 3.45",
    "title": "Stetigkeit",
    "page": 153,
    "rank": 4,
    "proof": [],
    "defs": [],
    "intuition": "Funktionswerte bleiben nahe bei $f(x_0)$, wenn das Argument genügend nahe bei $x_0$ liegt.",
    "hypotheses": [],
    "reasons": {},
    "chapter": 3,
    "chapterPage": 27,
    "chapterEnd": 27,
    "pageEnd": 153,
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "central"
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
    "sourceStatus": "proof-audit-pending",
    "importance": "central"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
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
    "sourceStatus": "proof-audit-pending",
    "importance": "regular"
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
    "sourceStatus": "primary-text-inspected",
    "importance": "support"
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
    "intuition": "Das Vorzeichen von $f''$ steuert die Monotonie von $f'$ und damit die Konvexität.",
    "hypotheses": [],
    "reasons": {
      "konvex": "Konvexität wird über die Monotonie der ersten Ableitung charakterisiert.",
      "monoton": "Das Vorzeichen der zweiten Ableitung liefert die Monotonie der ersten."
    },
    "sourceStatus": "primary-text-inspected",
    "importance": "regular"
  },
  {
    "id": "r1-1",
    "ref": "Proposition 1.1",
    "title": "Fläche unter der Parabel",
    "sourceTitle": "Flächeninhalt unter der Parabel",
    "page": 2,
    "pageEnd": 2,
    "chapter": 1,
    "chapterPage": 2,
    "rank": 0,
    "proof": [
      "r1-3"
    ],
    "defs": [],
    "reasons": {
      "r1-3": "Die Rechteckhöhen sind Quadratzahlen. Die Summenformel macht aus den Rechtecksummen zwei ausrechenbare Flächenschranken."
    },
    "intuition": "Schmale Rechtecke schliessen das Parabelstück von beiden Seiten ein. Ihre Gesamtflächen rücken beliebig nahe zusammen.",
    "importance": "support"
  },
  {
    "id": "r1-3",
    "ref": "Lemma 1.3",
    "title": "Summe der Quadratzahlen",
    "sourceTitle": "Summenformel mittels Induktion",
    "page": 2,
    "pageEnd": 2,
    "chapter": 1,
    "chapterPage": 2,
    "rank": 0,
    "proof": [
      "r2-15"
    ],
    "defs": [],
    "reasons": {
      "r2-15": "Die Formel stimmt für das erste Quadrat. Addiert man das nächste Quadrat, erhält man die Formel für den Nachfolger."
    },
    "intuition": "Beim Übergang von einer Summe zur nächsten kommt genau ein Quadrat hinzu.",
    "importance": "support"
  },
  {
    "id": "r1-40",
    "ref": "Lemma 1.40",
    "title": "Verkettung von Abbildungen",
    "sourceTitle": "Eigenschaften von Verknüpfungen",
    "page": 27,
    "pageEnd": 27,
    "chapter": 1,
    "chapterPage": 27,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Um eine Verkettung rückgängig zu machen, kehrt man zuerst ihren letzten Schritt um.",
    "importance": "regular"
  },
  {
    "id": "r1-52",
    "ref": "Lemma 1.52",
    "title": "Funktionen aus Teilstücken",
    "sourceTitle": "Funktionen durch Fallunterscheidungen",
    "page": 34,
    "pageEnd": 34,
    "chapter": 1,
    "chapterPage": 34,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Jeder Punkt liegt in genau einem Teil. Daher ist sein Funktionswert eindeutig bestimmt.",
    "importance": "support"
  },
  {
    "id": "r1-67",
    "ref": "Proposition 1.67",
    "title": "Partitionen und Äquivalenz",
    "sourceTitle": "Korrespondenz zwischen Äquivalenzrelationen und Partitionen",
    "page": 44,
    "pageEnd": 44,
    "chapter": 1,
    "chapterPage": 44,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Umgekehrt erklärt man zwei Elemente genau dann für äquivalent, wenn sie im selben Teil liegen.",
    "importance": "central"
  },
  {
    "id": "r1-75",
    "ref": "Proposition 1.75",
    "title": "Schubfachprinzip",
    "sourceTitle": "Schubfachprinzip",
    "page": 49,
    "pageEnd": 49,
    "chapter": 1,
    "chapterPage": 49,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Belegt jedes Element ein Fach, muss mindestens ein Fach doppelt belegt werden.",
    "importance": "central"
  },
  {
    "id": "r1-80",
    "ref": "Lemma 1.80",
    "title": "Teilmengen abzählbarer Mengen",
    "sourceTitle": "Teilmengen von abzählbaren Mengen",
    "page": 51,
    "pageEnd": 51,
    "chapter": 1,
    "chapterPage": 51,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Gehe die ursprüngliche Aufzählung durch und behalte nur die Elemente der Teilmenge.",
    "importance": "support"
  },
  {
    "id": "r2-14",
    "ref": "Lemma 2.14",
    "title": "Die kleinste induktive Menge",
    "sourceTitle": "Kleinste induktive Menge",
    "page": 83,
    "pageEnd": 83,
    "chapter": 2,
    "chapterPage": 13,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Die natürlichen Zahlen entstehen als Schnitt aller induktiven Mengen.",
    "importance": "support"
  },
  {
    "id": "r2-15",
    "ref": "Satz 2.15",
    "title": "Vollständige Induktion",
    "sourceTitle": "Vollständige Induktion",
    "page": 83,
    "pageEnd": 83,
    "chapter": 2,
    "chapterPage": 13,
    "rank": 0,
    "proof": [
      "r2-14"
    ],
    "defs": [],
    "reasons": {
      "r2-14": "Die Menge der Zahlen, für die der Induktionsbeweis gelingt, ist induktiv und enthält daher alle natürlichen Zahlen."
    },
    "intuition": "Die Zahlen, für die die Aussage wahr ist, bilden eine induktive Menge.",
    "importance": "central"
  },
  {
    "id": "r2-17",
    "ref": "Lemma 2.17",
    "title": "Rechnen in den natürlichen Zahlen",
    "sourceTitle": "Addition und Multiplikation auf N",
    "page": 84,
    "pageEnd": 84,
    "chapter": 2,
    "chapterPage": 14,
    "rank": 0,
    "proof": [
      "r2-15"
    ],
    "defs": [],
    "reasons": {
      "r2-15": "Ein Induktionsargument zeigt zunächst den Abschluss der Addition und danach den Abschluss der Multiplikation."
    },
    "intuition": "Wiederholtes Weiterzählen führt von der Addition zur Multiplikation.",
    "importance": "support"
  },
  {
    "id": "r2-18",
    "ref": "Lemma 2.18",
    "title": "Nachbarn in der Zahlenordnung",
    "sourceTitle": "Anordnung von N",
    "page": 84,
    "pageEnd": 84,
    "chapter": 2,
    "chapterPage": 14,
    "rank": 0,
    "proof": [
      "r2-15"
    ],
    "defs": [],
    "reasons": {
      "r2-15": "Induktion über die Stellen der natürlichen Zahlen liefert die Vorgängereigenschaft und den Abstand zwischen Nachbarn."
    },
    "intuition": "Die Ordnung der natürlichen Zahlen hat einzelne Schritte.",
    "importance": "support"
  },
  {
    "id": "r2-19",
    "ref": "Satz 2.19",
    "title": "Starke Induktion",
    "sourceTitle": "Vollständige Induktion",
    "page": 85,
    "pageEnd": 85,
    "chapter": 2,
    "chapterPage": 15,
    "rank": 0,
    "proof": [
      "r2-15"
    ],
    "defs": [],
    "reasons": {
      "r2-15": "Wende die gewöhnliche Induktion auf die stärkere Aussage an, dass alle Behauptungen bis zum aktuellen Index gelten."
    },
    "intuition": "Bei $n=1$ ist die Voraussetzung über kleinere natürliche Zahlen leer. Diesen ersten Fall muss der Schritt also ebenfalls abdecken.",
    "importance": "central"
  },
  {
    "id": "r2-22",
    "ref": "Satz 2.22",
    "title": "Wohlordnung",
    "sourceTitle": "Wohlordnung der natürlichen Zahlen",
    "page": 87,
    "pageEnd": 87,
    "chapter": 2,
    "chapterPage": 17,
    "rank": 0,
    "proof": [
      "r2-19"
    ],
    "defs": [],
    "reasons": {
      "r2-19": "Gäbe es kein kleinstes Element, lässt sich mit starker Induktion zeigen, dass überhaupt kein Element zur Menge gehört."
    },
    "intuition": "Ein kleinstes Gegenbeispiel wählen zu können ist eine weitere Form des Induktionsprinzips.",
    "importance": "central"
  },
  {
    "id": "r2-23",
    "ref": "Lemma 2.23",
    "title": "Positive Differenzen",
    "sourceTitle": "Subtraktion in N",
    "page": 87,
    "pageEnd": 87,
    "chapter": 2,
    "chapterPage": 17,
    "rank": 0,
    "proof": [
      "r2-18"
    ],
    "defs": [],
    "reasons": {
      "r2-18": "Von der grösseren Zahl aus führen einzelne Vorgängerschritte bis zur kleineren. Ihre Anzahl ist die Differenz."
    },
    "intuition": "Zähle die Nachfolgerschritte von der kleineren zur grösseren Zahl.",
    "importance": "support"
  },
  {
    "id": "r2-25",
    "ref": "Lemma 2.25",
    "title": "Rechnen in den ganzen Zahlen",
    "sourceTitle": "Addition und Multiplikation auf Z",
    "page": 88,
    "pageEnd": 88,
    "chapter": 2,
    "chapterPage": 18,
    "rank": 0,
    "proof": [
      "r2-23"
    ],
    "defs": [],
    "reasons": {
      "r2-23": "Bei verschiedenen Vorzeichen reduziert sich die Addition ganzer Zahlen auf die Differenz zweier natürlicher Zahlen."
    },
    "intuition": "Vorzeichenregeln führen das Rechnen auf die natürlichen Zahlen zurück.",
    "importance": "support"
  },
  {
    "id": "r2-27",
    "ref": "Lemma 2.27",
    "title": "Rationale Zahlen als Körper",
    "sourceTitle": "Rationale Zahlen",
    "page": 89,
    "pageEnd": 89,
    "chapter": 2,
    "chapterPage": 19,
    "rank": 0,
    "proof": [
      "r2-25"
    ],
    "defs": [],
    "reasons": {
      "r2-25": "Nach dem Bruchrechnen sind Zähler und Nenner erneut ganze Zahlen."
    },
    "intuition": "Mit den Bruchrechenregeln erhält man wieder einen Quotienten ganzer Zahlen.",
    "importance": "regular"
  },
  {
    "id": "r2-30",
    "ref": "Lemma 2.30",
    "title": "Irrationalität von Wurzel zwei",
    "sourceTitle": "Quadratwurzel aus 2",
    "page": 89,
    "pageEnd": 89,
    "chapter": 2,
    "chapterPage": 19,
    "rank": 0,
    "proof": [
      "r2-22"
    ],
    "defs": [],
    "reasons": {
      "r2-22": "Im Widerspruchsbeweis kann man unter den möglichen positiven Nennern einen kleinsten wählen. Aus einer angeblichen Bruchdarstellung gewinnt man eine weitere mit kleinerem positivem Nenner."
    },
    "intuition": "In einem vollständig gekürzten Bruch für diese Wurzel müssten Zähler und Nenner beide gerade sein.",
    "importance": "regular"
  },
  {
    "id": "r2-31",
    "ref": "Satz 2.31",
    "title": "Division mit Rest",
    "sourceTitle": "Division mit Rest",
    "page": 90,
    "pageEnd": 90,
    "chapter": 2,
    "chapterPage": 20,
    "rank": 0,
    "proof": [
      "r2-22"
    ],
    "defs": [],
    "reasons": {
      "r2-22": "Wähle den kleinsten nichtnegativen Rest. Abziehen des Divisors darf ihn nicht weiter verkleinern."
    },
    "intuition": "Der Quotient zählt volle Gruppen. Der Rest ist kleiner als eine weitere volle Gruppe.",
    "importance": "regular"
  },
  {
    "id": "r2-33",
    "ref": "Proposition 2.33",
    "title": "Körper der komplexen Zahlen",
    "sourceTitle": "Komplexe Zahlen",
    "page": 93,
    "pageEnd": 93,
    "chapter": 2,
    "chapterPage": 23,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Die Multiplikation von Zahlenpaaren wird so festgelegt, dass die imaginäre Einheit diese Gleichung erfüllt.",
    "importance": "regular"
  },
  {
    "id": "r2-37",
    "ref": "Lemma 2.37",
    "title": "Komplexe Konjugation",
    "sourceTitle": "Eigenschaften der Konjugation",
    "page": 96,
    "pageEnd": 96,
    "chapter": 2,
    "chapterPage": 26,
    "rank": 0,
    "proof": [
      "r2-33"
    ],
    "defs": [],
    "reasons": {
      "r2-33": "Setzt man Real- und Imaginärteile in die Rechenregeln ein, wechselt durch Konjugation genau das Vorzeichen des Imaginärteils."
    },
    "intuition": "In der komplexen Ebene spiegelt die Konjugation an der reellen Achse.",
    "importance": "support"
  },
  {
    "id": "r2-62",
    "ref": "Proposition 2.62",
    "title": "Supremum bei Streckung",
    "sourceTitle": "Supremum unter Streckung",
    "page": 107,
    "pageEnd": 107,
    "chapter": 2,
    "chapterPage": 37,
    "rank": 0,
    "proof": [
      "sup"
    ],
    "defs": [],
    "reasons": {
      "sup": "Die Charakterisierung als kleinste obere Schranke bleibt unter Multiplikation mit einem positiven Faktor erhalten."
    },
    "intuition": "Positive Skalierung erhält die Ordnung sämtlicher oberer Schranken.",
    "importance": "support"
  },
  {
    "id": "r2-63",
    "ref": "Proposition 2.63",
    "title": "Supremum einer Mengensumme",
    "sourceTitle": "Supremum unter Summen",
    "page": 107,
    "pageEnd": 107,
    "chapter": 2,
    "chapterPage": 37,
    "rank": 0,
    "proof": [
      "sup"
    ],
    "defs": [],
    "reasons": {
      "sup": "Nähere dich beiden Suprema mit Elementen der jeweiligen Menge. Ihre Summe kommt so der gemeinsamen oberen Schranke beliebig nahe."
    },
    "intuition": "Beide Summanden können ihren jeweiligen oberen Schranken gleichzeitig beliebig nahe kommen.",
    "importance": "support"
  },
  {
    "id": "r2-68",
    "ref": "Satz 2.68",
    "title": "Archimedisches Prinzip",
    "sourceTitle": "Das Archimedische Prinzip",
    "page": 111,
    "pageEnd": 111,
    "chapter": 2,
    "chapterPage": 41,
    "rank": 0,
    "proof": [
      "sup"
    ],
    "defs": [],
    "reasons": {
      "sup": "Die kleinste obere Schranke einer beschränkten Menge ganzer Zahlen lässt sich wegen der diskreten Abstände als grösstes Element identifizieren."
    },
    "intuition": "Mit genügend vielen gleich grossen Schritten erreicht man jede vorgegebene Höhe.",
    "importance": "central"
  },
  {
    "id": "r2-70",
    "ref": "Korollar 2.70",
    "title": "Dichtheit der rationalen Zahlen",
    "sourceTitle": "Dichtheit von Q in R",
    "page": 112,
    "pageEnd": 112,
    "chapter": 2,
    "chapterPage": 42,
    "rank": 0,
    "proof": [
      "r2-68"
    ],
    "defs": [],
    "reasons": {
      "r2-68": "Wähle den Nenner so gross, dass ein Schritt im Bruchraster kleiner ist als der Abstand der beiden reellen Zahlen."
    },
    "intuition": "Wähle das Raster der Brüche mit festem Nenner feiner als den Abstand der beiden Zahlen.",
    "importance": "central"
  },
  {
    "id": "r2-75",
    "ref": "Satz 2.75",
    "title": "Häufungspunkt einer Menge",
    "sourceTitle": "Existenz von Häufungspunkten",
    "page": 113,
    "pageEnd": 113,
    "chapter": 2,
    "chapterPage": 43,
    "rank": 0,
    "proof": [
      "sup"
    ],
    "defs": [],
    "reasons": {
      "sup": "Das Supremum der Stellen mit nur endlich vielen Mengenpunkten links davon liefert einen Häufungspunkt."
    },
    "intuition": "Betrachte die Grenze zwischen Stellen, links von denen endlich viele Punkte liegen, und Stellen, links von denen unendlich viele liegen.",
    "importance": "central"
  },
  {
    "id": "r2-77",
    "ref": "Satz 2.77",
    "title": "Intervallschachtelung",
    "sourceTitle": "Intervallschachtelungsprinzip",
    "page": 115,
    "pageEnd": 115,
    "chapter": 2,
    "chapterPage": 45,
    "rank": 0,
    "proof": [
      "sup"
    ],
    "defs": [],
    "reasons": {
      "sup": "Das Supremum der linken Ränder liegt unter jedem rechten Rand und damit in sämtlichen Intervallen."
    },
    "intuition": "Jeder linke Rand bleibt links von jedem rechten Rand.",
    "importance": "central"
  },
  {
    "id": "r2-81",
    "ref": "Korollar 2.81",
    "title": "Überabzählbarkeit von ℝ",
    "sourceTitle": "Überabzählbarkeit von R",
    "page": 116,
    "pageEnd": 116,
    "chapter": 2,
    "chapterPage": 46,
    "rank": 0,
    "proof": [
      "r2-77",
      "r1-80"
    ],
    "defs": [],
    "reasons": {
      "r2-77": "Die geschachtelten Intervalle enthalten einen gemeinsamen Punkt, obwohl aus ihnen nacheinander alle Listeneinträge entfernt wurden.",
      "r1-80": "Wäre die reelle Achse abzählbar, müsste auch ihre Teilmenge, das Einheitsintervall, höchstens abzählbar sein."
    },
    "intuition": "Zu einer vorgeschlagenen Liste lassen sich geschachtelte Intervalle wählen, die nacheinander jeden Listeneintrag ausschliessen.",
    "importance": "central"
  },
  {
    "id": "r2-83",
    "ref": "Korollar 2.83",
    "title": "Überabzählbarkeit der Cantor-Menge",
    "sourceTitle": "Cantor-Menge",
    "page": 119,
    "pageEnd": 119,
    "chapter": 2,
    "chapterPage": 49,
    "rank": 0,
    "proof": [
      "r2-77",
      "r1-80"
    ],
    "defs": [],
    "reasons": {
      "r2-77": "Eine unendliche Folge von Links- und Rechtsentscheidungen bestimmt geschachtelte Intervalle mit genau einem gemeinsamen Punkt.",
      "r1-80": "Die überabzählbare Cantor-Menge liegt in der reellen Achse. Eine abzählbare Obermenge könnte sie nicht enthalten."
    },
    "intuition": "Verfolge in jeder Stufe eines der zwei übrig gebliebenen Teilintervalle.",
    "importance": "support"
  },
  {
    "id": "r3-5",
    "ref": "Lemma 3.5",
    "title": "Bernoulli-Ungleichung",
    "sourceTitle": "Bernoulli’sche Ungleichung",
    "page": 131,
    "pageEnd": 131,
    "chapter": 3,
    "chapterPage": 5,
    "rank": 0,
    "proof": [
      "r2-15"
    ],
    "defs": [],
    "reasons": {
      "r2-15": "Multipliziere die Induktionsannahme mit dem nichtnegativen Faktor eins plus der gegebenen Zahl."
    },
    "intuition": "Der Induktionsschritt liefert zusätzlich den nichtnegativen Term $na^2$.",
    "importance": "regular"
  },
  {
    "id": "r3-8",
    "ref": "Proposition 3.8",
    "title": "Geometrische Summe",
    "sourceTitle": "Geometrische Summenformel",
    "page": 132,
    "pageEnd": 132,
    "chapter": 3,
    "chapterPage": 6,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Subtrahiert man das $q$-Fache der Summe, heben sich alle inneren Terme auf.",
    "importance": "central"
  },
  {
    "id": "r3-15",
    "ref": "Proposition 3.15",
    "title": "Wachstum von Polynomen",
    "sourceTitle": "Wachstum von Polynomfunktionen und Eindeutigkeit der Koeffizienten",
    "page": 135,
    "pageEnd": 135,
    "chapter": 3,
    "chapterPage": 9,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Für grosse Argumente dominiert die höchste Potenz.",
    "importance": "regular"
  },
  {
    "id": "r3-25",
    "ref": "Lemma 3.25",
    "title": "Anzahl der Permutationen",
    "sourceTitle": "Kardinalität der Menge der Permutationen einer endlichen Menge",
    "page": 140,
    "pageEnd": 140,
    "chapter": 3,
    "chapterPage": 14,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Für den ersten Platz ist jedes Element möglich, für den nächsten eines weniger.",
    "importance": "support"
  },
  {
    "id": "r3-26",
    "ref": "Proposition 3.26",
    "title": "Pascals Rekursion",
    "sourceTitle": "Additionseigenschaft der Binomialkoeffizienten",
    "page": 142,
    "pageEnd": 142,
    "chapter": 3,
    "chapterPage": 16,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Die beiden Fälle teilen alle Auswahlen ohne Überschneidung auf.",
    "importance": "regular"
  },
  {
    "id": "r3-28",
    "ref": "Satz 3.28",
    "title": "Binomischer Lehrsatz",
    "sourceTitle": "Binomischer Lehrsatz",
    "page": 143,
    "pageEnd": 143,
    "chapter": 3,
    "chapterPage": 17,
    "rank": 0,
    "proof": [
      "r3-26"
    ],
    "defs": [],
    "reasons": {
      "r3-26": "Beim Ausmultiplizieren im Induktionsschritt addieren sich zwei benachbarte Koeffizienten nach Pascals Regel."
    },
    "intuition": "Der Koeffizient zählt, aus welchen der Faktoren der Summand $z$ gewählt wird.",
    "importance": "central"
  },
  {
    "id": "r3-32",
    "ref": "Proposition 3.32",
    "title": "Summen von Potenzen",
    "sourceTitle": "Summe von Potenzen",
    "page": 145,
    "pageEnd": 145,
    "chapter": 3,
    "chapterPage": 19,
    "rank": 0,
    "proof": [
      "r3-28"
    ],
    "defs": [],
    "reasons": {
      "r3-28": "Die binomische Entwicklung aufeinanderfolgender Potenzen drückt ihre Differenz durch niedrigere Potenzen aus."
    },
    "intuition": "Differenzen aufeinanderfolgender Potenzen liefern nach dem Summieren eine Rekursion für die Potenzsummen.",
    "importance": "support"
  },
  {
    "id": "r3-33",
    "ref": "Proposition 3.33",
    "title": "Summen im Pascal-Dreieck",
    "sourceTitle": "Summe von Binomialkoeffizienten",
    "page": 147,
    "pageEnd": 147,
    "chapter": 3,
    "chapterPage": 21,
    "rank": 0,
    "proof": [
      "r3-26"
    ],
    "defs": [],
    "reasons": {
      "r3-26": "Nach Pascals Regel ist jeder Summand eine Differenz benachbarter Einträge der nächsten Diagonale. Ihre Summe teleskopiert."
    },
    "intuition": "Entlang einer Diagonale im Pascal-Dreieck addieren sich die Einträge zum benachbarten Eintrag der nächsten Zeile.",
    "importance": "support"
  },
  {
    "id": "r3-50",
    "ref": "Proposition 3.50",
    "title": "Rechnen mit stetigen Funktionen",
    "sourceTitle": "Stetigkeit unter Addition und Multiplikation von Funktionen",
    "page": 155,
    "pageEnd": 155,
    "chapter": 3,
    "chapterPage": 29,
    "rank": 0,
    "proof": [],
    "defs": [
      "stetig"
    ],
    "reasons": {},
    "intuition": "Beim Produkt lässt sich die Änderung in zwei Terme zerlegen, von denen jeder einen kleinen Funktionsunterschied enthält.",
    "importance": "regular"
  },
  {
    "id": "r3-51",
    "ref": "Korollar 3.51",
    "title": "Stetigkeit von Polynomen",
    "sourceTitle": "Stetigkeit von Polynomen",
    "page": 156,
    "pageEnd": 156,
    "chapter": 3,
    "chapterPage": 30,
    "rank": 0,
    "proof": [
      "r3-50"
    ],
    "defs": [],
    "reasons": {
      "r3-50": "Jedes Polynom entsteht durch endlich viele Summen und Produkte stetiger Konstanten und der Identität."
    },
    "intuition": "Polynome entstehen aus Konstanten und der Identität durch Addition und Multiplikation.",
    "importance": "regular"
  },
  {
    "id": "r3-58",
    "ref": "Satz 3.58",
    "title": "Zwischenwertsatz",
    "sourceTitle": "Zwischenwertsatz",
    "page": 159,
    "pageEnd": 159,
    "chapter": 3,
    "chapterPage": 33,
    "rank": 0,
    "proof": [
      "sup"
    ],
    "defs": [
      "stetig"
    ],
    "reasons": {
      "sup": "Die kleinste obere Schranke der Kandidaten lokalisiert eine Stelle, an der Stetigkeit den Zwischenwert erzwingt."
    },
    "intuition": "Wähle bei einem ansteigenden Übergang das Supremum der Stellen, deren Funktionswert noch unter dem Zielwert liegt.",
    "importance": "central"
  },
  {
    "id": "r3-62",
    "ref": "Satz 3.62",
    "title": "Stetigkeit der Umkehrfunktion",
    "sourceTitle": "Umkehrsatz",
    "page": 161,
    "pageEnd": 161,
    "chapter": 3,
    "chapterPage": 35,
    "rank": 0,
    "proof": [
      "r3-58"
    ],
    "defs": [],
    "reasons": {
      "r3-58": "Der Zwischenwertsatz zeigt, dass das Bildintervall keine Lücken hat, und liefert Bildwerte beidseits eines inneren Bildpunkts."
    },
    "intuition": "Zwischenwerte füllen das Bild aus. Strenge Monotonie ordnet jedem Bildpunkt genau einen Urbildpunkt zu.",
    "importance": "central"
  },
  {
    "id": "r3-65",
    "ref": "Lemma 3.65",
    "title": "Rationale Wurzeln",
    "sourceTitle": "Rationale Wurzeln",
    "page": 164,
    "pageEnd": 164,
    "chapter": 3,
    "chapterPage": 38,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "In einem vollständig gekürzten Bruch kann der Nenner beim Potenzieren nicht verschwinden.",
    "importance": "support"
  },
  {
    "id": "r3-75",
    "ref": "Satz 3.75",
    "title": "Gleichmässige Stetigkeit",
    "sourceTitle": "Heine, gleichmässige Stetigkeit",
    "page": 167,
    "pageEnd": 167,
    "chapter": 3,
    "chapterPage": 41,
    "rank": 0,
    "proof": [
      "sup"
    ],
    "defs": [],
    "reasons": {
      "sup": "Betrachte das Supremum der rechten Enden, bis zu denen sich eine gemeinsame Stetigkeitsabschätzung fortsetzen lässt."
    },
    "intuition": "Dieselbe Genauigkeit der Eingabe genügt auf dem gesamten Intervall.",
    "importance": "central"
  },
  {
    "id": "r4-5",
    "ref": "Lemma 4.5",
    "title": "Integral einer Treppenfunktion",
    "sourceTitle": "Unabhängigkeit von Zerlegung in Konstanzintervalle",
    "page": 179,
    "pageEnd": 179,
    "chapter": 4,
    "chapterPage": 3,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Teilt man ein konstantes Rechteck, addieren sich die beiden Teilflächen wieder zur ursprünglichen Fläche.",
    "importance": "support"
  },
  {
    "id": "r4-7",
    "ref": "Lemma 4.7",
    "title": "Linearität für Treppenfunktionen",
    "sourceTitle": "Linearität des Integrals von Treppenfunktionen",
    "page": 181,
    "pageEnd": 181,
    "chapter": 4,
    "chapterPage": 5,
    "rank": 0,
    "proof": [
      "r4-5"
    ],
    "defs": [],
    "reasons": {
      "r4-5": "Eine gemeinsame Zerlegung erlaubt das Addieren der Rechteckflächen, ohne die ursprünglichen Integrale zu verändern."
    },
    "intuition": "Auf einer gemeinsamen Verfeinerung kann man die Höhen jedes einzelnen Rechtecks addieren.",
    "importance": "support"
  },
  {
    "id": "r4-8",
    "ref": "Lemma 4.8",
    "title": "Ordnung für Treppenfunktionen",
    "sourceTitle": "Monotonie des Integrals von Treppenfunktionen",
    "page": 182,
    "pageEnd": 182,
    "chapter": 4,
    "chapterPage": 6,
    "rank": 0,
    "proof": [
      "r4-5"
    ],
    "defs": [],
    "reasons": {
      "r4-5": "Auf einer gemeinsamen Verfeinerung ist der Vergleich auf jedem Rechteck möglich und die Integralwerte bleiben erhalten."
    },
    "intuition": "Vergleiche auf gemeinsamen Teilintervallen die Höhen bei gleicher Breite.",
    "importance": "support"
  },
  {
    "id": "r4-12",
    "ref": "Proposition 4.12",
    "title": "Kriterium der Riemann-Integrierbarkeit",
    "sourceTitle": "Charakterisierungen der Riemann-Integrierbarkeit",
    "page": 184,
    "pageEnd": 184,
    "chapter": 4,
    "chapterPage": 8,
    "rank": 0,
    "proof": [
      "r4-8",
      "sup"
    ],
    "defs": [],
    "reasons": {
      "r4-8": "Jedes Untertreppenintegral ist höchstens jedes Obertreppenintegral. Ein beliebig kleiner Abstand zwingt ihre Grenzen zusammen.",
      "sup": "Das Supremum der Unterintegrale und das Infimum der Oberintegrale liefern die beiden Grenzen der möglichen Integralwerte."
    },
    "intuition": "Entscheidend ist die gesamte Fläche zwischen den Treppen, auch wenn sie sich an einzelnen Stellen weit voneinander entfernen.",
    "importance": "central"
  },
  {
    "id": "r4-19",
    "ref": "Satz 4.19",
    "title": "Linearität des Integrals",
    "sourceTitle": "Linearität des Riemann-Integrals",
    "page": 188,
    "pageEnd": 188,
    "chapter": 4,
    "chapterPage": 12,
    "rank": 0,
    "proof": [
      "r4-7",
      "r4-12"
    ],
    "defs": [],
    "reasons": {
      "r4-7": "Linearkombinationen der einhüllenden Treppenfunktionen lassen sich gliedweise integrieren.",
      "r4-12": "Wählt man die Treppenschranken für beide Ausgangsfunktionen eng genug, wird auch der Integralabstand für ihre Summe klein."
    },
    "intuition": "Schätze Linearkombinationen mit den zugehörigen Treppenfunktionen ab.",
    "importance": "central"
  },
  {
    "id": "r4-24",
    "ref": "Satz 4.24",
    "title": "Monotonie des Integrals",
    "sourceTitle": "Monotonie des Riemann-Integrals",
    "page": 190,
    "pageEnd": 190,
    "chapter": 4,
    "chapterPage": 14,
    "rank": 0,
    "proof": [
      "r4-8",
      "r4-19"
    ],
    "defs": [],
    "reasons": {
      "r4-8": "Die Ordnung der Treppenintegrale überträgt sich auf die Grenzwerte der unteren und oberen Approximationen.",
      "r4-19": "Linearität macht aus dem Vergleich zweier Funktionen eine Aussage über das Integral ihrer nichtnegativen Differenz."
    },
    "intuition": "Die Funktion liegt zwischen ihrem negativen und ihrem positiven Betrag.",
    "importance": "central"
  },
  {
    "id": "r4-26",
    "ref": "Satz 4.26",
    "title": "Intervalladditivität",
    "sourceTitle": "Additionseigenschaft bezüglich Intervallen",
    "page": 193,
    "pageEnd": 193,
    "chapter": 4,
    "chapterPage": 17,
    "rank": 0,
    "proof": [
      "r4-12"
    ],
    "defs": [],
    "reasons": {
      "r4-12": "Die einhüllenden Treppenfunktionen können am Teilungspunkt getrennt und auf den beiden Seiten wieder zusammengesetzt werden."
    },
    "intuition": "Der Trennpunkt kann in jede Zerlegung eingefügt werden.",
    "importance": "central"
  },
  {
    "id": "r4-30",
    "ref": "Proposition 4.30",
    "title": "Eindeutigkeit des Intervallintegrals",
    "sourceTitle": "Eindeutigkeit des Intervallintegrals",
    "page": 195,
    "pageEnd": 195,
    "chapter": 4,
    "chapterPage": 19,
    "rank": 0,
    "proof": [
      "r4-12"
    ],
    "defs": [],
    "reasons": {
      "r4-12": "Addiert man die Teilintervallschranken, liegt der Wert zwischen denselben Ober- und Unterintegralen wie das Riemann-Integral."
    },
    "intuition": "Summiert man die kleinen Einschliessungen, bleibt nur der Integralwert übrig.",
    "importance": "support"
  },
  {
    "id": "r4-31",
    "ref": "Satz 4.31",
    "title": "Integral monotoner Funktionen",
    "sourceTitle": "Integrierbarkeit monotoner Funktionen",
    "page": 199,
    "pageEnd": 199,
    "chapter": 4,
    "chapterPage": 23,
    "rank": 0,
    "proof": [
      "r4-12"
    ],
    "defs": [],
    "reasons": {
      "r4-12": "Die monotonen Randwerte liefern Ober- und Untertreppen, deren Integralabstand mit der Schrittweite gegen null geht."
    },
    "intuition": "Bei gleich breiten Teilintervallen teleskopieren die Unterschiede der Randwerte. Die Fläche zwischen Ober- und Untertreppe verschwindet mit der Schrittweite.",
    "importance": "central"
  },
  {
    "id": "r4-34",
    "ref": "Korollar 4.34",
    "title": "Stückweise monotone Funktionen",
    "sourceTitle": "Riemann-Integrierbarkeit von stückweise monotonen Funktionen",
    "page": 200,
    "pageEnd": 200,
    "chapter": 4,
    "chapterPage": 24,
    "rank": 0,
    "proof": [
      "r4-31",
      "r4-26"
    ],
    "defs": [],
    "reasons": {
      "r4-31": "Auf jedem monotonen Teilstück ist das Integral gesichert.",
      "r4-26": "Die einzelnen Teilintegrale setzen sich zum Integral auf dem ganzen Intervall zusammen."
    },
    "intuition": "Endlich viele Sprung- oder Anschlussstellen ändern den Integralwert nicht.",
    "importance": "support"
  },
  {
    "id": "r4-37",
    "ref": "Satz 4.37",
    "title": "Integral von Polynomen",
    "sourceTitle": "Riemann-Integrierbarkeit von Polynomen",
    "page": 202,
    "pageEnd": 202,
    "chapter": 4,
    "chapterPage": 26,
    "rank": 0,
    "proof": [
      "r3-32",
      "r4-19"
    ],
    "defs": [],
    "reasons": {
      "r3-32": "Auf einem gleichmässigen Gitter werden die Treppensummen eines Monoms zu Summen natürlicher Potenzen.",
      "r4-19": "Aus den Integralen der Monome entsteht durch Linearität die Integralformel für ein ganzes Polynom."
    },
    "intuition": "Berechne zuerst die Flächen für einzelne Potenzen und addiere sie mit ihren Koeffizienten.",
    "importance": "regular"
  },
  {
    "id": "r4-42",
    "ref": "Satz 4.42",
    "title": "Integral stetiger Funktionen",
    "sourceTitle": "Stetige Funktionen und das Riemann-Integral",
    "page": 205,
    "pageEnd": 205,
    "chapter": 4,
    "chapterPage": 29,
    "rank": 0,
    "proof": [
      "r3-75",
      "r4-12",
      "extremwert"
    ],
    "defs": [],
    "reasons": {
      "r3-75": "Die gleichmässige Stetigkeit liefert eine gemeinsame Schrittweite, auf der die Schwankung in jedem Teilintervall klein ist.",
      "r4-12": "Kleine Schwankungen lassen die Integralflächen zwischen Ober- und Untertreppe beliebig klein werden.",
      "extremwert": "Auf jedem abgeschlossenen Teilintervall liefern Minimum und Maximum die Höhen der einhüllenden Treppen."
    },
    "intuition": "Gleichmässige Stetigkeit hält die Schwankung auf allen genügend kurzen Teilintervallen zugleich klein.",
    "importance": "central"
  },
  {
    "id": "r4-44",
    "ref": "Proposition 4.44",
    "title": "Stetige Integralschranken",
    "sourceTitle": "Sandwich-Kriterium mit stetigen Funktionen",
    "page": 206,
    "pageEnd": 206,
    "chapter": 4,
    "chapterPage": 30,
    "rank": 0,
    "proof": [
      "r4-12",
      "r4-42"
    ],
    "defs": [],
    "reasons": {
      "r4-12": "Die einhüllenden Treppen lassen sich nahe ihren Sprüngen stetig verbinden und mit beliebig kleinem Flächenfehler ersetzen.",
      "r4-42": "Die stetigen Schranken auf dem kompakten Intervall besitzen selbst Riemann-Integrale."
    },
    "intuition": "Man kann die Sprungstellen der einhüllenden Treppen auf kurzen Intervallen durch stetige Übergänge ersetzen.",
    "importance": "support"
  },
  {
    "id": "r5-3",
    "ref": "Proposition 5.3",
    "title": "Cauchy-Schwarz-Ungleichung",
    "sourceTitle": "Cauchy-Schwarz Ungleichung",
    "page": 227,
    "pageEnd": 227,
    "chapter": 5,
    "chapterPage": 3,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Ziehe von einem Vektor seine Projektion auf den anderen ab. Die quadrierte Länge des Rests ist nichtnegativ.",
    "importance": "central"
  },
  {
    "id": "r5-5",
    "ref": "Korollar 5.5",
    "title": "Euklidische Norm",
    "sourceTitle": "Euklidische Norm",
    "page": 228,
    "pageEnd": 228,
    "chapter": 5,
    "chapterPage": 4,
    "rank": 0,
    "proof": [
      "r5-3"
    ],
    "defs": [],
    "reasons": {
      "r5-3": "Beim Quadrieren der Länge einer Summe begrenzt Cauchy-Schwarz den gemischten Skalarproduktterm."
    },
    "intuition": "Beim Quadrieren der Dreiecksungleichung kontrolliert Cauchy-Schwarz den gemischten Term.",
    "importance": "regular"
  },
  {
    "id": "r5-11",
    "ref": "Lemma 5.11",
    "title": "Metrik aus einer Norm",
    "sourceTitle": "Eine Norm definiert eine Metrik",
    "page": 231,
    "pageEnd": 231,
    "chapter": 5,
    "chapterPage": 7,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Die Dreiecksungleichung für Abstände folgt aus der Dreiecksungleichung für Vektorsummen.",
    "importance": "regular"
  },
  {
    "id": "r5-17",
    "ref": "Lemma 5.17",
    "title": "Schnitt offener Bälle",
    "sourceTitle": "Schnitte offener Bälle",
    "page": 234,
    "pageEnd": 234,
    "chapter": 5,
    "chapterPage": 10,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Nimm den kleineren der beiden verbleibenden Abstände zu den Ballrändern.",
    "importance": "support"
  },
  {
    "id": "r5-22",
    "ref": "Lemma 5.22",
    "title": "Eindeutigkeit des Grenzwerts",
    "sourceTitle": "Eindeutigkeit des Grenzwerts",
    "page": 237,
    "pageEnd": 237,
    "chapter": 5,
    "chapterPage": 13,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Zwei verschiedene Punkte besitzen disjunkte kleine Umgebungen. Ein Folgenschwanz kann nicht ganz in beiden liegen.",
    "importance": "regular"
  },
  {
    "id": "r5-25",
    "ref": "Lemma 5.25",
    "title": "Indexverschiebung",
    "sourceTitle": "Indexverschiebung",
    "page": 238,
    "pageEnd": 238,
    "chapter": 5,
    "chapterPage": 14,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Konvergenz beschreibt nur das Verhalten ab hinreichend grossen Indizes.",
    "importance": "support"
  },
  {
    "id": "r5-27",
    "ref": "Lemma 5.27",
    "title": "Konvergente Folgen sind beschränkt",
    "sourceTitle": "Beschränktheit",
    "page": 238,
    "pageEnd": 238,
    "chapter": 5,
    "chapterPage": 14,
    "rank": 0,
    "proof": [],
    "defs": [
      "schranken"
    ],
    "reasons": {},
    "intuition": "Ein ganzer Folgenschwanz liegt in einem Ball um den Grenzwert. Die endlich vielen übrigen Glieder lassen sich mit einschliessen.",
    "importance": "regular"
  },
  {
    "id": "r5-30",
    "ref": "Proposition 5.30",
    "title": "Rechenregeln für Grenzwerte",
    "sourceTitle": "Additive und multiplikative Eigenschaften des Grenzwerts",
    "page": 239,
    "pageEnd": 239,
    "chapter": 5,
    "chapterPage": 15,
    "rank": 0,
    "proof": [
      "r5-27"
    ],
    "defs": [],
    "reasons": {
      "r5-27": "In der Produktregel wird ein Faktor gleichmässig beschränkt, während der Fehler des anderen gegen null geht."
    },
    "intuition": "Beim Produkt bleibt ein Faktor beschränkt. Beim Kehrwert bleibt der Nenner schliesslich von null entfernt.",
    "importance": "central"
  },
  {
    "id": "r5-39",
    "ref": "Lemma 5.39",
    "title": "Teilfolgen konvergenter Folgen",
    "sourceTitle": "Konvergenz von Teilfolgen",
    "page": 243,
    "pageEnd": 243,
    "chapter": 5,
    "chapterPage": 19,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Ein streng wachsender Teilfolgenindex erreicht jeden vorgegebenen Folgenschwanz.",
    "importance": "regular"
  },
  {
    "id": "r5-42",
    "ref": "Proposition 5.42",
    "title": "Häufungspunkte von Folgen",
    "sourceTitle": "Häufungspunkte einer Folge",
    "page": 243,
    "pageEnd": 243,
    "chapter": 5,
    "chapterPage": 19,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Wähle nacheinander spätere Glieder in immer kleineren Bällen um den Punkt.",
    "importance": "central"
  },
  {
    "id": "r5-44",
    "ref": "Proposition 5.44",
    "title": "Komponentenweise Konvergenz",
    "sourceTitle": "Komponentenweise Konvergenz",
    "page": 244,
    "pageEnd": 244,
    "chapter": 5,
    "chapterPage": 20,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Es gibt nur endlich viele Koordinaten. Daher kann man einen gemeinsamen Startindex wählen.",
    "importance": "regular"
  },
  {
    "id": "r5-45",
    "ref": "Korollar 5.45",
    "title": "Real- und Imaginärteil",
    "sourceTitle": "Reduktion",
    "page": 245,
    "pageEnd": 245,
    "chapter": 5,
    "chapterPage": 21,
    "rank": 0,
    "proof": [
      "r5-44"
    ],
    "defs": [],
    "reasons": {
      "r5-44": "Zerlege eine komplexe Zahl in zwei reelle Koordinaten und wende die komponentenweise Konvergenz an."
    },
    "intuition": "Eine komplexe Zahl hat zwei reelle Koordinaten.",
    "importance": "support"
  },
  {
    "id": "r5-49",
    "ref": "Lemma 5.49",
    "title": "Folgenkriterium der Stetigkeit",
    "sourceTitle": "Stetigkeit bei einem Punkt",
    "page": 247,
    "pageEnd": 247,
    "chapter": 5,
    "chapterPage": 23,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Falls die Epsilon-Delta-Bedingung scheitert, liefern immer nähere Gegenbeispiele eine widersprechende Folge.",
    "importance": "central"
  },
  {
    "id": "r5-50",
    "ref": "Proposition 5.50",
    "title": "Charakterisierungen der Stetigkeit",
    "sourceTitle": "Charakterisierungen der Stetigkeit",
    "page": 247,
    "pageEnd": 247,
    "chapter": 5,
    "chapterPage": 23,
    "rank": 0,
    "proof": [
      "r5-49"
    ],
    "defs": [],
    "reasons": {
      "r5-49": "Das Folgenkriterium macht aus der punktweisen Epsilon-Delta-Bedingung die entsprechende Aussage für alle Folgen."
    },
    "intuition": "In der Umgebungssprache wird die gewünschte Zielgenauigkeit ins Urbild zurückverfolgt.",
    "importance": "central"
  },
  {
    "id": "r5-53",
    "ref": "Proposition 5.53",
    "title": "Stetige Verknüpfungen und Komponenten",
    "sourceTitle": "Stetige Funktionen",
    "page": 249,
    "pageEnd": 249,
    "chapter": 5,
    "chapterPage": 25,
    "rank": 0,
    "proof": [
      "r5-44",
      "r5-30",
      "r5-49"
    ],
    "defs": [],
    "reasons": {
      "r5-44": "Die Stetigkeit einer vektorwertigen Abbildung lässt sich über die Konvergenz ihrer einzelnen Komponenten prüfen.",
      "r5-30": "Die Grenzwertregeln zeigen, dass Addition, Multiplikation und Kehrwert den jeweils zulässigen Grenzübergang erhalten.",
      "r5-49": "Die getesteten Grenzübergänge für Folgen ergeben die Stetigkeit der Operationen."
    },
    "intuition": "Mit Folgenstetigkeit lässt sich jede dieser Operationen an konvergenten Folgen prüfen.",
    "importance": "regular"
  },
  {
    "id": "r6-1",
    "ref": "Proposition 6.1",
    "title": "Grenzwerte und Ordnung",
    "sourceTitle": "Grenzwerte und Ungleichungen",
    "page": 253,
    "pageEnd": 253,
    "chapter": 6,
    "chapterPage": 1,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Zwei getrennte Grenzwerte kann man mit disjunkten kleinen Intervallen umgeben.",
    "importance": "regular"
  },
  {
    "id": "r6-2",
    "ref": "Lemma 6.2",
    "title": "Einschliessungslemma",
    "sourceTitle": "Sandwich",
    "page": 254,
    "pageEnd": 254,
    "chapter": 6,
    "chapterPage": 2,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Jedes kleine Intervall um den gemeinsamen Grenzwert schliesst schliesslich auch die mittlere Folge ein.",
    "importance": "central"
  },
  {
    "id": "r6-5",
    "ref": "Satz 6.5",
    "title": "Monotone Konvergenz",
    "sourceTitle": "Konvergenz von monotonen Folgen",
    "page": 255,
    "pageEnd": 255,
    "chapter": 6,
    "chapterPage": 3,
    "rank": 0,
    "proof": [
      "sup",
      "r5-27"
    ],
    "defs": [],
    "reasons": {
      "sup": "Das Supremum der wachsenden beschränkten Folge ist der Kandidat für ihren Grenzwert.",
      "r5-27": "Die umgekehrte Richtung folgt aus der Beschränktheit jeder konvergenten Folge."
    },
    "intuition": "Sobald ein Glied nahe genug an der kleinsten oberen Schranke liegt, bleiben alle späteren Glieder ebenfalls dort.",
    "importance": "central"
  },
  {
    "id": "r6-11",
    "ref": "Satz 6.11",
    "title": "Limes superior",
    "sourceTitle": "Eigenschaften des Limes superior",
    "page": 257,
    "pageEnd": 257,
    "chapter": 6,
    "chapterPage": 5,
    "rank": 0,
    "proof": [
      "r6-5"
    ],
    "defs": [],
    "reasons": {
      "r6-5": "Die Suprema der Folgenschwänze fallen monoton und besitzen bei beschränkten Folgen einen Grenzwert."
    },
    "intuition": "Verfolge die oberen Schranken der Folgenschwänze.",
    "importance": "regular"
  },
  {
    "id": "r6-14",
    "ref": "Korollar 6.14",
    "title": "Konvergenz durch Limes superior und inferior",
    "sourceTitle": "Charakterisierung der Konvergenz",
    "page": 258,
    "pageEnd": 258,
    "chapter": 6,
    "chapterPage": 6,
    "rank": 0,
    "proof": [
      "r6-11"
    ],
    "defs": [],
    "reasons": {
      "r6-11": "Die oberen und entsprechend die unteren Schranken lassen die Folge bei gleichem Grenzwert schliesslich in jedem Zielintervall liegen."
    },
    "intuition": "Die unteren und oberen Schranken der Folgenschwänze schliessen alle späteren Glieder ein.",
    "importance": "central"
  },
  {
    "id": "r6-15",
    "ref": "Satz 6.15",
    "title": "Bolzano-Weierstrass für Folgen",
    "sourceTitle": "Konvergenz von Teilfolgen",
    "page": 259,
    "pageEnd": 259,
    "chapter": 6,
    "chapterPage": 7,
    "rank": 0,
    "proof": [
      "r6-11",
      "r5-42",
      "r6-1",
      "r6-2"
    ],
    "defs": [],
    "reasons": {
      "r6-11": "Es gibt beliebig späte Glieder nahe am Limes superior. Aus ihnen lässt sich die gesuchte Teilfolge auswählen.",
      "r5-42": "Mit dem Häufungspunktkriterium wählt man eine Teilfolge, die das obere oder untere Grenzniveau tatsächlich erreicht.",
      "r6-1": "Die Ordnungsregel erlaubt, Schranken des Folgenschwanzes auf den Grenzwert einer Teilfolge zu übertragen.",
      "r6-2": "Beim Annähern an ein Grenzniveau wird die ausgewählte Teilfolge zwischen zwei Folgen mit gemeinsamem Grenzwert eingeschlossen."
    },
    "intuition": "Wähle immer spätere Glieder nahe an der oberen oder unteren Grenze.",
    "importance": "central"
  },
  {
    "id": "r6-26",
    "ref": "Satz 6.26",
    "title": "Cauchy-Kriterium für Folgen",
    "sourceTitle": "Cauchy-Kriterium für Folgen",
    "page": 263,
    "pageEnd": 263,
    "chapter": 6,
    "chapterPage": 11,
    "rank": 0,
    "proof": [
      "r6-15"
    ],
    "defs": [],
    "reasons": {
      "r6-15": "Eine beschränkte Cauchy-Folge hat eine konvergente Teilfolge. Ihre paarweise kleinen Abstände ziehen die gesamte Folge zum selben Wert."
    },
    "intuition": "Das Kriterium prüft Konvergenz, bevor der Wert des Grenzwerts bekannt ist.",
    "importance": "central"
  },
  {
    "id": "r6-29",
    "ref": "Proposition 6.29",
    "title": "Reelle Exponentialfunktion",
    "sourceTitle": "Reelle Exponentialfunktion",
    "page": 266,
    "pageEnd": 266,
    "chapter": 6,
    "chapterPage": 14,
    "rank": 0,
    "proof": [
      "r6-5",
      "r3-8"
    ],
    "defs": [],
    "reasons": {
      "r6-5": "Monotonie und Beschränktheit sichern den Grenzübergang in der Konstruktion der reellen Exponentialfunktion.",
      "r3-8": "Die geometrische Summenformel liefert eine explizite Schranke für endliche Summen im Aufbau der Exponentialfunktion."
    },
    "intuition": "Der Grenzübergang beschreibt immer feinere Schritte multiplikativen Wachstums.",
    "importance": "central"
  },
  {
    "id": "r6-33",
    "ref": "Korollar 6.33",
    "title": "Natürlicher Logarithmus",
    "sourceTitle": "Natürlicher Logarithmus",
    "page": 271,
    "pageEnd": 271,
    "chapter": 6,
    "chapterPage": 19,
    "rank": 0,
    "proof": [
      "r6-29",
      "r3-62"
    ],
    "defs": [],
    "reasons": {
      "r6-29": "Die Bijektivität definiert den Logarithmus. Das Additionsgesetz von exp wird zum Logarithmengesetz.",
      "r3-62": "Der Umkehrsatz liefert Stetigkeit und strenge Monotonie der inversen Exponentialfunktion."
    },
    "intuition": "Die Umkehrung übersetzt Multiplikation positiver Zahlen in Addition.",
    "importance": "central"
  },
  {
    "id": "r6-39",
    "ref": "Lemma 6.39",
    "title": "Funktionsgrenzwert und Stetigkeit",
    "sourceTitle": "Grenzwerte und Stetigkeit",
    "page": 275,
    "pageEnd": 275,
    "chapter": 6,
    "chapterPage": 23,
    "rank": 0,
    "proof": [
      "r5-50"
    ],
    "defs": [],
    "reasons": {
      "r5-50": "Die Folgencharakterisierung der Stetigkeit vergleicht den Grenzwert entlang von Folgen mit dem Wert am betrachteten Punkt."
    },
    "intuition": "Der Grenzwert betrachtet Nachbarpunkte. Stetigkeit bindet den Wert am Punkt selbst ein.",
    "importance": "support"
  },
  {
    "id": "r6-40",
    "ref": "Lemma 6.40",
    "title": "Folgenkriterium für Grenzwerte",
    "sourceTitle": "Grenzwerte mittels Folgen",
    "page": 275,
    "pageEnd": 275,
    "chapter": 6,
    "chapterPage": 23,
    "rank": 0,
    "proof": [
      "r5-49"
    ],
    "defs": [],
    "reasons": {
      "r5-49": "Ergänze die Funktion am betrachteten Punkt durch den Kandidaten für den Grenzwert. Das Folgenkriterium prüft die Stetigkeit dieser Ergänzung."
    },
    "intuition": "Jede misslungene Grenzwertabschätzung liefert eine Folge von Gegenbeispielen.",
    "importance": "central"
  },
  {
    "id": "r6-41",
    "ref": "Proposition 6.41",
    "title": "Stetige Funktion nach Grenzübergang",
    "sourceTitle": "Grenzwerte und Verknüpfung mit stetigen Funktionen",
    "page": 276,
    "pageEnd": 276,
    "chapter": 6,
    "chapterPage": 24,
    "rank": 0,
    "proof": [
      "r6-40"
    ],
    "defs": [],
    "reasons": {
      "r6-40": "Für jede zulässige Folge konvergieren die inneren Funktionswerte zum gleichen Punkt. Stetigkeit der äusseren Funktion überträgt diesen Grenzwert."
    },
    "intuition": "Die innere Funktion nähert sich dem Punkt, an dem die äussere Funktion stetig ist.",
    "importance": "regular"
  },
  {
    "id": "r6-47",
    "ref": "Satz 6.47",
    "title": "Grenzwert der Riemann-Summen",
    "sourceTitle": "Riemann-Integral über Riemann-Summen",
    "page": 280,
    "pageEnd": 280,
    "chapter": 6,
    "chapterPage": 28,
    "rank": 0,
    "proof": [
      "r4-12"
    ],
    "defs": [],
    "reasons": {
      "r4-12": "Eng benachbarte Ober- und Untertreppen begrenzen die Riemann-Summen bei kleiner Maschenweite."
    },
    "intuition": "Die hinreichend feinen Rechtecksummen werden von unteren und oberen Näherungen eingeschlossen.",
    "importance": "central"
  },
  {
    "id": "r7-2",
    "ref": "Proposition 7.2",
    "title": "Reihenglieder als Nullfolge",
    "sourceTitle": "Nullfolgen",
    "page": 294,
    "pageEnd": 294,
    "chapter": 7,
    "chapterPage": 2,
    "rank": 0,
    "proof": [
      "r5-25"
    ],
    "defs": [],
    "reasons": {
      "r5-25": "Die um einen Index verschobenen Partialsummen haben denselben Grenzwert. Die Differenz geht daher gegen null."
    },
    "intuition": "Ein Summand ist die Differenz zweier aufeinanderfolgender Partialsummen.",
    "importance": "regular"
  },
  {
    "id": "r7-6",
    "ref": "Lemma 7.6",
    "title": "Linearität von Reihen",
    "sourceTitle": "Linearität",
    "page": 296,
    "pageEnd": 296,
    "chapter": 7,
    "chapterPage": 4,
    "rank": 0,
    "proof": [
      "r5-30"
    ],
    "defs": [],
    "reasons": {
      "r5-30": "Auf den Partialsummen gilt die gewöhnliche Linearität. Die Rechenregeln übertragen sie auf die Reihenwerte."
    },
    "intuition": "Die Linearität endlicher Summen geht beim Übergang zum Grenzwert über.",
    "importance": "regular"
  },
  {
    "id": "r7-8",
    "ref": "Lemma 7.8",
    "title": "Anfangsstück einer Reihe",
    "sourceTitle": "Indexverschiebung für Reihen",
    "page": 296,
    "pageEnd": 296,
    "chapter": 7,
    "chapterPage": 4,
    "rank": 0,
    "proof": [
      "r5-25"
    ],
    "defs": [],
    "reasons": {
      "r5-25": "Das Weglassen des endlichen Anfangsstücks verschiebt die betrachteten Partialsummen und zieht eine feste Konstante ab."
    },
    "intuition": "Ab dem Schnitt unterscheiden sich die Partialsummen nur um einen festen Betrag.",
    "importance": "support"
  },
  {
    "id": "r7-9",
    "ref": "Lemma 7.9",
    "title": "Benachbarte Glieder gruppieren",
    "sourceTitle": "Zusammenfassen von benachbarten Gliedern",
    "page": 296,
    "pageEnd": 296,
    "chapter": 7,
    "chapterPage": 4,
    "rank": 0,
    "proof": [
      "r5-39"
    ],
    "defs": [],
    "reasons": {
      "r5-39": "Die Partialsummen an den Blockenden bilden eine Teilfolge und behalten den ursprünglichen Grenzwert."
    },
    "intuition": "Die neuen Partialsummen bilden eine Teilfolge der alten.",
    "importance": "support"
  },
  {
    "id": "r7-11",
    "ref": "Proposition 7.11",
    "title": "Nichtnegative Reihen",
    "sourceTitle": "Monotone Partialsummen",
    "page": 297,
    "pageEnd": 297,
    "chapter": 7,
    "chapterPage": 5,
    "rank": 0,
    "proof": [
      "r6-5"
    ],
    "defs": [],
    "reasons": {
      "r6-5": "Die nichtnegativen Summanden machen die Partialsummen monoton. Eine obere Schranke genügt dann für Konvergenz."
    },
    "intuition": "Bei nichtnegativen Beiträgen genügt eine obere Schranke für alle Zwischenstände.",
    "importance": "regular"
  },
  {
    "id": "r7-12",
    "ref": "Korollar 7.12",
    "title": "Vergleichssatz für Reihen",
    "sourceTitle": "Vergleichssatz",
    "page": 297,
    "pageEnd": 297,
    "chapter": 7,
    "chapterPage": 5,
    "rank": 0,
    "proof": [
      "r7-11",
      "r7-8"
    ],
    "defs": [],
    "reasons": {
      "r7-11": "Die grösseren Partialsummen liefern die obere Schranke für die kleineren, monoton wachsenden Partialsummen.",
      "r7-8": "Beginnt der Vergleich erst ab einem späteren Index, darf das endliche Anfangsstück bei der Konvergenzprüfung weggelassen werden."
    },
    "intuition": "Vergleiche die Partialsummen ab dem Index, von dem an die Ordnung gilt.",
    "importance": "central"
  },
  {
    "id": "r7-16",
    "ref": "Proposition 7.16",
    "title": "Verdichtungskriterium",
    "sourceTitle": "Verdichtung",
    "page": 299,
    "pageEnd": 299,
    "chapter": 7,
    "chapterPage": 7,
    "rank": 0,
    "proof": [
      "r7-12"
    ],
    "defs": [],
    "reasons": {
      "r7-12": "Jeder Block zwischen Zweierpotenzen wird durch seinen ersten und letzten Summanden abgeschätzt. Der Reihenvergleich verbindet die beiden Summen."
    },
    "intuition": "Gruppiere die Summanden in Blöcke zwischen aufeinanderfolgenden Zweierpotenzen.",
    "importance": "regular"
  },
  {
    "id": "r7-21",
    "ref": "Satz 7.21",
    "title": "Riemannscher Umordnungssatz",
    "sourceTitle": "Riemannscher Umordnungssatz",
    "page": 301,
    "pageEnd": 301,
    "chapter": 7,
    "chapterPage": 9,
    "rank": 0,
    "proof": [
      "r7-2"
    ],
    "defs": [],
    "reasons": {
      "r7-2": "Die Summanden einer bedingt konvergenten Reihe verschwinden. Daher werden die Überschreitungen des Zielwerts beim Umordnen klein."
    },
    "intuition": "Addiere positive Glieder bis über den Zielwert, dann negative bis darunter. Die Überschreitungen werden immer kleiner.",
    "importance": "central"
  },
  {
    "id": "r7-25",
    "ref": "Proposition 7.25",
    "title": "Leibniz-Kriterium",
    "sourceTitle": "Leibniz-Kriterium",
    "page": 303,
    "pageEnd": 303,
    "chapter": 7,
    "chapterPage": 11,
    "rank": 0,
    "proof": [
      "r6-5"
    ],
    "defs": [],
    "reasons": {
      "r6-5": "Die Teilfolgen der geraden und ungeraden Partialsummen sind monoton und beschränkt."
    },
    "intuition": "Die geraden Partialsummen steigen, die ungeraden fallen, und der Abstand dazwischen verschwindet.",
    "importance": "central"
  },
  {
    "id": "r7-26",
    "ref": "Satz 7.26",
    "title": "Cauchy-Kriterium für Reihen",
    "sourceTitle": "Cauchy-Kriterium",
    "page": 304,
    "pageEnd": 304,
    "chapter": 7,
    "chapterPage": 12,
    "rank": 0,
    "proof": [
      "r6-26"
    ],
    "defs": [],
    "reasons": {
      "r6-26": "Das Cauchy-Kriterium für Folgen wird auf die Folge der Partialsummen angewandt."
    },
    "intuition": "Eine endliche Restsumme ist die Differenz zweier Partialsummen.",
    "importance": "central"
  },
  {
    "id": "r7-28",
    "ref": "Proposition 7.28",
    "title": "Absolute Konvergenz",
    "sourceTitle": "Absolute Konvergenz",
    "page": 306,
    "pageEnd": 306,
    "chapter": 7,
    "chapterPage": 14,
    "rank": 0,
    "proof": [
      "r7-26"
    ],
    "defs": [],
    "reasons": {
      "r7-26": "Die Restsummen der Beträge kontrollieren den Betrag jeder Restsumme der ursprünglichen Reihe."
    },
    "intuition": "Der Betrag jeder endlichen Restsumme ist höchstens die Summe ihrer Beträge.",
    "importance": "central"
  },
  {
    "id": "r7-29",
    "ref": "Korollar 7.29",
    "title": "Majorantenkriterium",
    "sourceTitle": "Majorantenkriterium von Weierstrass",
    "page": 306,
    "pageEnd": 306,
    "chapter": 7,
    "chapterPage": 14,
    "rank": 0,
    "proof": [
      "r7-12",
      "r7-28"
    ],
    "defs": [],
    "reasons": {
      "r7-12": "Die konvergente Majorante beschränkt die Partialsummen der Beträge.",
      "r7-28": "Nach Konvergenz der Reihe der Beträge folgt auch Konvergenz der komplexen Reihe selbst."
    },
    "intuition": "Der Vergleich wird zuerst auf die Beträge angewandt.",
    "importance": "central"
  },
  {
    "id": "r7-30",
    "ref": "Korollar 7.30",
    "title": "Wurzelkriterium",
    "sourceTitle": "Cauchy-Wurzelkriterium",
    "page": 307,
    "pageEnd": 307,
    "chapter": 7,
    "chapterPage": 15,
    "rank": 0,
    "proof": [
      "r7-29",
      "r7-2"
    ],
    "defs": [],
    "reasons": {
      "r7-29": "Bei einer oberen Wurzelschranke unter eins liefert eine geometrische Reihe die Majorante.",
      "r7-2": "Liegt der Limes superior über eins, bilden die Summanden keine Nullfolge. Das schliesst die Konvergenz der Reihe aus."
    },
    "intuition": "Unterhalb der Schwelle passt der Reihenschwanz unter eine konvergente geometrische Reihe.",
    "importance": "central"
  },
  {
    "id": "r7-32",
    "ref": "Korollar 7.32",
    "title": "Quotientenkriterium",
    "sourceTitle": "D’Alemberts Quotientenkriterium",
    "page": 307,
    "pageEnd": 307,
    "chapter": 7,
    "chapterPage": 15,
    "rank": 0,
    "proof": [
      "r7-29"
    ],
    "defs": [],
    "reasons": {
      "r7-29": "Ein später gleichmässig kleiner Quotient liefert nach wiederholter Multiplikation eine geometrische Majorante."
    },
    "intuition": "Ein Quotient dauerhaft unter eins erzwingt mindestens geometrisches Abklingen.",
    "importance": "central"
  },
  {
    "id": "r7-35",
    "ref": "Satz 7.35",
    "title": "Umordnung absolut konvergenter Reihen",
    "sourceTitle": "Umordnen absolut konvergenter Reihen",
    "page": 308,
    "pageEnd": 308,
    "chapter": 7,
    "chapterPage": 16,
    "rank": 0,
    "proof": [
      "r7-26"
    ],
    "defs": [],
    "reasons": {
      "r7-26": "Nach Abdeckung eines hinreichend grossen endlichen Anfangsstücks bleibt der Fehler unter der Summe der restlichen Beträge."
    },
    "intuition": "Ausserhalb einer geeigneten endlichen Menge haben alle Beträge zusammen nur noch kleines Gewicht.",
    "importance": "central"
  },
  {
    "id": "r7-36",
    "ref": "Satz 7.36",
    "title": "Produktsatz für Reihen",
    "sourceTitle": "Produktsatz",
    "page": 309,
    "pageEnd": 309,
    "chapter": 7,
    "chapterPage": 17,
    "rank": 0,
    "proof": [
      "r7-35"
    ],
    "defs": [],
    "reasons": {
      "r7-35": "Absolute Konvergenz erlaubt, die paarweisen Produkte nach unterschiedlichen Aufzählungen zusammenzuzählen."
    },
    "intuition": "Rechteckige Teilsummen faktorisieren. Absolute Konvergenz kontrolliert die übrigen Terme.",
    "importance": "regular"
  },
  {
    "id": "r7-37",
    "ref": "Korollar 7.37",
    "title": "Cauchy-Produkt",
    "sourceTitle": "Cauchy-Produkt",
    "page": 311,
    "pageEnd": 311,
    "chapter": 7,
    "chapterPage": 19,
    "rank": 0,
    "proof": [
      "r7-36",
      "r7-9"
    ],
    "defs": [],
    "reasons": {
      "r7-36": "Fasse die paarweisen Produkte entlang der Diagonalen gleicher Indexsumme zusammen.",
      "r7-9": "Das Zusammenfassen der endlich vielen Produkte jeder Diagonale erhält die Summe der Produktreihe."
    },
    "intuition": "Fasse in der Doppelsumme alle Indexpaare mit gleicher Indexsumme zusammen.",
    "importance": "central"
  },
  {
    "id": "r7-48",
    "ref": "Satz 7.48",
    "title": "Gleichmässiger Grenzwert stetiger Funktionen",
    "sourceTitle": "Gleichmässige Konvergenz und Stetigkeit",
    "page": 316,
    "pageEnd": 316,
    "chapter": 7,
    "chapterPage": 24,
    "rank": 0,
    "proof": [],
    "defs": [],
    "reasons": {},
    "intuition": "Vergleiche zwei Werte der Grenzfunktion über dieselbe, überall hinreichend nahe Näherungsfunktion.",
    "importance": "central"
  },
  {
    "id": "r7-49",
    "ref": "Satz 7.49",
    "title": "Gleichmässiger Grenzwert im Integral",
    "sourceTitle": "Gleichmässige Konvergenz und Riemann-Integrierbarkeit",
    "page": 317,
    "pageEnd": 317,
    "chapter": 7,
    "chapterPage": 25,
    "rank": 0,
    "proof": [
      "r4-12",
      "r4-24"
    ],
    "defs": [],
    "reasons": {
      "r4-12": "Die gleichmässige Fehlerschranke erlaubt, einhüllende Treppen einer Näherungsfunktion auch für den Grenzwert zu verwenden.",
      "r4-24": "Die Ordnung des Integrals schätzt den Integralfehler durch Intervalllänge mal maximalen Funktionsfehler ab."
    },
    "intuition": "Der maximale punktweise Fehler begrenzt den Integralfehler nach Multiplikation mit der Intervalllänge.",
    "importance": "central"
  },
  {
    "id": "r7-56",
    "ref": "Satz 7.56",
    "title": "Konvergenzradius",
    "sourceTitle": "Über den Konvergenzradius",
    "page": 319,
    "pageEnd": 319,
    "chapter": 7,
    "chapterPage": 27,
    "rank": 0,
    "proof": [
      "r7-30",
      "r7-48"
    ],
    "defs": [],
    "reasons": {
      "r7-30": "Die Wurzeln der Beträge liefern absolute Konvergenz im offenen Kreis und Divergenz ausserhalb.",
      "r7-48": "Auf jeder kleineren Scheibe konvergieren die stetigen Partialpolynome gleichmässig. Ihre Summe ist dort stetig."
    },
    "intuition": "Das Wurzelkriterium trennt Inneres und Äusseres des Konvergenzkreises. Randpunkte sind einzeln zu untersuchen.",
    "importance": "central"
  },
  {
    "id": "r7-60",
    "ref": "Lemma 7.60",
    "title": "Radius aus Koeffizientenquotienten",
    "sourceTitle": "Konvergenzradius via Quotientenkriterium",
    "page": 321,
    "pageEnd": 321,
    "chapter": 7,
    "chapterPage": 29,
    "rank": 0,
    "proof": [
      "r7-32"
    ],
    "defs": [],
    "reasons": {
      "r7-32": "Das Quotientenkriterium trennt diejenigen Argumente, bei denen die Potenzreihe konvergiert, von denen ausserhalb ihres Radius."
    },
    "intuition": "Im Quotienten zweier benachbarter Reihenglieder bleibt nur eine Potenz der Variablen übrig.",
    "importance": "support"
  },
  {
    "id": "r7-62",
    "ref": "Proposition 7.62",
    "title": "Rechnen mit Potenzreihen",
    "sourceTitle": "Summen und Produkte",
    "page": 321,
    "pageEnd": 321,
    "chapter": 7,
    "chapterPage": 29,
    "rank": 0,
    "proof": [
      "r7-37",
      "r7-56"
    ],
    "defs": [],
    "reasons": {
      "r7-37": "Das Cauchy-Produkt bei festem Argument liefert die Koeffizienten des Produkts der beiden Potenzreihen.",
      "r7-56": "Innerhalb beider Konvergenzkreise sind beide Reihen absolut konvergent."
    },
    "intuition": "Bei festem Argument im Innern liegen zwei absolut konvergente Reihen vor.",
    "importance": "regular"
  },
  {
    "id": "r7-65",
    "ref": "Satz 7.65",
    "title": "Abelscher Grenzwertsatz",
    "sourceTitle": "Abelscher Grenzwertsatz",
    "page": 322,
    "pageEnd": 322,
    "chapter": 7,
    "chapterPage": 30,
    "rank": 0,
    "proof": [
      "r7-56"
    ],
    "defs": [],
    "reasons": {
      "r7-56": "Im Innern ist die Summenfunktion bereits stetig. Am konvergenten Randpunkt ist zusätzlich der einseitige Übergang zu zeigen."
    },
    "intuition": "Nahe am Rand lässt sich der Reihenschwanz durch die bereits am Rand kontrollierten Partialsummen abschätzen.",
    "importance": "central"
  },
  {
    "id": "r7-68",
    "ref": "Satz 7.68",
    "title": "Komplexe Exponentialfunktion",
    "sourceTitle": "Komplexe Exponentialabbildung",
    "page": 325,
    "pageEnd": 325,
    "chapter": 7,
    "chapterPage": 33,
    "rank": 0,
    "proof": [
      "r7-37",
      "r3-28"
    ],
    "defs": [],
    "reasons": {
      "r7-37": "Das Cauchy-Produkt der Exponentialreihen liefert nach Anwendung des binomischen Lehrsatzes das Additionsgesetz.",
      "r3-28": "Die Binomialformel fasst alle Produktterme mit gleichem Gesamtgrad zu einer Potenz der Summe zusammen."
    },
    "intuition": "Multipliziert man die beiden Reihen und sortiert nach Gesamtgrad, entstehen die Binomialkoeffizienten.",
    "importance": "central"
  },
  {
    "id": "r7-72",
    "ref": "Satz 7.72",
    "title": "Sinus, Kosinus und Eulerformel",
    "sourceTitle": "Sinus- und Kosinusfunktionen",
    "page": 328,
    "pageEnd": 328,
    "chapter": 7,
    "chapterPage": 36,
    "rank": 0,
    "proof": [
      "r7-68"
    ],
    "defs": [],
    "reasons": {
      "r7-68": "Die geraden und ungeraden Terme der komplexen Exponentialreihe liefern die Kosinus- und Sinusreihe."
    },
    "intuition": "Trenne in der Exponentialreihe die geraden von den ungeraden Potenzen.",
    "importance": "central"
  },
  {
    "id": "r7-74",
    "ref": "Satz 7.74",
    "title": "Die Zahl π",
    "sourceTitle": "Pi",
    "page": 330,
    "pageEnd": 330,
    "chapter": 7,
    "chapterPage": 38,
    "rank": 0,
    "proof": [
      "r7-72",
      "r3-58",
      "r7-25"
    ],
    "defs": [],
    "reasons": {
      "r7-72": "Eulerformel und Additionsformeln bestimmen die Werte der Exponentialfunktion an den Vierteldrehungen.",
      "r3-58": "Ein Vorzeichenwechsel des stetigen Sinus garantiert die Existenz der gesuchten Nullstelle.",
      "r7-25": "Die Restabschätzung der alternierenden Sinusreihe liefert Vorzeichenabschätzungen, mit denen sich die erste positive Nullstelle eingrenzen lässt."
    },
    "intuition": "Der Punkt auf dem Einheitskreis kehrt nach zwei halben Drehungen zum Ausgangspunkt zurück.",
    "importance": "regular"
  },
  {
    "id": "r7-75",
    "ref": "Korollar 7.75",
    "title": "Periodizität von Sinus und Kosinus",
    "sourceTitle": "Periodizität",
    "page": 331,
    "pageEnd": 331,
    "chapter": 7,
    "chapterPage": 39,
    "rank": 0,
    "proof": [
      "r7-74"
    ],
    "defs": [],
    "reasons": {
      "r7-74": "Die bekannten Werte bei einer halben und einer ganzen Drehung liefern mit den Additionsformeln den Vorzeichenwechsel und die Periodizität."
    },
    "intuition": "Setze eine Viertel-, Halb- oder Volldrehung in die Additionsformeln ein.",
    "importance": "regular"
  },
  {
    "id": "r7-81",
    "ref": "Lemma 7.81",
    "title": "Polarkoordinaten",
    "sourceTitle": "Existenz von Polarkoordinaten",
    "page": 333,
    "pageEnd": 333,
    "chapter": 7,
    "chapterPage": 41,
    "rank": 0,
    "proof": [
      "r7-72",
      "r7-75"
    ],
    "defs": [],
    "reasons": {
      "r7-72": "Die Eulerformel beschreibt die Richtung einer komplexen Zahl durch Kosinus und Sinus.",
      "r7-75": "Die Periodizität erlaubt, den Winkel auf genau eine volle Drehung zu beschränken."
    },
    "intuition": "Teile eine von null verschiedene Zahl durch ihren Betrag. Übrig bleibt ihre Richtung auf dem Einheitskreis.",
    "importance": "regular"
  },
  {
    "id": "r7-85",
    "ref": "Satz 7.85",
    "title": "Integration von Potenzreihen",
    "sourceTitle": "Integration von Potenzreihen",
    "page": 339,
    "pageEnd": 339,
    "chapter": 7,
    "chapterPage": 47,
    "rank": 0,
    "proof": [
      "r7-56",
      "r7-49",
      "r4-37"
    ],
    "defs": [],
    "reasons": {
      "r7-56": "Auf jedem inneren kompakten Integrationsintervall konvergieren die Partialpolynome gleichmässig.",
      "r7-49": "Der Grenzübergang der Partialpolynome darf deshalb mit dem Integral vertauscht werden.",
      "r4-37": "Jedes Monom der endlichen Partialpolynome lässt sich mit der expliziten Potenzformel integrieren."
    },
    "intuition": "Auf dem kompakten Integrationsintervall ist die Konvergenz gleichmässig.",
    "importance": "central"
  },
  {
    "id": "r7-86",
    "ref": "Korollar 7.86",
    "title": "Integrale der elementaren Funktionen",
    "sourceTitle": "Integrale der elementaren Funktionen",
    "page": 340,
    "pageEnd": 340,
    "chapter": 7,
    "chapterPage": 48,
    "rank": 0,
    "proof": [
      "r7-85"
    ],
    "defs": [],
    "reasons": {
      "r7-85": "Die drei Formeln folgen durch gliedweise Integration der Exponential-, Sinus- und Kosinusreihe."
    },
    "intuition": "Bei gliedweiser Integration verschieben sich die Fakultäten der Koeffizienten um eine Stelle.",
    "importance": "support"
  },
  {
    "id": "r7-96",
    "ref": "Lemma 7.96",
    "title": "Stetige Ziffern auf der Cantor-Menge",
    "sourceTitle": "Stetigkeit",
    "page": 346,
    "pageEnd": 346,
    "chapter": 7,
    "chapterPage": 54,
    "rank": 0,
    "proof": [
      "r2-83",
      "r7-48"
    ],
    "defs": [],
    "reasons": {
      "r2-83": "Die eindeutigen Links- und Rechtsentscheidungen legen die ternären Ziffern der Cantor-Punkte fest.",
      "r7-48": "Die stetigen endlichen Koordinatennäherungen konvergieren gleichmässig. So bleibt ihre Grenzabbildung stetig."
    },
    "intuition": "Auf jedem hinreichend kleinen Konstruktionsintervall stehen die ersten Ziffern bereits fest.",
    "importance": "support"
  },
  {
    "id": "r7-97",
    "ref": "Proposition 7.97",
    "title": "Raumfüllende Kurve",
    "sourceTitle": "Existenz einer raumfüllenden Kurve",
    "page": 347,
    "pageEnd": 347,
    "chapter": 7,
    "chapterPage": 55,
    "rank": 0,
    "proof": [
      "r7-96"
    ],
    "defs": [],
    "reasons": {
      "r7-96": "Die stetige Konstruktion auf der Cantor-Menge kann über die ausgelassenen Intervalle stetig verbunden werden."
    },
    "intuition": "Die Ziffernkonstruktion auf der Cantor-Menge trifft bereits das Quadrat. Auf den Lücken werden die Randwerte stetig verbunden.",
    "importance": "support"
  },
  {
    "id": "r8-6",
    "ref": "Korollar 8.6",
    "title": "Ableitungen von Polynomen",
    "sourceTitle": "Differenzierbarkeit von Polynomen",
    "page": 360,
    "pageEnd": 360,
    "chapter": 8,
    "chapterPage": 6,
    "rank": 0,
    "proof": [
      "regeln"
    ],
    "defs": [],
    "reasons": {
      "regeln": "Wiederholte Anwendung der Produktregel liefert die Ableitung jedes Monoms. Die Summenregel setzt die Ergebnisse zusammen."
    },
    "intuition": "Die Produktregel liefert die Potenzregel induktiv.",
    "importance": "regular"
  },
  {
    "id": "r8-8",
    "ref": "Satz 8.8",
    "title": "Kettenregel",
    "sourceTitle": "Kettenregel",
    "page": 360,
    "pageEnd": 360,
    "chapter": 8,
    "chapterPage": 6,
    "rank": 0,
    "proof": [],
    "defs": [
      "diff"
    ],
    "reasons": {},
    "intuition": "Die lokale Änderung der inneren Funktion wird durch die lokale Steigung der äusseren Funktion skaliert.",
    "importance": "central"
  },
  {
    "id": "r8-11",
    "ref": "Korollar 8.11",
    "title": "Quotientenregel",
    "sourceTitle": "Quotientenregel",
    "page": 362,
    "pageEnd": 362,
    "chapter": 8,
    "chapterPage": 8,
    "rank": 0,
    "proof": [
      "regeln",
      "r8-8"
    ],
    "defs": [],
    "reasons": {
      "regeln": "Nach dem Schreiben als Produkt mit einem Kehrwert liefert die Produktregel die beiden Zählerterme.",
      "r8-8": "Die Kettenregel ergibt die Ableitung des Kehrwerts der Nennerfunktion."
    },
    "intuition": "Schreibe den Quotienten als Produkt mit dem Kehrwert.",
    "importance": "regular"
  },
  {
    "id": "r8-14",
    "ref": "Satz 8.14",
    "title": "Ableitung der Umkehrfunktion",
    "sourceTitle": "Differenzierbarkeit der inversen Funktion",
    "page": 363,
    "pageEnd": 363,
    "chapter": 8,
    "chapterPage": 9,
    "rank": 0,
    "proof": [
      "r6-41"
    ],
    "defs": [
      "diff"
    ],
    "reasons": {
      "r6-41": "Durch die Stetigkeit der Umkehrfunktion nähert sich der Urbildpunkt der ursprünglichen Ableitungsstelle."
    },
    "intuition": "Beim Vertauschen der Achsen wird die Sekantensteigung zum Kehrwert.",
    "importance": "central"
  },
  {
    "id": "r8-25",
    "ref": "Korollar 8.25",
    "title": "Höhere Produktregel",
    "sourceTitle": "Summen und Produkte bei höherer Differenzierbarkeit",
    "page": 370,
    "pageEnd": 370,
    "chapter": 8,
    "chapterPage": 16,
    "rank": 0,
    "proof": [
      "regeln",
      "r3-26"
    ],
    "defs": [],
    "reasons": {
      "regeln": "Wiederholte Anwendung der Produktregel verteilt die Ableitungen auf die beiden Faktoren.",
      "r3-26": "Wenn man noch einmal differenziert, addieren sich benachbarte Koeffizienten nach Pascals Regel."
    },
    "intuition": "Bei jedem weiteren Ableiten trifft die Ableitung einen der zwei Faktoren.",
    "importance": "regular"
  },
  {
    "id": "r8-26",
    "ref": "Korollar 8.26",
    "title": "Höhere Kettenregel",
    "sourceTitle": "Verknüpfungen und höhere Differenzierbarkeit",
    "page": 370,
    "pageEnd": 370,
    "chapter": 8,
    "chapterPage": 16,
    "rank": 0,
    "proof": [
      "r8-8",
      "r8-25"
    ],
    "defs": [],
    "reasons": {
      "r8-8": "Die erste Ableitung einer Verkettung ist ein Produkt. Mit der Kettenregel lässt sich der verkettete Faktor weiter ableiten.",
      "r8-25": "Die höhere Produktregel sichert die höhere Differenzierbarkeit des Produkts, das nach der Kettenregel entsteht."
    },
    "intuition": "Nach der ersten Anwendung der Kettenregel erlauben Produktregel und Induktion das weitere Ableiten.",
    "importance": "support"
  },
  {
    "id": "r8-44",
    "ref": "Lemma 8.44",
    "title": "Jensen-Ungleichung",
    "sourceTitle": "Jensensche Ungleichung",
    "page": 378,
    "pageEnd": 378,
    "chapter": 8,
    "chapterPage": 24,
    "rank": 0,
    "proof": [],
    "defs": [
      "konvdef"
    ],
    "reasons": {},
    "intuition": "Die Konvexitätsungleichung für zwei Punkte lässt sich schrittweise auf endliche Mittelwerte ausdehnen.",
    "importance": "central"
  },
  {
    "id": "r8-59",
    "ref": "Lemma 8.59",
    "title": "Integrationskonstante",
    "sourceTitle": "Integrationskonstante",
    "page": 396,
    "pageEnd": 396,
    "chapter": 8,
    "chapterPage": 42,
    "rank": 0,
    "proof": [
      "konstanz"
    ],
    "defs": [],
    "reasons": {
      "konstanz": "Die Differenz zweier Stammfunktionen hat Ableitung null. Auf einem Intervall ist sie daher konstant."
    },
    "intuition": "Die Ableitung der Differenz ist überall null.",
    "importance": "regular"
  },
  {
    "id": "r8-60",
    "ref": "Lemma 8.60",
    "title": "Homogene lineare Differentialgleichung",
    "sourceTitle": "Homogene lineare Differentialgleichungen erster Ordnung",
    "page": 398,
    "pageEnd": 398,
    "chapter": 8,
    "chapterPage": 44,
    "rank": 0,
    "proof": [
      "konstanz"
    ],
    "defs": [],
    "reasons": {
      "konstanz": "Nach Multiplikation mit dem integrierenden Faktor hat das Produkt Ableitung null und ist auf dem Intervall konstant."
    },
    "intuition": "Multipliziere eine Lösung mit dem integrierenden Faktor $e^F$. Das Produkt hat die Ableitung null.",
    "importance": "regular"
  },
  {
    "id": "r8-61",
    "ref": "Lemma 8.61",
    "title": "Inhomogene lineare Differentialgleichung",
    "sourceTitle": "Inhomogene lineare Differentialgleichungen erster Ordnung",
    "page": 398,
    "pageEnd": 398,
    "chapter": 8,
    "chapterPage": 44,
    "rank": 0,
    "proof": [
      "regeln"
    ],
    "defs": [],
    "reasons": {
      "regeln": "Wegen der Linearität der Ableitung erfüllt die Differenz zweier inhomogener Lösungen die homogene Gleichung."
    },
    "intuition": "Beim Subtrahieren zweier Lösungen verschwindet der gemeinsame Störterm.",
    "importance": "regular"
  },
  {
    "id": "r9-2",
    "ref": "Theorem 9.2",
    "title": "Ableitung des Integrals",
    "sourceTitle": "Ableitung des Integrals",
    "page": 417,
    "pageEnd": 417,
    "chapter": 9,
    "chapterPage": 1,
    "rank": 0,
    "proof": [
      "r4-26",
      "r4-24"
    ],
    "defs": [],
    "reasons": {
      "r4-26": "Die Differenz zweier Integrale mit gemeinsamem Startpunkt ist das Integral über das kurze Zwischenstück.",
      "r4-24": "Die Integralschranke begrenzt den Fehler des lokalen Mittelwerts durch die Schwankung des Integranden nahe der betrachteten Stelle."
    },
    "intuition": "Der Differenzenquotient von $F$ ist der Mittelwert von $f$ auf einem schrumpfenden Intervall um die betrachtete Stelle.",
    "importance": "central"
  },
  {
    "id": "r9-3",
    "ref": "Korollar 9.3",
    "title": "Stammfunktion durch Integration",
    "sourceTitle": "Ableitung des Integrals",
    "page": 418,
    "pageEnd": 418,
    "chapter": 9,
    "chapterPage": 2,
    "rank": 0,
    "proof": [
      "r9-2",
      "r8-59",
      "r4-42"
    ],
    "defs": [],
    "reasons": {
      "r9-2": "Da der Integrand überall stetig ist, hat das Integral mit variabler Grenze an jeder Stelle die gewünschte Ableitung.",
      "r8-59": "Jede weitere Stammfunktion unterscheidet sich von der Integralstammfunktion nur um eine Konstante.",
      "r4-42": "Ein stetiger Integrand auf dem kompakten Intervall ist integrierbar. Damit ist die Integralfunktion an jeder Obergrenze definiert."
    },
    "intuition": "Der Startwert legt die Integrationskonstante fest.",
    "importance": "central"
  },
  {
    "id": "r9-4",
    "ref": "Korollar 9.4",
    "title": "Fundamentalsatz in Rechenform",
    "sourceTitle": "Berechnung des Integrals",
    "page": 419,
    "pageEnd": 419,
    "chapter": 9,
    "chapterPage": 3,
    "rank": 0,
    "proof": [
      "r9-3"
    ],
    "defs": [],
    "reasons": {
      "r9-3": "Setze die beiden Intervallenden in die Darstellung der Stammfunktion ein und subtrahiere."
    },
    "intuition": "Beim Abziehen der beiden Werte fällt die Integrationskonstante weg.",
    "importance": "central"
  },
  {
    "id": "r9-5",
    "ref": "Korollar 9.5",
    "title": "Integral der Ableitung",
    "sourceTitle": "Integral der Ableitung",
    "page": 419,
    "pageEnd": 419,
    "chapter": 9,
    "chapterPage": 3,
    "rank": 0,
    "proof": [
      "r9-4"
    ],
    "defs": [],
    "reasons": {
      "r9-4": "Wende die Rechenform des Fundamentalsatzes auf die stetige Ableitung zwischen Startpunkt und Auswertungsstelle an."
    },
    "intuition": "Das Integral sammelt die Änderungen vom Startpunkt bis zum Punkt $x$.",
    "importance": "central"
  },
  {
    "id": "r9-11",
    "ref": "Korollar 9.11",
    "title": "Ableiten von Potenzreihen",
    "sourceTitle": "Differentiation von Potenzreihen",
    "page": 420,
    "pageEnd": 420,
    "chapter": 9,
    "chapterPage": 4,
    "rank": 0,
    "proof": [
      "r7-85",
      "r9-2"
    ],
    "defs": [],
    "reasons": {
      "r7-85": "Gliedweises Integrieren der formalen Ableitungsreihe führt bis auf die Konstante zur Ausgangsreihe zurück.",
      "r9-2": "Der Fundamentalsatz identifiziert die stetige Summenfunktion der Ableitungsreihe mit der Ableitung des rekonstruierten Integrals."
    },
    "intuition": "Integriert man die Ableitungsreihe, erhält man die ursprüngliche Reihe bis auf den konstanten Term zurück.",
    "importance": "central"
  },
  {
    "id": "r9-33",
    "ref": "Lemma 9.33",
    "title": "Uneigentliches Integral positiver Funktionen",
    "sourceTitle": "Uneigentliches Integral positiver Funktionen",
    "page": 439,
    "pageEnd": 439,
    "chapter": 9,
    "chapterPage": 23,
    "rank": 0,
    "proof": [
      "r4-24"
    ],
    "defs": [],
    "reasons": {
      "r4-24": "Bei einem nichtnegativen Integranden kann zusätzliche Fläche das Teilintegral nur vergrössern."
    },
    "intuition": "Mit wachsender Obergrenze kann die angesammelte Fläche nur grösser werden.",
    "importance": "support"
  },
  {
    "id": "r9-35",
    "ref": "Satz 9.35",
    "title": "Integraltest für Reihen",
    "sourceTitle": "Integraltest für Reihen",
    "page": 440,
    "pageEnd": 440,
    "chapter": 9,
    "chapterPage": 24,
    "rank": 0,
    "proof": [
      "r9-33",
      "r4-31"
    ],
    "defs": [],
    "reasons": {
      "r9-33": "Die Schranken für die endlichen Teilintegrale gehen bei wachsender Obergrenze auf das uneigentliche Integral über.",
      "r4-31": "Auf jedem endlichen Teilintervall ist die fallende Funktion integrierbar und liegt zwischen zwei Rechtecktreppen."
    },
    "intuition": "Die Rechtecke am linken und am rechten Rand jedes Einheitsintervalls schliessen die Fläche ein.",
    "importance": "central"
  },
  {
    "id": "r9-46",
    "ref": "Theorem 9.46",
    "title": "Taylor-Approximation",
    "sourceTitle": "Taylor-Approximation",
    "page": 447,
    "pageEnd": 447,
    "chapter": 9,
    "chapterPage": 31,
    "rank": 0,
    "proof": [
      "r9-5"
    ],
    "defs": [],
    "reasons": {
      "r9-5": "Das Integrieren der nächsten Ableitung rekonstruiert die Funktion. Wiederholtes Anwenden führt zum Integralrestglied."
    },
    "intuition": "Der Kern gewichtet die nächste Ableitung auf dem Weg vom Entwicklungspunkt zum Auswertungspunkt.",
    "importance": "central"
  },
  {
    "id": "r9-47",
    "ref": "Korollar 9.47",
    "title": "Taylor-Abschätzung",
    "sourceTitle": "Taylor-Abschätzung",
    "page": 448,
    "pageEnd": 448,
    "chapter": 9,
    "chapterPage": 32,
    "rank": 0,
    "proof": [
      "r9-46"
    ],
    "defs": [],
    "reasons": {
      "r9-46": "Setze im Integralrestglied das Betragsmaximum der nächsten Ableitung ein und integriere den verbleibenden Kern."
    },
    "intuition": "Ersetze im Integralrestglied die höhere Ableitung durch ihr Betragsmaximum.",
    "importance": "central"
  },
  {
    "id": "r9-56",
    "ref": "Satz 9.56",
    "title": "Fehler der Quadraturregeln",
    "sourceTitle": "Fehler der Quadraturregeln",
    "page": 454,
    "pageEnd": 454,
    "chapter": 9,
    "chapterPage": 38,
    "rank": 0,
    "proof": [
      "r9-47"
    ],
    "defs": [],
    "reasons": {
      "r9-47": "Auf jedem kleinen Teilintervall kontrolliert die Taylor-Abschätzung den Fehler der lokalen Näherung."
    },
    "intuition": "Genauigkeit gewinnt man, wenn die lokale Näherung mehr Terme der Taylorentwicklung integriert.",
    "importance": "regular"
  },
  {
    "id": "r9-67",
    "ref": "Lemma 9.67",
    "title": "Bogenlänge und Umparametrisierung",
    "sourceTitle": "Reparametrisierungen eines Weges",
    "page": 466,
    "pageEnd": 466,
    "chapter": 9,
    "chapterPage": 50,
    "rank": 0,
    "proof": [
      "r8-8"
    ],
    "defs": [],
    "reasons": {
      "r8-8": "Die Kettenregel beschreibt, wie sich die Geschwindigkeit unter einem Parameterwechsel skaliert."
    },
    "intuition": "Verwende die bisher zurückgelegte Länge als neuen Parameter.",
    "importance": "regular"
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