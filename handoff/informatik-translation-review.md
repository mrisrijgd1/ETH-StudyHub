# German Informatik hub: translation review

Scope: informatik.html / de/informatik.html, 1 December 2026. This does not certify the method page or lessons.

## Protocol and evidence
- Draft A: original German hub prepared by Okta, merged through #355 before this additional review.
- Draft B: independently translated from English by gpt-6.2-sol, without reading A. Compared all 14 lesson summaries and introductory/tool sections. Temporary working file /private/tmp/informatik-draft-b.html (not a repository dependency).
- Comparison: gpt-6.2-astra, high reasoning, reviewed both against the English source. Corrected missing explicit theory-question list, universal scope of completion criteria, misleading const-iterator wording, dangling/shared-pointer terminology, recursion patterns, literal-golem wording, untranslated metadata and accessibility labels.
- House rules: informal du, ss, German quotes „…“. Draft B used guillemets; these were not adopted.
- Structural checker: tools/check_page_de.py --repo . informatik prints OK. Language routing test passes.

## Current lecture-material comparison: BLOCKED
No current German lecture files were available in this checkout or attachments. https://lec.inf.ethz.ch/ifmp/2026/ returned HTTP 401 through the web reader. Public 2017 material corroborates Präzedenz/Assoziativität but is not a substitute for current slides. No claim of complete course-terminology validation is made.

Before final approval, provide the current German slides/terminology through an authorised private channel, compare the terms above and record section/page evidence. Do not add official PDFs to this repository. The English source's ambiguous “capitals without double spaces” should be checked against its original exercise; the German currently preserves that wording rather than inventing a task.

## Remaining scope
inf-method and inf-01–14 still require the full two-draft plus stronger-review protocol, source comparison, structural/code checks and mobile QA. Do not describe the entire Informatik package as translated or reviewed.
