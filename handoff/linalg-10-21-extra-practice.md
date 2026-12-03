# Linear Algebra 10–21: supplementary bilingual practice inserts

Work in progress, not a publication or completed translation. Each problem and solution below is newly authored by StudyHub, not copied from Michaels–Liechti, Rajasegar or current lecture notes. The chapter pointers name the skills that informed the exercises; they are not exercise-number attributions. The supplied book is Michaels and Liechti, *Prüfungstraining Lineare Algebra*, Band I (2022), DOI 10.1007/978-3-030-65886-1. The book does not directly treat the dual space in the supplied volume; use current lecture notes and last year's script for those parts. Insert as OPTIONAL extra practice, not in scored totals, and give each solution a fold-out under the question. Preserve all existing real-exam tasks, proof requirements and scoring. EN and DE must share the same mathematical expressions and stable section ID.

## 10 — Dual basis / Dualbasis
Reference: current lecture notes §6, previous-year script §6.2; Michaels–Liechti §6.5 for the coordinate method (not a direct dual-space exercise).

EN: In $\mathbb R^3$ let $b_1=(1,1,0)^T$, $b_2=(0,1,1)^T$, $b_3=(1,0,2)^T$. Find the three elements of the dual basis. Express $f(x,y,z)=2x-y+3z$ in that basis.

DE: Seien in $\mathbb R^3$ die Vektoren $b_1=(1,1,0)^T$, $b_2=(0,1,1)^T$, $b_3=(1,0,2)^T$ gegeben. Bestimme die drei Elemente der Dualbasis. Stelle $f(x,y,z)=2x-y+3z$ bezüglich dieser Basis dar.

EN solution: Frame: find the coefficient rows $b_i^*$ by the equations $b_i^*(b_j)=\delta_{ij}$. Solving $a+c=0$, $a+b=0$, $b+2c=0$ for the coefficients in a vanishing combination gives $a=b=c=0$, so the three vectors form a basis. Solving the three defining evaluation equations for each functional gives:
$$b_1^*(x,y,z)=(2x+y-z)/3,\quad b_2^*(x,y,z)=(-2x+2y+z)/3,\quad b_3^*(x,y,z)=(x-y+z)/3.$$
Evaluating the three functionals on $b_1,b_2,b_3$ gives the Kronecker delta, so the defining equations hold. The coefficients of $f$ are its values on the original basis, namely $1,2,8$. Hence $f=b_1^*+2b_2^*+8b_3^*$.

DE Lösung: Rahmen: Bestimme die Koeffizientenzeilen $b_i^*$ durch die Gleichungen $b_i^*(b_j)=\delta_{ij}$. Aus $a+c=0$, $a+b=0$, $b+2c=0$ für die Koeffizienten einer verschwindenden Linearkombination folgt $a=b=c=0$, also bilden die drei Vektoren eine Basis. Löse für jedes Funktional die drei definierenden Auswertungsgleichungen:
$$b_1^*(x,y,z)=(2x+y-z)/3,\quad b_2^*(x,y,z)=(-2x+2y+z)/3,\quad b_3^*(x,y,z)=(x-y+z)/3.$$
Die Auswertung der drei Funktionale auf $b_1,b_2,b_3$ ergibt das Kronecker-Delta, also gelten die definierenden Gleichungen. Die Koeffizienten von $f$ sind seine Werte auf der ursprünglichen Basis, nämlich $1,2,8$. Somit gilt $f=b_1^*+2b_2^*+8b_3^*$.

## 11 — A map of polynomials / Eine Abbildung von Polynomen
Reference: Michaels–Liechti §§7.1–7.2; previous-year script §§4.1–4.3.

EN: Let $T:\mathbb R[X]_{\le 2}\to\mathbb R^2$ be defined by $T(p)=(p(1),p'(0))^T$. Prove linearity, give its matrix in the usual monomial and standard bases, and describe every preimage of $(u,v)^T$.

DE: Sei $T:\mathbb R[X]_{\le 2}\to\mathbb R^2$ definiert durch $T(p)=(p(1),p'(0))^T$. Beweise die Linearität, gib die Darstellungsmatrix bezüglich der üblichen Monombasis und der Standardbasis an und beschreibe sämtliche Urbilder von $(u,v)^T$.

EN solution: Frame: show additivity and homogeneity by evaluating a linear combination, then solve the coordinate equations. Evaluation and differentiation preserve linear combinations, so $T(\alpha p+\beta q)=\alpha T(p)+\beta T(q)$. The images of $1,X,X^2$ are $(1,0)^T,(1,1)^T,(1,0)^T$; hence the matrix is $\begin{pmatrix}1&1&1\\0&1&0\end{pmatrix}$. Writing $p=a+bX+cX^2$, the conditions are $a+b+c=u$ and $b=v$. Thus precisely $p=u-v+vX+c(X^2-1)$, with $c\in\mathbb R$, solve the problem.

DE Lösung: Rahmen: Zeige Additivität und Homogenität durch Auswerten einer Linearkombination und löse anschliessend die Koordinatengleichungen. Auswertung und Ableitung erhalten Linearkombinationen, also gilt $T(\alpha p+\beta q)=\alpha T(p)+\beta T(q)$. Die Bilder von $1,X,X^2$ sind $(1,0)^T,(1,1)^T,(1,0)^T$; folglich lautet die Matrix $\begin{pmatrix}1&1&1\\0&1&0\end{pmatrix}$. Schreibe $p=a+bX+cX^2$. Die Bedingungen sind $a+b+c=u$ und $b=v$. Genau die Polynome $p=u-v+vX+c(X^2-1)$ mit $c\in\mathbb R$ lösen die Aufgabe.

## 12 — Composition of operators / Komposition von Operatoren
Reference: Michaels–Liechti §§1.2.6, 7.1–7.2; previous-year script §§4.2–4.3, 6.1.

EN: On $\mathbb R[X]_{\le 2}$ define $S(p)(X)=p(X+2)$ and $D(p)=p'$. Prove $SD=DS$. Determine the matrix of $S$ in the monomial basis and give its inverse by describing the inverse map, without elimination.

DE: Definiere auf $\mathbb R[X]_{\le 2}$ die Abbildungen $S(p)(X)=p(X+2)$ und $D(p)=p'$. Beweise $SD=DS$. Bestimme die Matrix von $S$ bezüglich der Monombasis und gib ihre Inverse durch Beschreibung der inversen Abbildung an, ohne Zeilenumformungen.

EN solution: Frame: compare both compositions on an arbitrary polynomial and compute basis images. The chain rule gives $(S(p))'(X)=p'(X+2)$, hence $DS(p)=SD(p)$. The images of $1,X,X^2$ are $1,X+2,X^2+4X+4$. Therefore $[S]=\begin{pmatrix}1&2&4\\0&1&4\\0&0&1\end{pmatrix}$. The map $R(p)(X)=p(X-2)$ satisfies $RS=SR=\mathrm{Id}$ by substitution. Its matrix is $[S]^{-1}=\begin{pmatrix}1&-2&4\\0&1&-4\\0&0&1\end{pmatrix}$.

DE Lösung: Rahmen: Vergleiche beide Kompositionen auf einem beliebigen Polynom und berechne die Bilder der Basisvektoren. Die Kettenregel liefert $(S(p))'(X)=p'(X+2)$, also gilt $DS(p)=SD(p)$. Die Bilder von $1,X,X^2$ lauten $1,X+2,X^2+4X+4$. Daher ist $[S]=\begin{pmatrix}1&2&4\\0&1&4\\0&0&1\end{pmatrix}$. Die Abbildung $R(p)(X)=p(X-2)$ erfüllt durch Einsetzen $RS=SR=\mathrm{Id}$. Ihre Matrix ist $[S]^{-1}=\begin{pmatrix}1&-2&4\\0&1&-4\\0&0&1\end{pmatrix}$.

## 13 — Basis change / Basiswechsel
Reference: Michaels–Liechti §§6.5, 8.3; previous-year script §4.5.

EN: Work over $\mathbb R$. Let $T(x,y)=(2x+y,x+2y)$ and $B=((1,1)^T,(1,-1)^T)$. Find the matrix of $T$ with respect to $B$ in both domain and codomain. Find the coordinate vector of $(5,1)^T$ in $B$ and compute its image using only the new coordinates.

DE: Arbeite über $\mathbb R$. Sei $T(x,y)=(2x+y,x+2y)$ und $B=((1,1)^T,(1,-1)^T)$. Bestimme die Darstellungsmatrix von $T$, wenn im Definitions- und Zielraum jeweils $B$ verwendet wird. Bestimme den Koordinatenvektor von $(5,1)^T$ bezüglich $B$ und berechne sein Bild ausschliesslich in den neuen Koordinaten.

EN solution: Frame: write $T(b_i)$ and the given vector as linear combinations of the new basis. The equations $a+b=0$ and $a-b=0$ force $a=b=0$, so $B$ is a basis. Direct substitution gives $T(b_1)=3b_1$, $T(b_2)=b_2$. Thus $[T]_B=\begin{pmatrix}3&0\\0&1\end{pmatrix}$. The equations $a+b=5$, $a-b=1$ give $[(5,1)^T]_B=(3,2)^T$. Multiplication yields $(9,2)^T$ in $B$, and hence the original coordinates $(11,7)^T$.

DE Lösung: Rahmen: Schreibe $T(b_i)$ und den gegebenen Vektor als Linearkombinationen der neuen Basisvektoren. Die Gleichungen $a+b=0$ und $a-b=0$ erzwingen $a=b=0$, also ist $B$ eine Basis. Direktes Einsetzen ergibt $T(b_1)=3b_1$, $T(b_2)=b_2$. Folglich gilt $[T]_B=\begin{pmatrix}3&0\\0&1\end{pmatrix}$. Aus $a+b=5$, $a-b=1$ folgt $[(5,1)^T]_B=(3,2)^T$. Die Multiplikation liefert $(9,2)^T$ bezüglich $B$, also die ursprünglichen Koordinaten $(11,7)^T$.

## 14 — Dual map / Duale Abbildung
Reference: current lecture notes §9; previous-year script §§6.3–6.5. Michaels–Liechti §7.2 supplies only the matrix-representation background.

EN: Let $T:\mathbb R^3\to\mathbb R^2$ be $T(x,y,z)=(x+y,y+z)$. Find $T^*(g)$ for $g(u,v)=au+bv$. Prove directly that the image of $T^*$ equals the annihilator of $\ker T$.

DE: Sei $T:\mathbb R^3\to\mathbb R^2$ durch $T(x,y,z)=(x+y,y+z)$ gegeben. Bestimme $T^*(g)$ für $g(u,v)=au+bv$. Beweise direkt, dass das Bild von $T^*$ mit dem Annullator von $\ker T$ übereinstimmt.

EN solution: Frame: compute $g\circ T$ and compare its coefficients with those of functionals vanishing on the kernel. By definition, $T^*(g)(x,y,z)=ax+(a+b)y+bz$. Solving $x+y=y+z=0$ gives $\ker T=\mathrm{span}\{(1,-1,1)^T\}$. A functional $h(x,y,z)=rx+sy+tz$ vanishes on the kernel exactly when $r-s+t=0$, or $s=r+t$. In this case choose $a=r$, $b=t$; then $h=T^*(g)$. Conversely each displayed $T^*(g)$ has this property, proving equality.

DE Lösung: Rahmen: Berechne $g\circ T$ und vergleiche die Koeffizienten mit denen der Funktionale, die auf dem Kern verschwinden. Nach Definition ist $T^*(g)(x,y,z)=ax+(a+b)y+bz$. Aus $x+y=y+z=0$ folgt $\ker T=\mathrm{span}\{(1,-1,1)^T\}$. Ein Funktional $h(x,y,z)=rx+sy+tz$ verschwindet genau dann auf dem Kern, wenn $r-s+t=0$, also $s=r+t$. Wähle in diesem Fall $a=r$, $b=t$; dann gilt $h=T^*(g)$. Umgekehrt besitzt jedes angegebene $T^*(g)$ diese Eigenschaft. Damit ist die Gleichheit bewiesen.

## 15 — Rank of a composition / Rang einer Komposition
Reference: Michaels–Liechti §8.1 (kernel, image, rank); previous-year script §4.2.

EN: Let $U,V,W$ be finite-dimensional vector spaces over $K$, and let $S:U\to V$, $T:V\to W$ be linear. Prove that $\mathrm{rank}(TS)=\mathrm{rank}(S)$ exactly when $\mathrm{im}(S)\cap\ker T=\{0\}$. Give an example over $\mathbb R$ with both maps nonzero but $TS=0$.

DE: Seien $U,V,W$ endlichdimensionale Vektorräume über $K$ und $S:U\to V$, $T:V\to W$ linear. Beweise, dass $\mathrm{rank}(TS)=\mathrm{rank}(S)$ genau dann gilt, wenn $\mathrm{im}(S)\cap\ker T=\{0\}$. Gib ein Beispiel über $\mathbb R$ an, in dem beide Abbildungen von null verschieden sind, aber $TS=0$ gilt.

EN solution: Frame: restrict $T$ to $\mathrm{im}(S)$ and apply rank–nullity. This restriction has kernel $\mathrm{im}(S)\cap\ker T$ and image $\mathrm{im}(TS)$, since every element of $\mathrm{im}(S)$ has the form $S(u)$. Hence $\mathrm{rank}(TS)=\mathrm{rank}(S)-\dim(\mathrm{im}(S)\cap\ker T)$. A finite-dimensional vector space has dimension zero exactly when it is the zero space. For an example take $S(x,y)=(x,0)$ and $T(x,y)=(0,y)$ on $\mathbb R^2$. Each is nonzero and $TS(x,y)=(0,0)$ for all $(x,y)$.

DE Lösung: Rahmen: Schränke $T$ auf $\mathrm{im}(S)$ ein und wende den Dimensionssatz an. Diese Einschränkung hat Kern $\mathrm{im}(S)\cap\ker T$ und Bild $\mathrm{im}(TS)$, da jedes Element von $\mathrm{im}(S)$ die Form $S(u)$ besitzt. Somit ist $\mathrm{rank}(TS)=\mathrm{rank}(S)-\dim(\mathrm{im}(S)\cap\ker T)$. Ein endlichdimensionaler Vektorraum hat genau dann Dimension null, wenn er der Nullraum ist. Als Beispiel wähle $S(x,y)=(x,0)$ und $T(x,y)=(0,y)$ auf $\mathbb R^2$. Beide sind von null verschieden und es gilt $TS(x,y)=(0,0)$ für alle $(x,y)$.

## 16 — Row and column spaces / Zeilen- und Spaltenräume
Reference: Michaels–Liechti §2.3; previous-year script §3.6.

EN: Work over $\mathbb R$. For $A=\begin{pmatrix}1&2&-1&3\\2&4&0&8\\-1&-2&3&-1\end{pmatrix}$, compute bases of the row space, column space and kernel. Explain why using the pivot columns of the reduced matrix as vectors in the original column space is not justified.

DE: Arbeite über $\mathbb R$. Bestimme für $A=\begin{pmatrix}1&2&-1&3\\2&4&0&8\\-1&-2&3&-1\end{pmatrix}$ je eine Basis des Zeilenraums, des Spaltenraums und des Kerns. Erkläre, weshalb es nicht gerechtfertigt ist, die Pivotspalten der reduzierten Matrix als Vektoren des ursprünglichen Spaltenraums zu verwenden.

EN solution: Frame: row reduce, select the corresponding original pivot columns, then solve the homogeneous system. Subtract twice the first row from the second and add the first row to the third. Both become $(0,0,2,2)$; subtract the new second from the third, divide the second by $2$ and add it to the first. This yields $\begin{pmatrix}1&2&0&4\\0&0&1&1\\0&0&0&0\end{pmatrix}$. The nonzero rows give a basis of the row space. The original columns 1 and 3, $(1,2,-1)^T$ and $(-1,0,3)^T$, form a basis of the column space, because elementary row operations preserve all column relations. From $x_1=-2x_2-4x_4$, $x_3=-x_4$ we get the kernel basis $(-2,1,0,0)^T,(-4,0,-1,1)^T$. Row operations apply an invertible map to the column space; they do not necessarily leave its vectors unchanged.

DE Lösung: Rahmen: Bringe die Matrix in reduzierte Zeilenstufenform, wähle die entsprechenden ursprünglichen Pivotspalten und löse dann das homogene System. Subtrahiere das Doppelte der ersten Zeile von der zweiten und addiere die erste Zeile zur dritten. Beide ergeben $(0,0,2,2)$; subtrahiere die neue zweite Zeile von der dritten, dividiere die zweite durch $2$ und addiere sie zur ersten. Dies ergibt $\begin{pmatrix}1&2&0&4\\0&0&1&1\\0&0&0&0\end{pmatrix}$. Die von null verschiedenen Zeilen bilden eine Basis des Zeilenraums. Die ursprünglichen Spalten 1 und 3, $(1,2,-1)^T$ und $(-1,0,3)^T$, bilden eine Basis des Spaltenraums, weil elementare Zeilenumformungen alle linearen Relationen zwischen den Spalten erhalten. Aus $x_1=-2x_2-4x_4$, $x_3=-x_4$ erhalten wir die Kernbasis $(-2,1,0,0)^T,(-4,0,-1,1)^T$. Zeilenumformungen wenden eine invertierbare Abbildung auf den Spaltenraum an; sie lassen seine Vektoren nicht notwendigerweise unverändert.

## 17 — Parameter-dependent systems / Gleichungssysteme mit Parameter
Reference: Michaels–Liechti §§2.2, 5.3; current notes KW 48 Tag 2, previous-year script §4.8.

EN: For $a,b\in\mathbb R$ solve $x+y+z=2$, $2x+2y+az=b$, $x-y=1$. Classify all parameter pairs for which the system has zero, one or infinitely many solutions.

DE: Löse für $a,b\in\mathbb R$ das Gleichungssystem $x+y+z=2$, $2x+2y+az=b$, $x-y=1$. Klassifiziere alle Parameterpaare, für die das System keine, genau eine oder unendlich viele Lösungen besitzt.

EN solution: Frame: eliminate using the first equation and distinguish whether the coefficient of $z$ vanishes. Subtracting twice the first equation from the second gives $(a-2)z=b-4$. If $a\ne2$, then $z=(b-4)/(a-2)$ is forced. Adding and subtracting $x+y=2-z$ and $x-y=1$ gives $x=(3-z)/2$, $y=(1-z)/2$. This determines exactly one solution. If $a=2$ and $b\ne4$ the eliminated equation is impossible. If $a=2$ and $b=4$, the eliminated equation imposes no condition, so $z=t$ with $t\in\mathbb R$ and the same expressions for $x,y$ give infinitely many solutions. Substituting verifies the three equations.

DE Lösung: Rahmen: Eliminiere mithilfe der ersten Gleichung und unterscheide, ob der Koeffizient von $z$ verschwindet. Subtrahiere das Doppelte der ersten Gleichung von der zweiten. Dies ergibt $(a-2)z=b-4$. Für $a\ne2$ ist $z=(b-4)/(a-2)$ eindeutig bestimmt. Addition und Subtraktion von $x+y=2-z$ und $x-y=1$ ergeben $x=(3-z)/2$, $y=(1-z)/2$. Damit ist genau eine Lösung bestimmt. Falls $a=2$ und $b\ne4$, ist die eliminierte Gleichung unerfüllbar. Falls $a=2$ und $b=4$, stellt sie keine Bedingung; somit ergeben $z=t$ mit $t\in\mathbb R$ und dieselben Ausdrücke für $x,y$ unendlich viele Lösungen. Durch Einsetzen werden die drei Gleichungen überprüft.

## 18 — Determinant by elimination / Determinante durch Zeilenumformungen
Reference: Michaels–Liechti §3.2; previous-year script §§8.3–8.5.

EN: Compute the determinant of $A(t)=\begin{pmatrix}2&1&3\\4&t+2&7\\-2&1&t\end{pmatrix}$ by row additions, using a row swap if needed. For which real $t$ is the matrix invertible?

DE: Berechne die Determinante von $A(t)=\begin{pmatrix}2&1&3\\4&t+2&7\\-2&1&t\end{pmatrix}$ durch Zeilenadditionen; vertausche bei Bedarf zwei Zeilen. Für welche reellen $t$ ist die Matrix invertierbar?

EN solution: Frame: use determinant-preserving row additions, avoiding division by a parameter that may vanish. Subtract twice row 1 from row 2 and add row 1 to row 3. This gives $\begin{pmatrix}2&1&3\\0&t&1\\0&2&t+3\end{pmatrix}$. If $t\ne0$, subtract $2/t$ times row 2 from row 3. The upper triangular determinant is $2t(t+3-2/t)=2(t^2+3t-2)$. If $t=0$, swap rows 2 and 3; the resulting triangular matrix has determinant $4$, so the original determinant is $-4$, also given by the same polynomial. By the determinant criterion, $A(t)$ is invertible exactly when $t\ne(-3+\sqrt{17})/2$ and $t\ne(-3-\sqrt{17})/2$.

DE Lösung: Rahmen: Verwende determinantenerhaltende Zeilenadditionen, ohne durch einen möglicherweise verschwindenden Parameter zu dividieren. Subtrahiere das Doppelte der ersten Zeile von der zweiten und addiere die erste Zeile zur dritten. Dies ergibt $\begin{pmatrix}2&1&3\\0&t&1\\0&2&t+3\end{pmatrix}$. Falls $t\ne0$, subtrahiere das $2/t$-Fache der zweiten Zeile von der dritten. Die obere Dreiecksmatrix hat Determinante $2t(t+3-2/t)=2(t^2+3t-2)$. Falls $t=0$, vertausche die zweite und dritte Zeile. Die entstandene Dreiecksmatrix hat Determinante $4$, also hat die ursprüngliche Matrix Determinante $-4$, ebenfalls durch dasselbe Polynom gegeben. Nach dem Determinantenkriterium ist $A(t)$ genau dann invertierbar, wenn $t\ne(-3+\sqrt{17})/2$ und $t\ne(-3-\sqrt{17})/2$.

## 19 — Signs of permutations / Signum von Permutationen
Reference: Michaels–Liechti §3.3 (general determinant definition); previous-year script §8.2.

EN: In $S_5$ let $\sigma=(3,5,1,4,2)$ in one-line notation. Compute its sign by counting inversions, write it as a product of transpositions, and check that both methods agree. State the convention for composition.

DE: Sei in $S_5$ die Permutation $\sigma=(3,5,1,4,2)$ in einzeiliger Schreibweise gegeben. Berechne ihr Signum durch Zählen der Fehlstände, stelle sie als Produkt von Transpositionen dar und überprüfe, dass beide Methoden übereinstimmen. Gib die Konvention für die Komposition an.

EN solution: Frame: count smaller entries to the right and decompose the mapping into cycles. For the entries $3,5,1,4,2$, the counts are $2,3,0,1,0$, totalling $6$. Thus $\mathrm{sign}(\sigma)=(-1)^6=1$. With rightmost factor applied first, the cycles are $(1\,3)$ and $(2\,5)$ and the fixed point is $4$. Hence $\sigma=(1\,3)(2\,5)$, a product of two transpositions, whose sign is $(-1)^2=1$. Check: the factors send $1\mapsto3$, $2\mapsto5$, $3\mapsto1$, $4\mapsto4$, $5\mapsto2$.

DE Lösung: Rahmen: Zähle jeweils die kleineren Einträge rechts und zerlege die Abbildung in Zyklen. Für die Einträge $3,5,1,4,2$ lauten die Anzahlen $2,3,0,1,0$, insgesamt $6$. Somit ist $\mathrm{sign}(\sigma)=(-1)^6=1$. Wird der rechte Faktor zuerst angewendet, so sind die Zyklen $(1\,3)$ und $(2\,5)$, und der Fixpunkt ist $4$. Daher gilt $\sigma=(1\,3)(2\,5)$, ein Produkt zweier Transpositionen mit Signum $(-1)^2=1$. Kontrolle: Die Faktoren bewirken $1\mapsto3$, $2\mapsto5$, $3\mapsto1$, $4\mapsto4$, $5\mapsto2$.

## 20 — Cramer's rule / Cramersche Regel
Reference: Michaels–Liechti §§3.4–3.5; previous-year script §§8.4–8.5.

EN: Use Cramer's rule to solve $Ax=b$ for $A=\begin{pmatrix}2&0&1\\1&3&0\\0&2&1\end{pmatrix}$ and $b=(3,4,3)^T$. Compute all four determinants, expanding where zeros make it efficient.

DE: Löse $Ax=b$ mit der Cramerschen Regel für $A=\begin{pmatrix}2&0&1\\1&3&0\\0&2&1\end{pmatrix}$ und $b=(3,4,3)^T$. Berechne alle vier Determinanten und entwickle jeweils dort, wo Nullen die Rechnung vereinfachen.

EN solution: Frame: first check $\det A\ne0$, then replace one column at a time by $b$. Expanding along row 1 gives $\det A=2\cdot3+1\cdot2=8$. The three replaced-column determinants are $\det A_1=3(3)+1(4\cdot2-3\cdot3)=8$, $\det A_2=2(4)-3(1)+1(3)=8$, and $\det A_3=2(9-8)+3(2)=8$. Thus Cramer's rule gives $x=(1,1,1)^T$. Substitution gives $Ax=(3,4,3)^T$.

DE Lösung: Rahmen: Überprüfe zuerst $\det A\ne0$ und ersetze dann jeweils eine Spalte durch $b$. Entwicklung nach der ersten Zeile liefert $\det A=2\cdot3+1\cdot2=8$. Die drei Determinanten nach dem Spaltenersatz sind $\det A_1=3(3)+1(4\cdot2-3\cdot3)=8$, $\det A_2=2(4)-3(1)+1(3)=8$, und $\det A_3=2(9-8)+3(2)=8$. Somit liefert die Cramersche Regel $x=(1,1,1)^T$. Durch Einsetzen erhält man $Ax=(3,4,3)^T$.

## 21 — A repeated eigenvalue / Ein mehrfacher Eigenwert
Reference: Michaels–Liechti §§9.1–9.2; previous-year script §§10.1–10.5.

EN: For $t\in\mathbb R$ consider $A_t=\begin{pmatrix}2&t&1\\0&2&0\\0&0&5\end{pmatrix}$. Determine the characteristic polynomial and bases of all eigenspaces, then decide for which $t$ the matrix is diagonalisable. Give a diagonalising matrix in that case.

DE: Betrachte für $t\in\mathbb R$ die Matrix $A_t=\begin{pmatrix}2&t&1\\0&2&0\\0&0&5\end{pmatrix}$. Bestimme das charakteristische Polynom und Basen aller Eigenräume. Entscheide danach, für welche $t$ die Matrix diagonalisierbar ist, und gib in diesem Fall eine diagonalisierende Matrix an.

EN solution: Frame: use the triangular determinant, solve the eigenspace equations and count independent eigenvectors. With the lesson's convention, $p_{A_t}(X)=\det(A_t-XI_3)=(2-X)^2(5-X)$. For eigenvalue $2$, the system gives $z=0$ and $ty=0$. If $t=0$, its eigenspace has basis $e_1,e_2$; if $t\ne0$, the basis is $e_1$ alone. For eigenvalue $5$ the second row gives $y=0$ and the first gives $z=3x$, so a basis is $(1,0,3)^T$. These are the only eigenvalues. A basis of eigenvectors exists exactly when $t=0$, with $P=\begin{pmatrix}1&0&1\\0&1&0\\0&0&3\end{pmatrix}$ and $P^{-1}A_0P=\mathrm{diag}(2,2,5)$, since the columns of $P$ are the independent eigenvectors.

DE Lösung: Rahmen: Verwende die Determinante einer Dreiecksmatrix, löse die Eigenraumgleichungen und zähle die linear unabhängigen Eigenvektoren. Gemäss der Konvention der Lektion gilt $p_{A_t}(X)=\det(A_t-XI_3)=(2-X)^2(5-X)$. Für den Eigenwert $2$ ergibt das System $z=0$ und $ty=0$. Falls $t=0$, hat der Eigenraum die Basis $e_1,e_2$; falls $t\ne0$, besteht eine Basis nur aus $e_1$. Für den Eigenwert $5$ liefert die zweite Zeile $y=0$ und die erste $z=3x$, also ist $(1,0,3)^T$ eine Basis. Dies sind die einzigen Eigenwerte. Genau für $t=0$ existiert eine Eigenvektorbasis, mit $P=\begin{pmatrix}1&0&1\\0&1&0\\0&0&3\end{pmatrix}$ und $P^{-1}A_0P=\mathrm{diag}(2,2,5)$, da die Spalten von $P$ die linear unabhängigen Eigenvektoren sind.

## Integration gates

- The first-pass translations, independent second passes, comparisons, corrections and bilingual integration are separate stages; no stage is complete merely because a file exists.
- Check mathematical prerequisites and all arithmetic independently before integration; the supplied problems are review candidates.
- No verbatim book exercises, source PDFs or private notes are published.
- Native checker, language registry, sitemap, offline generator, 390px rendering and external strongest-model control remain pending.
