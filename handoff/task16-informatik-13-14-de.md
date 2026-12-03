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

### Aufgabe 3: Gemeinsamen Zustand mit Referenzzählung implementieren · 11 Punkte

Implementiere class SharedValue. Jedes Objekt hat einen privaten Zeiger auf einen State mit int-Wert und unsigned-Besitzeranzahl. Konstruktion erzeugt einen Zustand mit Anzahl 1; Kopierkonstruktion und Zuweisung teilen den Zustand (keine tiefe Kopie); der Destruktor gibt ihn frei und löscht ihn genau beim letzten Besitzer. Stelle get() const und set(int) bereit. Behandle Selbstzuweisung und Zuweisung zwischen Objekten, die bereits teilen. Allokationen gelingen und die Anzahlen laufen nicht über. Verfolge Werte und Besitzeranzahlen nach SharedValue a(3); SharedValue b=a; SharedValue c(9); c=b; b.set(7); a=c; und erkläre die Zerstörung.

**Lösung (11 Punkte)**

Rahmen: Jedes lebende Objekt trägt genau eins zur Anzahl seines Zustands bei; erhöhe den neuen Zustand vor dem Freigeben des alten.

```cpp
class SharedValue {
  struct State { int value; unsigned owners; };
  State* p;
  void release() {
    if (--p->owners==0) delete p;
  }
public:
  SharedValue(int v):p(new State{v,1}) {}
  SharedValue(const SharedValue& rhs):p(rhs.p) {
    ++p->owners;
  }
  ~SharedValue() { release(); }
  SharedValue& operator=(const SharedValue& rhs) {
    State* next=rhs.p;
    ++next->owners;
    release();
    p=next;
    return *this;
  }
  int get() const { return p->value; }
  void set(int v) { p->value=v; }
};
```

Konstruktor und Kopierkonstruktor erzeugen bzw. erhöhen die Besitzeranzahl. release verringert einmal und löscht nur bei null. Die Zuweisung erhöht zuerst die Anzahl von rhs und gibt dann den eigenen Zustand frei; auch bei gleichen Zeigern bleibt der Zustand lebendig. Rückgabe *this erlaubt Verkettung. Anfangs teilen a und b Wert 3 mit Anzahl 2; c besitzt 9 mit Anzahl 1. c=b löscht den Zustand mit 9 und ergibt Anzahl 3. b.set(7) ändert den gemeinsamen Wert; a=c lässt Anzahl 3. Alle drei get() liefern 7. Bei Zerstörung folgen Anzahlen 2,1,0, dann wird der letzte Zustand genau einmal gelöscht. (2 Punkte Konstruktion/Kopie; 3 Freigabe/Destruktor; 3 Zuweisung; 1 Zugriff; 2 Verfolgung/Invariante.)

StudyHub-Aufgabe, verwandt mit Informatik Sommer 2019, Aufgabe 8.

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

### Aufgabe 3: In ein wachsendes dynamisches Array einfügen · 11 Punkte

Eine Klasse Buffer besitzt ein mit new int[cap] allokiertes Array int* data, mit std::size_t len,cap und 0<=len<=cap, 1<=cap<=1000000. Implementiere die Methode void insert(std::size_t pos,int value). PRE: pos<=len, len<1000000. POST: Füge value an pos ein, verschiebe den alten Suffix nach rechts, erhalte alle übrigen Werte und erhöhe len um eins. Bei vollem Array verdopple cap vor dem Einfügen; sonst keine Allokation. Allokation gelingt. Verwende delete[] korrekt. Erkläre, wie das Überschreiben ungelesener Elemente vermieden wird, und verfolge ausgehend von Kapazität 3 und Werten [2,4,6]: insert(1,9), dann insert(4,8).

**Lösung (11 Punkte)**

Rahmen: Stelle zuerst einen freien Platz sicher; verschiebe den belegten Suffix von rechts nach links, bevor du den neuen Wert schreibst.

```cpp
void Buffer::insert(std::size_t pos,int value) {
  if (len==cap) {
    std::size_t nextCap=2*cap;
    int* next=new int[nextCap];
    for (std::size_t i=0;i<len;++i)
      next[i]=data[i];
    delete[] data;
    data=next;
    cap=nextCap;
  }
  for (std::size_t i=len;i>pos;--i)
    data[i]=data[i-1];
  data[pos]=value;
  ++len;
}
```

Bei vollem Array 2*cap Plätze allokieren, die len alten Elemente kopieren, das alte Array mit delete[] freigeben und data sowie cap aktualisieren. Da len<1000000, ist die Verdopplung bei vollem Array auf üblichen 32- oder 64-Bit-Plattformen sicher für std::size_t. Beim Verschieben wird data[i-1] gelesen, bevor ein späterer Schritt es überschreiben kann; i startet bei len<cap und endet oberhalb pos. Bei pos=len erfolgt keine Verschiebung. Schließlich value schreiben und len erhöhen. Die erste Einfügung ergibt [2,9,4,6], cap=6, len=4. Die zweite hängt 8 an: [2,9,4,6,8], cap=6, len=5. (3 Punkte Wachstum/Kopie; 2 Besitz/Kapazität; 3 sichere Verschiebung; 1 Länge/Wert; 2 Begründung/Verfolgung.)

StudyHub-Aufgabe, verwandt mit Informatik Winter 2018/19, Aufgabe 6.

