# Zusätzliche Rechenbeispiele – getrennt von der Kontrollübersetzung

Eigenständig formulierte Aufgaben mit neuen Zahlen; angelehnt an die Aufgabentypen aus Michaels/Liechti, Prüfungstraining Lineare Algebra I (2022). Keine alten ETH-Prüfungsaufgaben. Für spätere Aufnahme in die Lektionen vorgesehen, nicht Bestandteil des unabhängigen Übersetzungsstands.

## Lektion 10 – Funktionale auf Matrizen und duale Basis

Anregung: Übung 7.5, gedruckte S. 377 (PDF 386), sowie die Dualbasis-Definition in Rajasegar, S. 76–77.

**Aufgabe.** Auf $V=M_{2\times2}(\mathbb R)$ seien $f(A)=2a-b+3d$ und $g(A)=a^2+d$ für $A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$. Welche Abbildung ist ein Funktional?

**Lösung.** Für $A,B\in V$ und $\lambda,\mu\in\mathbb R$ gilt wegen der eintragsweisen Operationen $f(\lambda A+\mu B)=\lambda f(A)+\mu f(B)$. Also ist $f$ ein Funktional. Für $E_{11}$ gilt $g(2E_{11})=4$, aber $2g(E_{11})=2$. Also ist $g$ kein Funktional, obwohl $g(0)=0$ gilt.

**Zusatzaufgabe.** Bestimme die duale Basis zu $b_1=(2,1)$, $b_2=(1,1)$ und die Koordinaten von $v=(7,4)$.

**Lösung.** Schreibe $(x,y)=s(2,1)+t(1,1)$. Dann $2s+t=x$ und $s+t=y$, also $s=x-y$ und $t=2y-x$. Somit $b_1^*(x,y)=x-y$, $b_2^*(x,y)=2y-x$. Probe: $b_1^*(b_1)=1$, $b_1^*(b_2)=0$, $b_2^*(b_1)=0$, $b_2^*(b_2)=1$. Also $[v]_B=(3,1)^T$ und $v=3b_1+b_2$.

## Lektion 11 – Von der Matrix zum Kern und zur Faser

Anregung: Buch S. 390–394 (PDF 399–403), Matrixdarstellung und Spaltenmethode.

**Aufgabe.** Sei $T:\mathbb R^3\to\mathbb R^2$, $T(x,y,z)=(x+2y,y-z)$. Bestimme die Matrix in den Standardbasen, den Kern, das Bild und die Faser über $(0,-4)$.

**Lösung.** Die Spalten sind $(1,0)^T,(2,1)^T,(0,-1)^T$. Somit $A=\begin{pmatrix}1&2&0\\0&1&-1\end{pmatrix}$. Die Abbildung ist linear, da sie eine Matrixabbildung ist. Für den Kern muss $x=-2y$ und $z=y$ gelten, also $\ker T=\operatorname{span}\{(-2,1,1)\}$. Für beliebige $(u,v)$ ist $T(u,0,-v)=(u,v)$, also $\operatorname{im}T=\mathbb R^2$. Da $T(2,-1,3)=(0,-4)$, ist die gesuchte Faser $(2,-1,3)+\ker T$. Keine Verwendung der späteren Rang-Nullität-Formel.

## Lektion 12 – Die Reihenfolge beim Matrizenprodukt

Anregung: Buch S. 389–390 (PDF 398–399), Sätze 7.6–7.8.

**Aufgabe.** Seien $T(x,y)=(x,3x+y)$ und $S(x,y)=(2x+y,y)$. Bestimme $S\circ T$, $T\circ S$ und die beiden Matrizenprodukte.

**Lösung.** $A=[T]=\begin{pmatrix}1&0\\3&1\end{pmatrix}$ und $B=[S]=\begin{pmatrix}2&1\\0&1\end{pmatrix}$. Zuerst $T$, dann $S$: $(S\circ T)(x,y)=S(x,3x+y)=(5x+y,3x+y)$, also $BA=\begin{pmatrix}5&1\\3&1\end{pmatrix}$. In umgekehrter Reihenfolge $(T\circ S)(x,y)=T(2x+y,y)=(2x+y,6x+4y)$, also $AB=\begin{pmatrix}2&1\\6&4\end{pmatrix}$. Die Produkte sind verschieden.

**Zusatz:** $A^{-1}=\begin{pmatrix}1&0\\-3&1\end{pmatrix}$ und $B^{-1}=\begin{pmatrix}1/2&-1/2\\0&1\end{pmatrix}$; die Umkehrung von $S\circ T$ hat die Matrix $A^{-1}B^{-1}$. Probe durch Multiplikation.

Numerische Resultate der Dualbasis, Matrixprodukte, Inversen und des Kerns mit SymPy exakt gegengeprüft. Die Aufgaben sind optional und ändern keine bestehenden Bewertungspunkte.
