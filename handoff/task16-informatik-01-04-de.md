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

### Aufgabe 3: Drei Programme verfolgen und eine Zuweisung korrigieren · 10 Punkte

Jedes Fragment beginnt unabhängig mit int x=6, y=2, z=9. Gib die genaue Ausgabe und alle Endwerte für A, B und C an. Korrigiere D mit einem zusätzlichen int, sodass x und y ihre Werte tauschen und z unverändert bleibt. Erkläre den ursprünglichen Fehler.

```cpp
// A
z = x - y;
x = y + z;
y = x - z;
std::cout << x << "," << y << "," << z;
// B
z = z - x;
x = z + y;
y = x + z;
std::cout << z << ":" << y;
// C
x = x + y;
y = x - y;
x = x - y;
std::cout << x << y;
// D
x = y;
y = x;
```

**Lösung (10 Punkte)**

Rahmen: Werte jede Anweisung mit dem unmittelbar vorherigen Zustand aus; sichere einen Wert vor dem Überschreiben.

```cpp
int saved = x;
x = y;
y = saved;
```

A: (x,y,z)=(6,2,4), Ausgabe 6,2,4. B: (5,8,3), Ausgabe 3:8. C: (2,6,9), Ausgabe 26. D verliert beim ersten Schritt den alten Wert x=6, sodass beide 2 werden. Sichere zuerst x, weise x den Wert von y und y den gesicherten Wert zu. (Je 2 Punkte für Zustand/Ausgabe A–C, 3 Korrektur, 1 Erklärung.)

StudyHub-Aufgabe, verwandt mit IFMP August 2017, Aufgabe 4.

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

### Aufgabe 3: Sechs Ausdrücke unter Klausurbedingungen · 9 Punkte

Für jeden Ausdruck unabhängig gelte int a=-9, b=4; unsigned int u=6; double d=2.5; bool t=false. Gib den genauen C++-Typ und Wert an. Gehe von 32-Bit-int und unsigned int sowie IEEE-754-double aus. Kein Ausdruck hat undefiniertes Verhalten.

```cpp
(a / b) * b + a % b
u + a
d + b / 3
!t && a < -b
(a < b) + (d > b)
u - 8u
```

**Lösung (9 Punkte)**

Rahmen: Bestimme Operandentypen und Konversionen vor der Auswertung jedes Ausdrucks.

(a) int, -9: Division ergibt -2, Rest -1. (b) unsigned int, 4294967293: -9 wird modulo 2^32 konvertiert, dann Addition von 6 modulo 2^32. (c) double, 3,5: b/3 ist ganzzahlig 1. (d) bool, true: !t und -9<-4. (e) int, 1: beide bool werden zu int konvertiert (1+0). (f) unsigned int, 4294967294: Subtraktion modulo 2^32. (Je 0,5 Punkte Typ, 1 Punkt Wert.)

StudyHub-Aufgabe, verwandt mit IFMP Januar 2017, Aufgabe 1.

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

### Aufgabe 3: Schleifenausgabe und Terminierung · 10 Punkte

Gib für A und B die genaue Ausgabe und Anzahl ausgeführter Ausgabeanweisungen an. Entscheide für C, ob die Schleife terminiert. Falls nicht, gib den sich wiederholenden Zustand an und korrigiere genau einen Ausdruck, sodass 12, 6, 3, 1 in getrennten Zeilen ausgegeben werden und die Schleife terminiert. Alle Variablen sind int.

```cpp
// A
int s = 0;
for (int i=1; i<=5; ++i) {
  if (i%2==0) continue;
  s += i;
  std::cout << s << "\n";
}
// B
for (int i=2; i<=4; ++i) {
  int j=i;
  while (j>0) {
    std::cout << j << " ";
    j -= 2;
  }
}
// C
int n=12;
while (n>0) {
  std::cout << n << "\n";
  n = (n+1)/2;
}
```

**Lösung (10 Punkte)**

Rahmen: Verfolge Schleifenbedingung und Aktualisierungen; in C verhindert ein Fixpunkt die Terminierung.

A gibt 1, 4, 9 in getrennten Zeilen aus (3 Ausgaben). B gibt 2 3 1 4 2 mit abschließendem Leerzeichen aus (5 Ausgaben). C durchläuft 12,6,3,2,1, danach immer 1, da (1+1)/2=1. Ändere die Aktualisierung zu n=n/2: 12,6,3,1,0; bei null ist die Bedingung falsch. (3 Punkte A, 3 B, 2 Fixpunkt, 2 Korrektur.)

StudyHub-Aufgabe, verwandt mit IFMP Januar 2017, Aufgabe 2.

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

### Aufgabe 3: Ganzzahlige Funktionen spezifizieren und implementieren · 10 Punkte

Gib für f und g die schwächsten Vorbedingungen für definiertes, terminierendes Verhalten sowie genaue Nachbedingungen an; n liegt in 0..1000 und d in -1000..1000. Implementiere dann int multiples(int n,int d), das die Anzahl positiver Vielfacher von d bis einschließlich n liefert, mit PRE 0<=n<=1000, 1<=d<=1000. Verwende in multiples keine Division und begründe das Ergebnis.

```cpp
int f(int n,int d) {
  return n - (n/d)*d;
}
int g(int n,int d) {
  int k=0;
  while (n>=d) {
    n-=d;
    ++k;
  }
  return k;
}
```

**Lösung (10 Punkte)**

Rahmen: Ein Vertrag beschreibt die ganze Funktion, nicht nur Beispielaufrufe; jede gültige Schleifeniteration muss Fortschritt erzielen.

```cpp
int multiples(int n,int d) {
  int k=0;
  for (int x=d; x<=n; x+=d) ++k;
  return k;
}
```

Für f PRE d!=0; POST Rest von n modulo d, nichtnegativ und kleiner als |d|. Für g PRE d>0; POST floor(n/d). Bei d<=0 wird die Bedingung nie falsch; schließlich kann ein Überlauf auftreten. multiples zählt d,2d,...; der erste ausgeschlossene Wert übersteigt n, alle vorherigen werden einmal gezählt. Werte bleiben höchstens 2000. (2 Punkte f; 3 g; 3 Implementierung; 2 Beweis/Grenzen.)

StudyHub-Aufgabe, verwandt mit IFMP Januar 2018, Aufgabe 4.

