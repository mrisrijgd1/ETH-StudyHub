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

### Aufgabe 3: Zwei sortierte Bestände vergleichen · 11 Punkte

Schreibe void compare(const std::vector<int>& a, const std::vector<int>& b, std::size_t& onlyA, std::size_t& onlyB, std::size_t& both). PRE: a,b sind nicht absteigend sortiert; die drei Ausgabereferenzen bezeichnen verschiedene Objekte. Ordne gleiche Einträge paarweise zu, auch Duplikate. Liefere über die Referenzen die Anzahlen der ungepaarten Einträge von a, ungepaarten Einträge von b und der Paare. Lineare Laufzeit, konstanter Zusatzspeicher; beide Vektoren bleiben unverändert. Begründe Korrektheit und berechne die Ausgaben für a=[1,1,3,5], b=[1,2,3,3].

**Lösung (11 Punkte)**

Rahmen: Die beiden Indizes teilen jeden Vektor in klassifizierte Präfixe und unbearbeitete Suffixe.

```cpp
void compare(const std::vector<int>& a,
             const std::vector<int>& b,
             std::size_t& onlyA,
             std::size_t& onlyB,
             std::size_t& both) {
  std::size_t i=0,j=0;
  onlyA=onlyB=both=0;
  while (i<a.size() && j<b.size()) {
    if (a[i]==b[j]) {
      ++both; ++i; ++j;
    } else if (a[i]<b[j]) {
      ++onlyA; ++i;
    } else {
      ++onlyB; ++j;
    }
  }
  onlyA += a.size()-i;
  onlyB += b.size()-j;
}
```

Sind die ersten unklassifizierten Einträge gleich, bilde ein Paar und erhöhe beide Indizes. Falls a[i]<b[j], kann kein späterer b-Eintrag zu a[i] passen; zähle ihn und erhöhe i; symmetrisch für b. Reste sind ungepaart. Jeder Durchlauf erhöht mindestens einen Index; daher O(a.size()+b.size()) Zeit und O(1) Zusatzspeicher. Das Beispiel liefert onlyA=2, onlyB=2, both=2. Leere Eingaben werden durch die Restzählung erfasst. (2 Punkte Initialisierung/Signatur; 4 Fälle; 2 Reste; 2 Beweis/Komplexität; 1 Beispiel.)

StudyHub-Aufgabe, verwandt mit Informatik Sommer 2019, Aufgabe 9.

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

### Aufgabe 3: Einen Text in einem Durchlauf umformen · 10 Punkte

Implementiere std::string mask(const std::string& s). Gehe von ASCII aus. Ersetze jeden maximalen nichtleeren Ziffernblock durch genau ein '#'; vertausche Groß- und Kleinschreibung; alle anderen Zeichen bleiben gleich. Verändere s nicht. Ein Durchlauf, keine Bibliotheksfunktionen zur Zeichenkonversion. Gib das Ergebnis für "Ab12-003z9" an und begründe die korrekte Behandlung aufeinanderfolgender Ziffern.

**Lösung (10 Punkte)**

Rahmen: Nach jedem bearbeiteten Zeichen entspricht die Ausgabe der Transformation des Präfixes; inRun gibt an, ob dieses mit einer Ziffer endet.

```cpp
std::string mask(const std::string& s) {
  std::string out;
  bool inRun=false;
  for (std::size_t i=0;i<s.size();++i) {
    char c=s[i];
    if (c>='0' && c<='9') {
      if (!inRun) out += '#';
      inRun=true;
    } else {
      inRun=false;
      if (c>='A' && c<='Z')
        out += char('a'+c-'A');
      else if (c>='a' && c<='z')
        out += char('A'+c-'a');
      else out += c;
    }
  }
  return out;
}
```

Eine Ziffer erzeugt nur dann eine Markierung, wenn das vorherige Zeichen keine Ziffer war. Ein anderes Zeichen setzt den Zustand zurück und wird mit dem ASCII-Abstand umgewandelt oder kopiert. Leere Zeichenketten bleiben leer. Das Beispiel ergibt aB#-#Z#. Jedes Eingabezeichen wird einmal untersucht; zusätzlich zum Ergebnis genügt O(1) Speicher. (3 Punkte Blockzustand; 3 Groß-/Kleinschreibung; 1 übrige Zeichen; 1 Beispiel; 2 Beweis/leerer Fall.)

StudyHub-Aufgabe, verwandt mit Informatik Sommer 2019, Aufgabe 6.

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

### Aufgabe 3: Rekursive Verträge und Aufrufzahlen herleiten · 10 Punkte

Für nichtnegatives n<=1000 berechne f(13), g(5) und die Anzahl der Aufrufe jeder Auswertung einschließlich der Basisfälle. Gib für beide Funktionen eine genaue Nachbedingung für alle erlaubten n an und beweise sie durch Induktion. Gib für g zusätzlich eine Formel für die Gesamtzahl der Aufrufe bei n>=1 an.

```cpp
int f(int n) {
  if (n==0) return 0;
  return n%2 + f(n/2);
}
int g(int n) {
  if (n<2) return n;
  return g(n/2) + g(n-n/2);
}
```

**Lösung (10 Punkte)**

Rahmen: Bei f wird das niederwertigste Binärbit entfernt; bei g sind beide positiven Teilargumente kleiner und ergeben zusammen n.

f(13)=3 (binär 1101); die Argumente 13,6,3,1,0 ergeben 5 Aufrufe. POST f zählt die gesetzten Bits von n; Basisfall 0, n%2 liefert das entfernte Bit. g(5)=5; mit starker Induktion gilt g(n)=n, da beide kleineren Argumente n ergeben, mit Basisfällen 0 und 1. Für n>=1 gilt T(n)=2n-1: T(1)=1; T(n)=1+2floor(n/2)-1+2(n-floor(n/2))-1=2n-1. Also 9 Aufrufe für g(5). Kleinere Argumente sichern Terminierung. (2 Punkte Ergebnisse/Aufrufzahlen; 3 f Vertrag/Beweis; 3 g Vertrag/Beweis; 2 Formel/Terminierung.)

StudyHub-Aufgabe, verwandt mit IFMP Januar 2017, Aufgabe 6.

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

### Aufgabe 3: Zahlensysteme und darstellbare Nachbarn · 10 Punkte

(a) Wandle hexadezimal 0x2D und binär 0b11010 in Dezimalzahlen und zur Basis 5 um. (b) Ein positives normalisiertes Binärformat hat vier signifikante Bits einschließlich der führenden 1, Exponenten -2..3, keine Subnormalzahlen. Entscheide, ob 11/8, 19/8 und 1/8 darstellbar sind. Gib die genaue normalisierte Form oder Begründung an. (c) Bestimme die unmittelbar benachbarten darstellbaren Zahlen zu 19/8, runde zur nächsten Zahl mit ties-to-even und gib den absoluten Fehler an.

**Lösung (10 Punkte)**

Rahmen: Wandle mit Stellenwerten um, normalisiere und beachte sowohl Präzision als auch Exponentengrenzen.

(a) 0x2D=45=140(Basis 5); 0b11010=26=101(Basis 5). (b) 11/8=1.011₂×2^0 ist exakt. 19/8=1.0011₂×2^1 benötigt fünf signifikante Bits, nicht exakt. 1/8=1.000₂×2^-3 hat einen zu kleinen Exponenten. (c) Nachbarn: 1.001₂×2^1=9/4 und 1.010₂×2^1=5/2. 19/8 ist der Mittelpunkt; der zweite Nachbar hat ein gerades letztes Bit, also wird 5/2 gewählt und der absolute Fehler ist 1/8. (4 Punkte Umwandlungen; 3 Darstellbarkeit; 3 Nachbarn/Rundung/Fehler.)

StudyHub-Aufgabe, verwandt mit Informatik Winter 2018/19, Aufgabe 3.

