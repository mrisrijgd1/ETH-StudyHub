# Task 16: German wording for Okta — Informatik 05–08

German pages remain with Okta. Insert after the counted exercises, without touching the counted score. Original StudyHub wording; no official exam text or unverified citation. Code shared verbatim. Heading: **Klausuraufgaben (optional)**. Unabhängige klausurähnliche Aufgaben, von StudyHub erstellt. Diese Punkte zählen weder zur Lektionwertung noch zum Abschluss. Löse jede Aufgabe ohne Hilfe, bevor du die Lösung öffnest.

## Lektion 5

### Aufgabe 1: Aliasing und Kopien · 6 Punkte

Gib den endgültigen Vektor v und den Wert k an. Begründe, welche Änderungen für den Aufrufer sichtbar sind.

```cpp
void change(std::vector<int>& a,
            std::vector<int> b, int& x) {
  b[0] += x;
  a[1] = b[0];
  x = a[0] - a[1];
}
// in main:
std::vector<int> v{3, 5, 7};
int k = 2;
change(v, v, k);
```

**Lösung (6 Punkte)**

**Rahmen:** Verfolge die unabhängige Kopie b sowie die Aliase a und x.

b wird [5,5,7], dann wird a[1] zu 5 und x zu -2. Also v=[3,5,7], k=-2. Das erste Element von v bleibt unverändert, weil b als Wertparameter übergeben wird. (2 Punkte b; 2 v; 2 k und Begründung.)

Von StudyHub erstellt.

### Aufgabe 2: Stabile Verdichtung per Referenz · 7 Punkte

Schreibe void compact(std::vector<int>& v), die alle Nullen aus v entfernt, die Reihenfolge der übrigen Einträge erhält und konstanten Zusatzspeicher sowie lineare Laufzeit benötigt. Verwende weder erase in einer Schleife noch einen zweiten Vektor. Begründe die Korrektheit auch für den leeren Vektor.

**Lösung (7 Punkte)**

**Rahmen:** Das Präfix vor w enthält genau die bisher gesehenen Nichtnull-Elemente in ihrer Reihenfolge.

```cpp
void compact(std::vector<int>& v) {
  std::size_t w = 0;
  for (std::size_t r = 0; r < v.size(); ++r)
    if (v[r] != 0) v[w++] = v[r];
  v.resize(w);
}
```

Jedes beibehaltene Element wird einmal nach w<=r kopiert; ungelesene Elemente werden nie überschrieben. Das Verkleinern entfernt das ungenutzte Suffix. Leere und reine Nullvektoren werden leer; [0,4,0,-2,4] wird [4,-2,4]. (2 Punkte Invariante/Reihenfolge; 2 Schreibindex; 1 Verkleinern; 2 Komplexität und Randfälle.)

Von StudyHub erstellt.

## Lektion 6

### Aufgabe 1: Textveränderung verfolgen · 5 Punkte

Gehe von ASCII aus. Gib die genaue endgültige Zeichenkette s und die Anzahl der Zuweisungen an ihre Zeichen an. Begründe den Übergang von z zu a.

```cpp
std::string s = "az-Bxy";
for (std::size_t i = 0; i < s.size(); ++i) {
  char c = s[i];
  if (c >= 'a' && c <= 'z')
    s[i] = 'a' + (c - 'a' + 3) % 26;
}
```

**Lösung (5 Punkte)**

**Rahmen:** Nur ASCII-Kleinbuchstaben gelangen zur Zuweisung; verwende Abstände modulo 26.

a→d, z→c, x→a, y→b; '-' und 'B' bleiben unverändert. Ergebnis: dc-Bab. Vier Zuweisungen. Der Abstand für z ist 25; (25+3)%26=2, also c. (3 Punkte Zeichenkette; 1 Anzahl; 1 Umlauf.)

Von StudyHub erstellt.

### Aufgabe 2: Längster Lauf eines Zeichens · 7 Punkte

Schreibe std::size_t longest(const std::string& s, char target). Liefere die Länge des längsten zusammenhängenden Laufs von target in s (0, falls es nicht vorkommt). Behandle jedes Byte als Zeichen; keine Speicherallokation, keine verschachtelten Schleifen. Begründe die Invariante.

**Lösung (7 Punkte)**

**Rahmen:** run ist die Länge des target-Suffixes des verarbeiteten Präfixes; best ist dessen maximale Lauflänge.

```cpp
std::size_t longest(const std::string& s,
                    char target) {
  std::size_t run = 0, best = 0;
  for (std::size_t i = 0; i < s.size(); ++i) {
    if (s[i] == target) ++run;
    else run = 0;
    if (run > best) best = run;
  }
  return best;
}
```

Bei einer Abweichung setze run zurück; sonst verlängere ihn und aktualisiere best. Leere Eingabe und fehlendes target liefern 0. Für 'aabaaacaa' und target 'a' ergibt sich 3. Laufzeit O(s.size()), konstanter Speicher. (2 Punkte Lauf; 2 Maximum; 2 Randfälle/Invariante; 1 Komplexität.)

Von StudyHub erstellt.

## Lektion 7

### Aufgabe 1: Rekursives Ergebnis und Aufrufzahl · 6 Punkte

Bestimme f(5) und die gesamte Anzahl von Aufrufen von f einschließlich des ersten Aufrufs und aller Basisfälle. Begründe, warum jeder Aufruf terminiert.

```cpp
int f(int n) {
  if (n <= 1) return n + 1;
  return f(n - 1) + 2 * f(n - 2);
}
```

**Lösung (6 Punkte)**

**Rahmen:** Verfolge Werte und Aufrufzahlen getrennt; jeder Nichtbasisaufruf macht zwei kleinere Aufrufe.

Werte für n=0..5: 1,2,4,8,16,32. Aufrufzahlen: 1,1,3,5,9,15. Also f(5)=32 bei 15 Aufrufen. Beide Argumente werden kleiner und bleiben bis zum Basisfall nichtnegativ. (2 Punkte Wert; 3 Aufrufzahl; 1 Terminierung.)

Von StudyHub erstellt.

### Aufgabe 2: Rekursive Ziffernordnung · 7 Punkte

Schreibe bool ordered(unsigned int n), die genau dann true liefert, wenn die Dezimalziffern von n von links nach rechts monoton nicht abnehmen (z.B. 1129 ja, 120 nein). Behandle 0 als eine Ziffer. Verwende Rekursion, keine Schleifen oder Zeichenketten. Beweise Terminierung und Korrektheit.

**Lösung (7 Punkte)**

**Rahmen:** Eine einstellige Zahl ist geordnet; eine längere Zahl ist genau dann geordnet, wenn ihr Präfix und das letzte benachbarte Ziffernpaar geordnet sind.

```cpp
bool ordered(unsigned int n) {
  if (n < 10) return true;
  return (n / 10) % 10 <= n % 10
      && ordered(n / 10);
}
```

Für n>=10 ist n/10 echt kleiner. Dessen letzte Ziffer muss <= n%10 sein; die Rekursion prüft alle früheren benachbarten Paare. Per Induktion ist das Ergebnis äquivalent zum Vertrag. 0, 9, 111, 129 bestehen; 120, 21 nicht. (2 Punkte Basis; 2 Paarprüfung; 2 Rekursionsschritt/Beweis; 1 Randfälle.)

Von StudyHub erstellt.

## Lektion 8

### Aufgabe 1: Rundung in einem kleinen Binärformat · 6 Punkte

Ein normalisiertes positives Binärformat hat genau drei signifikante Bits (einschließlich der führenden 1) und einen unbeschränkten Exponenten. Runde 13/8 und 15/8 auf den nächsten darstellbaren Wert, bei Gleichstand zur geraden letzten behaltenen Mantissenstelle. Gib jeweils den genauen absoluten Fehler an. Welcher der Brüche 1/5 und 5/16 hat eine endliche Binärdarstellung? Begründe.

**Lösung (6 Punkte)**

**Rahmen:** Bestimme die benachbarten darstellbaren Werte; ein gekürzter Bruch endet zur Basis 2 genau dann, wenn sein Nenner eine Zweierpotenz ist.

13/8=1.101₂ liegt mittig zwischen 1.10₂ und 1.11₂; wähle 1.10₂=3/2. 15/8=1.111₂ liegt mittig zwischen 1.11₂ und 1.00₂×2; wähle 2. Beide Fehler sind 1/8. Nur 5/16 endet (0.0101₂). (Je 2 Punkte Rundung/Fehler; 2 Endlichkeit.)

Von StudyHub erstellt.

### Aufgabe 2: Basisumwandlung mit Ziffernprüfung · 7 Punkte

Schreibe int parseOctal(unsigned int digits). Interpretiere die Dezimalziffern von digits als Oktalzahl und liefere ihren Wert; bei einer Ziffer 8 oder 9 liefere -1. PRE: digits<=7777777. Verwende nur Ganzzahlarithmetik und keine Zeichenketten. Begründe, warum alle Ziffern geprüft werden.

**Lösung (7 Punkte)**

**Rahmen:** Extrahiere pro Durchlauf eine Dezimalziffer; setze sie an die entsprechende Achterpotenz.

```cpp
int parseOctal(unsigned int digits) {
  int value = 0, place = 1;
  while (digits != 0) {
    int d = digits % 10;
    if (d >= 8) return -1;
    value += d * place;
    place *= 8;
    digits /= 10;
  }
  return value;
}
```

Jeder Durchlauf verbraucht die letzte Dezimalziffer und erhöht ihr oktales Gewicht. Eine ungültige Ziffer macht die ganze Darstellung ungültig. 0→0, 127→87, 708→-1. Höchstens sieben Ziffern; alle Zwischenwerte passen in einen 32-Bit-int. (2 Punkte Extraktion; 2 Prüfung; 2 Gewichte; 1 Randfall.)

Von StudyHub erstellt.
