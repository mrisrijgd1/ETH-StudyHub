# Task 16: German wording for Okta — Informatik 13–14

German pages remain with Okta. Insert after the counted exercises, without touching the counted score. Original StudyHub wording; no official exam text or unverified citation. Code shared verbatim. Heading: **Klausuraufgaben (optional)**. Unabhängige klausurähnliche Aufgaben, von StudyHub erstellt. Diese Punkte zählen weder zur Lektionwertung noch zum Abschluss. Löse jede Aufgabe ohne Hilfe, bevor du die Lösung öffnest.

## Lektion 13

### Aufgabe 1: Gemeinsamen Besitz verfolgen · 6 Punkte

Gib p.use_count() bei A, B und C sowie den Wert von *q bei C an. Wann wird der verwaltete int zerstört? Die Allokation sei erfolgreich.

```cpp
std::shared_ptr<int> p(new int(4));
std::shared_ptr<int> q = p;
// A
{
  std::shared_ptr<int> r = q;
  *r += 3;
  // B
}
// C
p.reset();
q.reset();
```

**Lösung (6 Punkte)**

**Rahmen:** Zähle besitzende shared_ptr-Instanzen, nicht Zeigervariablennamen oder Ganzzahlwerte.

A=2, B=3, C=2. Bei C gilt *q=7; derselbe int wurde über r verändert. Beim Verlassen des Blocks wird r zerstört, aber zwei Besitzer bleiben; p.reset lässt einen übrig, q.reset entfernt den letzten Besitzer und zerstört den int. (3 Punkte Anzahlen; 1 Wert; 2 Lebensdauer.)

Von StudyHub erstellt.

### Aufgabe 2: Tiefe Zuweisung mit Selbstzuweisung · 8 Punkte

Eine Klasse Box besitzt genau einen dynamisch allozierten int über ihren privaten int* p. Konstruktor und Destruktor erfüllen diese Invariante bereits; der Kopierkonstruktor erstellt eine tiefe Kopie. Implementiere Box& operator=(const Box& rhs) innerhalb der Klasse, sodass Zuweisung den Wert in unabhängigen Speicher kopiert, verkettete Zuweisungen und Selbstzuweisung unterstützt und bei einer Ausnahme durch new den ursprünglichen Wert erhält. Begründe die Lebensdauer jeder Allokation.

**Lösung (8 Punkte)**

**Rahmen:** Erzeuge den Ersatz vor der Freigabe der bisherigen eigenen Allokation; gib das aktuelle Objekt per Referenz zurück.

```cpp
Box& operator=(const Box& rhs) {
  if (this == &rhs) return *this;
  int* replacement = new int(*rhs.p);
  delete p;
  p = replacement;
  return *this;
}
```

Bei Selbstzuweisung ändert sich nichts. Sonst kopiert new den Wert von rhs in neuen Speicher, bevor die alte Allokation freigegeben wird. Schlägt die Allokation fehl, hat sich kein Zustand geändert. rhs behält seine unabhängige Allokation; der spätere Destruktor gibt den Ersatz frei. Die Rückgabe von *this ermöglicht Verkettung. (2 Punkte Selbstzuweisung/Alias; 2 tiefe Kopie; 2 Freigabe/Reihenfolge; 2 Rückgabe und Ausnahmebegründung.)

Von StudyHub erstellt.

## Lektion 14

### Aufgabe 1: Wachstum und Kopieranzahl · 6 Punkte

Ein dynamisches Array beginnt mit Größe 0 und Kapazität 1. Vor dem Einfügen in ein volles Array verdopple die Kapazität und kopiere genau die vorhandenen Elemente in neuen Speicher. Zähle nur diese Umzugskopien, nicht die Schreibvorgänge für neue Elemente. Gib nach 19 Einfügungen die Endkapazität und die Gesamtzahl der Umzugskopien an. Begründe, warum n Einfügungen ab leer für jedes n>=1 weniger als 2n Umzugskopien erfordern.

**Lösung (6 Punkte)**

**Rahmen:** Wachstum geschieht bei Zweierpotenzen; summiere die alten vollen Kapazitäten, nicht die neuen.

Beim Wachstum werden 1+2+4+8+16=31 Elemente kopiert; Endkapazität 32. Für n=1 gibt es keine Kopien. Sonst sei c die Endkapazität; c/2<n und die geometrische Summe 1+2+...+c/2=c-1<2n. (2 Punkte Kapazität; 2 Summe; 2 allgemeine Schranke.)

Von StudyHub erstellt.

### Aufgabe 2: Duplikate in einem Zeigerbereich entfernen · 8 Punkte

Schreibe int* uniqueSorted(int* first, int* last). PRE: [first,last) ist ein gültiger monoton nicht abnehmender Bereich in einem einzigen lebenden int-Array, möglicherweise leer. POST: Verdichte die verschiedenen Werte aufsteigend in das Präfix, liefere das neue logische Ende und lasse den Rest unspezifiziert. Keine Allokation, Indizierung oder Bibliotheksalgorithmen; lineare Laufzeit. Begründe, warum kein Lesen oder Schreiben die Grenzen überschreitet.

**Lösung (8 Punkte)**

**Rahmen:** Das geschriebene Präfix enthält genau die verschiedenen Werte des verarbeiteten Präfixes; der Schreibzeiger überholt nie den Lesezeiger.

```cpp
int* uniqueSorted(int* first, int* last) {
  if (first == last) return first;
  int* out = first + 1;
  for (int* it = first + 1; it != last; ++it) {
    if (*it != *(out - 1)) {
      *out = *it;
      ++out;
    }
  }
  return out;
}
```

Ein leerer Bereich wird sofort zurückgegeben. Der erste Wert bleibt. Vergleiche bei jedem späteren Element mit dem zuletzt behaltenen Wert; kopiere nur bei einem Wechsel. Sortierung macht Duplikate benachbart. Bei jedem Schreiben gilt out<=it<last; out-1 bezeichnet einen bereits geschriebenen Wert und it wird bei last nie dereferenziert. Gib out zurück, möglicherweise gleich last. [1,1,3,3,4] wird Präfix [1,3,4] mit logischer Länge 3. (2 Punkte leer/initial; 3 Vergleich und Verdichtung; 2 Sicherheit/Invariante; 1 Rückgabe/Komplexität.)

Von StudyHub erstellt.
