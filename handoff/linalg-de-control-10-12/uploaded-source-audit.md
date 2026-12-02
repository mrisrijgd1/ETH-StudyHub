# Quellenabgleich: Lektionen 10–12 (unabhängige Kontrollübersetzung)

English source: 9a63c12fbe964a1addc9456878c8bdbee28faa36. User-supplied PDFs opened locally and text extracted. The three PDFs themselves must not be copied to this public repository. The first-pass German pages have not been opened.

## Quellenhierarchie
1. 48_tag_2.pdf: Vorlesungsnotizen Lin Alg I, HS 2026, primary course reference for statements, notation and lecture examples.
2. Lineare_Algebra.pdf: Rasvin Rajasegar, Lineare Algebra I/II, HS24/FS25, version 20.04.2025, supplementary German script; not the same edition as the English 2023 script. Preserve the pinned English script references; add new references separately.
3. Prüfungstraining Lineare Algebra, Band I, Michaels/Liechti (2022): exercise technique and inspiration for independent numerical examples, not authority for lecture-specific claims or evidence of actual ETH exam questions.

Page numbers below distinguish PDF pages (1-based) and printed pages. These are inspected sections, not an exhaustive source audit.

## Lesson 10
- Notes PDF 44–46: definition of lineare Abbildung and Funktional, Nullfunktional, examples on R², Satz 6.0 and row-column representation. Supports proofs A/B and the basis-value formula.
- Notes PDF 48–50: Satz 6.1, pointwise operations in K, Satz 6.2 and dual basis. The spanning argument in the notes evaluates at an arbitrary vector; the lesson uses agreement on a basis, which is a valid alternative. Linear independence is proved by evaluating at basis vectors. Do not imply identical proof wording.
- Notes PDF 51: Fibonacci basis and dual evaluation; infinite-dimensional example states c00 over Q, whereas the pinned English lesson gives a detailed proof over F₂. Both statements hold; keep the F₂ exercise/proof and explicitly distinguish the field used by the supplied notes.
- Rajasegar printed 76–77 (PDF 77–78): Linearformen, dual basis, uniqueness, direct spanning and independence argument, dimension equality. Use “Funktional (auch Linearform)” to match both references.
- Notes PDF 44 has a codomain-zero shorthand 0_K after the general definition; for a general V→W the zero is 0_W. PDF 48 explicitly records a correction from +_V to +_K; the pinned lesson's pointwise operations in K are correct.
- Book printed 377 (PDF 386), exercise 7.5: comparing trace and determinant and other linear operations; printed 376–377, exercise 7.4: linearity of integration; printed 379, exercise 7.9: ground-field dependence of conjugation. Useful for concrete functional/nonfunctional practice, not an independent source for the whole dual-space theory.

## Lesson 11
- Notes PDF 53–55: Satz 7.1, Hom(V,W), fixed bases, coefficients of images, matrix acting on coordinate columns.
- Notes PDF 58: exact radical-vector example over Q; matrix columns (0,1), (1,2), (1,1), kernel vector (1,-1,1), third column becomes zero after the basis change. Pinned worked example 4 matches this. Additional vector (2,1,-3) yields (-2,1), i.e. -√5+√7.
- Notes PDF 58–59: Satz 7.2. The first line on PDF 59 says V→W, but its proof and subsequent discussion correctly say V→U. Preserve V→U; do not reproduce the typo.
- Notes PDF 63–66: pointwise matrix operations via Hom, definition of isomorphism, coordinate bijection, commuting diagram, every matrix arises from a linear map and dimension of Hom.
- Rajasegar printed 41–43 (PDF 42–44): definition, elementary properties and linear extension; printed 45 onward (PDF 46 onward): kernel and image; printed 49–51 (PDF 50–52): composition and inverse map; printed 53–54 (PDF 54–55): representation matrix and composition; printed 73 onward (PDF 74 onward): Hom; printed 93 (PDF 94): first isomorphism theorem, with well-definedness, linearity, injectivity and surjectivity.
- Book printed 374–379 (PDF 383–388): linearity tests, counterexamples and Hom; printed 381 (PDF 390): basis prescription; printed 390–394 (PDF 399–403): stepwise matrix construction and exercises 7.10–7.15. Printed 426 (PDF 435): kernel/image computation. Avoid requiring Gauss or rank-nullity prematurely (later StudyHub lessons).

## Lesson 12
- Notes PDF 59–61: matrix product defined from composition, entry formula, concrete rectangular product and noncommutativity.
- Notes PDF 63–66: Satz 7.3, coordinate isomorphism and inverse via dual basis; Satz 7.4, commutative diagram; Korollar 7.5 and Satz 7.6, elementary matrices and dimension mn.
- Notes PDF 69–72: Mathematica-based Lagrange construction, degree ≤4 and nodes -3,-1,0,4,5, delta evaluation, values 2,2,3,4,-1. Exact independent interpolation yields -17x⁴/1680 -29x³/420 +317x²/1680 +131x/105 +3; evaluation at all five nodes gives the stated values.
- Rajasegar printed 6–9 (PDF 7–10): matrix operations, multiplication laws, inverses; printed 49–54 (PDF 50–55): composition, inverse, matrix representation.
- Book printed 389–390 (PDF 398–399), Sätze 7.6–7.8: order of composition, powers and inverse representation. On printed 389 the short Merkregel reverses the verbal order relative to the displayed correct formula; use the displayed formula G∘F ↔ M(G)M(F). Printed 447 (PDF 456): classification by dimension.

## Unresolved
These documents do not include the original standalone Serie or examination papers or their official solutions. The English 2023 script is not identical to Rajasegar's German script; original item numbers and exam provenance remain unverified. Lesson 12 translation is still pending; lesson 11 requires assembly and semantic review. No comparison with the first-pass German translation until all three independent drafts are complete. Supplementary examples are kept separately for review, not inserted into the faithful baseline.
