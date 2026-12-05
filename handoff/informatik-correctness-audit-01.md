# Informatik correctness audit — first batch (separate from translation)

Base: #472 dafcd3cd06add6496805325765a19ff139fb33ee. Explicitly paired English and Swiss German corrections; no registration, design, runner, workflows, tests or source/mark changes. English text corrected first, equivalent German corrections listed here. Not the complete English audit.

- L10 section 5 worked example 2 and exercise 2: initialise both integer members through public setters before copying the rational. Preserve the questions about const and private access. Clarify default constructor, default inheritance access, friend access and assert/precondition semantics.
- L11 section 2, worked example 1, exercise 3: known iterator position versus searching; average/worst-case hash lookup; logarithmic ordered-set operations. Both languages updated.
- L13 sections 4, 6: copy construction is not guaranteed for all value transfer (move/elision); shared ownership counts owners, not raw addresses, cycles caveat. Both languages updated.
- L14 sections 2–3: raw array extent fixed, zero length not dereferenceable, distinguish one-past from an actual element; pointer/index performance not guaranteed. Both languages updated. Reverse example checked; code correct and even-length trace consistent, no edit.

Actual local C++20 harness (manual transcription, g++ -Wall -Wextra -Werror -fsanitize=undefined -fno-sanitize-recover=all): 2 initialized rational checks, 33 reverse comparisons against std::reverse on subranges length 0–32, 2 expected compile rejections (const setter, private member) all passed. Not extraction or browser tests. Static unchanged ordered IDs and data-tests attributes across all eight files. No original exam or printed-page verification claimed. #472 jobs both failed with zero recorded steps; do not change content for that alone. No merge/deploy.

Remaining audit: earlier L1–9 candidates, L12 null/ownership/iterator contracts, L13 allocation failure safety and tree copy policy, L14 overflow/capacity and growth-factor wording, all remaining independently verified original exam/marks and browser/compiler checks. Consult per-lesson review handoffs and reconcile L1–3 changes already present in #459/#461 before duplicate edits. STANDARD sections 6–8 and precise wording partially addressed; outside reviewer and real rendering still required. Do not label complete.
