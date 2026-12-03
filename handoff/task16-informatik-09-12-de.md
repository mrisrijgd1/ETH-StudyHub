# Task 16: German wording for Okta — Informatik 09–12

German pages remain with Okta. Insert after the counted exercises, without touching the counted score. Original StudyHub wording; no official exam text or unverified citation. Code shared verbatim. Heading: **Klausuraufgaben (optional)**. Unabhängige klausurähnliche Aufgaben, von StudyHub erstellt. Diese Punkte zählen weder zur Lektionwertung noch zum Abschluss. Löse jede Aufgabe ohne Hilfe, bevor du die Lösung öffnest.

## Lektion 9

### Aufgabe 1: Überladungsauflösung und Kopien · 6 Punkte

Gib die Endwerte von a.x, a.y, b.x, b.y und t an. Begründe, welche Überladung bei jedem Aufruf ausgewählt wird und warum.

```cpp
struct Pair { int x, y; };
int shift(Pair& p, int d) {
  p.x += d;
  return p.x;
}
Pair shift(Pair p) {
  p.y += p.x;
  return p;
}
// in main:
Pair a{2, 5};
Pair b = shift(a);
int t = shift(a, b.y);
```

**Lösung (6 Punkte)**

**Rahmen:** Unterscheide die einparametrige Wertüberladung von der zweiparametrigen Referenzüberladung.

shift(a) kopiert a und liefert {2,7}, also b={2,7}. shift(a,b.y) wählt die Funktion mit zwei Parametern und ändert a.x zu 9; a.y bleibt 5 und t=9. (2 Punkte Überladungen; 2 b; 2 a und t.)

Von StudyHub erstellt.

### Aufgabe 2: Eine lexikographische Ordnung · 7 Punkte

Gegeben sei struct Stamp { int day, minute; }; definiere operator< für zwei Stamps. Ordne zuerst nach day und bei gleichem day nach minute. Kein Operand darf geändert oder kopiert werden. Begründe Irreflexivität und Transitivität.

**Lösung (7 Punkte)**

**Rahmen:** Vergleiche zuerst day; nur bei Gleichheit entscheidet minute. Verwende konstante Referenzparameter.

```cpp
bool operator<(const Stamp& a,
               const Stamp& b) {
  return a.day < b.day ||
    (a.day == b.day && a.minute < b.minute);
}
```

Weder der strikte Tagesvergleich noch der Minutenvergleich ist für denselben Zeitstempel wahr. Aus a<b und b<c folgen nicht abnehmende Tage; ist mindestens ein Tagesvergleich strikt, gilt a.day<c.day. Sonst sind alle Tage gleich und a.minute<b.minute<c.minute. (3 Punkte Vergleich; 2 Signatur; 2 Beweis.)

Von StudyHub erstellt.

## Lektion 10

### Aufgabe 1: Zugriff auf konstante Objekte · 6 Punkte

Gib für jede Zeile A–D unabhängig von den anderen nach den gezeigten Deklarationen an, ob sie kompiliert. Falls ja, gib ggf. den x zugewiesenen Wert an. Begründe jede Ablehnung.

```cpp
class Counter {
  int n;
public:
  Counter(int k) : n(k) {}
  int get() const { return n; }
  void add(int k) { n += k; }
};
// in main:
Counter a(4);
const Counter b(7);
// A: int x = b.get();
// B: b.add(2);
// C: int x = a.n;
// D: a.add(b.get()); int x = a.get();
```

**Lösung (6 Punkte)**

**Rahmen:** Prüfe Zugriffsrechte, const-Qualifikation und danach den Wert jedes gültigen Aufrufs.

A kompiliert, x=7. B scheitert: nicht-konstante Memberfunktion auf konstantem Objekt. C scheitert: n ist private. D kompiliert, x=11. (Je 1,5 Punkte pro Zeile mit Begründung/Wert.)

Von StudyHub erstellt.

### Aufgabe 2: Eine Klasse mit erhaltener Invariante · 8 Punkte

Definiere eine Klasse Wallet. Der Konstruktor erhält int initial in [0,1000]. Öffentliche Operationen: int balance() const; bool spend(int amount) (PRE: amount>0, liefert false ohne Zustandsänderung, falls amount das Guthaben übersteigt); bool credit(int amount) (PRE: amount>0, liefert false unverändert, falls das neue Guthaben 1000 überstiege). Speichere nur einen privaten int. Begründe, warum alle Aufrufe mit erfüllter PRE 0<=balance<=1000 erhalten, auch bei sehr großen positiven int-Beträgen.

**Lösung (8 Punkte)**

**Rahmen:** Der Konstruktor stellt die Invariante her; beide verändernden Operationen prüfen die Zulässigkeit vor Änderung des privaten Guthabens.

```cpp
class Wallet {
  int n;
public:
  Wallet(int initial) : n(initial) {}
  int balance() const { return n; }
  bool spend(int amount) {
    if (amount > n) return false;
    n -= amount;
    return true;
  }
  bool credit(int amount) {
    if (amount > 1000 - n) return false;
    n += amount;
    return true;
  }
};
```

Der Konstruktor setzt den beschränkten Wert. spend subtrahiert nur einen bezahlbaren positiven Betrag. credit vergleicht vor der Addition mit der Restkapazität; so wird selbst bei INT_MAX Überlauf vermieden. Abgelehnte Operationen ändern nichts. (2 Punkte Konstruktor/privater Zustand; 1 const-Zugriff; 2 spend; 2 credit; 1 Invariante/Überlauf.)

Von StudyHub erstellt.

## Lektion 11

### Aufgabe 1: Iteratorgültigkeit und Referenzsemantik · 6 Punkte

Jede Operation A–D läuft unabhängig mit einem neuen Vektor und Iterator. Entscheide, ob sie kompiliert und garantiert wohldefiniert ist. Gib bei gültigen Operationen den resultierenden Vektor und ggf. den dereferenzierten Wert an. Begründe Fehler.

```cpp
std::vector<int> v{2, 4, 6};
auto it = v.begin();
// A: *it = 9;
// B: for (int x : v) x += 1;
// C: v.clear(); int x = *it;
// D: const auto ci = v.cbegin(); *ci = 9;
```

**Lösung (6 Punkte)**

**Rahmen:** Unterscheide Wertkopien, veränderbare Iteratoren, const-Iteratoren und ungültig gewordene Iteratoren.

A: gültig, v=[9,4,6], *it=9. B: gültig, v=[2,4,6], x ist eine Kopie. C: kompiliert, aber clear macht it ungültig; Dereferenzieren ist undefiniert. D: kompiliert nicht, weil ein const_iterator sein Element nicht ändern kann. (Je 1,5 Punkte.)

Von StudyHub erstellt.

### Aufgabe 2: Verschiedene sortierte Werte mit Iteratoren zählen · 7 Punkte

Schreibe std::size_t distinct(std::list<int>::const_iterator first, std::list<int>::const_iterator last). PRE: [first,last) ist ein gültiger monoton nicht abnehmender Bereich. Zähle seine verschiedenen Werte in einem Durchlauf, ohne Indizierung, Kopieren der Liste oder weiteren Container. Begründe den leeren Bereich.

**Lösung (7 Punkte)**

**Rahmen:** Zähle das erste Element einmal, danach einen neuen Wert nur bei einem Wechsel gegenüber dem vorherigen Wert.

```cpp
std::size_t distinct(
    std::list<int>::const_iterator first,
    std::list<int>::const_iterator last) {
  if (first == last) return 0;
  int prev = *first;
  std::size_t count = 1;
  for (++first; first != last; ++first) {
    if (*first != prev) {
      ++count;
      prev = *first;
    }
  }
  return count;
}
```

Der leere Bereich liefert vor dem Dereferenzieren 0. In einem sortierten Bereich bildet jeder Wert einen zusammenhängenden Lauf, also zählt das erste Element und jeder Wechsel genau einen Lauf. [-2,-2,0,5,5] ergibt 3. Lineare Laufzeit, konstanter Zusatzspeicher. (2 Punkte leer/initial; 3 Durchlauf/Vergleich; 2 Beweis und Komplexität.)

Von StudyHub erstellt.

## Lektion 12

### Aufgabe 1: Zeiger-Aliase und Lebensdauer · 6 Punkte

Verfolge die Werte von x, y und *q unmittelbar bevor p auf nullptr gesetzt wird. Gib am Ende an, ob *p oder *q sicher ausgewertet werden kann, und begründe.

```cpp
int x = 2, y = 8;
int* p = &x;
int* q = p;
*p += 3;
p = &y;
*q = *p - 1;
p = nullptr;
```

**Lösung (6 Punkte)**

**Rahmen:** Zeigerzuweisung ändert die im Zeiger gespeicherte Adresse; Zuweisung per Dereferenzierung ändert das referenzierte Objekt.

Zunächst zeigen beide auf x; *p += 3 setzt x=5. p auf y zu richten ändert q nicht. *q = *p - 1 setzt x=7. Vor der letzten Zuweisung gilt x=7,y=8,*q=7. Am Ende zeigt q weiterhin auf das lebende x; p ist null und darf nicht dereferenziert werden. (3 Punkte Werte; 3 Aliase/Lebensdauer.)

Von StudyHub erstellt.

### Aufgabe 2: Verkettung ohne Allokation umkehren · 8 Punkte

Gegeben sei struct Node { int value; Node* next; }; schreibe Node* reverse(Node* head). PRE: head ist null oder Kopf einer endlichen azyklischen, mit nullptr endenden Liste. POST: Liefere den Kopf derselben Knoten in umgekehrter Reihenfolge, ohne new/delete und mit O(1) Zusatzspeicher. Beweise Korrektheit und berücksichtige die leere Liste.

**Lösung (8 Punkte)**

**Rahmen:** prev ist Kopf des umgekehrten verarbeiteten Präfixes; head ist Kopf des unveränderten, zu prev disjunkten Suffixes.

```cpp
Node* reverse(Node* head) {
  Node* prev = nullptr;
  while (head != nullptr) {
    Node* next = head->next;
    head->next = prev;
    prev = head;
    head = next;
  }
  return prev;
}
```

Speichere next vor dem Umleiten der aktuellen Verknüpfung, dann verschiebe beide Zeiger. Die Invariante gilt anfangs und nach jedem Durchlauf; das Suffix verliert einen Knoten, also terminiert die Schleife. Am Ende ist die ganze Liste umgekehrt und endet mit nullptr. Null liefert null; ein einzelner Knoten bleibt unverändert. (2 Punkte next sichern; 2 umverknüpfen; 2 Invariante/Terminierung; 2 Rückgabe und Randfälle.)

Von StudyHub erstellt.
