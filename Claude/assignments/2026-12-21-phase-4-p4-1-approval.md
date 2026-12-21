Approved: proceed with P4-1 as proposed, after PR #17 is merged.
One addition: accessibility must be incorporated into the content model and authoring conventions, not deferred entirely to the final QA phase.
Adopt WCAG 2.2 Level AA as the portfolio's formal accessibility target.
Please incorporate the following into the content-model specification:

1. Media accessibility: Distinguish informative and decorative images. Informative images require meaningful alternative text; decorative images must support empty alt text. Support captions, credits and longer descriptions where appropriate.
2. Multimedia: Document requirements for captions and transcripts for applicable audio/video content.
3. Semantic content: Establish conventions for logical heading hierarchy, meaningful link text, semantic lists and accessible data tables.
4. Status communication: Laboratory statuses and other meaningful distinctions must never rely on colour alone.
5. Dates and language: Define accessible date presentation and ensure language metadata is supported.
6. Technical diagrams: Where an image conveys substantive information, require an appropriate textual equivalent rather than assuming a short alt attribute is sufficient.

Distinguish between requirements that can be enforced by the schema and requirements that need editorial review or automated/manual accessibility testing.
Please also ensure the eventual P4-5 authoring guide explains these requirements in practical terms.
Keep P4-1 documentation-only. Do not implement schemas or modify existing pages. Preserve all unresolved P4-0 questions as explicit decisions, using provisional defaults only where necessary.
No code changes until I review and approve the resulting specification.
