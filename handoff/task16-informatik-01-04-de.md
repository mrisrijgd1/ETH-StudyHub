# Task 16: German wording for Okta — Informatik 01–04

German pages remain with Okta. Insert in the same order at the end of the lesson exercises, without touching the counted score. Original StudyHub wording; no official exam text or unverified citation. Code shared verbatim. Heading: **Klausuraufgaben (optional)**. Unabhängige klausurähnliche Aufgaben, von StudyHub erstellt. Diese Punkte zählen weder zur Lektionwertung noch zum Abschluss. Löse jede Aufgabe ohne Hilfe, bevor du die Lösung öffnest.

## Lektion 1

### Aufgabe 1: Überschriebene Werte verfolgen · 4 Punkte

Gib die Endwerte von a, b und c sowie die genaue Ausgabe an. Begründe, warum die beiden Zuweisungen an a nicht vertauschbar sind.

```cpp
int a = 4, b = 7, c = a + b;
a = b - a;
b = c - b;
a = a + b;
std::cout << c << ":" << a - b;
```

**Lösung (4 Punkte)**

Rahmen: Verfolge jede Anweisung mit den aktuellen, nicht den ursprünglichen Werten.

Zunächst ist c=11. Nach der ersten Zuweisung ist a=3, dann b=4, schließlich a=7. Die Ausgabe ist 11:3. Beim Vertauschen der beiden Zuweisungen an a ändert sich der zuerst gelesene Wert und damit der Endwert von a. (Je 1 Punkt für a, b, c; 1 für Ausgabe und Begründung.)

Von StudyHub erstellt.

### Aufgabe 2: Auswertung mit begrenzten Rechenoperationen · 6 Punkte

Lies ganze Zahlen x und y in [-20,20] ein. Gib 3(x+y)^2 - 2(x-y)^2 mit höchstens zwei Multiplikationen aus, ohne Schleifen und ohne Funktionsaufrufe außer Ein-/Ausgabe. Gib ein vollständiges Programm an.

**Lösung (6 Punkte)**

Rahmen: Eingabe x,y; Ausgabe des gegebenen Polynoms mit zwei Multiplikationen.

```cpp
#include <iostream>
int main() {
  int x, y;
  std::cin >> x >> y;
  int p = x + y, q = x - y;
  int u = p * p, v = q * q;
  std::cout << u + u + u - v - v;
}
```

Quadriere jede Summe einmal. Die Faktoren 3 und 2 werden durch wiederholtes Addieren gebildet. Alle Zwischenwerte passen in int; für x=2,y=-1 ergibt sich -15. (2 Punkte für beide Quadrate; 2 für Rechnung; 2 für vollständige Ein-/Ausgabe und Einhalten der Grenze.)

Von StudyHub erstellt.

## Lektion 2

### Aufgabe 1: Typ, Wert und Seiteneffekte · 6 Punkte

Beginne für jeden Ausdruck unabhängig mit int a=5, b=-8. Gib Typ, Wert und Endwert von a an. Gehe von einem üblichen 32-Bit-int aus; keine Auswertung ist undefiniert.

```cpp
(b % 3) + 0.5
a > 3 && ++a == 6
a < 3 && ++a == 6
(b / 3) == -2
```

**Lösung (6 Punkte)**

Rahmen: Wende Vorrangregeln, Ganzzahlarithmetik, Konversionen und Kurzschlussauswertung an.

(1) double, -1,5, a=5: -8%3=-2. (2) bool, true, a=6: rechte Seite wird ausgewertet. (3) bool, false, a=5: rechte Seite wird nicht ausgewertet. (4) bool, true, a=5: Ganzzahldivision rundet gegen null. (Je 1,5 Punkte pro vollständiger Zeile.)

Von StudyHub erstellt.

### Aufgabe 2: Eine boolesche Zulassungsregel · 6 Punkte

Die ganzen Zahlen age, tickets und ban beschreiben einen Besucher; ban ist 0 oder 1. Zulassung genau dann, wenn ban gleich 0 ist und entweder age mindestens 18 mit mindestens einem Ticket oder age mindestens 12 mit mindestens zwei Tickets ist. Schreibe einen einzigen bool-Ausdruck, ohne if oder den bedingten Operator. Begründe, ob ein 17-Jähriger mit zwei Tickets und ban=1 zugelassen wird.

**Lösung (6 Punkte)**

Rahmen: Formuliere das genaue boolesche Prädikat; die Sperrbedingung gilt für beide Alternativen.

```cpp
bool admit = ban == 0 &&
    ((age >= 18 && tickets >= 1) ||
     (age >= 12 && tickets >= 2));
```

Der Besucher wird nicht zugelassen: Der linke Operand von && ist false. Alter 12/Tickets 2/Sperre 0 und Alter 18/Tickets 1/Sperre 0 werden zugelassen. (Je 2 Punkte für die beiden Alternativen und die globale Sperrbedingung.)

Von StudyHub erstellt.

## Lektion 3

### Aufgabe 1: Verschachtelte Schleifen verfolgen · 5 Punkte

Gib die genaue Ausgabe und den Endwert von s an. Wie oft wird die Anweisung s += j ausgeführt?

```cpp
int s = 0;
for (int i = 1; i <= 4; ++i) {
  for (int j = i; j <= 4; ++j) {
    if ((i + j) % 3 == 0) continue;
    s += j;
    if (s > 10) break;
  }
  std::cout << s << " ";
}
```

**Lösung (5 Punkte)**

Rahmen: continue überspringt die aktuelle innere Iteration; break beendet nur die innere Schleife.

i=1 addiert 1,3,4 (s=8); i=2 addiert 2,3 (s=13) und bricht ab; i=3 überspringt 3 und addiert 4 (s=17); i=4 addiert 4 (s=21). Ausgabe: 8 13 17 21 mit abschließendem Leerzeichen. Sieben Additionen. (4 Punkte für Ausgaben, 1 für Anzahl.)

Von StudyHub erstellt.

### Aufgabe 2: Teiler in einem Intervall zählen · 7 Punkte

Gegeben ist 1 <= n <= 100000. Gib die Anzahl der positiven Teiler von n echt zwischen 1 und n aus, ohne mehr als floor(sqrt(n)) Teilkandidaten zu prüfen. Verwende nur Ganzzahlarithmetik.

**Lösung (7 Punkte)**

Rahmen: Jeder Teiler d gehört zum Paar mit n/d; 1 und n ausschließen und eine Quadratwurzel nur einmal zählen.

```cpp
#include <iostream>
int main() {
  int n;
  std::cin >> n;
  int count = 0;
  for (int d = 2; d <= n / d; ++d)
    if (n % d == 0)
      count += d == n / d ? 1 : 2;
  std::cout << count;
}
```

Beginne bei d=2; d<=n/d genügt. Ein Paar liefert zwei Teiler, außer d==n/d. n=1,2,13 liefern 0; n=36 liefert 7. Die Schranke vermeidet auch d*d. (2 Punkte Schleifenschranke; 2 Teilbarkeit/Paar; 2 Quadratfall; 1 Randfälle.)

Von StudyHub erstellt.

## Lektion 4

### Aufgabe 1: Verträge und Aufrufverfolgung · 5 Punkte

Gib die schwächste ganzzahlige Vorbedingung an, damit f ohne Division durch null terminiert; alle Zwischenwerte passen in int. Gib dann x und den Rückgabewert nach dem gezeigten Aufruf an.

```cpp
int f(int n) {
  int d = n - 2;
  return 12 / d;
}
// in main:
int x = 5;
int y = f(x);
```

**Lösung (5 Punkte)**

Rahmen: Bestimme, wann der Divisor ungleich null ist, und verfolge dann den Wertparameter.

PRE: n!=2 unter der gegebenen Darstellbarkeitsannahme. Es gibt weder Schleife noch Rekursion. Für x=5 ist das lokale d=3 und y=4, während x=5 bleibt, weil n ein Wertparameter ist. (2 Punkte PRE; 1 Terminierung; 2 Verfolgung.)

Von StudyHub erstellt.

### Aufgabe 2: Kleinste Potenz oberhalb einer Schwelle · 7 Punkte

Schreibe int exponent(int b, int n). PRE: 2<=b<=10 und 1<=n<=1000000. POST: Liefere das kleinste nichtnegative k mit b^k>=n. Verwende weder Gleitkommazahlen noch pow. Begründe Terminierung und Minimalität.

**Lösung (7 Punkte)**

Rahmen: Halte p=b^k aufrecht und stoppe beim ersten p>=n.

```cpp
int exponent(int b, int n) {
  int p = 1, k = 0;
  while (p < n) {
    p *= b;
    ++k;
  }
  return k;
}
```

p beginnt bei 1; in jedem Durchlauf wird mit b>=2 multipliziert und k erhöht. Am Ende gilt p>=n; falls k>0, war die vorherige Potenz kleiner als n. Die letzte Multiplikation ergibt höchstens 9.999.990 und passt in einen 32-Bit-int. n=1 liefert 0; b=3,n=28 liefert 4. (3 Punkte Invariante/Schleife; 2 Minimalität; 1 Terminierung; 1 Randfälle.)

Von StudyHub erstellt.
