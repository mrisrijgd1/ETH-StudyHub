# German lecture-script cross-check — lessons 13 and 14

Review-only addendum to REPORT.md and SOURCE-DEFECTS.md. No candidate, primary translation, production page or source English file changed. This review uses the two user-supplied PDFs, not online substitutes. PDFs are not uploaded to the repository.

## Sources and reviewed candidates

- 48_tag_2.pdf: current HS26 lecture notes, 123 PDF pages; SHA-256 3062b99c1983b851c5c4cd4f8711c0afaa06f54ded502bef23615876484ea49d. Relevant PDF pages 90–99, 103–107, 113–116. Local page numbers restart with each lecture.
- Lineare_Algebra.pdf: Rasvin Rajasegar, ETH Zürich, Linear Algebra I/II, HS24/FS25, version 20 April 2025, 241 PDF pages; SHA-256 9feac7c29e358f2beee0efc980ec81d498c2751b6e9e6b4ccbcf5bce9bbc0aec. Printed page numbers used below (PDF page = printed page + 1).
- Reconciled lesson 13 blob d0edace290414701244a370b2ed3d6bf684950a1; lesson 14 blob 5fa57d8c7e2807f298a93a43c3cc3602c3b7a5d8. English source pins remain as in REPORT.md.
- Policy: current HS26 notes take precedence for explicit lecture attribution/notation; longer German script supplies complementary terminology and theorem comparison. The pinned English lessons remain the translation authority. The two German sources are not assumed to be the EN 2023 edition referred to by the HTML links.

## Academic crosswalk

| StudyHub | HS26 notes (PDF pages) | Rajasegar (printed pages) | Assessment |
|---|---|---|---|
| L13 A, coordinate conversion | §8, pp90–91, Lemma 8.0 | 4.5.1–2, p57 | Same coefficients/finite sums, same direction. See index discrepancy below. |
| L13 B, inverse change of basis | p92, assertion following Lemma 8.0 | 4.5.3, p57 | Same conclusion. HS26 obtains one product via coordinates, then invokes matrix-ring result; StudyHub uses composition of identities. |
| L13 C, every invertible matrix is a basis-change matrix | §8, basis-change definition | §4.5, §4.6 | Follows by using columns of an invertible matrix as coordinates of a new basis. Not located as a separately numbered theorem in these two sections; StudyHub proof is valid. |
| L13 D, basis-change formula | Satz 8.1, pp95–96 | 4.5.5–7, pp58–59 | Same general and endomorphism formulas, after matching direction of change. |
| L13 E, similarity and equivalence | §8, Satz 8.1 supports matrix transformation | 4.5.10/12, p59; §4.7 pp62–64 | Definitions and equivalence relations agree; same-map characterization follows using C/D. Equal rank iff equivalent. |
| L13 F, dual-basis change | §9, Satz 9.1 pp104–105 with identity map | 6.2.9–10, pp77–78 | Transpose for opposite-direction change; inverse transpose for same direction. Same dual-basis evaluation proof. |
| L14 A, bidual | Satz 9.0, pp97–99 | 6.5.1–7, pp85–86 | Same evaluation map, finite-dimensional isomorphism; HS26 explicitly notes injectivity but not surjectivity in infinite dimension. StudyHub uses kernel and dimension; HS26 explicitly proves surjectivity on dual basis, then injectivity. Rajasegar uses dimension of annihilator to prove injectivity. |
| L14 B, dual map | Satz 9.1, p103 | 6.3.1–4, p79 | Same well-definedness and linearity. |
| L14 C, dual-map rules | definition p103; double dual identification p105 | 6.3.4 and 6.3.6–7, pp79–80 | Composition reversal and identity explicitly supported; inverse follows by applying these to inverse identities. |
| L14 D, transpose | Satz 9.1, pp104–106 | 6.3.9, pp80–81 | Same entrywise proof by evaluating on basis vectors. Rajasegar prose p81 says k-th row where displayed matrix and calculation require k-th column; do not import error. |
| L14 E, annihilator | pp113–114, kernel of dual map via adapted dual basis | 6.4.1–5, p82 | Exact subspace and dimension statements in Rajasegar. HS26 derives the corresponding kernel dimension without naming the annihilator. |
| L14 F, kernel and image of dual map | pp113–114, Satz 10.5; p115–116, Satz 10.6 | 6.4.6–9, pp83–84 | Exact equalities and implications in Rajasegar. StudyHub constructive proof of image equality is valid and does not require rank-nullity; Rajasegar constructs a functional on the image and extends it. |

Additional coverage: L13 trace and trace invariance, Rajasegar 4.1.3 and 10.2.7/8/9 (p122–123 region); L14 exercise 1, Rajasegar 6.5.7 p86; L14 exercise 4, Rajasegar 7.3.1 p97. HS26 pp94–95 Lagrange example and pp106–107 derivative/integral example agree with the lecture summaries' mathematics. This is a theorem-/proof-method crosswalk, not a linewise audit of every exam exercise against its original examination.

## New issues and explicit recommendations

1. **L13 English lines 284, 339, 741 (high, lecture attribution):** HS26 p90 displays alpha_i^j (row i below, column j above), including the matrix with first row alpha_1^1 ... alpha_1^n. StudyHub uses alpha^i_j and explicitly claims row i above, column j below. The formulas are internally consistent, but this is not Halbeisen's convention. Correct English first, then all dependent German lines, preserving source alignment. Rendered p90 checked visually. Do not silently alter formula tokens in a strict translation.
2. **L14 terminology (localization recommendation):** Rajasegar §6.4 uses Annullator (double l), while §7.3 also uses Annihilator. Current control and reconciled wording Annulator (one l) is less aligned with the supplied German reference. Prefer Annullator (auch Annihilator) at first mention, then Annullator throughout; preserve bilingual glossary and source mathematical notation U^0. HS26 does not explicitly name this concept in the relevant notes. This supersedes the earlier recommendation of Annulator as preferred wording.
3. **L14:280 lecture summary (source hypothesis):** Satz 9.0 requires finite dimension for the isomorphism; the summary asserts the isomorphism without explicitly stating it. Main proof A correctly states the hypothesis. Add it to English and German in a separately approved revision.
4. **L14:280 lecture transposition notation (source attribution):** HS26 p105 uses (A_phi)^t (right superscript), not left superscript t A_phi as in the lecture summary. Mathematically equivalent, but correct the claimed lecture notation if the goal is precise source alignment. Keep standard StudyHub A^T elsewhere.
5. **L14:600 (source attribution):** “In der Vorlesung schreibt man U^perp” is not supported by the supplied HS26 notes: the relevant section derives the annihilator-like kernel but does not introduce this name or notation. Rajasegar uses U^circle, StudyHub U^0. The source's claim about older exams remains unverified; qualify attribution rather than invent a notation. Do not equate the annihilator with an orthogonal complement without a suitable pairing/identification.
6. **L14:384 (source wording/type):** tau maps a basis of V to the basis of V** dual to B*, not a dual basis in V* to another dual basis. Rajasegar 6.5.7 gives the exact statement and finite-dimensional hypothesis. Replace misleading “Sie bildet duale Basen auf duale Basen ab” in both English and German after authorization; formula is correct.
7. **L14:374, 735 (scope):** the summary “surjektiv durch Abzählen” needs the finite-dimensional condition if read standalone; the identification V=V**, W=W** in exercise 2 needs it as well. HS26 p99 explicitly says non-surjective in infinite dimension, and p105 makes the identification in the finite-dimensional setting of Satz 9.0/9.1. Naturality itself is general. Prior report already flagged 735.
8. **L13:338 (notation teaching):** distinguish the upper/lower placement of basis labels in StudyHub's [T]^B_C from upper/lower numerical matrix indices in Halbeisen's alpha_i^j. Rajasegar uses upper source/lower target in §4.5, but also inconsistent notation in parts of the proof; teach column semantics, not a universal mnemonic. No global formula change proposed.
9. **L14:280,694 (lecture timing/source cross-reference):** current notes include the rank-of-dual proof and equality of row/column rank (Satz 10.5–10.6, PDF pp113–116, KW48). Lesson's “bis zum 18. Nov.” claim is historical; it need not be replaced simply because later notes exist. Add cross-reference to §10 in a separate source update if desired.
10. **Source references:** do not replace EN 2023 proposition numbers or href targets with Rajasegar's numbers. The supplied German editions have different organization; create a supplemental crosswalk. The current proof B lecture p47 link cannot be verified as a link to the uploaded compilation (different pagination). Check against the actual linked site document in integration review.

## Reference source caveats

Do not blindly copy the German sources: Rajasegar p57's prose says the change is B' to B while the definition and coefficient equation say B to B'; p81 calls the coefficients of f*(w_k*) the k-th row rather than column; p82 dimension theorem omits finite dimension in its boxed statement but assumes it in the proof; p85 has a typed expression tau_v(v) where tau_v itself belongs to V**. The infinite-dimensional remark is weaker than HS26's precise non-surjectivity statement. HS26 p115 includes an explicit correction to swapped ambient dimensions of column/row spaces. Use actual formulas and hypotheses.

## Terminology decision

Keep Basiswechselmatrix (HS26 and Rajasegar); Darstellungsmatrix (HS26; Rajasegar also Abbildungsmatrix); duale Basis / Dualbasis; duale Abbildung (HS26; Rajasegar also Dualabbildung); Bidualraum (also Doppeldual); kanonischer Isomorphismus; Funktional (also Linearform); Transponierte; Kern, Bild, Rang; Verkettung (Komposition also used). Recommend changing Annulator to Annullator for alignment. Keep Auswertungsabbildung as descriptive name, with “natürliche Abbildung” as lecture-aligned description; the exact noun is not required by the lecture. Swiss spelling remains ss.

## Limitations and status

Reviewed relevant PDF sections, including rendered pages for disputed notation; not every page of either script, and not the original exams. No source fixes or translation changes applied. The new findings should be reviewed against the pinned English source before changing formula tokens. The previous documented Trägheitstensor departure should also be treated as a source amendment, not a silent translation correction; no supporting physics section was established in these PDFs. No site tests or deployment performed.
