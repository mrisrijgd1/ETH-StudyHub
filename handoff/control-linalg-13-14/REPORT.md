# Independent control translation and reconciliation — Linear Algebra 13–14

Status: **review candidates, not approved for deployment**. No merge, deployment, or changes to main or the primary branch.

## Provenance and independence

The repository STANDARD.md, AGENTS.md and studyhub-german-page skill were read before translation. The independent translations were completed, saved as source-line replacements and frozen as full HTML before reading the primary translations. The English source is the authority; neither German version is automatically authoritative.

| Lesson | English source blob | Frozen independent HTML blob | Primary replacement JSON blob |
|---|---|---|---|
| 13 | 94c820fd8b26115cf6e6f092757345bd7d44eaf0 | bae59ad58a472f10fc9ed8aa98bc238f5c119df7 | ff866fef8c922174b6f28f9f141c4632de1b8a0b |
| 14 | 85239e92f20f3e77b13da4491d663614c74bb0bc | 764f2356957ce1a41c8448f79bfeac8fbb762e68 | 8553c01fd66818ccab8f827dd5843ea45267c4f1 |

Primary inputs: handoff/de-linalg-{13,14}-translation-wip.json on rachel/de-linalg-13-14-strict. No edits to those inputs. Independent HTML is in independent/. Original source-aligned independent replacement batches and self-review corrections are retained in this handoff directory. Reconciled HTML and pinned replacements are in reconciled/. The complete aligned comparison tables are in comparison/linalg-{13,14}.json; line numbers are 1-based English source lines. Identical rows are compact; changed rows carry the English, primary, independent and reconciled wording, decision and rationale. Many equivalent stylistic variants are grouped under a common rationale rather than individually annotated.

## Results

| Measure | 13 | 14 |
|---|---:|---:|
| Source and candidate lines | 917 | 849 |
| Primary replacement lines | 407 | 373 |
| Independent changed lines (including locale metadata) | 405 | 373 |
| Primary versus independent differing lines | 274 | 273 |
| Reconciled changed lines versus source | 408 | 374 |
| Identical primary/control/candidate decisions | 643 | 575 |
| Control selected | 259 | 252 |
| Primary selected | 9 | 8 |
| New reconciled wording | 6 | 14 |

The raw primary/control differences and decision counts measure different things: one line that was identical in both translations also needed a fresh correction.

## Significant decisions, by English source line

| Lesson:line | Finding and resolution |
|---|---|
| 13:214,335 | Basiswechselmatrix as main term; retain the source's synonym at the definition. Distinguish a change-of-basis matrix from the representation matrix of a linear map. |
| 13:284 | Retain plural practice references from English. |
| 13:296 | **Primary semantic error:** condition is that T is an isomorphism, not T(B). Keep the control's correctly scoped question. This illustrates why equal formula tokens do not prove semantic equivalence. |
| 13:357,378,384,416 | Adopt primary wording for complete instruction, clearer basis specification, idiomatic representation and correct description of identity calculation (the control's wording incorrectly attributes columns to a vector). |
| 13:452,454 | Complete the narrative sentence; preserve Zwillingsabbildung rather than lose the story-specific metaphor. |
| 13:208,542–543,876,880 | Adopt localized accessible labels/tooltip text from primary without altering IDs, routes or behaviour. |
| 13:608 | Button reference must be Beispiel, matching the translated static button, not Example. |
| 13:615,619 | Primary timed instruction is clearer; specify the inverse matrix explicitly. |
| 13:738 | English describes a tensor but calls it moment of inertia. Use Trägheitstensor for the described object, explicitly recorded as a terminological departure from the literal control. Do not change the remaining source claim; see SOURCE-DEFECTS.md. |
| 13:751 | Preserve English's optional invalid characteristic-two scaling example; flag separately. |
| 13:794 | Avoid primary's broken compound Standard- koordinaten; retain emphasis and wording of valid choices. |
| 14:374 | Avoid possible quantifier reversal in the control: each nonzero vector is detected by some functional, not one functional detecting every nonzero vector. |
| 14:402 | Remove primary's duplicate ist in the definition, keeping the displayed formula and introductory syntax. |
| 14:413 | The operation defined pointwise is scalar multiplication, not the scalars themselves. |
| 14:461,469,683 | Adopt primary's explicit source/target-space terminology. |
| 14:478 | D* applied to a functional is itself a functional; avoid a generic description of the result as a map. |
| 14:589 | Refer to the actual Beispiel button. |
| 14:591 and throughout | Annulator as the consistent main term; Annihilator is also legitimate. |
| 14:652 | Retain the intuitive output description and make vanishing on the image/kernel explicit. |
| 14:658 | Repair control's incomplete sentence, retain the arbitrary functional, construction and linear independence. |
| 14:671,644,754 | Adopt primary's clear statement about prescribing arbitrary values on a basis, explicit system of equations and quotient proof syntax. |
| 14:681 | Retain the four equivalences in the source. |
| 14:735 | Repair primary's malformed double predicate. State the exact correspondence and preserve the English finite-dimensional scope issue separately. |
| 14:802–803 | Use Niedrig, not Tief, for the established priority label. |

The control generally retains more uniform terminology and narrative fidelity; the primary is clearer in several individual explanations. Selection was not a vote between translators: the pinned English line is the basis for each decision. The per-line JSON records all differences, including minor stylistic variants. This is a source comparison, not an independent certification of every theorem and external examination reference.

## Terminology

Swiss Standard German: ss, informal du, established mathematical terminology (Basiswechselmatrix, Darstellungsmatrix/Matrix einer Abbildung, duale Basis, Dualraum, Bidualraum, Annulator, Kern, Bild, lineare Unabhängigkeit, Isomorphismus, Ähnlichkeit, Äquivalenz). Preserve the bilingual source glossary, including synonyms. Keep Übung for lesson exercises and Aufgabe where referring to original exam questions. Reference terminology: Halbeisen's official HS26 lecture programme https://metaphor.ethz.ch/x/2026/hs/401-1151-00L/ (sections 8–9), and ETH's course page https://metaphor.ethz.ch/x/2020/fs/401-1152-02L/ for Annulator. The pinned lessons' own glossary is an additional reference. The official course pages were consulted; a complete verification against all original lecture notes, textbooks and examinations was not performed.

## Fidelity checks and remaining limitations

Both candidates preserve the exact ordered mathematical dollar-delimited expressions, script/style blocks, SVG, code/pre blocks, IDs, and href/src values. The HTML tag sequence is identical after masking explicitly localizable title/aria/meta text and language attributes. Line counts and dollar-delimiter counts (2534 and 2366) agree with the source. No Eszett outside protected segments. All six main proofs and six worked examples in each lesson, all nine/eight exercises, stories, hints, feedback and scoring remain in place. Lesson 13: 14/20, including 5/8 proof points; lesson 14: 18/26, including 8/15 proof points.

Exact structure and formulas do not certify every semantic nuance. The comparisons were line-aligned programmatically with a manual semantic review and targeted resolution; routine stylistic decisions share a generic rationale. Source defects are recorded separately, not silently repaired. The one explicitly documented terminology departure is Trägheitstensor (13:738). This handoff is not a deployment tree: original relative links are intentionally unchanged, meaning they are not navigable from all handoff paths. Language attributes are German; no production pages, routes, shared assets, translation registry or sitemap were edited. Dynamic strings inside preserved scripts and SVGs may remain English. No browser/390px rendering or full site test suite was run. A maintainer should review the source-defect decisions and perform integration checks before accepting a production translation.
