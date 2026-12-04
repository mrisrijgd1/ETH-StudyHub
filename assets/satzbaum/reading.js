(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.SatzbaumReading=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
// Editorial reading aids; never silently substitute these for the original script.
const data={
  "mws": {
    "statement": "Sei $a < b$, $f : [a,b] \\to  \\mathbb R$ stetig und auf $(a,b)$ differenzierbar. Dann existiert $\\xi  \\in  (a,b)$ mit",
    "formula": [
      "f'(\\xi)=\\frac{f(b)-f(a)}{b-a}"
    ],
    "terms": [
      [
        "stetig",
        "Stetigkeit"
      ],
      [
        "diff",
        "Differenzierbarkeit"
      ]
    ],
    "steps": [
      [
        "Hilfsfunktion bilden",
        "Ziehe die Steigung der Sekante ab.",
        [
          "m=\\frac{f(b)-f(a)}{b-a}",
          "F(x)=f(x)-m(x-a)"
        ],
        []
      ],
      [
        "Voraussetzungen prüfen",
        "$F(a) = F(b) = f(a)$. $F$ ist stetig auf $[a,b]$ und differenzierbar auf $(a,b)$.",
        [
          "F'(x)=f'(x)-m"
        ],
        [
          [
            "regeln",
            "Warum ist F differenzierbar?"
          ]
        ]
      ],
      [
        "Rolle anwenden",
        "Da $F$ gleiche Randwerte hat, gibt es $\\xi  \\in  (a,b)$ mit $F'(\\xi ) = 0$.",
        [
          "0=f'(\\xi)-m"
        ],
        [
          [
            "rolle",
            "Warum existiert diese Stelle ξ?"
          ]
        ]
      ],
      [
        "Folgern",
        "Die Gleichung liefert genau die Behauptung.",
        [
          "f'(\\xi)=\\frac{f(b)-f(a)}{b-a}"
        ],
        []
      ]
    ],
    "example": "Für $f(x) = x^2$ auf $[0,2]$ ist die Sekantensteigung 2. Bei $\\xi  = 1$ ist $f'(\\xi ) = 2$.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#proof-g",
      "label": "Lektion 17 · Beweis G"
    },
    "cardId": "k8_theorem_8_29"
  },
  "rolle": {
    "statement": "Sei $a < b$, $f : [a,b] \\to  \\mathbb R$ stetig und auf $(a,b)$ differenzierbar. Falls $f(a) = f(b)$, existiert $\\xi  \\in  (a,b)$ mit",
    "formula": [
      "f'(\\xi)=0"
    ],
    "terms": [
      [
        "stetig",
        "Stetigkeit"
      ],
      [
        "diff",
        "Differenzierbarkeit"
      ]
    ],
    "steps": [
      [
        "Extremwerte finden",
        "Minimum und Maximum werden auf $[a,b]$ angenommen.",
        [
          "f(x_{\\min})=\\min f([a,b])",
          "f(x_{\\max})=\\max f([a,b])"
        ],
        [
          [
            "extremwert",
            "Warum werden Minimum und Maximum angenommen?"
          ]
        ]
      ],
      [
        "Innere Extremstelle",
        "Liegt $x_{\\min}$ oder $x_{\\max}$ in $(a,b)$, so verschwindet dort die Ableitung.",
        [
          "f'(\\xi)=0"
        ],
        [
          [
            "extremum",
            "Warum ist die Ableitung dort null?"
          ]
        ]
      ],
      [
        "Randfall",
        "Sind beide Extremstellen Randpunkte, sind ihre Funktionswerte gleich. Dann ist $f$ konstant und jede innere Stelle erfüllt die Behauptung.",
        [
          "f'(x)=0\\quad (a<x<b)"
        ],
        []
      ]
    ],
    "example": "$f(x) = x(1-x)$ auf $[0,1]$ hat gleiche Randwerte und $f'(1/2) = 0$.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#proof-f",
      "label": "Lektion 17 · Beweis F"
    },
    "cardId": "k8_satz_8_28"
  },
  "extremwert": {
    "statement": "Seien $a < b$ reelle Zahlen und $f : [a,b] \\to  \\mathbb R$ stetig. Dann nimmt $f$ auf $[a,b]$ sowohl ein Maximum als auch ein Minimum an.",
    "formula": [
      "f(x_{\\min})\\le f(x)\\le f(x_{\\max})"
    ],
    "steps": [
      [
        "Supremum bilden",
        "Die Funktion ist beschränkt. Daher besitzt ihre Wertemenge ein Supremum.",
        [
          "S=\\sup f([a,b])"
        ],
        [
          [
            "beschr",
            "Warum ist f beschränkt?"
          ],
          [
            "sup",
            "Warum existiert S?"
          ]
        ]
      ],
      [
        "Widerspruch vorbereiten",
        "Angenommen $f(x) < S$ für alle $x$. Dann ist die folgende positive Funktion wohldefiniert und stetig.",
        [
          "F(x)=\\frac1{S-f(x)}"
        ],
        [
          [
            "komposition",
            "Warum ist die Hilfsfunktion stetig?"
          ]
        ]
      ],
      [
        "Beschränktheit erneut anwenden",
        "Für ein $M > 0$ gilt $F(x) \\le  M$ für alle $x$. Umstellen ergibt eine kleinere obere Schranke.",
        [
          "f(x)\\le S-\\frac1M<S"
        ],
        [
          [
            "beschr",
            "Warum ist auch F beschränkt?"
          ],
          [
            "sup",
            "Warum ist das ein Widerspruch?"
          ]
        ]
      ],
      [
        "Minimum",
        "Das Maximum wird also angenommen. Wende dasselbe Argument auf $-f$ an. Minimum und Maximum beziehen sich auf $[a,b]$.",
        [
          "\\min f=-\\max(-f)"
        ],
        []
      ]
    ],
    "example": "Auf $[-1,2]$ nimmt $x^2$ das Minimum 0 bei 0 und das Maximum 4 bei 2 an. Auf $(0,1)$ nimmt $x$ kein Maximum an.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-08.html#proof-c",
      "label": "Lektion 8 · Beweis C"
    },
    "cardId": "k3_satz_vom_maximum"
  },
  "beschr": {
    "statement": "Seien $a < b$ in $\\mathbb R$ und $f : [a,b] \\to  \\mathbb C$ stetig. Dann gibt es $M \\in  \\mathbb R$ mit $|f(x)| \\le  M$ für alle $x \\in  [a,b]$.",
    "steps": [
      [
        "Teilintervalle betrachten",
        "Sammle in $X$ die rechten Endpunkte $t\\in[a,b]$, bis zu denen $f$ auf $[a,t]$ beschränkt ist. Diese Menge ist nicht leer und nach oben beschränkt.",
        [
          "s=\\sup X"
        ],
        [
          [
            "sup",
            "Warum existiert s?"
          ]
        ]
      ],
      [
        "Supremum ausschöpfen",
        "Stetigkeit bei $s$ liefert lokale Beschränktheit. Zusammen mit einem bereits beschränkten Teilintervall bis nahe an $s$ folgt Beschränktheit bis $s$. Wäre $s < b$, liesse sich das Intervall darüber hinaus verlängern. Daher $s = b$.",
        [
          "s=b"
        ],
        [
          [
            "stetig",
            "Was liefert Stetigkeit?"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-08.html#proof-b",
      "label": "Lektion 8 · Beweis B"
    },
    "cardId": "k3_beschraenkt_kompakt"
  },
  "sup": {
    "statement": "Jede nichtleere, nach oben beschränkte Teilmenge $X \\subseteq  \\mathbb R$ besitzt eine kleinste obere Schranke $s_0 = \\sup (X)$.",
    "formula": [
      "x\\in X\\implies x\\le s_0",
      "s\\text{ obere Schranke}\\implies s_0\\le s"
    ],
    "steps": [
      [
        "Obere Schranken sammeln",
        "Bilde die nichtleere Menge $Y$ aller oberen Schranken von $X$.",
        [
          "Y=\\{s\\in\\mathbb R:\\forall x\\in X,\\ x\\le s\\}"
        ],
        [
          [
            "schranken",
            "Was ist eine obere Schranke?"
          ]
        ]
      ],
      [
        "Vollständigkeit nutzen",
        "Jedes Element aus $X$ ist kleiner oder gleich jedem Element aus $Y$. Das Vollständigkeitsaxiom liefert eine Zahl $c$ dazwischen.",
        [
          "x\\le c\\le s\\quad (x\\in X,\\ s\\in Y)"
        ],
        [
          [
            "vollst",
            "Warum gibt es c?"
          ]
        ]
      ],
      [
        "Kleinste obere Schranke",
        "Die linke Ungleichung macht $c$ zur oberen Schranke; die rechte macht $c$ zur kleinsten. Für jedes $\\varepsilon  > 0$ gibt es $x \\in  X$ mit $x > c - \\varepsilon$, sonst wäre $c - \\varepsilon$ eine kleinere obere Schranke.",
        [
          "c=\\sup X"
        ],
        []
      ]
    ],
    "example": "$\\sup (0,1) = 1$, obwohl $(0,1)$ kein Maximum besitzt.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#proof-a",
      "label": "Lektion 6 · Beweis A"
    },
    "cardId": "k2_bew_59_existenz_supremums"
  },
  "extremum": {
    "statement": "Sei $D \\subseteq  \\mathbb R$, $f : D \\to  \\mathbb R$. Nimmt $f$ bei $x_0 \\in  D$ ein lokales Extremum an, ist $f$ dort differenzierbar und ist $x_0$ sowohl rechts- als auch linksseitiger Häufungspunkt von $D$, dann gilt",
    "formula": [
      "f'(x_0)=0"
    ],
    "steps": [
      [
        "Differenzenquotienten vergleichen",
        "Bei einem lokalen Maximum ist $f(x) - f(x_0) \\le  0$ für $x$ nahe $x_0$. Rechts sind die Quotienten nichtpositiv, links nichtnegativ.",
        [
          "Q(x)=\\frac{f(x)-f(x_0)}{x-x_0}"
        ],
        [
          [
            "lokal",
            "Was ist ein lokales Extremum?"
          ]
        ]
      ],
      [
        "Grenzwert",
        "Beide Seiten haben denselben Grenzwert, weil $f$ differenzierbar ist. Er ist also zugleich $\\le  0$ und $\\ge  0$. Für ein Minimum wird das Vorzeichen vertauscht.",
        [
          "f'(x_0)=0"
        ],
        [
          [
            "diff",
            "Was bedeutet differenzierbar?"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#proof-e",
      "label": "Lektion 17 · Beweis E"
    },
    "cardId": "k8_def_8_16"
  },
  "regeln": {
    "statement": "Sind $f,g : D \\to  \\mathbb R$ bei einem Häufungspunkt $a \\in  D$ differenzierbar, so auch $f+g$, $fg$ und $\\alpha f$ ($\\alpha  \\in  \\mathbb R$). Die Regeln gelten ebenfalls für komplexwertige Funktionen.",
    "formula": [
      "(f+g)'=f'+g'",
      "(fg)'=f'g+fg'",
      "(\\alpha f)'=\\alpha f'"
    ],
    "steps": [
      [
        "Differenzenquotienten zerlegen",
        "Für die Summe werden die Quotienten addiert. Für das Produkt wird im Zähler ein passender gemischter Term addiert und wieder subtrahiert.",
        [
          "\\Delta f=f(x)-f(a)",
          "\\Delta g=g(x)-g(a)",
          "U=g(x)\\Delta f",
          "V=f(a)\\Delta g",
          "\\Delta(fg)=U+V"
        ],
        [
          [
            "diff",
            "Definition der Ableitung"
          ]
        ]
      ],
      [
        "Grenzwert bilden",
        "Differenzierbarkeit impliziert Stetigkeit bei $a$. Die Grenzwertgesetze liefern die Summen- und Produktregel. Das skalare Vielfache folgt analog. Alle Funktionen und Ableitungen werden bei $a$ ausgewertet.",
        [
          "(fg)'=f'g+fg'"
        ],
        []
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#proof-b",
      "label": "Lektion 17 · Beweis B"
    },
    "cardId": "k8_prop_8_5"
  },
  "stetig": {
    "statement": "Eine Funktion $f:D\\to\\mathbb R$ ist bei $x_0\\in D$ stetig, wenn zu jeder Toleranz $\\varepsilon>0$ ein $\\delta>0$ existiert, sodass für alle $x\\in D$ mit $|x-x_0|<\\delta$ gilt",
    "formula": [
      "|f(x)-f(x_0)|<\\varepsilon"
    ],
    "example": "Für $f(x)=2x$ genügt $\\delta =\\varepsilon /2$.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-07.html#s2-the-definition",
      "label": "Lektion 7 · Abschnitt 2"
    },
    "cardId": "k3_def_stetigkeit"
  },
  "diff": {
    "statement": "Sei $D \\subseteq  \\mathbb R$, $f : D \\to  \\mathbb R$ und $a \\in  D$ ein Häufungspunkt von $D$. Differenzierbarkeit bei $a$ bedeutet, dass der folgende Grenzwert existiert. Die Ableitung ist dieser Grenzwert. Für Differenzierbarkeit auf $D$ müssen alle Punkte die Bedingung erfüllen.",
    "formula": [
      "f'(a)=\\lim_{x\\to a}\\frac{f(x)-f(a)}{x-a}"
    ],
    "example": "Für $f(x)=x^2$ ist der Quotient $x+a$; der Grenzwert ist $2a$.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#s2-the-derivative",
      "label": "Lektion 17 · Abschnitt 2"
    },
    "cardId": "k8_def_8_1"
  },
  "maximum": {
    "statement": "Ein Maximum $x_0$ von $X \\subseteq  \\mathbb R$ gehört zu $X$ und ist mindestens so gross wie jedes Element von $X$.",
    "formula": [
      "x_0\\in X,\\quad x\\le x_0\\quad(x\\in X)"
    ],
    "example": "$\\max [0,1]=1$; $(0,1)$ besitzt kein Maximum.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#s2-maximum-and-minimum",
      "label": "Lektion 6 · Abschnitt 2"
    },
    "cardId": "k2_def_56_maximum_minimum_eindeutigkeit"
  },
  "minimum": {
    "statement": "Ein Minimum $x_0$ von $X \\subseteq  \\mathbb R$ gehört zu $X$ und ist höchstens so gross wie jedes Element von $X$.",
    "formula": [
      "x_0\\in X,\\quad x\\ge x_0\\quad(x\\in X)"
    ],
    "example": "$\\min [0,1]=0$.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#s2-maximum-and-minimum",
      "label": "Lektion 6 · Abschnitt 2"
    },
    "cardId": "k2_def_56_maximum_minimum_eindeutigkeit"
  },
  "schranken": {
    "statement": "Eine Menge $X \\subseteq  \\mathbb R$ ist nach oben beschränkt, wenn eine reelle obere Schranke $s$ existiert. Untere Schranken sind analog definiert. Beschränkt bedeutet nach oben und nach unten beschränkt.",
    "formula": [
      "\\exists s\\in\\mathbb R\\ \\forall x\\in X:\\ x\\le s"
    ],
    "example": "Für $(0,1)$ sind 1 und 2 obere Schranken.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#s3-bounds",
      "label": "Lektion 6 · Abschnitt 3"
    },
    "cardId": "k2_def_58_schranken_beschraenktheit"
  },
  "vollst": {
    "statement": "Für zwei nichtleere Teilmengen $X,Y \\subseteq  \\mathbb R$, zwischen denen $x \\le  y$ für alle $x \\in  X$, $y \\in  Y$ gilt, gibt es eine reelle Zahl $c$ zwischen beiden Mengen.",
    "formula": [
      "x\\le c\\le y\\quad (x\\in X,\\ y\\in Y)"
    ],
    "example": "Das Axiom ist eine Grundlage der reellen Analysis, kein hier zu beweisender Satz.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#s4-the-supremum",
      "label": "Lektion 6 · Abschnitt 4"
    },
    "cardId": "k2_vollstaendigkeitsaxiom"
  },
  "komposition": {
    "statement": "Seien $D_1,D_2 \\subseteq  \\mathbb R$, $x_0 \\in  D_1$, $f : D_1 \\to  D_2$ stetig bei $x_0$ und $g : D_2 \\to  \\mathbb R$ stetig bei $f(x_0)$. Dann ist $g\\circ f$ bei $x_0$ stetig.",
    "steps": [
      [
        "Toleranzen verknüpfen",
        "Wähle zur vorgegebenen $\\varepsilon$-Toleranz von $g$ eine Toleranz für dessen Argument. Stetigkeit von $f$ liefert dann die passende $\\delta$-Umgebung von $x_0$. Hier ist $y=f(x)$ und $y_0=f(x_0)$.",
        [
          "|g(y)-g(y_0)|<\\varepsilon"
        ],
        [
          [
            "stetig",
            "Definition der Stetigkeit"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-07.html#s4-the-rules-that-save-you",
      "label": "Lektion 7 · Abschnitt 4"
    },
    "cardId": "k3_stetigkeit_algeb"
  },
  "lokal": {
    "statement": "Ein lokales Maximum einer reellen Funktion an $x_0\\in D$ liegt vor, wenn es ein $\\delta>0$ gibt, sodass für alle $x\\in D$ mit $|x-x_0|<\\delta$ die folgende Ungleichung gilt. Ist sie für alle solchen $x\\ne x_0$ strikt, ist das Maximum isoliert. Beim lokalen Minimum kehrt sich die Ungleichung um.",
    "formula": [
      "f(x)\\le f(x_0)"
    ],
    "example": "$-x^2$ hat bei 0 ein isoliertes lokales Maximum.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#s6-where-maxima-and-minima-can",
      "label": "Lektion 17 · Abschnitt 6"
    },
    "cardId": "k8_def_8_16"
  },
  "konstanz": {
    "statement": "Für ein Intervall $I \\subseteq  \\mathbb R$ mit Endpunkten $a < b$ gilt: $f : I \\to  \\mathbb R$ ist genau dann konstant, wenn $f$ differenzierbar ist und $f'(x)=0$ für alle $x \\in  I$ gilt.",
    "steps": [
      [
        "Zwei beliebige Punkte",
        "Seien $x_1 < x_2$ in $I$. Der Mittelwertsatz auf $[x_1,x_2]$ ergibt die Differenz.",
        [
          "\\Delta x=x_2-x_1",
          "\\Delta f=f(x_2)-f(x_1)",
          "\\Delta f=f'(\\xi)\\Delta x=0"
        ],
        [
          [
            "mws",
            "Warum darf man die Differenz so schreiben?"
          ]
        ]
      ],
      [
        "Beide Richtungen",
        "Also ist $f$ konstant. Umgekehrt hat eine konstante Funktion Ableitung null.",
        "",
        []
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#proof-h",
      "label": "Lektion 17 · Beweis H"
    },
    "cardId": "k8_kor_8_33_8_35"
  },
  "monoton": {
    "statement": "Sei $I \\subseteq  \\mathbb R$ ein nichtleeres Intervall und $f : I \\to  \\mathbb R$ differenzierbar. Nichtnegative Ableitung impliziert monoton wachsend; positive Ableitung impliziert streng monoton wachsend. Nichtpositive bzw. negative Ableitung impliziert entsprechend monoton fallend bzw. streng monoton fallend. Hier bezeichnen $\\Delta x=x_2-x_1$ und $\\Delta f=f(x_2)-f(x_1)$ die Änderungen zwischen zwei Stellen.",
    "formula": [
      "\\Delta f=f'(\\xi)\\Delta x",
      "x_1<\\xi<x_2"
    ],
    "steps": [
      [
        "Vorzeichen übertragen",
        "Für beliebige $x_1 < x_2$ gilt $x_2-x_1 > 0$. Der Mittelwertsatz bestimmt das Vorzeichen der Differenz aus $f'(\\xi )$. Dabei ist $\\Delta x=x_2-x_1$ und $\\Delta f=f(x_2)-f(x_1)$.",
        [
          "\\Delta f=f'(\\xi)\\Delta x",
          "x_1<\\xi<x_2"
        ],
        [
          [
            "mws",
            "Mittelwertsatz anwenden"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#proof-h",
      "label": "Lektion 17 · Beweis H"
    },
    "cardId": "k8_kor_8_33_8_35"
  },
  "konvdef": {
    "statement": "Sei $I \\subseteq  \\mathbb R$ ein Intervall, $f : I \\to  \\mathbb R$. Konvexität bedeutet die folgende Ungleichung für alle $x_0,x_1 \\in  I$ und $t \\in  [0,1]$. Strenge Konvexität verlangt strikte Ungleichung für $x_0 \\ne  x_1$ und $t \\in  (0,1)$. $g$ ist (streng) konkav, wenn $-g$ (streng) konvex ist.",
    "formula": [
      "u=(1-t)x_0+tx_1",
      "y_0=f(x_0),\\quad y_1=f(x_1)",
      "f(u)\\le(1-t)y_0+ty_1"
    ],
    "example": "$x^2$ ist streng konvex.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-18.html#s3-convex-functions",
      "label": "Lektion 18 · Abschnitt 3"
    },
    "cardId": "k8_def_8_38"
  },
  "sekante": {
    "statement": "$f : I \\to  \\mathbb R$ auf einem Intervall ist genau dann konvex, wenn für alle $x_0 < x < x_1$ in $I$ die linke Sekantensteigung höchstens die rechte ist. Strenge Konvexität entspricht der strikten Ungleichung. Schreibe $m(u,v)$ für die Steigung zwischen zwei verschiedenen Stellen.",
    "formula": [
      "m(u,v)=\\frac{f(v)-f(u)}{v-u}",
      "m(x_0,x)\\le m(x,x_1)"
    ],
    "steps": [
      [
        "Umformen",
        "Schreibe den mittleren Punkt als gewichtetes Mittel der beiden äusseren Punkte. Multipliziere die Konvexitätsungleichung mit den positiven Abständen.",
        [
          "x=(1-t)x_0+tx_1",
          "t=\\frac{x-x_0}{x_1-x_0}"
        ],
        [
          [
            "konvdef",
            "Definition der Konvexität"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-18.html#proof-b",
      "label": "Lektion 18 · Beweis B"
    },
    "cardId": "k8_def_8_38"
  },
  "konvex": {
    "statement": "Sei $I \\subseteq  \\mathbb R$ ein Intervall mit Endpunkten $a < b$ und $f : I \\to  \\mathbb R$ differenzierbar. $f$ ist genau dann (streng) konvex, wenn $f'$ (streng) monoton wachsend ist.",
    "steps": [
      [
        "Sekanten vergleichen",
        "Für $x_0 < x < x_1$ liefert der Mittelwertsatz zwei Ableitungswerte an $\\xi _1 \\in  (x_0,x)$ und $\\xi _2 \\in  (x,x_1)$.",
        [
          "\\xi_1<\\xi_2"
        ],
        [
          [
            "mws",
            "Mittelwertsatz"
          ]
        ]
      ],
      [
        "Konvexität folgern",
        "Monotonie von $f'$ ordnet die Sekantensteigungen. Die Charakterisierung durch Sekanten liefert Konvexität (streng bei strenger Monotonie). Die Umkehrung und die strikte Variante sind auf den Originalseiten bzw. in Übung 8.41 zu verfolgen.",
        "",
        [
          [
            "sekante",
            "Sekantenkriterium"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-18.html#proof-c",
      "label": "Lektion 18 · Beweis C"
    },
    "cardId": "k8_prop_8_40"
  },
  "konv2": {
    "statement": "Sei $I \\subseteq  \\mathbb R$ ein Intervall mit Endpunkten $a < b$ und $f : I \\to  \\mathbb R$ zweimal differenzierbar. Gilt $f''$ $\\ge  0$ überall, ist $f$ konvex; gilt $f''$ > 0 überall, ist $f$ streng konvex.",
    "steps": [
      [
        "Erste Ableitung",
        "Das Vorzeichen von $f''$ macht $f'$ (streng) monoton wachsend.",
        "",
        [
          [
            "monoton",
            "Kriterium für Monotonie"
          ]
        ]
      ],
      [
        "Konvexität",
        "Das Kriterium für Konvexität liefert die Behauptung.",
        "",
        [
          [
            "konvex",
            "Kriterium für Konvexität"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-18.html#s3-convex-functions",
      "label": "Lektion 18 · Abschnitt 3"
    },
    "cardId": "k8_prop_8_40"
  },
  "lokalfolge": {
    "statement": "Nimmt $f : I \\to  \\mathbb R$ auf einem Intervall $I$ bei $x_0$ ein lokales Extremum an, dann ist $x_0$ ein enthaltener Endpunkt, oder $f$ ist dort nicht differenzierbar, oder $f$ ist dort differenzierbar mit $f'(x_0)=0$.",
    "steps": [
      [
        "Innerer Punkt",
        "Ist $x_0$ kein Endpunkt und $f$ dort differenzierbar, sind die Voraussetzungen der notwendigen Bedingung erfüllt.",
        [
          "f'(x_0)=0"
        ],
        [
          [
            "extremum",
            "Notwendige Bedingung"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#s6-where-maxima-and-minima-can",
      "label": "Lektion 17 · Abschnitt 6"
    },
    "cardId": "k8_def_8_16"
  },
  "hinreichend": {
    "steps": [
      [
        "Vorzeichen auswerten",
        "Die Kriterien vergleichen Funktionswerte über den Mittelwertsatz. Bei den Kriterien mit der zweiten Ableitung wird zuerst die Monotonie von $f'$ benutzt. Alle einzelnen Voraussetzungen und Fälle stehen im Original auf S. 374–375.",
        "",
        [
          [
            "mws",
            "Mittelwertsatz"
          ],
          [
            "monoton",
            "Kriterium für Monotonie"
          ]
        ]
      ]
    ],
    "statement": "Sei $f$ auf einem Intervall stetig und bis auf die innere Stelle $x_0$ stetig differenzierbar. Wechselt die Ableitung dort von positiv zu negativ, liegt ein isoliertes Maximum vor. Der umgekehrte Wechsel liefert ein isoliertes Minimum. Gleiches striktes Vorzeichen auf beiden Seiten schliesst ein Extremum aus. Bei zweimal stetiger Differenzierbarkeit und $f'(x_0)=0$ entscheidet das Vorzeichen der zweiten Ableitung: negativ für ein Maximum, positiv für ein Minimum. An einem enthaltenen linken Rand liefert positive Ableitung ein isoliertes Minimum und negative ein Maximum. Am rechten Rand kehren sich beide Fälle um.",
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-18.html#proof-a",
      "label": "Lektion 18 · Beweis A"
    },
    "cardId": "k8_kor_8_37"
  },
  "cauchy": {
    "statement": "Seien $f$,$g$ stetig auf $[a,b]$ mit $a < b$ und differenzierbar auf $(a,b)$. Dann existiert $\\xi  \\in  (a,b)$ mit der folgenden Gleichung. Ist zusätzlich $g'$ überall im Innern ungleich null, so gilt $g(a) \\ne  g(b)$, und die Quotienten der Änderungen und Ableitungen sind gleich.",
    "formula": [
      "\\Delta f=f(b)-f(a)",
      "\\Delta g=g(b)-g(a)",
      "g'(\\xi)\\Delta f=f'(\\xi)\\Delta g"
    ],
    "steps": [
      [
        "Hilfsfunktion",
        "Schreibe die Randwertdifferenzen als $\\Delta f=f(b)-f(a)$ und $\\Delta g=g(b)-g(a)$. Die Hilfsfunktion hat gleiche Randwerte.",
        [
          "F(x)=g(x)\\Delta f-f(x)\\Delta g"
        ],
        [
          [
            "regeln",
            "Ableitungsregeln"
          ]
        ]
      ],
      [
        "Rolle",
        "Rolle liefert $F'(\\xi )=0$ und damit die erste Behauptung. Wenn $g'$ nirgends null ist, folgt nochmals mit Rolle, dass $g(a) \\ne  g(b)$. Division liefert die zweite Behauptung.",
        [
          "\\frac{f'(\\xi)}{g'(\\xi)}=\\frac{f(b)-f(a)}{g(b)-g(a)}"
        ],
        [
          [
            "rolle",
            "Satz von Rolle"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-18.html#proof-e",
      "label": "Lektion 18 · Beweis E"
    },
    "cardId": "k8_satz_8_48"
  },
  "lhopital": {
    "steps": [
      [
        "Quotienten vergleichen",
        "Der erweiterte Mittelwertsatz vergleicht Quotienten von Zuwächsen mit Quotienten von Ableitungen an Zwischenstellen. Beim Grenzübergang nähern sich diese Zwischenstellen dem betrachteten Rand.",
        "",
        [
          [
            "cauchy",
            "Erweiterter Mittelwertsatz"
          ]
        ]
      ]
    ],
    "statement": "Seien $f,g$ auf $(a,b)$ differenzierbar, mit $g(x)\\ne0$ und $g'(x)\\ne0$. Der Quotient der Ableitungen habe beim Annähern an $a$ von rechts einen reellen Grenzwert. Gehen beide Funktionen gegen null oder wächst der Betrag von $g$ mit festem Vorzeichen unbegrenzt, dann gilt die folgende Gleichung. Das gilt entsprechend für Annäherung an den rechten Rand und an innere Stellen.",
    "formula": [
      "\\lim_{x\\downarrow a}\\frac{f(x)}{g(x)}=\\lim_{x\\downarrow a}\\frac{f'(x)}{g'(x)}"
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-18.html#proof-f",
      "label": "Lektion 18 · Beweis F"
    },
    "cardId": "k8_satz_8_49"
  },
  "r1-1": {
    "statement": "Zwischen der Parabel $y=x^2$ und der $x$-Achse auf $[0,1]$ ist der Flächeninhalt eindeutig festgelegt, sofern Rechtecksformel, Monotonie und Additivität für disjunkte Bereiche gelten.",
    "formula": [
      "A=\\frac13"
    ],
    "sketch": [
      "Zerlege das Einheitsintervall in gleich breite Stücke. Auf jedem Stück liefern die Quadrate der beiden Randpunkte die Höhen eines einbeschriebenen und eines umschriebenen Rechtecks. Monotonie und Additivität schliessen den gesuchten Inhalt zwischen den beiden Rechtecksummen ein.",
      "Die Summenformel für Quadratzahlen liefert für beide Schranken den Grenzwert $1/3$. Jeder mit den Axiomen verträgliche Flächeninhalt muss deshalb diesen Wert haben."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s2-step-functions-the-rectangles",
      "label": "Lektion 9 · Grundlagen"
    },
    "cardId": "k1_prop_1_1"
  },
  "r1-3": {
    "statement": "Für jede natürliche Zahl $n$ lässt sich die Summe der ersten $n$ Quadratzahlen direkt berechnen.",
    "formula": [
      "\\sum_{k=1}^{n} k^2=\\frac{n(n+1)(2n+1)}6"
    ],
    "sketch": [
      "Für $n=1$ ergeben beide Seiten eins. Nimm an, die Formel gelte bis $n$, und addiere das nächste Quadrat zur rechten Seite.",
      "Klammere $n+1$ aus und fasse zusammen. Es entsteht $(n+1)(n+2)(2n+3)/6$, also genau der behauptete Ausdruck beim Nachfolger. Damit schliesst die Induktion."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k1_prop_1_1"
  },
  "r1-40": {
    "statement": "Verkettet man zwei injektive, zwei surjektive oder zwei bijektive Abbildungen, bleibt die jeweilige Eigenschaft erhalten. Im bijektiven Fall gilt",
    "formula": [
      "(g\\circ f)^{-1}=f^{-1}\\circ g^{-1}"
    ],
    "sketch": [
      "Sind zwei zusammengesetzte Bilder gleich, benutze erst die Injektivität der äusseren, dann jene der inneren Abbildung. Für Surjektivität wähle zu einem Zielwert erst ein Urbild unter der äusseren und dazu eines unter der inneren Abbildung.",
      "Bei Bijektionen sind beide Urbilder eindeutig. Dieses Zurückgehen in umgekehrter Reihenfolge liefert die Umkehrabbildung."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-02.html#s3-composition-what-a-relay-tells",
      "label": "Lektion 2 · Abschnitt 3"
    },
    "cardId": "k1_lemma_1_40"
  },
  "r1-52": {
    "statement": "Eine Partition zerlegt die Definitionsmenge in disjunkte Teile. Gibt man auf jedem Teil eine Funktion mit derselben Zielmenge vor, gibt es genau eine gemeinsame Fortsetzung auf die ganze Menge.",
    "formula": [
      "f\\vert_P=f_P"
    ],
    "sketch": [
      "Zu jedem Punkt gibt es genau ein Stück der Partition, das ihn enthält. Definiere seinen Wert mit der auf diesem Stück gegebenen Funktion.",
      "So erhält jeder Punkt einen Wert und kein Punkt zwei widersprüchliche Werte. Jede andere Fortsetzung muss auf demselben Stück denselben Wert liefern."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-02.html#s2-injective-surjective-bijective",
      "label": "Lektion 2 · Grundlagen"
    },
    "cardId": "k1_def_1_51"
  },
  "r1-67": {
    "statement": "Die Äquivalenzrelationen auf einer Menge entsprechen genau ihren Partitionen. Die Klassen einer Relation bilden die zugehörige Partition.",
    "formula": [
      "x\\sim y\\iff [x]=[y]"
    ],
    "sketch": [
      "Wegen Reflexivität liegt jedes Element in seiner eigenen Klasse. Haben zwei Klassen ein gemeinsames Element, so verbinden Symmetrie und Transitivität ihre Vertreter. Die Klassen stimmen dann überein.",
      "Umgekehrt ist «liegt im selben Teil» reflexiv, symmetrisch und transitiv. Die Klassen dieser Relation sind genau die ursprünglichen Teile. Beide Konstruktionen machen einander rückgängig."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-03.html#proof-b",
      "label": "Lektion 3 · Beweis B"
    },
    "cardId": "k1_prop_1_67"
  },
  "r1-75": {
    "statement": "Eine Abbildung von einer grösseren endlichen Menge in eine kleinere kann nicht injektiv sein. Es gibt also zwei verschiedene Elemente mit demselben Bild. Zwei endliche Mengen sind genau dann gleich mächtig, wenn ihre Elementanzahlen übereinstimmen.",
    "formula": [
      "x\\ne x^\\prime,\\qquad f(x)=f(x^\\prime)"
    ],
    "sketch": [
      "Induziere über die Anzahl der Plätze in der Zielmenge. Ohne Platz kann kein Element einer nichtleeren Menge ein Bild erhalten.",
      "Angenommen, die Abbildung sei injektiv. Entferne ein Element und seinen Bildplatz. Die übrigen Elemente müssten sich weiterhin injektiv auf die übrigen Plätze verteilen. Der Überschuss bleibt erhalten, im Widerspruch zur Induktionsannahme. Eine Bijektion verlangt daher gleiche endliche Anzahlen. Bei gleicher Anzahl kann man die Elemente der beiden Aufzählungen paarweise zuordnen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-03.html#ex-4",
      "label": "Lektion 3 · Schubfachprinzip"
    },
    "cardId": "k1_def_1_74_prop_1_75"
  },
  "r1-80": {
    "statement": "Jede Teilmenge einer abzählbar unendlichen Menge ist endlich oder selbst abzählbar unendlich.",
    "sketch": [
      "Nummeriere die Ausgangsmenge und markiere die Indizes, deren Elemente in der Teilmenge liegen. Bei endlich vielen Markierungen ist die Teilmenge endlich.",
      "Sonst wähle wiederholt den kleinsten noch nicht benutzten markierten Index. Jeder markierte Index erscheint, weil nur endlich viele kleinere Indizes vor ihm liegen. Das ergibt eine Bijektion mit den natürlichen Zahlen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-03.html#s4-finite-and-countable-sets",
      "label": "Lektion 3 · Abschnitt 4"
    },
    "cardId": "k1_def_1_79"
  },
  "r2-14": {
    "statement": "Die natürlichen Zahlen enthalten $1$ und mit jeder Zahl ihren Nachfolger. Jede andere Menge mit diesen beiden Eigenschaften enthält alle natürlichen Zahlen.",
    "formula": [
      "n\\in\\mathbb N\\implies n+1\\in\\mathbb N"
    ],
    "sketch": [
      "Jede induktive Menge enthält die Eins, also gehört die Eins auch zum Schnitt aller induktiven Mengen. Ist eine Zahl in diesem Schnitt, liegt ihr Nachfolger ebenfalls in jeder dieser Mengen.",
      "Der Schnitt ist damit selbst induktiv. Als Schnitt ist er in jeder induktiven Menge enthalten und folglich die kleinste solche Menge."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Abschnitt 3"
    },
    "cardId": "k2_def_13_lemma_2_14"
  },
  "r2-15": {
    "statement": "Eine Aussage gilt für jede natürliche Zahl, wenn sie für $1$ gilt und sich von jeder natürlichen Zahl auf deren Nachfolger übertragen lässt.",
    "formula": [
      "A(n)\\implies A(n+1)"
    ],
    "sketch": [
      "Sammle alle natürlichen Zahlen, für welche die Aussage gilt. Der Induktionsanfang legt die Eins in diese Menge, der Induktionsschritt mit jeder Zahl auch ihren Nachfolger.",
      "Die Menge ist also induktiv. Da die natürlichen Zahlen in jeder induktiven Menge enthalten sind, gilt die Aussage für jede natürliche Zahl."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Abschnitt 3"
    },
    "cardId": "k2_satz_15_prinzip_vollstaendigen_induktion"
  },
  "r2-17": {
    "statement": "Addition und Multiplikation zweier natürlicher Zahlen liefern wieder natürliche Zahlen.",
    "formula": [
      "m+n\\in\\mathbb N",
      "mn\\in\\mathbb N"
    ],
    "sketch": [
      "Halte den ersten Summanden fest. Die Summe mit eins ist sein Nachfolger. Beim Erhöhen des zweiten Summanden erhält man jeweils wieder den Nachfolger der vorigen Summe. Induktion liefert den Abschluss der Addition.",
      "Für das Produkt beginnt man mit dem festen Faktor selbst. Jeder weitere Schritt addiert diesen Faktor zum vorigen Produkt. Nach dem ersten Teil bleibt das Ergebnis natürlich."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    }
  },
  "r2-18": {
    "statement": "Jede natürliche Zahl ausser $1$ hat einen natürlichen Vorgänger. Zwischen einer natürlichen Zahl und ihrem unmittelbaren Nachfolger liegt keine weitere natürliche Zahl.",
    "formula": [
      "[m,m+1]\\cap\\mathbb N=\\{m,m+1\\}"
    ],
    "sketch": [
      "Die Menge aus der Eins und allen natürlichen Zahlen mit natürlichem Vorgänger ist induktiv. Also besitzt jede natürliche Zahl ausser der Eins einen natürlichen Vorgänger.",
      "Die Aussage «zwischen zwei Nachbarn liegt keine weitere natürliche Zahl» folgt nun durch Induktion: Bei eins beginnt die Ordnung. Ein vermeintlicher Zwischenwert weiter oben ergibt nach Abziehen von eins einen Zwischenwert im vorherigen Schritt."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k2_lem_18_anordnung_n"
  },
  "r2-19": {
    "statement": "Um eine Aussage für jede natürliche Zahl $n$ zu beweisen, darf man beim Schritt zu $n$ die Aussage für sämtliche kleineren natürlichen Zahlen voraussetzen.",
    "sketch": [
      "Ersetze die ursprüngliche Behauptung durch die stärkere Aussage, dass sie für alle Zahlen bis zum aktuellen Index gilt. Für eins enthält die Voraussetzung über kleinere Zahlen keine Fälle.",
      "Sind alle Fälle bis zum aktuellen Index bewiesen, erlaubt die starke Schrittannahme genau den nächsten Fall. Gewöhnliche Induktion beweist damit auch die ursprüngliche Aussage."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    }
  },
  "r2-22": {
    "statement": "Jede nichtleere Teilmenge der natürlichen Zahlen besitzt ein kleinstes Element.",
    "formula": [
      "\\varnothing\\ne M\\subseteq\\mathbb N\\implies\\min M\\in M"
    ],
    "sketch": [
      "Nimm an, die gegebene Teilmenge habe kein kleinstes Element. Die Eins kann dann nicht dazugehören.",
      "Gehört keine kleinere Zahl zur Menge, so kann auch die aktuelle Zahl nicht dazugehören, denn sonst wäre sie die kleinste. Starke Induktion würde die Menge leer machen, entgegen der Voraussetzung."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k2_satz_22_wohlordnungsprinzip"
  },
  "r2-23": {
    "statement": "Sind $m$ und $n$ natürlich und ist $m<n$, so ist auch ihre Differenz eine natürliche Zahl.",
    "formula": [
      "n-m\\in\\mathbb N"
    ],
    "sketch": [
      "Halte die kleinere Zahl $m$ fest. Für den unmittelbaren Nachfolger ist die Differenz eins. Beim nächsten Nachfolger erhöht sich die Differenz ebenfalls um eins.",
      "Induktion über die grössere Zahl liefert damit eine natürliche Differenz für jede Zahl oberhalb von $m$. Die Nachbareigenschaft stellt sicher, dass der Anfangsfall alle Übergänge erfasst."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    }
  },
  "r2-25": {
    "statement": "Die ganzen Zahlen sind unter Addition und Multiplikation abgeschlossen.",
    "formula": [
      "m,n\\in\\mathbb Z\\implies m+n,mn\\in\\mathbb Z"
    ],
    "sketch": [
      "Schreibe ganze Zahlen als natürliche Beträge mit Vorzeichen und behandle die Null getrennt. Bei gleichem Vorzeichen führt Addition auf eine natürliche Summe, bei verschiedenem Vorzeichen auf die Differenz der Beträge.",
      "Das Produkt erhält den natürlichen Betrag des Produkts und das durch die Vorzeichen bestimmte Vorzeichen. In jedem Fall bleibt das Ergebnis ganz."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s4-the-sixteen-laws-of-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k2_lem_25_ganze_rationale_zahlen"
  },
  "r2-27": {
    "statement": "Die rationalen Zahlen bilden einen Unterkörper der reellen Zahlen. Summen, Differenzen, Produkte und Quotienten mit Nenner ungleich null bleiben rational.",
    "formula": [
      "\\mathbb Q=\\{p/q:p,q\\in\\mathbb Z,\\ q\\ne0\\}"
    ],
    "sketch": [
      "Schreibe zwei rationale Zahlen als Quotienten ganzer Zahlen mit Nenner ungleich null. Die Regeln für gemeinsamen Nenner und Produkt liefern erneut ganzzahlige Zähler und einen von null verschiedenen Nenner.",
      "Null und Eins sind enthalten. Vorzeichenwechsel liefert das additive Inverse. Für einen von null verschiedenen Bruch liefert Vertauschen von Zähler und Nenner das multiplikative Inverse. Die Körpergesetze gelten als Rechengesetze in den reellen Zahlen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s4-the-sixteen-laws-of-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k2_lem_25_ganze_rationale_zahlen"
  },
  "r2-30": {
    "statement": "Die positive Quadratwurzel aus zwei ist keine rationale Zahl. Insbesondere erfüllt $\\mathbb Q$ das Vollständigkeitsaxiom nicht.",
    "formula": [
      "\\sqrt{2}\\notin\\mathbb Q"
    ],
    "sketch": [
      "Wäre die Quadratwurzel aus zwei rational, könnte man sie als vollständig gekürzten Bruch schreiben. Nach Quadrieren ist das Quadrat des Zählers gerade, also auch der Zähler.",
      "Setze den geraden Zähler in die Gleichung ein. Nun muss auch der Nenner gerade sein, im Widerspruch zur Kürzung. Die rationale Menge der positiven Zahlen mit Quadrat kleiner als zwei hat in den rationalen Zahlen keine kleinste obere Schranke: Unterhalb der Wurzel lässt sich eine rationale Zahl noch vergrössern, oberhalb lässt sich die Schranke verkleinern."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#proof-b",
      "label": "Lektion 4 · Beweis B"
    },
    "cardId": "k2_lem_30_irrationalitaet_wurzel_2"
  },
  "r2-31": {
    "statement": "Zu jeder nichtnegativen ganzen Zahl $n$ und jedem positiven ganzen Divisor $d$ gibt es genau einen ganzzahligen Quotienten $q\\ge0$ und einen Rest $r$ im angegebenen Bereich.",
    "formula": [
      "n=qd+r",
      "0\\le r<d"
    ],
    "sketch": [
      "Unter allen nichtnegativen Zahlen der Form $n-qd$ mit nichtnegativem ganzzahligem $q$ gibt es eine kleinste. Die Menge ist nicht leer, weil $q=0$ zulässig ist.",
      "Wäre der kleinste Rest mindestens $d$, könnte man nochmals $d$ abziehen. Für die Eindeutigkeit subtrahiere zwei Darstellungen. Die Differenz der Reste ist ein Vielfaches von $d$ mit Betrag kleiner als $d$, also null."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s8-what-we-skipped",
      "label": "Lektion 4 · Ergänzungsstoff"
    },
    "cardId": "k2_satz_31_division_rest"
  },
  "r2-33": {
    "statement": "Mit der Addition und Multiplikation komplexer Zahlen bildet $\\mathbb C$ einen Körper, der die reellen Zahlen enthält.",
    "formula": [
      "i^2=-1"
    ],
    "sketch": [
      "Rechne Addition und Multiplikation in Real- und Imaginärteilen aus. Die reellen Rechengesetze liefern Assoziativität, Kommutativität und Distributivität. Null und Eins wirken wie gefordert.",
      "Das additive Inverse kehrt beide Vorzeichen um. Multipliziert man eine von null verschiedene Zahl mit ihrer Konjugierten, erhält man die positive Summe der beiden Komponentenquadrate. Division der Konjugierten durch diese Summe liefert das multiplikative Inverse."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-05.html#s1-a-realm-with-a-second",
      "label": "Lektion 5 · Abschnitt 1"
    },
    "cardId": "k2_prop_33_komplexen_zahlen"
  },
  "r2-37": {
    "statement": "Konjugieren verträgt sich mit Addition und Multiplikation. Das Produkt einer Zahl mit ihrer Konjugierten ist nichtnegativ und verschwindet genau für die Zahl null.",
    "formula": [
      "\\overline{z+w}=\\bar z+\\bar w",
      "\\overline{zw}=\\bar z\\bar w",
      "z\\bar z=|z|^2"
    ],
    "sketch": [
      "Schreibe die Zahlen in Real- und Imaginärteil. Konjugieren kehrt genau das Vorzeichen des Imaginärteils um, zweimaliges Konjugieren stellt den Ausgangswert wieder her.",
      "Setze die Komponenten in Summe und Produkt ein. In beiden Fällen stimmen die Realteile überein und die Imaginärteile wechseln wie behauptet das Vorzeichen. Für den Kehrwert wendet man die Produktregel auf das Produkt mit dem Inversen an."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-05.html#s1-a-realm-with-a-second",
      "label": "Lektion 5 · Abschnitt 1"
    },
    "cardId": "k2_def_36_lemma_2_37"
  },
  "r2-62": {
    "statement": "Eine nichtleere, nach oben beschränkte reelle Menge $A$ werde mit einem positiven Faktor $\\lambda$ gestreckt. Ihr Supremum wird mit demselben Faktor gestreckt.",
    "formula": [
      "\\sup(\\lambda A)=\\lambda\\sup A"
    ],
    "sketch": [
      "Multipliziere die kleinste obere Schranke mit dem positiven Streckfaktor. Da Multiplikation mit einer positiven Zahl die Ordnung erhält, entsteht eine obere Schranke für alle gestreckten Werte.",
      "Eine kleinere obere Schranke ergäbe nach Division durch den Faktor eine kleinere obere Schranke der Ausgangsmenge. Das widerspricht der Definition des Supremums."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#s5-the-exam-recipe-for-compute",
      "label": "Lektion 6 · Abschnitt 5"
    },
    "cardId": "k2_prop_62_supremum_unter_streckung"
  },
  "r2-63": {
    "statement": "Für zwei nichtleere, nach oben beschränkte reelle Mengen ist die kleinste obere Schranke ihrer paarweisen Summen die Summe der einzelnen Suprema.",
    "formula": [
      "\\sup(A+B)=\\sup A+\\sup B"
    ],
    "sketch": [
      "Die Summe der beiden Suprema ist eine obere Schranke für alle paarweisen Summen. Wähle nun aus jeder Menge ein Element, das um weniger als die Hälfte der vorgegebenen Genauigkeit unter seinem Supremum liegt.",
      "Ihre Summe liegt beliebig nahe unter der vorgeschlagenen Schranke. Keine kleinere Zahl kann alle Summen nach oben beschränken."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#s5-the-exam-recipe-for-compute",
      "label": "Lektion 6 · Abschnitt 5"
    },
    "cardId": "k2_prop_63_supremum_unter_summen"
  },
  "r2-68": {
    "statement": "Jede nichtleere, nach oben beschränkte Menge ganzer Zahlen hat ein Maximum. Jede reelle Zahl $x$ liegt in genau einem Intervall $[n,n+1)$ mit ganzzahligem $n$. Zu jedem $\\varepsilon>0$ gibt es ein natürliches $k$ mit",
    "formula": [
      "\\frac1k<\\varepsilon"
    ],
    "sketch": [
      "Wären die natürlichen Zahlen beschränkt, hätten sie ein Supremum. Eine natürliche Zahl, die weniger als eins darunter liegt, hätte einen Nachfolger oberhalb des Supremums. Also übertreffen natürliche Zahlen jede reelle Schranke.",
      "In jeder nach oben beschränkten, nichtleeren Menge ganzer Zahlen liegt bereits das grösste Element: Wähle ein Element weniger als eins unter dem Supremum. Für eine grössere ganze Zahl bleibt kein Platz. Wende die Unbeschränktheit der natürlichen Zahlen auf den Kehrwert einer positiven Zahl an, um einen kleineren positiven Stammbruch zu finden. Für den ganzzahligen Anteil schliesse die gegebene Zahl zwischen zwei ganzen Zahlen ein und wähle die grösste ganze Zahl unter oder gleich ihr. Ihr Nachfolger liegt bereits darüber."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#proof-c",
      "label": "Lektion 6 · Beweis C"
    },
    "cardId": "k2_satz_68_archimedisches_prinzip"
  },
  "r2-70": {
    "statement": "Zwischen zwei verschiedenen reellen Zahlen liegt stets eine rationale Zahl.",
    "formula": [
      "a<q<b,\\qquad q\\in\\mathbb Q"
    ],
    "sketch": [
      "Wähle einen natürlichen Nenner so gross, dass ein Gitterschritt kleiner als der Abstand der beiden reellen Zahlen ist.",
      "Nimm das erste ganzzahlige Vielfache des Gitterschritts oberhalb der linken Zahl. Es liegt höchstens einen Schritt weiter und damit noch strikt unter der rechten Zahl. Als Quotient ganzer Zahlen ist es rational."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#proof-d",
      "label": "Lektion 6 · Beweis D"
    },
    "cardId": "k2_bew_70_dichtheit"
  },
  "r2-75": {
    "statement": "Jede unendliche beschränkte Teilmenge der reellen Zahlen hat mindestens einen reellen Häufungspunkt.",
    "sketch": [
      "Schliesse die beschränkte unendliche Menge in ein Intervall ein. Halbiere es und behalte eine abgeschlossene Hälfte, die unendlich viele Mengenpunkte enthält. Wiederhole das Verfahren.",
      "Das Supremum der linken Endpunkte liegt in allen gewählten Intervallen. Da ihre Längen gegen null gehen, enthält jede Umgebung dieses Punktes ein ganzes solches Intervall und damit weitere Mengenpunkte."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#proof-g",
      "label": "Lektion 6 · Beweis G"
    },
    "cardId": "k2_bew_75_bolzano_weierstrass"
  },
  "r2-77": {
    "statement": "Eine absteigende Folge nichtleerer abgeschlossener beschränkter Intervalle $I_n=[a_n,b_n]$ hat einen nichtleeren Schnitt.",
    "formula": [
      "\\bigcap_{n\\ge1}I_n=[\\sup_n a_n,\\inf_n b_n]"
    ],
    "sketch": [
      "Die linken Intervallenden wachsen und sind durch jedes rechte Ende ab dem entsprechenden Verschachtelungsschritt nach oben beschränkt. Ihr Supremum liegt deshalb in jedem abgeschlossenen Intervall. Ebenso ist das Infimum der rechten Endpunkte eine gemeinsame obere Grenze. Genau die Punkte zwischen diesen beiden Grenzen liegen in allen Intervallen.",
      "Zwei gemeinsame Punkte hätten einen festen positiven Abstand. Gehen die Intervalllängen gegen null, wird ein Intervall kürzer als dieser Abstand. Dann ist der gemeinsame Punkt eindeutig."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#proof-e",
      "label": "Lektion 6 · Beweis E"
    },
    "cardId": "k2_satz_77_intervallschachtelungsprinzip"
  },
  "r2-81": {
    "statement": "Schon das Einheitsintervall ist überabzählbar. Daher gibt es auch keine Aufzählung aller reellen Zahlen durch die natürlichen Zahlen.",
    "formula": [
      "[0,1]\\text{ ist überabzählbar}"
    ],
    "sketch": [
      "Angenommen, eine Liste erfasse alle Punkte des Einheitsintervalls. Wähle im ersten Intervall ein abgeschlossenes Teilintervall, das den ersten Listenpunkt ausspart. Wiederhole dies für den jeweils nächsten Punkt und lasse die Längen gegen null gehen.",
      "Die Intervallschachtelung liefert einen Punkt in allen gewählten Intervallen. Er kann an keiner Stelle der Liste stehen. Schon das Einheitsintervall und damit auch die reellen Zahlen sind überabzählbar."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#proof-f",
      "label": "Lektion 6 · Beweis F"
    },
    "cardId": "k2_satz_81_ueberabzaehlbarkeit"
  },
  "r2-83": {
    "statement": "Die Punkte der Cantor-Menge entsprechen bijektiv den unendlichen Folgen von Links- und Rechtsentscheidungen. Insbesondere ist die Cantor-Menge überabzählbar.",
    "formula": [
      "C\\longleftrightarrow\\{L,R\\}^{\\mathbb N_0}"
    ],
    "sketch": [
      "Jeder Punkt der Cantor-Menge liegt auf jeder Stufe in genau einem der beiden verbleibenden Drittel. Verschiedene Punkte werden irgendwann durch einen entfernten Zwischenraum getrennt, weil die Intervalllängen gegen null gehen.",
      "Umgekehrt bestimmt jede unendliche Wahlfolge geschachtelte abgeschlossene Intervalle mit Längen gegen null, also genau einen Punkt. Die Wahlfolgen sind per Diagonalargument überabzählbar, ebenso die Cantor-Menge."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-06.html#s11-what-we-skipped",
      "label": "Lektion 6 · Ergänzungsstoff"
    },
    "cardId": "k2_lem_82_korollar_2_83"
  },
  "r3-5": {
    "statement": "Für $a\\ge-1$ und jede nichtnegative ganze Zahl $n$ gilt",
    "formula": [
      "(1+a)^n\\ge1+na"
    ],
    "sketch": [
      "Bei Exponent null stimmen beide Seiten überein. Multipliziere die Induktionsannahme mit dem nichtnegativen Faktor $1+a$.",
      "Nach Ausmultiplizieren erhält man den geforderten linearen Ausdruck für den Nachfolger und zusätzlich $na^2$. Dieser Term ist nichtnegativ. Damit ist der Schritt bewiesen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#proof-c",
      "label": "Lektion 4 · Beweis C"
    },
    "cardId": "k3_bernoulli"
  },
  "r3-8": {
    "statement": "Für komplexes $q\\ne1$ und ganzzahliges $n\\ge0$ hat die endliche geometrische Summe die folgende Form. Für $q=1$ ist ihr Wert $n+1$.",
    "formula": [
      "\\sum_{k=0}^{n}q^k=\\frac{1-q^{n+1}}{1-q}"
    ],
    "sketch": [
      "Multipliziere die endliche geometrische Summe mit $q$. Die Potenzen sind nun um eine Stelle verschoben.",
      "Ziehe die ursprüngliche Summe ab. Alle inneren Potenzen heben sich auf. Für $q\\ne1$ darf man durch $q-1$ teilen. Für $q=1$ zählt man unmittelbar die Summanden."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s2-series-and-partial-sums",
      "label": "Lektion 14 · Abschnitt 2"
    },
    "cardId": "k3_geom_summe"
  },
  "r3-15": {
    "statement": "Bei einem nichtkonstanten reellen oder komplexen Polynom wächst der Betrag des Werts unbegrenzt mit dem Betrag des Arguments. Eine Polynomfunktion bestimmt ihre Koeffizienten eindeutig.",
    "formula": [
      "|p(z)|\\longrightarrow\\infty\\quad (|z|\\to\\infty)"
    ],
    "sketch": [
      "Klammere die höchste Potenz aus. Nach Division durch diese Potenz gehen alle Terme niedrigerer Ordnung für grosse Beträge gegen null. Der verbleibende Faktor bleibt also im Betrag von null entfernt.",
      "Damit wächst der Betrag jedes nichtkonstanten Polynoms über jede Schranke. Stellen zwei Polynome dieselbe Funktion dar, verschwindet ihre Differenz überall. Sie kann weder nichtkonstant noch eine von null verschiedene Konstante sein."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-13.html#s4-limits-at-infinity",
      "label": "Lektion 13 · Grundlagen"
    },
    "cardId": "k3_prop_3_15"
  },
  "r3-25": {
    "statement": "Eine Menge mit $n$ Elementen besitzt genau $n!$ verschiedene Permutationen.",
    "formula": [
      "|\\mathfrak S_n|=n!"
    ],
    "sketch": [
      "Für das Bild des ersten Elements gibt es $n$ Möglichkeiten. Nach dieser Wahl bleiben für die übrigen Elemente genau die Bijektionen zwischen zwei Mengen mit jeweils einem Element weniger.",
      "Multipliziere die Anzahl dieser Möglichkeiten rekursiv. Die leere Menge hat genau die leere Permutation, also endet das Produkt mit $0!=1$."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-03.html#s4-finite-and-countable-sets",
      "label": "Lektion 3 · Grundlagen"
    }
  },
  "r3-26": {
    "statement": "Die Zahl der Möglichkeiten, $k$ Elemente aus $n+1$ Elementen zu wählen, zerfällt nach der Frage, ob ein festes Element enthalten ist.",
    "formula": [
      "\\binom{n+1}{k}=\\binom n{k-1}+\\binom nk"
    ],
    "sketch": [
      "Zähle die Teilmengen mit der vorgeschriebenen Anzahl Elemente in einer Menge, in der ein Element ausgezeichnet ist. Zerlege sie danach, ob das ausgezeichnete Element enthalten ist.",
      "Ohne dieses Element wählt man alle Elemente aus der kleineren Menge. Ist es enthalten, wählt man dort eines weniger. Die beiden Klassen sind disjunkt und liefern zusammen die Pascal-Regel."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k3_binomialkoeffizienten"
  },
  "r3-28": {
    "statement": "Für komplexe Zahlen $w,z$ und nichtnegative ganze Zahlen $n$ gilt",
    "formula": [
      "(w+z)^n=\\sum_{k=0}^{n}\\binom nk w^{n-k}z^k"
    ],
    "sketch": [
      "Beim Ausmultiplizieren wählt man in jedem Faktor einen von zwei Summanden. Ordne die erhaltenen Produkte nach der Anzahl der Faktoren, in denen der zweite Summand gewählt wurde.",
      "Für genau $k$ solche Faktoren gibt es so viele Positionenauswahlen wie Teilmengen der Grösse $k$. Alle diese Produkte sind gleich. Zusammengefasst ergeben sie den entsprechenden Binomialterm."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k3_binomischer_lehrsatz"
  },
  "r3-32": {
    "statement": "Für festes ganzzahliges $d\\ge0$ ist die Summe der ersten $n$ positiven $d$-ten Potenzen ein Polynom in $n$ mit rationalen Koeffizienten, Grad $d+1$ und Leitkoeffizient $1/(d+1)$.",
    "formula": [
      "S_d(n)=\\sum_{k=1}^n k^d"
    ],
    "sketch": [
      "Bilde die Differenz zweier aufeinanderfolgender Potenzen vom Grad $d+1$. Der binomische Lehrsatz liefert als höchsten verbleibenden Term $(d+1)k^d$.",
      "Summiere die Differenzen über $k$. Links bleibt durch Teleskopieren ein Randterm. Die Summen kleinerer Potenzen sind nach Induktion bereits Polynome. Auflösen nach der gesuchten Summe liefert Grad $d+1$ und Leitkoeffizient $1/(d+1)$."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k3_potenzsummen"
  },
  "r3-33": {
    "statement": "Das Binomialpolynom $p_d$ hat Grad $d$, die Nullstellen $0,\\dots,d-1$ und Leitkoeffizient $1/d!$. Für natürliche $n\\ge d$ gilt $p_d(n)=\\binom nd$. Seine Werte summieren sich nach der folgenden Regel.",
    "formula": [
      "\\sum_{k=0}^n p_d(k)=p_{d+1}(n+1)"
    ],
    "sketch": [
      "Das Produkt der $d$ aufeinanderfolgenden Faktoren, geteilt durch $d!$, zeigt direkt Nullstellen und Leitkoeffizienten. Für ganzzahlige Argumente ab $d$ ergibt es die Fakultätenformel des Binomialkoeffizienten.",
      "Schreibe jeden Summanden mittels Pascal als Differenz zweier benachbarter Binomialkoeffizienten der nächsthöheren Ordnung. Beim Summieren heben sich die inneren Terme auf. Der obere Randterm bleibt."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-04.html#s3-the-three-weapons-and-the",
      "label": "Lektion 4 · Grundlagen"
    },
    "cardId": "k3_potenzsummen"
  },
  "r3-50": {
    "statement": "Sind zwei reellwertige Funktionen an einem Punkt stetig, dann sind dort auch ihre Summe, ihr Produkt und jedes skalare Vielfache stetig. Das gilt entsprechend für Stetigkeit auf ihrer gemeinsamen Definitionsmenge.",
    "formula": [
      "f+g,\\quad fg"
    ],
    "sketch": [
      "Für die Summe verteile die gewünschte Fehlerschranke auf die beiden Summanden und wähle die kleinere der beiden zulässigen Umgebungen.",
      "Für ein Produkt addiere und subtrahiere einen gemischten Term. Ein Faktor bleibt nahe dem betrachteten Punkt beschränkt, während die Differenzen der Funktionswerte beliebig klein werden. Beide Fehlerterme gehen somit gegen null."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-07.html#s4-the-rules-that-save-you",
      "label": "Lektion 7 · Abschnitt 4"
    },
    "cardId": "k3_stetigkeit_algeb"
  },
  "r3-51": {
    "statement": "Jede reelle Polynomfunktion ist auf der ganzen reellen Achse stetig.",
    "formula": [
      "\\mathbb R[x]\\subset C(\\mathbb R)"
    ],
    "sketch": [
      "Die Identität und jede konstante Funktion sind stetig. Wiederholte Multiplikation der Identität mit sich selbst ergibt stetige Potenzfunktionen.",
      "Multipliziere mit den Koeffizienten und addiere endlich viele dieser Funktionen. Die Regeln für Summen und Produkte erhalten in jedem Schritt die Stetigkeit."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-07.html#s4-the-rules-that-save-you",
      "label": "Lektion 7 · Abschnitt 4"
    }
  },
  "r3-58": {
    "statement": "Eine stetige reelle Funktion auf einem Intervall nimmt zwischen zwei ihrer Werte auch jeden Zwischenwert an.",
    "formula": [
      "f(c)=y"
    ],
    "steps": [
      [
        "Den Zielwert eingrenzen",
        "Betrachte zunächst einen Zielwert streng zwischen zwei Funktionswerten, wobei der kleinere links liegt. Sammle dazwischen alle Stellen, an denen die Funktion unter dem Zielwert bleibt.",
        [],
        []
      ],
      [
        "Die Grenze wählen",
        "Die Menge ist nicht leer und durch das rechte Ende beschränkt. Ihr Supremum ist der Kandidat für die gesuchte Stelle.",
        [],
        [
          [
            "sup",
            "Warum existiert dieser Punkt?"
          ]
        ]
      ],
      [
        "Beide Abweichungen ausschliessen",
        "Ein grösserer Funktionswert würde durch Stetigkeit nahe Kandidaten von links ausschliessen. Ein kleinerer liesse weitere Kandidaten rechts vom Supremum zu. Also wird der Zielwert erreicht.",
        [],
        []
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-07.html#proof-a",
      "label": "Lektion 7 · Beweis A"
    },
    "cardId": "k3_zwischenwertsatz"
  },
  "r3-62": {
    "statement": "Eine stetige, streng monotone reelle Funktion auf einem Intervall bildet dieses auf ein Intervall ab. Ihre Umkehrfunktion ist dort stetig und hat denselben Monotoniesinn.",
    "formula": [
      "f^{-1}:f(I)\\longrightarrow I"
    ],
    "sketch": [
      "Strenge Monotonie liefert Injektivität, der Zwischenwertsatz macht das Bild zum Intervall. Auf diesem Bild ist die Umkehrung eindeutig und hat dieselbe Monotonierichtung.",
      "Schliesse eine Urbildstelle zwischen zwei beliebig nahen Nachbarn ein. Ihre Funktionswerte begrenzen ein Intervall um den Bildwert. Jeder Bildpunkt darin hat sein Urbild zwischen den gewählten Nachbarn. Am Rand genügt die entsprechende einseitige Schranke."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-08.html#proof-a",
      "label": "Lektion 8 · Beweis A"
    },
    "cardId": "k3_umkehrsatz"
  },
  "r3-65": {
    "statement": "Für positive ganze Zahlen $m,k$ ist die $m$-te Wurzel aus $k$ genau dann rational, wenn sie ganzzahlig ist.",
    "formula": [
      "\\sqrt[m]{k}\\in\\mathbb Q\\iff\\sqrt[m]{k}\\in\\mathbb Z"
    ],
    "sketch": [
      "Schreibe die rationale Wurzel als vollständig gekürzten Bruch und potenziere mit dem Wurzelexponenten. Zähler und Nenner bleiben auch nach dem Potenzieren teilerfremd.",
      "Das Ergebnis ist nach Voraussetzung eine ganze Zahl. Der Nenner des potenzierten Bruchs muss daher eins sein, also bereits der ursprüngliche Nenner. Die umgekehrte Richtung folgt daraus, dass jede ganze Zahl rational ist."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-08.html#s2-inverse-functions-and-roots",
      "label": "Lektion 8 · Abschnitt 2"
    },
    "cardId": "k3_wurzeln_irrational"
  },
  "r3-75": {
    "statement": "Eine stetige komplexwertige Funktion auf einem kompakten reellen Intervall ist gleichmässig stetig. Zu jedem $\\varepsilon>0$ lässt sich ein einziges $\\delta>0$ für alle Punktpaare wählen. Für alle $x,y$ im Intervall mit $|x-y|<\\delta$ gilt dann",
    "formula": [
      "|f(x)-f(y)|<\\varepsilon"
    ],
    "sketch": [
      "Angenommen, die Stetigkeit sei auf dem abgeschlossenen, beschränkten Intervall nicht gleichmässig. Dann gibt es zwei Punktfolgen, deren Abstand gegen null geht, während die Bildwerte einen festen positiven Abstand behalten.",
      "Die erste Folge hat eine konvergente Teilfolge mit Grenzwert im Intervall. An denselben Indizes konvergiert auch die zweite zum selben Punkt. Stetigkeit zwingt beide Bildteilfolgen zum gleichen Grenzwert. Das widerspricht ihrem festen Mindestabstand."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-08.html#proof-e",
      "label": "Lektion 8 · Beweis E"
    },
    "cardId": "k3_satz_von_heine"
  },
  "r4-5": {
    "statement": "Für eine Treppenfunktion auf einem kompakten Intervall ergibt jede zulässige Zerlegung in Konstanzintervalle denselben Integralwert.",
    "formula": [
      "\\int_a^b f=\\sum_{j=1}^m c_j(x_j-x_{j-1})"
    ],
    "sketch": [
      "Verfeinere eine Zerlegung um einen zusätzlichen Teilungspunkt. Auf den beiden entstandenen offenen Stücken hat die Funktion dieselbe Höhe wie vorher. Ihre Breiten addieren sich zur alten Breite.",
      "Daher bleibt die gewichtete Summe gleich. Zwei beliebige Zerlegungen besitzen die Vereinigung der Teilungspunkte als gemeinsame Verfeinerung und liefern somit denselben Integralwert."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s2-step-functions-the-rectangles",
      "label": "Lektion 9 · Abschnitt 2"
    },
    "cardId": "k4_def_4_4_integral"
  },
  "r4-7": {
    "statement": "Treppenfunktionen auf demselben Intervall bilden einen Vektorraum. Das Integral ist darauf linear. Schreibe $I(f)$ für das Integral.",
    "formula": [
      "I(f+g)=I(f)+I(g)",
      "I(\\alpha f)=\\alpha I(f)"
    ],
    "sketch": [
      "Wähle eine gemeinsame Verfeinerung der Zerlegungen beider Treppenfunktionen. Dann sind beide Funktionen auf jedem offenen Teilintervall konstant.",
      "Die Linearkombination ist dort ebenfalls konstant. Multipliziert man ihre Höhe mit der Intervalllänge und addiert alle Beiträge, lassen sich die beiden Summen und ihre skalaren Faktoren getrennt herausziehen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s2-step-functions-the-rectangles",
      "label": "Lektion 9 · Abschnitt 2"
    },
    "cardId": "k4_lemma_4_7"
  },
  "r4-8": {
    "statement": "Liegt eine Treppenfunktion punktweise unter einer zweiten, ist auch ihr Integral höchstens so gross wie das der zweiten.",
    "formula": [
      "f\\le g\\implies I(f)\\le I(g)"
    ],
    "sketch": [
      "Nimm alle Teilungspunkte beider Treppenfunktionen in eine gemeinsame Zerlegung auf. Auf jedem offenen Teilintervall ist dann die untere Stufenhöhe höchstens die obere.",
      "Multiplizieren mit der positiven Intervalllänge erhält die Ordnung. Summieren über die Teilintervalle liefert die Monotonie des Integrals."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s2-step-functions-the-rectangles",
      "label": "Lektion 9 · Abschnitt 2"
    },
    "cardId": "k4_lemma_4_8"
  },
  "r4-12": {
    "statement": "Eine beschränkte reelle Funktion ist genau dann Riemann-integrierbar, wenn man sie für jedes $\\varepsilon>0$ zwischen zwei Treppenfunktionen $u\\le f\\le o$ mit beliebig kleinem Integralabstand einschliessen kann. Dann liegt genau eine Zahl zwischen allen Unter- und Oberintegralsummen.",
    "formula": [
      "\\int_a^b(o-u)<\\varepsilon"
    ],
    "sketch": [
      "Das Unterintegral ist das Supremum der Integrale aller unteren Treppenfunktionen, das Oberintegral das entsprechende Infimum von oben. Sind beide gleich, wähle auf jeder Seite eine Treppenfunktion mit weniger als der halben gewünschten Abweichung.",
      "Umgekehrt liegen Unter- und Oberintegral zwischen den Integralen jedes einschliessenden Treppenpaares. Kann dessen Abstand beliebig klein werden, müssen Unter- und Oberintegral zusammenfallen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#proof-b",
      "label": "Lektion 9 · Beweis B"
    },
    "cardId": "k4_prop_4_12"
  },
  "r4-19": {
    "statement": "Die Riemann-integrierbaren Funktionen auf einem festen kompakten Intervall bilden einen Vektorraum, und das Integral $I$ ist linear.",
    "formula": [
      "I(f+g)=I(f)+I(g)",
      "I(\\alpha f)=\\alpha I(f)"
    ],
    "sketch": [
      "Schliesse beide Funktionen zwischen untere und obere Treppenfunktionen mit kleinen Integralabständen ein. Addiere die unteren bzw. die oberen Schranken. Für Treppenfunktionen ist das Integral schon linear.",
      "Der neue Abstand ist höchstens die Summe der beiden alten Abstände. Diese lassen sich beliebig klein wählen. Bei skalaren Vielfachen wird der Fehler mit dem Betrag des Faktors multipliziert, bei negativem Faktor tauschen unten und oben ihre Rollen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s6-the-rules-of-the-integral",
      "label": "Lektion 9 · Abschnitt 6"
    },
    "cardId": "k4_satz_4_19"
  },
  "r4-24": {
    "statement": "Für integrierbare reelle Funktionen erhält das Integral die Ordnung und insbesondere Nichtnegativität. Auch der Betrag ist integrierbar.",
    "formula": [
      "f\\le g\\implies I(f)\\le I(g)",
      "|I(f)|\\le I(|f|)"
    ],
    "sketch": [
      "Jede untere Treppenfunktion der kleineren Funktion ist zugleich eine untere Treppenfunktion der grösseren. Das Supremum über die erste Familie ist also höchstens das über die zweite.",
      "Für integrierbare Funktionen stimmen diese Suprema mit den Integralen überein. Die daraus folgenden Abschätzungen erhält man, indem man die Funktion zwischen konstante Schranken oder zwischen die beiden Vorzeichen ihres Betrags einschliesst."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#proof-d",
      "label": "Lektion 9 · Beweis D"
    },
    "cardId": "k4_satz_4_24"
  },
  "r4-26": {
    "statement": "Für $a<b<c$ ist eine reelle Funktion auf $[a,c]$ genau dann integrierbar, wenn sie es auf beiden Teilintervallen ist. Ihre Teilintegrale addieren sich.",
    "formula": [
      "\\int_a^c f=\\int_a^b f+\\int_b^c f"
    ],
    "sketch": [
      "Ergänze den Trennpunkt zur Zerlegung einer unteren und einer oberen Treppenfunktion. Ihre Integrale zerfallen jeweils in die Summe aus linkem und rechtem Anteil. Die Teilfehler sind nichtnegativ und höchstens so gross wie der Gesamtfehler.",
      "Umgekehrt füge auf beiden Teilintervallen gewählte Einschliessungen zusammen. Ihre Integralabstände addieren sich und lassen sich beliebig klein wählen. Der Wert am einzelnen Trennpunkt ändert das Integral nicht."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s6-the-rules-of-the-integral",
      "label": "Lektion 9 · Abschnitt 6"
    },
    "cardId": "k4_satz_4_26"
  },
  "r4-30": {
    "statement": "Sei $f$ Riemann-integrierbar. Ist eine additive Intervallfunktion auf jedem Teilintervall zwischen dessen Länge mal Infimum und Länge mal Supremum von $f$ im Innern eingeschlossen, so ist sie das Integral von $f$.",
    "formula": [
      "I(\\alpha,\\beta)=\\int_{\\alpha}^{\\beta} f(x)\\,dx"
    ],
    "sketch": [
      "Wähle auf einem Teilintervall untere und obere Treppenfunktionen und verwende alle ihre Teilungspunkte. Die vorausgesetzten Schranken für die Intervallfunktion schliessen deren Wert auf jedem Stück zwischen die beiden Rechtecksflächen ein.",
      "Nach Addieren erhält man wegen der Intervalladditivität den Wert auf dem ganzen Teilintervall. Die beiden Treppenintegrale lassen sich beliebig nah an das Riemann-Integral bringen. Damit ist der eingeschlossene Wert eindeutig."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s6-the-rules-of-the-integral",
      "label": "Lektion 9 · Grundlagen"
    },
    "cardId": "k4_prop_4_30"
  },
  "r4-31": {
    "statement": "Jede monotone reelle Funktion auf einem kompakten Intervall ist Riemann-integrierbar.",
    "sketch": [
      "Bei einer wachsenden Funktion liefern die linken Endwerte untere und die rechten Endwerte obere Stufenhöhen. Auf einer gleichmässigen Zerlegung ist der Integralabstand die Schrittweite mal die Summe der aufeinanderfolgenden Wertzuwächse.",
      "Diese Summe teleskopiert zur Differenz der beiden Randwerte. Mit der Schrittweite geht also der Integralabstand gegen null. Für eine fallende Funktion vertauscht man die beiden Treppen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#proof-e",
      "label": "Lektion 9 · Beweis E"
    },
    "cardId": "k4_satz_4_31"
  },
  "r4-34": {
    "statement": "Ist ein kompaktes Intervall in endlich viele Stücke zerlegt und $f$ beschränkt und auf deren Innerem monoton, so ist $f$ Riemann-integrierbar.",
    "sketch": [
      "Zerlege das Intervall an den endlich vielen Wechselstellen der Monotonie. Auf jedem Stück kann man die Randwerte entsprechend den einseitigen Grenzen setzen und dann den Satz über monotone Funktionen anwenden.",
      "Die Änderung an endlich vielen Punkten lässt sich mit Treppenfunktionen auf beliebig kurzen Intervallen um diese Punkte einschliessen. Sie ändert den Integralwert nicht. Intervalladditivität setzt die Stücke zusammen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#consequences-piecewise-monotone-functions-and",
      "label": "Lektion 9 · Stückweise monotone Funktionen und Polynome"
    },
    "cardId": "k4_def_4_33_korollar_4_34"
  },
  "r4-37": {
    "statement": "Jedes reelle Polynom ist auf kompakten Intervallen integrierbar. Für ganzzahliges $d\\ge0$ gilt",
    "formula": [
      "\\int_a^b x^d\\,dx=\\frac{b^{d+1}-a^{d+1}}{d+1}"
    ],
    "sketch": [
      "Jedes Monom ist auf beiden Seiten der Null monoton und deshalb stückweise integrierbar. Für ein Intervall ab null berechne die Rechtecksummen auf einem gleichmässigen Gitter mit der Summenformel für Potenzen.",
      "Nur der führende Term der Potenzsumme überlebt im Grenzwert. Er liefert die nächste Potenz geteilt durch den neuen Exponenten. Spiegelung und Intervalladditivität liefern die Formel für beliebige Grenzen, Linearität die Aussage für Polynome."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#consequences-piecewise-monotone-functions-and",
      "label": "Lektion 9 · Stückweise monotone Funktionen und Polynome"
    },
    "cardId": "k4_satz_4_37"
  },
  "r4-42": {
    "statement": "Auf einem kompakten Intervall ist jede stetige reellwertige Funktion Riemann-integrierbar.",
    "formula": [
      "C([a,b])\\subseteq\\mathcal R([a,b])"
    ],
    "steps": [
      [
        "Eine Schrittweite wählen",
        "Wähle die Zerlegung so fein, dass die Schwankung der Funktion auf jedem Stück kleiner ist als der gewünschte Flächenfehler geteilt durch die Intervalllänge.",
        [],
        [
          [
            "r3-75",
            "Warum genügt eine einzige Schrittweite?"
          ]
        ]
      ],
      [
        "Zwei Treppen bauen",
        "Nimm auf jedem Stück das Minimum als untere Stufenhöhe und das Maximum als obere.",
        [],
        [
          [
            "extremwert",
            "Warum gibt es diese Extremwerte?"
          ]
        ]
      ],
      [
        "Den Flächenabstand prüfen",
        "Die Summe der Breiten ist die Intervalllänge. Multipliziert mit der gewählten Schwankung bleibt der Gesamtfehler unter der vorgegebenen Schranke.",
        [],
        [
          [
            "r4-12",
            "Warum folgt Integrierbarkeit?"
          ]
        ]
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s7-the-rising-slope-monotone-functions",
      "label": "Lektion 9 · Abschnitt 7"
    },
    "cardId": "k4_satz_4_42"
  },
  "r4-44": {
    "statement": "Eine reelle Funktion auf $[a,b]$ ist genau dann Riemann-integrierbar, wenn sie für jedes $\\varepsilon>0$ zwischen stetigen Funktionen $g\\le f\\le h$ mit folgendem Abstand liegt.",
    "formula": [
      "\\int_a^b(h-g)<\\varepsilon"
    ],
    "sketch": [
      "Sind stetige obere und untere Schranken mit kleinem Integralabstand gegeben, schliesse diese ihrerseits von aussen durch Treppenfunktionen ein. Die drei Integralfehler können zusammen beliebig klein werden.",
      "Umgekehrt beginne mit zwei eng einschliessenden Treppenfunktionen. Ersetze ihre Sprünge auf sehr kurzen Intervallen durch lineare Übergänge, bei der oberen Schranke nach oben und bei der unteren nach unten ausweichend. Bei endlich vielen Sprüngen bleibt die zusätzliche Fläche beliebig klein."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-09.html#s4-the-squeeze-the-criterion",
      "label": "Lektion 9 · Grundlagen"
    },
    "cardId": "k4_prop_4_44"
  },
  "r5-3": {
    "statement": "Für das Standardskalarprodukt in $\\mathbb C^d$ gilt die folgende Schranke. Gleichheit tritt genau bei linear abhängigen Vektoren ein.",
    "formula": [
      "|\\langle v,w\\rangle|\\le\\|v\\|_2\\|w\\|_2"
    ],
    "sketch": [
      "Für einen von null verschiedenen Vektor ziehe vom anderen seine orthogonale Projektion auf dessen Spann ab. Das Quadrat der Norm dieses Rests ist nichtnegativ.",
      "Multipliziere die ausmultiplizierte Ungleichung mit der quadrierten Norm des Projektionsvektors. Das ergibt die quadrierte Cauchy-Schwarz-Ungleichung. Beim Nullvektor sind beide Seiten null."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s2-norms-length-in-a-vector",
      "label": "Lektion 10 · Abschnitt 2"
    },
    "cardId": "k5_prop_5_3"
  },
  "r5-5": {
    "statement": "Die vom Standardskalarprodukt in $\\mathbb C^d$ bestimmte euklidische Länge ist eine Norm.",
    "formula": [
      "\\|v\\|_2=\\sqrt{\\langle v,v\\rangle}"
    ],
    "sketch": [
      "Positivität und absolute Homogenität folgen aus der Summe der quadrierten Komponentenbeträge. Die Summe ist nur beim Nullvektor null.",
      "Entwickle die quadrierte Norm einer Summe. Der gemischte Term ist nach Cauchy-Schwarz höchstens das doppelte Produkt der Normen. Nach Wurzelziehen bleibt die Dreiecksungleichung."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s2-norms-length-in-a-vector",
      "label": "Lektion 10 · Abschnitt 2"
    },
    "cardId": "k5_korollar_5_5"
  },
  "r5-11": {
    "statement": "Jede Norm auf einem reellen Vektorraum liefert eine Metrik über den Abstand der Differenz.",
    "formula": [
      "d(v,w)=\\|v-w\\|"
    ],
    "sketch": [
      "Setze den Abstand zweier Punkte gleich der Norm ihrer Differenz. Die Normaxiome liefern Nichtnegativität und zeigen, dass der Abstand genau bei Gleichheit der Punkte null ist.",
      "Das Vertauschen der Punkte ändert nur das Vorzeichen der Differenz und damit nicht die Norm. Schreibe die Differenz über einen Zwischenpunkt als Summe. Die Dreiecksungleichung der Norm wird so zur Dreiecksungleichung des Abstands."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s3-metrics-distance-between-anything",
      "label": "Lektion 10 · Abschnitt 3"
    },
    "cardId": "k5_lemma_5_11"
  },
  "r5-17": {
    "statement": "Der Schnitt zweier offener Bälle in einem metrischen Raum ist offen. Jeder seiner Punkte besitzt einen kleinen Ball, der ganz im Schnitt liegt.",
    "sketch": [
      "Liegt ein Punkt in beiden offenen Bällen, so ist sein Abstand zu jedem Mittelpunkt strikt kleiner als der zugehörige Radius. Nimm die kleinere der beiden positiven Differenzen als neuen Radius.",
      "Die Dreiecksungleichung zeigt, dass jeder Punkt des neuen offenen Balls um den Schnittpunkt noch in beiden alten Bällen liegt."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#proof-a",
      "label": "Lektion 10 · Beweis A"
    },
    "cardId": "k5_lemma_5_17"
  },
  "r5-22": {
    "statement": "Eine konvergente Folge in einem metrischen Raum hat genau einen Grenzwert.",
    "formula": [
      "a_n\\to A,\\quad a_n\\to B\\implies A=B"
    ],
    "sketch": [
      "Angenommen, eine Folge habe zwei verschiedene Grenzwerte. Wähle um beide offene Bälle mit einem Radius kleiner als dem halben Abstand der Mittelpunkte.",
      "Nach der Dreiecksungleichung sind die Bälle disjunkt. Konvergenz gegen beide Punkte verlangt aber, dass jedes hinreichend späte Folgenglied in beiden liegt. Das ist unmöglich."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#proof-b",
      "label": "Lektion 10 · Beweis B"
    },
    "cardId": "k5_lemma_5_22"
  },
  "r5-25": {
    "statement": "Das Weglassen endlich vieler Anfangsglieder ändert weder die Konvergenz einer Folge noch ihren Grenzwert. Für jedes feste ganze $\\ell\\ge0$ gilt im konvergenten Fall",
    "formula": [
      "\\lim_{n\\to\\infty} a_{n+\\ell}=\\lim_{n\\to\\infty}a_n"
    ],
    "sketch": [
      "Konvergenz verlangt für jede Umgebung eine Aussage über alle Indizes ab einer bestimmten Schwelle. Verschiebt man die Folge um eine feste Zahl von Indizes, verschiebt sich lediglich diese Schwelle.",
      "Wähle die Schwelle entsprechend weiter vorne oder weiter hinten. Endlich viele zusätzliche oder weggelassene Anfangsglieder haben auf die Bedingung keinen Einfluss."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s4-sequences-and-convergence",
      "label": "Lektion 10 · Abschnitt 4"
    },
    "cardId": "k5_def_5_24"
  },
  "r5-27": {
    "statement": "Jede konvergente Folge in einem normierten Vektorraum ist beschränkt.",
    "formula": [
      "\\sup_n\\|v_n\\|<\\infty"
    ],
    "sketch": [
      "Wähle den Folgenindex so gross, dass der Abstand zum Grenzwert danach kleiner als eins ist. Die Dreiecksungleichung beschränkt die Norm aller späteren Glieder durch die Norm des Grenzwerts plus eins.",
      "Davor liegen nur endlich viele Normwerte. Nimm das Maximum aus diesen Werten und der Schranke für den Rest."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#proof-c",
      "label": "Lektion 10 · Beweis C"
    },
    "cardId": "k5_lemma_5_27"
  },
  "r5-30": {
    "statement": "Konvergieren komplexe Folgen gegen $a$ und $b$, konvergieren ihre Summe gegen $a+b$ und ihr Produkt gegen $ab$. Sind alle $a_n$ und $a$ von null verschieden, gilt auch die Kehrwertregel.",
    "formula": [
      "a_n b_n\\to ab",
      "1/a_n\\to 1/a"
    ],
    "sketch": [
      "Schätze den Fehler einer Summe durch die Summe der Einzelfehler ab. Beim Produkt addiere und subtrahiere einen gemischten Term. Die konvergenten Faktoren sind beschränkt, sodass beide Produktfehler verschwinden.",
      "Hat der Nenner einen von null verschiedenen Grenzwert, ist sein Betrag schliesslich mindestens halb so gross wie der Betrag dieses Grenzwerts. Bringe die Differenz der Kehrwerte auf einen Nenner: Der Zähler geht gegen null, der Nenner bleibt von null entfernt."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#proof-d",
      "label": "Lektion 10 · Beweis D"
    },
    "cardId": "k5_prop_5_30"
  },
  "r5-39": {
    "statement": "Jede Teilfolge einer konvergenten Folge in einem metrischen Raum konvergiert gegen denselben Grenzwert.",
    "formula": [
      "a_n\\to A\\implies a_{n_k}\\to A"
    ],
    "sketch": [
      "Zu jeder Genauigkeit gibt es einen Index, ab dem sämtliche Glieder der ursprünglichen Folge im gewünschten Ball liegen.",
      "Die Indizes einer Teilfolge wachsen streng und überschreiten diese Schwelle. Damit liegt auch jeder hinreichend späte Teilfolgenwert im selben Ball."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s6-subsequences-accumulation-points-and-coordinates",
      "label": "Lektion 10 · Abschnitt 6"
    },
    "cardId": "k5_def_5_38"
  },
  "r5-42": {
    "statement": "Ein Punkt ist genau dann Grenzwert einer Teilfolge, wenn jede seiner Umgebungen noch nach jedem Startindex ein Folgenglied enthält.",
    "formula": [
      "a_{n_k}\\longrightarrow A"
    ],
    "sketch": [
      "Eine gegen den Punkt konvergente Teilfolge liefert in jedem Ball und nach jeder vorgegebenen Indexschwelle einen Treffer.",
      "Gibt es umgekehrt solche Treffer, wähle nacheinander einen späteren Index mit Abstand kleiner als $1/k$. Die Indizes steigen streng und die Abstände gehen gegen null. Dies ist die gesuchte konvergente Teilfolge."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s6-subsequences-accumulation-points-and-coordinates",
      "label": "Lektion 10 · Abschnitt 6"
    },
    "cardId": "k5_prop_5_42"
  },
  "r5-44": {
    "statement": "In $\\mathbb C^d$ ist die Konvergenz in Maximumsnorm, Summennorm und euklidischer Norm gleichwertig. Sie liegt genau dann vor, wenn jede Koordinate gegen die entsprechende Zielkoordinate konvergiert.",
    "formula": [
      "v_n\\to v\\iff v_{n,j}\\to v_j\\ \\text{für alle }j"
    ],
    "sketch": [
      "Jeder Komponentenbetrag ist höchstens die Maximumsnorm, die ihrerseits höchstens die euklidische oder die Summennorm ist. Normkonvergenz erzwingt also komponentenweise Konvergenz.",
      "Umgekehrt wähle die grösste der endlich vielen Indexschwellen für die einzelnen Komponenten. Dann wird auch ihr Maximum klein. Die Summennorm ist höchstens die Dimension mal dieses Maximum, die euklidische Norm höchstens die Summennorm."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s6-subsequences-accumulation-points-and-coordinates",
      "label": "Lektion 10 · Abschnitt 6"
    },
    "cardId": "k5_prop_5_44"
  },
  "r5-45": {
    "statement": "Eine komplexe Folge konvergiert genau dann gegen $z$, wenn Real- und Imaginärteile gegen die entsprechenden Komponenten von $z$ konvergieren.",
    "formula": [
      "\\Re z_n\\to\\Re z",
      "\\Im z_n\\to\\Im z"
    ],
    "sketch": [
      "Betrachte eine komplexe Zahl als Paar aus Real- und Imaginärteil. Beide Komponentenbeträge sind höchstens so gross wie ihr komplexer Betrag.",
      "Umgekehrt ist der Betrag durch die Summe der beiden Komponentenbeträge beschränkt. Wende die Schranken auf die Differenz zum vorgeschlagenen Grenzwert an."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s6-subsequences-accumulation-points-and-coordinates",
      "label": "Lektion 10 · Abschnitt 6"
    },
    "cardId": "k5_kor_5_45"
  },
  "r5-49": {
    "statement": "Für eine Abbildung zwischen metrischen Räumen ist Stetigkeit an einem Punkt gleichbedeutend mit Folgenstetigkeit an diesem Punkt.",
    "formula": [
      "x_n\\to x\\implies f(x_n)\\to f(x)"
    ],
    "sketch": [
      "Aus der Epsilon-Delta-Bedingung folgt Folgenstetigkeit: Eine konvergente Folge liegt schliesslich im gewählten Delta-Ball, und ihre Bilder liegen dann im Epsilon-Ball.",
      "Scheitert die Epsilon-Delta-Bedingung, gibt es eine feste positive Bildabweichung. Wähle für jedes $n$ einen Gegenbeispielpunkt im Ball mit Radius $1/n$. Diese Punkte konvergieren zur Ausgangsstelle, ihre Bilder aber nicht zum Funktionswert."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#proof-e",
      "label": "Lektion 10 · Beweis E"
    },
    "cardId": "k5_lemma_5_49"
  },
  "r5-50": {
    "statement": "Für eine Abbildung zwischen metrischen Räumen sind globale Stetigkeit, die Epsilon-Delta-Bedingung an jedem Punkt und Folgenstetigkeit an jedem Punkt äquivalent. Gleichwertig ist, dass das Urbild jeder Umgebung von $f(x)$ eine Umgebung von $x$ ist.",
    "sketch": [
      "Nutze die punktweise Epsilon-Delta-Bedingung: Um jeden Punkt im Urbild einer offenen Menge passt ein kleiner Ball, dessen Bild in der offenen Menge bleibt. Das Urbild ist also offen.",
      "Sind umgekehrt die Urbilder offener Mengen offen, wende dies auf einen Ball um den Funktionswert an. Sein Urbild enthält einen Ball um den Ausgangspunkt. Das ist die Epsilon-Delta-Bedingung. Jede Umgebung des Bildpunkts enthält einen solchen offenen Ball. Ihr Urbild enthält also eine Umgebung des Ausgangspunkts. Umgekehrt liefert diese Umgebungseigenschaft die Epsilon-Delta-Bedingung. Das Folgenkriterium ergänzt die letzte Äquivalenz."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s7-continuity-now-with-sequences",
      "label": "Lektion 10 · Abschnitt 7"
    },
    "cardId": "k5_prop_5_50"
  },
  "r5-53": {
    "statement": "Verkettungen stetiger Abbildungen sind stetig. Eine Abbildung nach $\\mathbb C^d$ ist genau dann stetig, wenn alle Komponenten stetig sind. Addition, Multiplikation und der Kehrwert auf $\\mathbb C$ ausserhalb der Nullstelle des Nenners sind auf ihren jeweiligen Definitionsbereichen stetig.",
    "sketch": [
      "Prüfe Stetigkeit an einer beliebigen konvergenten Folge. Eine Verkettung zweier stetiger Funktionen bewahrt ihren Grenzwert in zwei Schritten. Bei endlich vielen Komponenten genügt die Konvergenz in jeder Koordinate.",
      "Für Addition und Multiplikation geben die Rechenregeln für Folgen unmittelbar den richtigen Grenzwert. Bei der Kehrwertbildung bleibt der Nenner in der Nähe eines von null verschiedenen Grenzwertes von null getrennt."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-10.html#s7-continuity-now-with-sequences",
      "label": "Lektion 10 · Abschnitt 7"
    },
    "cardId": "k5_prop_5_53"
  },
  "r6-1": {
    "statement": "Sind zwei konvergente reelle Folgen gliedweise geordnet, sind es auch ihre Grenzwerte. Sind umgekehrt die Grenzwerte strikt geordnet, gilt dieselbe strikte Ordnung für alle genügend späten Folgenglieder.",
    "formula": [
      "a_n\\le b_n\\implies a\\le b"
    ],
    "sketch": [
      "Wäre der Grenzwert der kleineren Folge grösser als der der grösseren Folge, trennte ihr Mittelpunkt beide Grenzwerte.",
      "Ab einem gemeinsamen Index lägen die Folgenglieder dann auf den jeweils entgegengesetzten Seiten dieses Mittelpunkts. Das widerspricht der vorausgesetzten Ordnung. Sind die Grenzwerte umgekehrt strikt aufsteigend geordnet, trennt derselbe Mittelpunkt auch alle hinreichend späten Glieder in der richtigen Reihenfolge."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-11.html#s2-inequalities-and-the-sandwich-lemma",
      "label": "Lektion 11 · Abschnitt 2"
    },
    "cardId": "k6_prop_6_1"
  },
  "r6-2": {
    "statement": "Liegt eine reelle Folge zwischen zwei Folgen mit demselben Grenzwert $L$, so konvergiert auch sie gegen $L$.",
    "formula": [
      "a_n\\le b_n\\le c_n,\\quad a_n,c_n\\to L",
      "b_n\\longrightarrow L"
    ],
    "sketch": [
      "Wähle zu einer beliebigen Genauigkeit einen gemeinsamen Index, ab dem untere und obere Folge beide im Fehlerintervall um ihren gemeinsamen Grenzwert liegen.",
      "Wegen der vorausgesetzten Reihenfolge liegt dort auch jedes Glied der mittleren Folge. Dies ist genau ihre Konvergenz gegen denselben Wert."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-11.html#proof-a",
      "label": "Lektion 11 · Beweis A"
    },
    "cardId": "k6_lemma_6_2"
  },
  "r6-5": {
    "statement": "Eine monotone reelle Folge konvergiert genau dann, wenn sie beschränkt ist. Wachsend erreicht sie im Grenzwert ihr Supremum, fallend ihr Infimum.",
    "formula": [
      "\\lim_{n\\to\\infty} a_n=\\sup_n a_n\\quad (a_n\\uparrow)"
    ],
    "sketch": [
      "Für eine nach oben beschränkte wachsende Folge wähle das Supremum ihrer Werte. Zu jeder Genauigkeit gibt es ein Folgenglied weniger als diese Genauigkeit darunter.",
      "Alle späteren Werte bleiben zwischen diesem Folgenglied und dem Supremum. Die Folge konvergiert also gegen ihr Supremum. Für fallende Folgen verwendet man das Infimum bzw. betrachtet die negierte Folge. Umgekehrt ist jede konvergente Folge beschränkt."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-11.html#proof-b",
      "label": "Lektion 11 · Beweis B"
    },
    "cardId": "k6_satz_6_5"
  },
  "r6-11": {
    "statement": "Für eine beschränkte reelle Folge und $L=\\limsup a_n$ gibt es zu jedem $\\varepsilon>0$ nur endlich viele Glieder über $L+\\varepsilon$, aber unendlich viele über $L-\\varepsilon$.",
    "formula": [
      "L=\\inf_N\\sup_{n\\ge N}a_n"
    ],
    "sketch": [
      "Die Suprema der Folgenschwänze bilden eine fallende Folge mit Grenzwert Limes superior. Für jede positive Toleranz ist ein solches Schwanzsupremum kleiner als der Grenzwert plus Toleranz. Jenseits dieses Index gibt es keinen höheren Ausreisser.",
      "Wären nur endlich viele Glieder grösser als der Grenzwert minus Toleranz, wäre ein ganzer Schwanz durch diese kleinere Zahl beschränkt. Das widerspräche der Definition des Limes superior."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-11.html#proof-c",
      "label": "Lektion 11 · Beweis C"
    },
    "cardId": "k6_satz_6_11"
  },
  "r6-14": {
    "statement": "Eine beschränkte reelle Folge konvergiert genau dann, wenn ihr Limes inferior und ihr Limes superior übereinstimmen. Der gemeinsame Wert ist ihr Grenzwert.",
    "formula": [
      "\\liminf a_n=\\limsup a_n"
    ],
    "sketch": [
      "Jedes Glied liegt zwischen Infimum und Supremum seines Folgenschwanzes. Gehen beide Schranken gegen dieselbe Zahl, liefert das Sandwich-Lemma die Konvergenz.",
      "Konvergiert umgekehrt die Folge, liegen für jede Genauigkeit alle späten Glieder im entsprechenden Fehlerintervall. Also liegen die späteren Schwanzinfima und Schwanzsuprema in dessen Abschluss und haben denselben Grenzwert."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-11.html#proof-d",
      "label": "Lektion 11 · Beweis D"
    },
    "cardId": "k6_satz_6_11"
  },
  "r6-15": {
    "statement": "Bei einer beschränkten reellen Folge liegt jeder Teilfolgengrenzwert zwischen Limes inferior und Limes superior. Beide Randwerte treten selbst als Teilfolgengrenzwerte auf.",
    "formula": [
      "L=\\lim_{k\\to\\infty}a_{n_k}",
      "\\liminf a_n\\le L\\le\\limsup a_n"
    ],
    "sketch": [
      "Jeder Teilfolgengrenzwert liegt zwischen den Grenzwerten der Schwanzinfima und Schwanzsuprema, denn frühe endlich viele Glieder ändern die Schranken für den Grenzwert nicht.",
      "Wähle für jedes $k$ einen späteren Index, dessen Wert höchstens um $1/k$ unter dem zugehörigen Schwanzsupremum liegt, wobei der Schwanz erst nach dem letzten gewählten Index beginnt. Diese Teilfolge erreicht im Grenzwert den Limes superior. Das symmetrische Verfahren erreicht den Limes inferior."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-12.html#proof-a",
      "label": "Lektion 12 · Beweis A"
    },
    "cardId": "k6_satz_6_15"
  },
  "r6-26": {
    "statement": "Eine reelle Folge konvergiert genau dann, wenn ihre hinreichend späten Glieder paarweise beliebig nahe liegen. Für jedes $\\varepsilon>0$ muss ein $N$ existieren mit",
    "formula": [
      "m,n\\ge N\\implies |a_m-a_n|<\\varepsilon"
    ],
    "steps": [
      [
        "Vom Grenzwert zur Cauchy-Eigenschaft",
        "Liegen zwei Folgenglieder hinreichend nahe am selben Grenzwert, so sind sie nach der Dreiecksungleichung auch einander nahe.",
        [],
        []
      ],
      [
        "Einen Kandidaten finden",
        "Umgekehrt ist eine Cauchy-Folge beschränkt. Sie hat daher eine Teilfolge mit einem Grenzwert.",
        [],
        [
          [
            "r6-15",
            "Warum gibt es eine konvergente Teilfolge?"
          ]
        ]
      ],
      [
        "Den ganzen Schwanz erfassen",
        "Vergleiche jedes späte Folgenglied mit einem noch späteren Glied dieser Teilfolge. Die Cauchy-Eigenschaft kontrolliert den ersten Abstand, die Teilfolgenkonvergenz den zweiten.",
        [],
        []
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-12.html#proof-e",
      "label": "Lektion 12 · Beweis E"
    },
    "cardId": "k6_satz_6_26"
  },
  "r6-29": {
    "statement": "Die folgende Grenze definiert eine stetige, streng wachsende Bijektion von $\\mathbb R$ auf die positiven reellen Zahlen.",
    "formula": [
      "e^x=\\lim_{n\\to\\infty}(1+x/n)^n",
      "e^{x+y}=e^xe^y"
    ],
    "sketch": [
      "Für positives $x$ zeigt die Binomialentwicklung, dass die Zinseszinsfolge $(1+x/n)^n$ wächst. Ihre Terme sind durch die summierbare Folge der Binomialmajoranten $x^k/k!$ in der Summe gleichmässig beschränkt. Für negatives $x$ vergleiche mit dem Kehrwert der Folge zu $-x$: Das Produkt geht nach Bernoulli gegen eins.",
      "Vergleiche das Produkt der Näherungen für $x$ und $y$ mit der Näherung für $x+y$. Der zusätzliche Term in der Basis ist von Ordnung $1/n^2$ und verschwindet auch nach dem Potenzieren im Quotienten. Das ergibt das Additionsgesetz. Die Bernoulli-Schranke liefert strenges Wachstum und Unbeschränktheit. Nahe null schliessen Bernoulli und die Kehrwertbeziehung den Wert zwischen Schranken mit Grenzwert eins ein. Additionsgesetz und Zwischenwertsatz liefern Stetigkeit überall und alle positiven Bildwerte."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s2-the-exponential-function-and-the",
      "label": "Lektion 16 · Abschnitt 2"
    },
    "cardId": "k6_exp_beweis"
  },
  "r6-33": {
    "statement": "Die Umkehrfunktion der reellen Exponentialfunktion ist eine stetige, streng wachsende Bijektion von $(0,\\infty)$ auf $\\mathbb R$. Für $a,b>0$ gilt",
    "formula": [
      "\\log(ab)=\\log a+\\log b"
    ],
    "sketch": [
      "Die Exponentialfunktion ist stetig, streng wachsend und bildet die reellen Zahlen auf die positiven Zahlen ab. Der Umkehrsatz liefert ihre stetige, streng wachsende Umkehrfunktion.",
      "Schreibe zwei positive Zahlen als Exponentialwerte. Das Additionsgesetz macht ihr Produkt zum Exponentialwert der Summe der Exponenten. Anwenden der Umkehrfunktion ergibt das Logarithmengesetz."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s2-the-exponential-function-and-the",
      "label": "Lektion 16 · Abschnitt 2"
    },
    "cardId": "k6_kor_6_33"
  },
  "r6-39": {
    "statement": "Gehört ein Häufungspunkt $x_0$ zum Definitionsbereich einer reellen Funktion, ist die Funktion dort genau dann stetig, wenn der Grenzwert mit dem Funktionswert übereinstimmt.",
    "formula": [
      "\\lim_{x\\to x_0}f(x)=f(x_0)"
    ],
    "sketch": [
      "Stimmt der Grenzwert an der Häufungsstelle mit dem dortigen Funktionswert überein, vergleiche die beiden Epsilon-Delta-Bedingungen. Die punktierte Grenzwertbedingung gilt dann auch an der Stelle selbst, weil die Wertdifferenz dort null ist.",
      "Umgekehrt erfüllt eine dort stetige Funktion die Abschätzung für alle nahen Punkte, also auch für alle von der Stelle verschiedenen Punkte. Damit ist ihr Funktionswert der Grenzwert."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-13.html#s2-limits-of-functions",
      "label": "Lektion 13 · Abschnitt 2"
    },
    "cardId": "k6_lemma_6_39_40"
  },
  "r6-40": {
    "statement": "An einem Häufungspunkt $x_0$ hat eine reelle Funktion genau dann Grenzwert $L$, wenn für jede Folge von Definitionspunkten mit $x_n\\ne x_0$ und $x_n\\to x_0$ gilt",
    "formula": [
      "f(x_n)\\longrightarrow L"
    ],
    "sketch": [
      "Ist der Funktionsgrenzwert gegeben, liegen die Werte jeder zur Stelle konvergierenden Folge aus dem punktierten Definitionsbereich schliesslich im vorgeschriebenen Fehlerintervall.",
      "Scheitert die Grenzwertbedingung, wähle zu einer festen fehlerhaften Genauigkeit einen Punkt mit Abstand kleiner als $1/n$, dessen Bild zu weit entfernt bleibt. Diese Folge widerlegt die Folgenbedingung."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-13.html#proof-a",
      "label": "Lektion 13 · Beweis A"
    },
    "cardId": "k6_lemma_6_39_40"
  },
  "r6-41": {
    "statement": "Hat $f$ bei $x_0$ den Grenzwert $y_0$ und ist $g$ bei $y_0$ stetig, so lässt sich $g$ mit diesem Grenzübergang vertauschen. Dabei müssen die Funktionswerte von $f$ und $y_0$ im Definitionsbereich von $g$ liegen.",
    "formula": [
      "\\lim_{x\\to x_0}g(f(x))=g(y_0)"
    ],
    "sketch": [
      "Wähle eine beliebige Folge aus dem punktierten Definitionsbereich, die zur betrachteten Stelle konvergiert. Nach dem Folgenkriterium konvergieren ihre Funktionswerte zum inneren Grenzwert.",
      "Die Stetigkeit der äusseren Funktion führt diese Bildfolge zu ihrem Wert am Grenzwert. Da die Ausgangsfolge beliebig war, liefert das Folgenkriterium den Grenzwert der Verkettung."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-13.html#s2-limits-of-functions",
      "label": "Lektion 13 · Abschnitt 2"
    },
    "cardId": "k6_lemma_6_39_40"
  },
  "r6-47": {
    "statement": "Für eine Riemann-integrierbare Funktion konvergieren die Riemann-Summen unabhängig von der Wahl der Stützstellen zum Integral, sobald die maximale Teilintervalllänge gegen null geht.",
    "formula": [
      "R(f,Z,z)\\longrightarrow\\int_a^b f(x)\\,dx"
    ],
    "sketch": [
      "Schliesse die integrierbare Funktion von unten und oben durch Treppenfunktionen mit kleinem Integralabstand ein. Auf Teilintervallen ohne Sprungstelle stimmen deren Riemann-Summen mit den zugehörigen Rechtecken überein.",
      "Nur die Teilintervalle an den endlich vielen Teilungspunkten können zusätzliche Fehler beitragen. Ihre Gesamtlänge geht mit der Maschenweite gegen null. So liegt jede genügend feine Riemann-Summe unabhängig von den Stützstellen nahe am Integral."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-13.html#proof-b",
      "label": "Lektion 13 · Beweis B"
    },
    "cardId": "k6_def_6_46"
  },
  "r7-2": {
    "statement": "Konvergiert eine Reihe, dann bilden ihre Glieder eine Nullfolge.",
    "formula": [
      "\\lim_{n\\to\\infty}a_n=0"
    ],
    "sketch": [
      "Schreibe ein Reihenglied als Differenz zweier aufeinanderfolgender Partialsummen.",
      "Konvergiert die Reihe, konvergieren beide Partialsummenfolgen zum selben Wert. Ihre Differenz konvergiert daher gegen null."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#proof-a",
      "label": "Lektion 14 · Beweis A"
    },
    "cardId": "k7_def_7_1"
  },
  "r7-6": {
    "statement": "Konvergieren zwei Reihen mit Summen $A$ und $B$, so konvergiert jede gliedweise Linearkombination gegen die entsprechende Kombination der Summen.",
    "formula": [
      "\\sum_{n\\ge1}(\\alpha a_n+\\beta b_n)=\\alpha A+\\beta B"
    ],
    "sketch": [
      "Die Partialsumme einer Linearkombination von Reihen ist dieselbe Linearkombination der beiden Partialsummen.",
      "Gehe auf beiden Seiten zum Grenzwert über. Die Rechenregeln für konvergente Folgen liefern die behauptete Reihensumme."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s2-series-and-partial-sums",
      "label": "Lektion 14 · Abschnitt 2"
    },
    "cardId": "k7_lemma_7_6_7_9"
  },
  "r7-8": {
    "statement": "Entfernt man endlich viele Anfangsglieder, bleibt das Konvergenzverhalten gleich. Im konvergenten Fall ist die Gesamtsumme die Summe aus Anfangsstück und Restreihe.",
    "formula": [
      "S=\\sum_{k=1}^{N-1}a_k+\\sum_{k=N}^{\\infty}a_k"
    ],
    "sketch": [
      "Trenne die endlich vielen Anfangsglieder in jeder hinreichend langen Partialsumme ab. Ihr Beitrag ist eine feste Zahl.",
      "Eine Folge von Partialsummen konvergiert genau dann, wenn die um diese feste Zahl verschobene Folge konvergiert. Die beiden Summen unterscheiden sich genau um den abgetrennten Beitrag."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s2-series-and-partial-sums",
      "label": "Lektion 14 · Abschnitt 2"
    },
    "cardId": "k7_lemma_7_6_7_9"
  },
  "r7-9": {
    "statement": "Fasst man in einer konvergenten Reihe aufeinanderfolgende Glieder in endliche Blöcke zusammen und behält ihre Reihenfolge bei, bleibt die Summe erhalten.",
    "sketch": [
      "Addiere die ersten endlich vielen Blöcke. Da jeder Block benachbarte Glieder enthält, ist das Ergebnis genau eine Partialsumme der ursprünglichen Reihe.",
      "Die Partialsummen der gruppierten Reihe bilden eine Teilfolge der konvergenten ursprünglichen Partialsummen. Deshalb haben sie denselben Grenzwert."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s2-series-and-partial-sums",
      "label": "Lektion 14 · Abschnitt 2"
    },
    "cardId": "k7_lemma_7_6_7_9"
  },
  "r7-11": {
    "statement": "Die Partialsummen einer Reihe mit nichtnegativen Gliedern wachsen monoton. Die Reihe konvergiert bei beschränkten Partialsummen, andernfalls divergiert sie gegen positiv unendlich.",
    "formula": [
      "S_N=\\sum_{k=1}^N a_k"
    ],
    "sketch": [
      "Jede weitere Partialsumme entsteht durch Addition eines nichtnegativen Terms. Die Folge der Partialsummen wächst also monoton.",
      "Ist sie beschränkt, konvergiert sie gegen ihr Supremum. Ist sie unbeschränkt, überschreitet sie jede vorgegebene Schranke und bleibt danach darüber."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s3-series-with-non-negative-terms",
      "label": "Lektion 14 · Abschnitt 3"
    },
    "cardId": "k7_prop_7_11_kor_7_12"
  },
  "r7-12": {
    "statement": "Gilt $0\\le a_n\\le b_n$ von einem Index an, erzwingt die Konvergenz der grösseren Reihe die Konvergenz der kleineren. Divergiert die kleinere, so auch die grössere.",
    "sketch": [
      "Vergleiche die Partialsummen beider nichtnegativen Reihen. Die der kleineren Reihe sind höchstens so gross wie die der grösseren, bis auf einen festen Unterschied durch endlich viele Anfangsglieder.",
      "Konvergiert die grössere, sind auch die kleineren Partialsummen nach oben beschränkt und wachsen monoton. Divergiert die kleinere gegen unendlich, erzwingt dieselbe Ordnung die Divergenz der grösseren."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#proof-c",
      "label": "Lektion 14 · Beweis C"
    },
    "cardId": "k7_prop_7_11_kor_7_12"
  },
  "r7-16": {
    "statement": "Für eine monoton fallende Folge nichtnegativer Zahlen konvergiert die Reihe genau dann, wenn ihre verdichtete Reihe konvergiert.",
    "formula": [
      "\\sum_{n\\ge1} a_n\\quad\\longleftrightarrow\\quad \\sum_{k\\ge1}2^k a_{2^k}"
    ],
    "sketch": [
      "Fasse die monoton fallenden, nichtnegativen Glieder in Blöcken zwischen aufeinanderfolgenden Zweierpotenzen zusammen. Jeder Block hat eine Zweierpotenz als Länge. Seine Summe liegt zwischen dieser Länge mal dem kleinsten bzw. dem grössten Vergleichsglied.",
      "Nach Summation sind beide Schranken bis auf einen konstanten Faktor und ein verschobenes Anfangsglied Partialsummen der verdichteten Reihe. Somit sind die Partialsummen beider Reihen genau gleichzeitig beschränkt."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#proof-d",
      "label": "Lektion 14 · Beweis D"
    },
    "cardId": "k7_prop_7_16"
  },
  "r7-21": {
    "statement": "Eine bedingt konvergente reelle Reihe lässt sich durch Umordnung auf jeden vorgegebenen reellen Summenwert bringen. Es gibt auch divergente Umordnungen.",
    "sketch": [
      "Bei einer bedingt konvergenten reellen Reihe haben die positiven Glieder unendliche Summe und die negativen Summe minus unendlich. Andernfalls würden wegen der Konvergenz beide Teilsummen endlich sein und die Reihe konvergierte absolut.",
      "Nimm positive Glieder in ihrer ursprünglichen Reihenfolge bis knapp über den Zielwert, dann negative bis knapp darunter. Jeder Überschuss ist höchstens der Betrag des zuletzt benutzten Glieds und geht gegen null. Beide Listen werden ausgeschöpft, Nullglieder kann man einfügen. Für eine divergente Umordnung überschreite nacheinander wachsende Zielwerte und füge dazwischen jeweils das nächste negative Glied ein."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s7-rearranging-series",
      "label": "Lektion 14 · Abschnitt 7"
    },
    "cardId": "k7_satz_7_21"
  },
  "r7-25": {
    "statement": "Fallen positive Zahlen $a_k$ monoton gegen null, konvergiert die alternierende Reihe mit erstem Summanden $a_1$. Die Summe liegt zwischen je zwei aufeinanderfolgenden Partialsummen.",
    "formula": [
      "|S-S_n|\\le a_{n+1}"
    ],
    "sketch": [
      "Bei der alternierenden Reihe steigen die geraden Partialsummen und fallen die ungeraden, oder umgekehrt je nach Anfangsvorzeichen. Die beiden Teilfolgen beschränken einander.",
      "Die Differenz benachbarter Partialsummen ist bis auf das Vorzeichen das nächste Glied. Dessen Betrag geht gegen null. Beide monotonen Teilfolgen haben daher denselben Grenzwert."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#proof-e",
      "label": "Lektion 14 · Beweis E"
    },
    "cardId": "k7_prop_7_25"
  },
  "r7-26": {
    "statement": "Eine reelle oder komplexe Reihe konvergiert genau dann, wenn für jedes $\\varepsilon>0$ ab einem gemeinsamen Index $N$ alle endlichen Restsummen mit $n\\ge m\\ge N$ klein sind.",
    "formula": [
      "\\left|\\sum_{k=m}^{n}a_k\\right|<\\varepsilon"
    ],
    "sketch": [
      "Die Differenz zweier Partialsummen ist genau die Summe der dazwischenliegenden Glieder. Die Bedingung an alle hinreichend späten endlichen Summen ist folglich die Cauchy-Bedingung der Partialsummen.",
      "Da die reellen und komplexen Zahlen vollständig sind, ist eine solche Partialsummenfolge genau dann konvergent, wenn sie eine Cauchy-Folge ist."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s5-the-cauchy-criterion-and-absolute",
      "label": "Lektion 14 · Abschnitt 5"
    },
    "cardId": "k7_satz_7_26"
  },
  "r7-28": {
    "statement": "Konvergiert die Reihe der Beträge, so konvergiert auch die ursprüngliche reelle oder komplexe Reihe.",
    "formula": [
      "\\left|\\sum_{n\\ge1}a_n\\right|\\le\\sum_{n\\ge1}|a_n|"
    ],
    "sketch": [
      "Der Betrag einer endlichen Restsumme ist nach der Dreiecksungleichung höchstens die entsprechende Summe der Beträge.",
      "Konvergiert die Reihe der Beträge, werden alle ihre späten Restsummen beliebig klein. Das Cauchy-Kriterium liefert damit die Konvergenz der ursprünglichen Reihe."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#proof-f",
      "label": "Lektion 14 · Beweis F"
    },
    "cardId": "k7_prop_7_28"
  },
  "r7-29": {
    "statement": "Gilt $|a_n|\\le b_n$ und konvergiert die Reihe der nichtnegativen $b_n$, dann ist die Reihe der komplexen $a_n$ absolut konvergent.",
    "formula": [
      "\\sum_{n\\ge1}|a_n|<\\infty"
    ],
    "sketch": [
      "Schätze den Betrag jedes hinreichend späten Glieds durch das entsprechende Glied der summierbaren nichtnegativen Majorante ab.",
      "Die Partialsummen der Beträge sind dann beschränkt und monoton. Das ergibt absolute Konvergenz, unabhängig von endlich vielen Anfangsgliedern."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s5-the-cauchy-criterion-and-absolute",
      "label": "Lektion 14 · Abschnitt 5"
    },
    "cardId": "k7_kor_7_29"
  },
  "r7-30": {
    "statement": "Liegt der Limes superior der $n$-ten Wurzeln der Beträge unter eins, konvergiert die Reihe absolut. Liegt er über eins, divergiert sie. Der Wert eins entscheidet die Frage nicht.",
    "formula": [
      "\\alpha=\\limsup_{n\\to\\infty}\\sqrt[n]{|a_n|}"
    ],
    "sketch": [
      "Liegt der Limes superior der Wurzeln unter eins, wähle eine Zahl $q$ strikt dazwischen. Schliesslich sind die Beträge der Glieder höchstens $q^n$. Die geometrische Reihe liefert eine summierbare Majorante.",
      "Liegt der Limes superior über eins, übertreffen unendlich viele Wurzeln eine feste Zahl grösser als eins. Die Glieder bilden dann keine Nullfolge. Beim Grenzwert eins entscheidet dieses Argument nicht."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#proof-g",
      "label": "Lektion 14 · Beweis G"
    },
    "cardId": "k7_kor_7_30"
  },
  "r7-32": {
    "statement": "Für von null verschiedene Glieder bilde den folgenden Grenzwert, sofern er existiert. Unter eins folgt absolute Konvergenz, über eins Divergenz.",
    "formula": [
      "\\alpha=\\lim_{n\\to\\infty}\\frac{|a_{n+1}|}{|a_n|}"
    ],
    "sketch": [
      "Liegt der Grenzwert der Betragsquotienten unter eins, sind alle späten Quotienten kleiner als eine feste Zahl $q<1$. Wiederholtes Einsetzen beschränkt den Rest durch ein Vielfaches einer konvergenten geometrischen Reihe.",
      "Bei einem Grenzwert grösser als eins sind die Quotienten schliesslich grösser als eine feste Zahl oberhalb eins. Die Beträge können daher nicht gegen null gehen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s6-the-root-test-and-the",
      "label": "Lektion 14 · Abschnitt 6"
    },
    "cardId": "k7_kor_7_32"
  },
  "r7-35": {
    "statement": "Jede Umordnung einer absolut konvergenten Reihe konvergiert absolut und hat dieselbe Summe.",
    "formula": [
      "\\sum_{n\\ge1}a_{\\pi(n)}=\\sum_{n\\ge1}a_n"
    ],
    "sketch": [
      "Wähle einen Anfangsabschnitt so lang, dass die Summe der Beträge aller übrigen Terme kleiner als die gewünschte Toleranz ist. Jede Umordnung hat nach endlich vielen Schritten sämtliche Terme dieses Anfangsabschnitts erfasst.",
      "Die Differenz zwischen der aktuellen umgeordneten Partialsumme und der ursprünglichen Summe besteht nur noch aus ausgelassenen Resttermen. Ihr Betrag ist höchstens der gewählte absolute Rest. Dasselbe Argument für die Beträge zeigt absolute Konvergenz der Umordnung."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-14.html#s7-rearranging-series",
      "label": "Lektion 14 · Abschnitt 7"
    },
    "cardId": "k7_satz_7_35"
  },
  "r7-36": {
    "statement": "Bei zwei absolut konvergenten Reihen dürfen alle paarweisen Produkte in beliebiger Reihenfolge summiert werden, wenn jedes Indexpaar genau einmal vorkommt. Die Produktsumme konvergiert absolut und ist das Produkt der Summen. Hier bezeichnen $A$ und $B$ die beiden ursprünglichen Reihensummen.",
    "formula": [
      "\\sum_{m,n\\ge1}a_m b_n=AB"
    ],
    "sketch": [
      "Bilde das Rechteck aller Produkte aus den ersten Gliedern beider Reihen. Seine Summe ist das Produkt der beiden Partialsummen. Für die Beträge erhält man dasselbe mit den absoluten Partialsummen.",
      "Ausserhalb eines genügend grossen Rechtecks ist die gesamte absolute Masse beliebig klein, weil jeweils mindestens ein Faktor zu einem kleinen Reihenrest gehört. Jede Aufzählung erfasst das feste Rechteck nach endlich vielen Schritten. Daher konvergiert sie absolut zum Produkt der beiden Summen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s4-adding-and-multiplying-series",
      "label": "Lektion 16 · Abschnitt 4"
    },
    "cardId": "k7_satz_7_36_37"
  },
  "r7-37": {
    "statement": "Das Cauchy-Produkt zweier absolut konvergenter Reihen mit Startindex null konvergiert absolut gegen das Produkt ihrer Summen. Seine Koeffizienten sind",
    "formula": [
      "c_n=\\sum_{k=0}^n a_k b_{n-k}"
    ],
    "sketch": [
      "Ordne die Produkte der beiden Reihen nach der Summe ihrer Indizes. Auf jeder Diagonalen liegen nur endlich viele Produkte. Ihre Summe ist der entsprechende Koeffizient des Cauchy-Produkts.",
      "Der Produktsatz erlaubt jede Aufzählung dieser absolut summierbaren Produkte. Gruppieren der endlichen Diagonalen erhält die Summe."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s4-adding-and-multiplying-series",
      "label": "Lektion 16 · Abschnitt 4"
    },
    "cardId": "k7_satz_7_36_37"
  },
  "r7-48": {
    "statement": "Konvergiert eine Folge stetiger komplexwertiger Funktionen auf ihrer gemeinsamen Definitionsmenge gleichmässig, ist auch die Grenzfunktion stetig.",
    "steps": [
      [
        "Einen gemeinsamen Index wählen",
        "Zu einer Genauigkeit $\\varepsilon>0$ wähle eine Näherungsfunktion, die auf dem gesamten Definitionsbereich weniger als $\\varepsilon/3$ von der Grenzfunktion abweicht.",
        [],
        []
      ],
      [
        "Nur die Näherungsfunktion bewegen",
        "Halte diesen Index fest. Die Stetigkeit der Näherungsfunktion macht auch ihren Unterschied an zwei genügend benachbarten Stellen kleiner als $\\varepsilon/3$.",
        [],
        []
      ],
      [
        "Drei Fehler addieren",
        "Der Weg vom ersten Grenzwert über die beiden Näherungswerte zum zweiten Grenzwert hat drei kleine Beiträge. Ihre Summe bleibt unter der gewünschten Genauigkeit.",
        [],
        []
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-15.html#proof-b",
      "label": "Lektion 15 · Beweis B"
    },
    "cardId": "k7_satz_7_48_49"
  },
  "r7-49": {
    "statement": "Konvergieren Riemann-integrierbare reelle Funktionen auf einem kompakten Intervall gleichmässig gegen $f$, dann ist $f$ integrierbar und die Integrale konvergieren gegen ihr Integral.",
    "formula": [
      "\\lim_{n\\to\\infty}\\int_a^b f_n=\\int_a^b f"
    ],
    "sketch": [
      "Wähle eine integrierbare Näherungsfunktion, die überall um weniger als eine kleine Konstante vom Grenzwert abweicht. Verschiebe ihre oberen und unteren Treppenapproximationen um diese Konstante nach aussen. Der zusätzliche Integralabstand ist höchstens zweimal Konstante mal Intervalllänge.",
      "Damit ist die Grenzfunktion integrierbar. Der Betrag der Differenz ihrer Integrale ist höchstens Intervalllänge mal maximaler Funktionsabweichung. Durch die gleichmässige Konvergenz geht diese Schranke gegen null. Bei komplexen Werten behandelt man Real- und Imaginärteil."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-15.html#proof-c",
      "label": "Lektion 15 · Beweis C"
    },
    "cardId": "k7_satz_7_48_49"
  },
  "r7-56": {
    "statement": "Eine Potenzreihe konvergiert für $|z|<R$ absolut und für $|z|>R$ gar nicht. Auf jeder kleineren konzentrischen Scheibe konvergiert sie gleichmässig. Ihre Summe ist im Innern stetig.",
    "formula": [
      "\\frac1R=\\limsup_{n\\to\\infty}\\sqrt[n]{|a_n|}"
    ],
    "sketch": [
      "Wende das Wurzelkriterium auf die Glieder der Potenzreihe an. Der Limes superior der Wurzeln ihrer Beträge ist der Betrag des Arguments mal dem Limes superior der Koeffizientenwurzeln. Der Kehrwert des letzteren ist der Konvergenzradius.",
      "Innerhalb des Radius ergibt sich absolute Konvergenz, ausserhalb scheitert bereits die Nullfolgenbedingung. Auf jeder kleineren Kreisscheibe majorisiert die am äusseren Radius gebildete Betragsreihe alle Fehlerreste gleichmässig. Daher ist die Summenfunktion als gleichmässiger Grenzwert von Polynomen stetig."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#proof-a",
      "label": "Lektion 16 · Beweis A"
    },
    "cardId": "k7_satz_7_56"
  },
  "r7-60": {
    "statement": "Sind die Koeffizienten ab Index eins ungleich null und existiert der folgende Grenzwert im erweiterten nichtnegativen Bereich, liefert er den Konvergenzradius.",
    "formula": [
      "R=\\lim_{n\\to\\infty}\\left|\\frac{a_n}{a_{n+1}}\\right|"
    ],
    "sketch": [
      "Beim Quotienten der Beträge aufeinanderfolgender Reihenglieder bleibt der Betrag des Arguments mal dem Quotienten der aufeinanderfolgenden Koeffizientenbeträge.",
      "Liegt der resultierende Grenzwert unter eins, konvergiert die Reihe absolut. Oberhalb eins divergiert sie. Die Schwelle bestimmt den Radius als Grenzwert der umgekehrten Koeffizientenquotienten, einschliesslich der Fälle null und unendlich."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#proof-b",
      "label": "Lektion 16 · Beweis B"
    },
    "cardId": "k7_def_7_54_55"
  },
  "r7-62": {
    "statement": "Innerhalb beider Konvergenzkreise lassen sich Potenzreihen gliedweise addieren und mittels Cauchy-Produkt multiplizieren. Die neuen Radien sind mindestens so gross wie der kleinere ursprüngliche Radius.",
    "formula": [
      "s_n=a_n+b_n",
      "p_n=\\sum_{k=0}^n a_{n-k}b_k"
    ],
    "sketch": [
      "Innerhalb beider Radien konvergieren beide Potenzreihen absolut. Für die Summe darf man deshalb die Koeffizienten gleicher Potenz addieren.",
      "Der Cauchy-Produktsatz fasst für das Produkt alle Faktorenpaare vom gleichen Gesamtgrad zusammen. Beide neuen Reihen konvergieren im gemeinsamen offenen Kreis, also ist ihr Radius mindestens der kleinere der Ausgangsradien."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s4-adding-and-multiplying-series",
      "label": "Lektion 16 · Abschnitt 4"
    },
    "cardId": "k7_prop_7_62_satz_7_65"
  },
  "r7-65": {
    "statement": "Konvergiert eine Potenzreihe auch am positiven, endlichen Randpunkt $R$ ihres Konvergenzintervalls, ist ihr Summenwert dort der linksseitige Grenzwert. Entsprechendes gilt am negativen Randpunkt bei Annäherung von rechts.",
    "formula": [
      "\\lim_{x\\uparrow R}f(x)=\\sum_{n=0}^\\infty a_n R^n"
    ],
    "sketch": [
      "Normiere den Randpunkt auf eins und betrachte den Rest der am Rand konvergenten Reihe. Nach dem Cauchy-Kriterium sind alle endlichen Summen dieses Rests klein. Für Argumente zwischen null und eins fallen die Potenzen monoton.",
      "Partielle Summation schreibt den gewichteten Rest mittels dieser kleinen Restsummen und der Differenzen aufeinanderfolgender Potenzen. Deren Gesamtgewicht ist höchstens eins. Der Rest ist daher bis zum Rand gleichmässig klein. Die endliche Anfangssumme ist stetig, also stimmt der einseitige Grenzwert mit der Randsumme überein."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s3-power-series-and-the-radius",
      "label": "Lektion 16 · Abschnitt 3"
    },
    "cardId": "k7_prop_7_62_satz_7_65"
  },
  "r7-68": {
    "statement": "Die Exponentialreihe definiert auf ganz $\\mathbb C$ eine stetige Fortsetzung der reellen Exponentialfunktion. Sie übersetzt Summen in Produkte.",
    "formula": [
      "e^z=\\sum_{k=0}^{\\infty}\\frac{z^k}{k!}",
      "e^{z+w}=e^ze^w",
      "|e^z|=e^{\\Re z}"
    ],
    "sketch": [
      "Das Quotientenkriterium gibt der Exponentialreihe unendlichen Konvergenzradius. Beim Cauchy-Produkt zweier solcher Reihen liefert der binomische Lehrsatz in jedem Grad genau den Term der Reihe zur Summe der Argumente.",
      "Auf der reellen Achse stimmt die Reihe mit dem Zinseszinsgrenzwert überein: Die Binomialkoeffizienten der Näherung liefern gliedweise die Fakultätennenner, ihre Beträge sind durch die absolut summierbare Betragsreihe beherrscht. Konjugieren vertauscht sich mit der Reihe. Das Produkt der Werte bei rein imaginären Gegenargumenten ist eins, also haben sie Betrag eins. Das Additionsgesetz liefert damit die allgemeine Betragsformel."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#proof-c",
      "label": "Lektion 16 · Beweis C"
    },
    "cardId": "k7_satz_7_68"
  },
  "r7-72": {
    "statement": "Die Sinus- und Kosinusreihen definieren auf ganz $\\mathbb C$ stetige Funktionen. Der Sinus ist ungerade, der Kosinus gerade. Auf der reellen Achse sind beide reellwertig. Die Eulerformel verbindet sie mit der Exponentialfunktion und liefert die Additionsformeln.",
    "formula": [
      "e^{iz}=\\cos z+i\\sin z"
    ],
    "sketch": [
      "Zerlege die Exponentialreihe am imaginären Vielfachen des Arguments in gerade und ungerade Potenzen. Absolute Konvergenz erlaubt diese Aufteilung. Die beiden Teilreihen ergeben Kosinus und das imaginäre Vielfache des Sinus.",
      "Setze auch das negative Argument ein und bilde Summe und Differenz. So erhält man die Exponentialdarstellungen, die Gerade- bzw. Ungerade-Eigenschaft und aus dem Additionsgesetz der Exponentialfunktion beide trigonometrischen Additionsformeln."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#proof-d",
      "label": "Lektion 16 · Beweis D"
    },
    "cardId": "k7_satz_7_72"
  },
  "r7-74": {
    "statement": "Im offenen Intervall $(0,4)$ hat der Sinus genau eine Nullstelle. Sie definiert $\\pi$. Die komplexe Exponentialfunktion nimmt bei den entsprechenden Vierteldrehungen die Achsenpunkte an.",
    "formula": [
      "e^{i\\pi/2}=i",
      "e^{i\\pi}=-1",
      "e^{2\\pi i}=1"
    ],
    "sketch": [
      "Die alternierenden Reihen auf dem Intervall von null bis eins liefern positiven Kosinus und einen Sinuswert bei eins grösser als $1/\\sqrt{2}$. Nach dem Zwischenwertsatz gibt es dazwischen einen Punkt, an dem Sinus und Kosinus beide $1/\\sqrt{2}$ sind. Definiere sein Vierfaches als $\\pi$. Zweimaliges Verdoppeln liefert die angegebenen Vierteldrehungen.",
      "Eine positive Sinusnullstelle bis zwei wäre unmöglich: Ihr halber Winkel müsste einen Kosinus aus null, eins oder minus eins haben, obwohl die Reihenabschätzung ihn strikt zwischen null und eins legt. Zwei Nullstellen zwischen zwei und vier würden durch die Differenzformel eine positive Nullstelle unter zwei liefern. Das zeigt die Eindeutigkeit."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s6-sine-cosine-and-euler-s",
      "label": "Lektion 16 · Abschnitt 6"
    },
    "cardId": "k7_satz_7_74"
  },
  "r7-75": {
    "statement": "Sinus und Kosinus haben auf $\\mathbb C$ die Periode $2\\pi$. Eine Verschiebung um $\\pi$ wechselt bei beiden das Vorzeichen.",
    "formula": [
      "\\sin(z+2\\pi)=\\sin z",
      "\\cos(z+2\\pi)=\\cos z",
      "\\sin(z+\\pi/2)=\\cos z"
    ],
    "sketch": [
      "Setze die berechneten Sinus- und Kosinuswerte einer Viertel-, Halb- oder Volldrehung in die Additionsformeln ein.",
      "Bei einer Vierteldrehung werden die Funktionen mit entsprechendem Vorzeichen vertauscht, bei einer halben Drehung wechseln beide das Vorzeichen. Bei einer ganzen Drehung erhält man die ursprünglichen Werte zurück."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s6-sine-cosine-and-euler-s",
      "label": "Lektion 16 · Abschnitt 6"
    },
    "cardId": "k7_satz_7_74"
  },
  "r7-81": {
    "statement": "Jede komplexe Zahl hat einen eindeutig bestimmten Radius und eine Darstellung mit Winkel im Intervall $[0,2\\pi)$. Für eine Zahl ungleich null ist auch dieser Winkel eindeutig.",
    "formula": [
      "z=re^{i\\theta},\\qquad r=|z|"
    ],
    "sketch": [
      "Für eine von null verschiedene komplexe Zahl ist der Radius durch ihren Betrag festgelegt. Normiere auf den Einheitskreis. Auf dem oberen Halbkreis liefert der Kosinus auf dem Intervall von null bis Pi den eindeutigen Winkel zum gegebenen Realteil. Das Vorzeichen bestimmt den Imaginärteil.",
      "Spiegle Punkte des unteren Halbkreises durch Konjugation nach oben und wähle den zurückgespiegelten Winkel im halboffenen Winkelintervall. Für null ist der Radius null und jeder Winkel möglich."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s6-sine-cosine-and-euler-s",
      "label": "Lektion 16 · Abschnitt 6"
    },
    "cardId": "k7_lemma_7_81"
  },
  "r7-85": {
    "statement": "Eine Potenzreihe lässt sich zwischen reellen Grenzen im Innern ihres Konvergenzintervalls gliedweise integrieren. Die so erhaltene Reihe hat denselben Konvergenzradius.",
    "formula": [
      "F(x)=\\sum_{n=0}^\\infty\\frac{c_n}{n+1}x^{n+1}",
      "\\int_a^b f(x)\\,dx=F(b)-F(a)"
    ],
    "sketch": [
      "Auf jedem kompakten Intervall innerhalb des Radius konvergieren die Partialsummen gleichmässig. Daher darf man Integral und Grenzwert vertauschen. Jedes einzelne Monom lässt sich unmittelbar integrieren.",
      "Der zusätzliche Divisor im integrierten Koeffizienten und die Indexverschiebung ändern die Radiusgrenze nicht: Auf jeder echt kleineren Scheibe dominiert geometrische Abnahme jeden linearen Faktor. Der Grenzwert der integrierten Partialsummen ist somit die Differenz der neuen Potenzreihe an den beiden Grenzen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#proof-e",
      "label": "Lektion 16 · Beweis E"
    },
    "cardId": "k7_satz_7_85"
  },
  "r7-86": {
    "statement": "Für reelle Grenzen $a,b$ ergeben sich aus den Potenzreihen diese drei Integrale.",
    "formula": [
      "\\int_a^b e^x\\,dx=e^b-e^a",
      "\\int_a^b\\sin x\\,dx=\\cos a-\\cos b",
      "\\int_a^b\\cos x\\,dx=\\sin b-\\sin a"
    ],
    "sketch": [
      "Integriere die Potenzreihen von Exponentialfunktion, Sinus und Kosinus gliedweise. Ihre Radien sind unendlich, sodass jedes endliche Integrationsintervall zulässig ist.",
      "Beim Umnummerieren erhält man als Stammreihen wieder die Exponentialreihe, die negative Kosinusreihe bzw. die Sinusreihe, jeweils bis auf eine Konstante. Die Konstanten fallen in der Differenz der Randwerte weg."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s7-integrating-power-series-term-by",
      "label": "Lektion 16 · Abschnitt 7"
    },
    "cardId": "k7_satz_7_85"
  },
  "r7-96": {
    "statement": "Auf der Cantor-Menge $C$ hängt jede feste ternäre Ziffer $d_n$ stetig vom Punkt ab, wenn die Darstellung mit Ziffern null und zwei gewählt wird. Auch die daraus gebildete Abbildung $f_C$ ins Einheitsquadrat ist stetig.",
    "formula": [
      "d_n:C\\longrightarrow\\{0,2\\}"
    ],
    "sketch": [
      "Auf der Cantor-Menge wird jede feste ternäre Ziffer schon durch endlich viele Konstruktionsstufen bestimmt. Die endlich vielen Intervalle einer festen Stufe sind durch positive Lücken getrennt. Ein genügend kleiner Abstand lässt daher alle Ziffern bis zu dieser Stelle unverändert.",
      "Die endlichen Teilsummen beider Koordinaten der Abbildung sind damit stetig. Ihre restlichen Binärziffern tragen höchstens einen geometrischen Rest bei, unabhängig vom Ausgangspunkt. Gleichmässige Konvergenz liefert Stetigkeit beider Koordinaten."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s10-what-we-skipped",
      "label": "Lektion 16 · Ergänzungsstoff"
    }
  },
  "r7-97": {
    "statement": "Es gibt eine stetige Abbildung vom Einheitsintervall auf das ganze Einheitsquadrat.",
    "formula": [
      "f_P:[0,1]\\longrightarrow[0,1]^2"
    ],
    "sketch": [
      "Auf der Cantor-Menge erreicht die Abbildung jeden Punkt des Quadrats: Verflechte die Binärziffern seiner beiden Koordinaten zu einer zulässigen Cantor-Ziffernfolge. Auf jeder Lücke verbinde die beiden Randbilder durch eine Strecke. Die Surjektivität bleibt erhalten.",
      "Im Inneren der Lücken ist diese Fortsetzung affin. Nähern sich Punkte aus kleinen Lücken einem Cantor-Punkt, so nähern sich auch beide Lückenränder. Wegen der Stetigkeit auf der Cantor-Menge liegen ihre Bilder und die verbindende Strecke nahe am Zielbild. Für die endlich vielen grösseren Lücken genügt die Stetigkeit der jeweiligen Strecke bis zum Rand."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-16.html#s10-what-we-skipped",
      "label": "Lektion 16 · Ergänzungsstoff"
    }
  },
  "r8-6": {
    "statement": "Jedes reelle Polynom ist auf ganz $\\mathbb R$ differenzierbar. Man differenziert seine Monome einzeln.",
    "formula": [
      "(x^n)'=n x^{n-1}\\quad(n\\ge1)"
    ],
    "sketch": [
      "Die Ableitung der Identität ist eins, die einer Konstanten null. Wende die Produktregel induktiv auf jede weitere Potenz der Identität an.",
      "Für ein Polynom multipliziere die einzelnen Potenzen mit ihren Koeffizienten und addiere. Linearität der Ableitung liefert die gliedweise abgeleitete Polynomformel."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#s3-the-rules",
      "label": "Lektion 17 · Abschnitt 3"
    },
    "cardId": "k8_prop_8_5"
  },
  "r8-8": {
    "statement": "Ist $f$ an $x$ und $g$ am Bildpunkt $f(x)$ differenzierbar, so ist auch die Verkettung dort differenzierbar. Dabei liegen die jeweiligen Ableitungsstellen an Häufungspunkten ihrer Definitionsbereiche.",
    "formula": [
      "y=f(x),\\quad h=g\\circ f",
      "h'(x)=g'(y)f'(x)"
    ],
    "sketch": [
      "Schreibe die Änderung der äusseren Funktion als Änderung ihres Arguments mal einem Faktor, der gegen die äussere Ableitung geht. Bei unverändertem innerem Wert setze den Faktor gleich der äusseren Ableitung. So entsteht keine Division durch null.",
      "Teile durch die Änderung des ursprünglichen Arguments. Übrig bleibt das Produkt dieses Faktors mit dem inneren Differenzenquotienten. Stetigkeit der inneren Funktion und die beiden Ableitungsgrenzwerte liefern die Kettenregel."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#proof-c",
      "label": "Lektion 17 · Beweis C"
    },
    "cardId": "k8_satz_8_8"
  },
  "r8-11": {
    "statement": "Sind $f,g$ bei $a$ differenzierbar und $g(a)\\ne0$, so ist ihr Quotient auf seinem Definitionsbereich bei $a$ differenzierbar. In der Formel werden alle Werte bei $a$ genommen.",
    "formula": [
      "(f/g)'=\\frac{f'g-fg'}{g^2}"
    ],
    "sketch": [
      "In einer Umgebung mit Nenner ungleich null schreibe den Quotienten als Produkt aus Zähler und Kehrwert des Nenners. Der Differenzenquotient der Kehrwertfunktion liefert die negative inverse Quadratzahl als Ableitung.",
      "Verwende zunächst die Kettenregel für den zusammengesetzten Kehrwert, dann die Produktregel. Zusammenfassen auf den quadrierten Nenner ergibt die Quotientenregel."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#s3-the-rules",
      "label": "Lektion 17 · Abschnitt 3"
    },
    "cardId": "k8_kor_8_11"
  },
  "r8-14": {
    "statement": "Sei $f$ eine stetige Bijektion mit stetiger Umkehrfunktion. Ist $f$ am Häufungspunkt $x_0$ differenzierbar und $f'(x_0)\\ne0$, ist die Umkehrfunktion am Bildpunkt $y_0=f(x_0)$ differenzierbar.",
    "formula": [
      "(f^{-1})'(y_0)=\\frac1{f'(x_0)}"
    ],
    "sketch": [
      "Schreibe für zwei verschiedene Bildpunkte den Differenzenquotienten der Umkehrung als Kehrwert des Differenzenquotienten der Ausgangsfunktion zwischen den zugehörigen Urbildern.",
      "Stetigkeit der Umkehrung an der Bildstelle lässt das zweite Urbild zum ersten gehen. Da die Ausgangsableitung dort von null verschieden ist, darf man im Grenzübergang den Kehrwert bilden."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#proof-d",
      "label": "Lektion 17 · Beweis D"
    },
    "cardId": "k8_satz_8_14"
  },
  "r8-25": {
    "statement": "Sind $f,g$ auf einem Bereich ohne isolierte Punkte $n$-mal differenzierbar, gilt dies auch für Summe, skalare Vielfache und Produkt. Die Ableitung ist linear. Für das Produkt gilt die Leibniz-Regel. Für die Produktformel bezeichne $u_k=f^{(k)}$ und $v_j=g^{(j)}$ die jeweiligen Ableitungen.",
    "formula": [
      "(fg)^{(n)}=\\sum_{k=0}^n\\binom nk u_k v_{n-k}"
    ],
    "sketch": [
      "Bei der ersten Ableitung ist die Behauptung die gewöhnliche Produktregel. Leite jeden Summanden der Formel für die aktuelle Ordnung nochmals ab: Entweder wird der erste Faktor oder der zweite einmal öfter abgeleitet.",
      "Sortiere nach der Ableitungsordnung des ersten Faktors. Die zwei zugehörigen Nachbarkoeffizienten aus der vorigen Formel addieren sich nach Pascal zum neuen Binomialkoeffizienten. Für Summen und skalare Vielfache genügt wiederholte Linearität."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#s5-derivatives-of-derivatives",
      "label": "Lektion 17 · Abschnitt 5"
    },
    "cardId": "k8_hoehere"
  },
  "r8-26": {
    "statement": "Verkettet man zwei $n$-mal differenzierbare Funktionen mit passenden Definitionsbereichen ohne isolierte Punkte, so ist auch die Verkettung $n$-mal differenzierbar.",
    "sketch": [
      "Für die erste Ableitung gilt die Kettenregel. Ihr Ergebnis ist das Produkt aus der komponierten äusseren Ableitung und der inneren Ableitung.",
      "Sind beide Ausgangsfunktionen eine Ordnung öfter differenzierbar, sind ihre Ableitungen noch von der vorherigen Ordnung. Induktionsannahme für die Verkettung und Produktregel für höhere Ableitungen machen dieses Produkt entsprechend oft differenzierbar."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-17.html#s5-derivatives-of-derivatives",
      "label": "Lektion 17 · Abschnitt 5"
    },
    "cardId": "k8_hoehere"
  },
  "r8-44": {
    "statement": "Ist $f$ auf einem Intervall konvex, liegen $x_1,\\dots,x_n$ darin und sind die Gewichte $\\lambda_j$ nichtnegativ mit Summe eins, so gilt",
    "formula": [
      "f\\!\\left(\\sum_j\\lambda_j x_j\\right)\\le\\sum_j\\lambda_j f(x_j)"
    ],
    "sketch": [
      "Für zwei Gewichte ist die Ungleichung genau die Konvexitätsdefinition. Entferne Gewichte null. Fasse dann alle bis auf den letzten Punkt zu ihrem gewichteten Mittel zusammen, wobei du die Teilgewichte auf Summe eins normierst.",
      "Wende die Zweipunktungleichung auf dieses Mittel und den letzten Punkt an. Die Induktionsannahme schätzt den Funktionswert des Mittels ab. Nach Zurückmultiplizieren stehen wieder die ursprünglichen Gewichte."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-18.html#proof-d",
      "label": "Lektion 18 · Beweis D"
    },
    "cardId": "k8_lemma_8_44"
  },
  "r8-59": {
    "statement": "Zwei Stammfunktionen derselben Funktion auf einem Intervall unterscheiden sich um eine Konstante.",
    "formula": [
      "F_1=F+C"
    ],
    "sketch": [
      "Subtrahiere zwei Stammfunktionen derselben Funktion. Die Ableitung der Differenz verschwindet überall.",
      "Auf einem Intervall ist eine differenzierbare Funktion mit Ableitung null nach dem Mittelwertsatz konstant. Umgekehrt verändert das Addieren einer Konstanten keine Ableitung."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-19.html#s3-computing-integrals-with-antiderivatives",
      "label": "Lektion 19 · Abschnitt 3"
    },
    "cardId": "k8_stammfunktionen"
  },
  "r8-60": {
    "statement": "Hat der Koeffizient $f$ auf einem Intervall eine Stammfunktion $F$, sind die Lösungen der folgenden homogenen Differentialgleichung genau die angegebenen Vielfachen.",
    "formula": [
      "y'+fy=0",
      "y(x)=C e^{-F(x)}"
    ],
    "sketch": [
      "Multipliziere die homogene Gleichung mit der Exponentialfunktion einer Stammfunktion des Koeffizienten. Produkt- und Kettenregel zeigen, dass die linke Seite die Ableitung des Produkts aus Lösung und integrierendem Faktor ist.",
      "Das Produkt ist auf dem Intervall konstant. Division durch den nie verschwindenden Faktor liefert alle Kandidaten. Einsetzen in die Differentialgleichung bestätigt jeden von ihnen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-22.html#proof-b",
      "label": "Lektion 22 · Beweis B"
    },
    "cardId": "k8_lemma_8_60_61"
  },
  "r8-61": {
    "statement": "Ist eine partikuläre Lösung $y_p$ von $y'+fy=g$ auf dem Intervall bekannt, erhält man alle Lösungen durch Addition der Lösungen $y_h$ der zugehörigen homogenen Gleichung.",
    "formula": [
      "y=y_p+y_h"
    ],
    "sketch": [
      "Ziehe von einer beliebigen Lösung die bekannte partikuläre Lösung ab. Wegen der Linearität verschwindet die rechte Seite und die Differenz erfüllt die homogene Gleichung.",
      "Umgekehrt ändert das Addieren einer homogenen Lösung zur partikulären Lösung die rechte Seite nicht. Die so beschriebene Familie enthält also genau alle Lösungen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-22.html#s4-linear-equations-of-first-order",
      "label": "Lektion 22 · Abschnitt 4"
    },
    "cardId": "k8_lemma_8_60_61"
  },
  "r9-2": {
    "statement": "Sei $f$ auf $[a,b]$ Riemann-integrierbar und an $x_0$ stetig. Das Integral mit variabler Obergrenze ist bei $x_0$ differenzierbar, an einem Randpunkt entsprechend einseitig.",
    "formula": [
      "F(x)=\\int_a^x f(t)\\,dt",
      "F'(x_0)=f(x_0)"
    ],
    "steps": [
      [
        "Ein kurzes Intervall isolieren",
        "Für einen zulässigen Schritt $h\\ne0$ ist der Zuwachs von $F$ gerade das Integral auf dem kurzen Zwischenstück.",
        [
          "\\Delta F=F(x_0+h)-F(x_0)",
          "\\Delta F=\\int_{x_0}^{x_0+h}f(t)\\,dt"
        ],
        [
          [
            "r4-26",
            "Warum lassen sich die Grenzen verschieben?"
          ]
        ]
      ],
      [
        "Den Mittelwert vergleichen",
        "Subtrahiere $f(x_0)$ vom Differenzenquotienten. Der Betrag des Fehlers ist höchstens die grösste Abweichung von $f(x_0)$ auf dem Zwischenstück.",
        [],
        [
          [
            "r4-24",
            "Wie wird der Integralfehler abgeschätzt?"
          ]
        ]
      ],
      [
        "Das Intervall schrumpfen lassen",
        "Stetigkeit an der betrachteten Stelle macht diesen Fehler für kleine Schritte beliebig klein.",
        [
          "F'(x_0)=f(x_0)"
        ],
        []
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-19.html#proof-a",
      "label": "Lektion 19 · Beweis A"
    },
    "cardId": "k9_theorem_9_2"
  },
  "r9-3": {
    "statement": "Für stetiges $f$ auf einem kompakten Intervall liefert das Integral mit variabler Obergrenze eine Stammfunktion. Jede andere hat für ein festes $C$ die Form",
    "formula": [
      "F(x)=\\int_a^x f(t)\\,dt+C"
    ],
    "sketch": [
      "Der Satz über die Ableitung des Integrals gilt bei stetigem Integranden an jeder Stelle und einseitig an den Rändern. Das Integral mit variabler Obergrenze liefert damit eine Stammfunktion.",
      "Jede andere Stammfunktion hat dieselbe Ableitung. Die Differenz ist auf dem Intervall konstant. Dieser eine additive Parameter beschreibt alle Stammfunktionen."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-19.html#proof-b",
      "label": "Lektion 19 · Beweis B"
    },
    "cardId": "k9_theorem_9_2"
  },
  "r9-4": {
    "statement": "Ist $f$ auf $[a,b]$ stetig und $F$ eine Stammfunktion, erhält man das bestimmte Integral durch die Differenz der Randwerte.",
    "formula": [
      "\\int_a^b f(t)\\,dt=F(b)-F(a)"
    ],
    "sketch": [
      "Die Funktion, die ab der linken Grenze bis zum variablen Endpunkt integriert, ist eine Stammfunktion und hat an der linken Grenze den Wert null.",
      "Jede gegebene Stammfunktion unterscheidet sich von ihr um eine Konstante. Setze die beiden Grenzen ein und subtrahiere. Die Konstante fällt weg."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-19.html#proof-b",
      "label": "Lektion 19 · Beweis B"
    },
    "cardId": "k9_kor_9_4_9_5"
  },
  "r9-5": {
    "statement": "Eine stetig differenzierbare Funktion auf $[a,b]$ lässt sich aus ihrem Startwert und ihrer Ableitung rekonstruieren.",
    "formula": [
      "F(x)=F(a)+\\int_a^x F'(t)\\,dt"
    ],
    "sketch": [
      "Wende den Fundamentalsatz auf die stetige Ableitung und das Teilintervall vom Startpunkt bis zum betrachteten Punkt an. Die ursprüngliche Funktion ist selbst eine Stammfunktion dieser Ableitung.",
      "Das Integral ist deshalb gerade die Differenz von End- und Startwert. Addieren des Startwerts ergibt die gesuchte Rekonstruktion."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-19.html#proof-b",
      "label": "Lektion 19 · Beweis B"
    },
    "cardId": "k9_kor_9_4_9_5"
  },
  "r9-11": {
    "statement": "Innerhalb ihres positiven Konvergenzradius lässt sich eine Potenzreihe auf der reellen Achse gliedweise ableiten. Die Ableitungsreihe hat denselben Radius.",
    "formula": [
      "f'(x)=\\sum_{n=1}^{\\infty} n c_n x^{n-1}"
    ],
    "sketch": [
      "Bilde die formale Ableitungsreihe. Der Faktor des Index im Koeffizienten ändert den Radius nicht, da seine n-te Wurzel gegen eins geht. Innerhalb des Radius ist diese Reihe stetig.",
      "Integriere die neue Reihe gliedweise von null bis zum Argument. Man erhält die ursprüngliche Potenzreihe abzüglich ihres konstanten Terms. Der Fundamentalsatz zeigt, dass die neue Reihe tatsächlich die Ableitung darstellt."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-19.html#proof-c",
      "label": "Lektion 19 · Beweis C"
    },
    "cardId": "k9_kor_9_11"
  },
  "r9-33": {
    "statement": "Ist $f$ auf $[a,\\infty)$ nichtnegativ und auf jedem kompakten Teilintervall integrierbar, konvergiert ihr uneigentliches Integral oder divergiert gegen positiv unendlich. In beiden Fällen gilt",
    "formula": [
      "\\int_a^\\infty f=\\sup_{b>a}\\int_a^b f"
    ],
    "sketch": [
      "Bei nichtnegativem Integranden wächst das Integral mit der oberen Grenze. Betrachte das Supremum aller so erhaltenen Flächen.",
      "Ist es endlich, findet man eine Grenze, deren Fläche beliebig nahe daran liegt. Alle späteren Flächen bleiben dazwischen. Ist es unendlich, wird jede Schranke überschritten und bleibt überschritten."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-20.html#proof-b",
      "label": "Lektion 20 · Beweis B"
    },
    "cardId": "k9_uneigentlich"
  },
  "r9-35": {
    "statement": "Für eine monoton fallende nichtnegative Funktion auf $[1,\\infty)$ konvergiert die Reihe ihrer Werte an den positiven ganzen Zahlen genau dann, wenn das uneigentliche Integral konvergiert. Mit $S=\\sum_{n=1}^\\infty f(n)$ schliessen die Rechtecksummen das Integral wie folgt ein.",
    "formula": [
      "S-f(1)\\le\\int_1^\\infty f\\le S"
    ],
    "sketch": [
      "Auf jedem Einheitsintervall liegt der Graph zwischen den Rechtecken mit Höhe des linken und des rechten Randwerts, weil die Funktion monoton fällt. Summiere diese Abschätzungen über endlich viele Intervalle.",
      "Die Integrale und die Partialsummen sind nichtnegativ und wachsen. Die beiden Rechtecksummen unterscheiden sich nur durch die Randterme. Beschränktheit der einen Grösse ist daher gleichbedeutend mit Beschränktheit der anderen. Der Grenzübergang liefert die angegebenen Schranken."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-20.html#proof-d",
      "label": "Lektion 20 · Beweis D"
    },
    "cardId": "k9_satz_9_35"
  },
  "r9-46": {
    "statement": "Für eine $(n+1)$-mal stetig differenzierbare reell- oder komplexwertige Funktion auf einem offenen reellen Intervall ist der Fehler ihres Taylorpolynoms $P_n$ um $x_0$ ein Integral. Für festes $x$ schreibe den Taylor-Kern als $K_n(t)$.",
    "formula": [
      "f(x)=P_n(x)+R_n(x)",
      "K_n(t)=\\frac{(x-t)^n}{n!}",
      "g(t)=f^{(n+1)}(t)",
      "R_n(x)=\\int_{x_0}^{x}K_n(t)g(t)\\,dt"
    ],
    "steps": [
      [
        "Beim Fundamentalsatz beginnen",
        "Für das konstante Taylorpolynom ist der Fehler die aufsummierte Änderung seit dem Entwicklungspunkt.",
        [
          "R_0(x)=f(x)-f(x_0)",
          "R_0(x)=\\int_{x_0}^x f'(t)\\,dt"
        ],
        [
          [
            "r9-5",
            "Woher stammt die erste Fehlerformel?"
          ]
        ]
      ],
      [
        "Eine Ordnung weitergehen",
        "Partielle Integration spaltet aus dem Rest den nächsten Taylorterm ab. Der verbleibende Integrand enthält eine Ableitung mehr und eine höhere Potenz des Abstands.",
        [],
        []
      ],
      [
        "Die Terme sammeln",
        "Nach den gewünschten Schritten bilden die abgetrennten Terme das Taylorpolynom. Das verbliebene Integral ist der Fehler.",
        [
          "f(x)-P_n(x)=R_n(x)"
        ],
        []
      ]
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-21.html#proof-a",
      "label": "Lektion 21 · Beweis A"
    },
    "cardId": "k9_theorem_9_46"
  },
  "r9-47": {
    "statement": "Sei $f$ auf dem Intervall $(n+1)$-mal stetig differenzierbar. Beschränkt $M$ den Betrag der nächsten Ableitung zwischen $x_0$ und $x$, dann gilt für den Fehler des Taylorpolynoms Dabei ist $h=x-x_0$ der Abstand mit Vorzeichen.",
    "formula": [
      "|R_n(x)|\\le\\frac{M|h|^{n+1}}{(n+1)!}"
    ],
    "sketch": [
      "Setze im Integralrest der Taylorformel für den Betrag der höchsten Ableitung die einheitliche obere Schranke ein. Bei umgekehrter Intervallrichtung vertausche die Grenzen vor der Betragsabschätzung.",
      "Integriere die verbleibende Potenz des Abstands zum Endpunkt. Der neue Divisor ergänzt die Fakultät um einen Faktor. Damit entsteht die angegebene Potenz der Intervalllänge als Fehlerschranke."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-21.html#proof-b",
      "label": "Lektion 21 · Beweis B"
    },
    "cardId": "k9_kor_9_47"
  },
  "r9-56": {
    "statement": "Auf einem gleichmässigen Gitter mit Schrittweite $h=(b-a)/n$ gelten diese Fehlergrenzen für die linke Rechtecksregel, die Sehnentrapezregel und die Simpson-Regel, in dieser Reihenfolge. Dabei ist $M_j$ das Maximum des Betrags der $j$-ten Ableitung auf $[a,b]$. Die jeweilige Ableitung muss stetig sein. Bei Simpson muss $n$ gerade sein.",
    "formula": [
      "|E_1|\\le \\frac{(b-a)h}2 M_1",
      "|E_2|\\le \\frac{(b-a)h^2}6 M_2",
      "|E_3|\\le \\frac{(b-a)h^4}{45}M_4"
    ],
    "sketch": [
      "Vergleiche auf jedem Gitterstück Funktion und lokale Quadraturformel. Für das linke Rechteck integriere die Abschätzung durch erste Ableitung mal Abstand. Für das Trapez entwickle um den Mittelpunkt bis zum linearen Term. Bei Simpson fasse zwei Stücke zusammen und entwickle um die gemeinsame Mitte bis Grad drei: Für diese Polynome ist die Regel exakt.",
      "Schätze die verbleibenden Taylorreste im Integral und in den gewichteten Stützwerten durch das Maximum der passenden Ableitung ab. Auf einem Stückpaar ist der Simpson-Fehler damit höchstens $2h^5M_4/45$. Addiert über das Gitter erhält man für die drei Regeln die Fehlerordnungen eins, zwei und vier."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-21.html#s10-what-we-skipped",
      "label": "Lektion 21 · Ergänzungsstoff"
    },
    "cardId": "k9_satz_9_56"
  },
  "r9-67": {
    "statement": "Ein stetig differenzierbarer Weg behält bei jeder zulässigen Umparametrisierung seine Bogenlänge. Ist der Weg regulär, besitzt er eine Parametrisierung nach Bogenlänge mit Geschwindigkeit eins.",
    "formula": [
      "\\|\\widetilde\\gamma'(s)\\|=1"
    ],
    "sketch": [
      "Nach der Kettenregel ist die Geschwindigkeit nach einer Umparametrisierung die alte Geschwindigkeit am neuen Parameter mal dem Betrag der Parameterableitung. Die Substitution im Längenintegral hebt diesen Faktor auf, auch bei umgekehrter Orientierung.",
      "Für einen regulären Weg ist die seit dem Start zurückgelegte Länge eine streng wachsende Funktion mit positiver Ableitung. Ihre Umkehrung liefert den neuen Parameter. Die Kettenregel kürzt die ursprüngliche Geschwindigkeit genau auf eins."
    ],
    "lesson": {
      "url": "https://study-hub.ch/de/lesson-21.html#s10-what-we-skipped",
      "label": "Lektion 21 · Ergänzungsstoff"
    },
    "cardId": "k9_bogenlaenge"
  }
};
const chapters=[
  {
    "name": "Einführung",
    "ids": [
      "r1-1",
      "r1-3",
      "r1-40",
      "r1-52",
      "r1-67",
      "r1-75",
      "r1-80"
    ]
  },
  {
    "name": "Die reellen Zahlen",
    "ids": [
      "vollst",
      "r2-14",
      "r2-15",
      "r2-17",
      "r2-18",
      "r2-19",
      "r2-22",
      "r2-23",
      "r2-25",
      "r2-27",
      "r2-30",
      "r2-31",
      "r2-33",
      "r2-37",
      "maximum",
      "minimum",
      "schranken",
      "sup",
      "r2-62",
      "r2-63",
      "r2-68",
      "r2-70",
      "r2-75",
      "r2-77",
      "r2-81",
      "r2-83"
    ]
  },
  {
    "name": "Funktionen und die reellen Zahlen",
    "ids": [
      "r3-5",
      "r3-8",
      "r3-15",
      "r3-25",
      "r3-26",
      "r3-28",
      "r3-32",
      "r3-33",
      "stetig",
      "r3-50",
      "r3-51",
      "komposition",
      "r3-58",
      "r3-62",
      "r3-65",
      "beschr",
      "extremwert",
      "r3-75"
    ]
  },
  {
    "name": "Das Riemann-Integral",
    "ids": [
      "r4-5",
      "r4-7",
      "r4-8",
      "r4-12",
      "r4-19",
      "r4-24",
      "r4-26",
      "r4-30",
      "r4-31",
      "r4-34",
      "r4-37",
      "r4-42",
      "r4-44"
    ]
  },
  {
    "name": "Metrische Räume, Folgen und Stetigkeit",
    "ids": [
      "r5-3",
      "r5-5",
      "r5-11",
      "r5-17",
      "r5-22",
      "r5-25",
      "r5-27",
      "r5-30",
      "r5-39",
      "r5-42",
      "r5-44",
      "r5-45",
      "r5-49",
      "r5-50",
      "r5-53"
    ]
  },
  {
    "name": "Grenzwerte reeller Folgen und Funktionen",
    "ids": [
      "r6-1",
      "r6-2",
      "r6-5",
      "r6-11",
      "r6-14",
      "r6-15",
      "r6-26",
      "r6-29",
      "r6-33",
      "r6-39",
      "r6-40",
      "r6-41",
      "r6-47"
    ]
  },
  {
    "name": "Reihen, Funktionenfolgen und Potenzreihen",
    "ids": [
      "r7-2",
      "r7-6",
      "r7-8",
      "r7-9",
      "r7-11",
      "r7-12",
      "r7-16",
      "r7-21",
      "r7-25",
      "r7-26",
      "r7-28",
      "r7-29",
      "r7-30",
      "r7-32",
      "r7-35",
      "r7-36",
      "r7-37",
      "r7-48",
      "r7-49",
      "r7-56",
      "r7-60",
      "r7-62",
      "r7-65",
      "r7-68",
      "r7-72",
      "r7-74",
      "r7-75",
      "r7-81",
      "r7-85",
      "r7-86",
      "r7-96",
      "r7-97"
    ]
  },
  {
    "name": "Differentialrechnung",
    "ids": [
      "diff",
      "regeln",
      "r8-6",
      "r8-8",
      "r8-11",
      "r8-14",
      "lokal",
      "extremum",
      "lokalfolge",
      "r8-25",
      "r8-26",
      "rolle",
      "mws",
      "konstanz",
      "monoton",
      "hinreichend",
      "konvdef",
      "sekante",
      "konvex",
      "konv2",
      "r8-44",
      "cauchy",
      "lhopital",
      "r8-59",
      "r8-60",
      "r8-61"
    ]
  },
  {
    "name": "Die Ableitung und das Riemann-Integral",
    "ids": [
      "r9-2",
      "r9-3",
      "r9-4",
      "r9-5",
      "r9-11",
      "r9-33",
      "r9-35",
      "r9-46",
      "r9-47",
      "r9-56",
      "r9-67"
    ]
  }
];
function vicinity(G,id){const n=G.byId[id];return {above:G.neighbors(id,"folgen"),below:n.proof.slice(),terms:n.defs.slice()};}
function search(G,q){const s=q.trim().toLocaleLowerCase("de-CH");return s?G.nodes.filter(n=>(n.title+" "+(n.sourceTitle||"")+" "+n.ref).toLocaleLowerCase("de-CH").includes(s)):[];}
function parseHash(G,hash){const [id,v]=hash.replace(/^#/,"").split("/");return {id:G.byId[id]?id:"mws",view:v==="graph"?"graph":"read"};}
function hashFor(id,view){return "#"+id+(view==="graph"?"/graph":"");}
function references(G,id){const d=data[id]||{};const used=new Set((d.steps||[]).flatMap(s=>s[3].map(a=>a[0])));return G.byId[id].proof.filter(x=>!used.has(x));}
return {data,chapters,vicinity,search,parseHash,hashFor,references};
});