# Bilingual audit: linear algebra lessons 13–14

Source-only review (user-supplied PDFs): HS26 lecture notes PDF pp. 90–96, 97–99, 103–107, 113–116; Rajasegar printed pp. 57–64, 77–86, 97, 122–123; Prüfungstraining printed pp. 350–354, 453–455 and supplementary matrix/kernel/image sections. Historical examination papers and PVK originals were not provided; their provenance is not certified. No external substitutes used.

Inputs: control branch rachel/control-de-linalg-13-14, amended English blobs 0f476c6f08bfd25be88d2efe9f72b299ea584299 and db7d0b5779057cb00eb68c8dfb5496c6c4574348; reconciled German blobs a7a61b02843dbc56ca7edc6178bcb388f4136b25 and b056892dbab3934759c2ec2500ddb5f8e03f4069. Independent translation/reconciliation records remain on that branch.

13: reflection geometry, incomplete invariant qualification, field of the doubling example, positive dimension for trace obstruction, unverified PVK claims and self-scoring label; removed unverified physics attribution in favour of the precise mathematical statement. Added Exercise 9 to contents.
14: finite-dimensional scope of dimension formula, well-definedness of evaluation, restricted codomain of quotient dual map, counterexample for reversed composition, Exercise 8 contents and self-scoring label.
Both: mandatory computational exercises added to the proof threshold; German runtime labels and exact BigInt rational arithmetic. German pages installed in the draft tree, with local links/canonical/alternate metadata and offline-list entries. Shared language navigation registry not changed without maintainer authorization.

Independent SymPy recomputation of selected central worked examples: basis change and FS25 conjugation, PVK transition/coordinates, nilpotent powers, dual basis, derivative dual and annihilator examples. Original explorers failed large rational cases; corrected scripts passed exact expected rational outputs, singular/rank-one, zero and invalid input regressions in both languages using mock DOM. Formula and structure parity verified for both pairs. Node regression tests added. Full browser/CI and route audit must pass before release; no merge or deployment.
