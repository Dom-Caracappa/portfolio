# 0035: WCAG 2.2 Level AA is the formal accessibility target

- **Status:** Accepted (implemented in PR #18 (specification), #19 (schemas and checks), #22 (authoring guide))
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** A0
- **Source:** [The owner's P4-1 approval](../assignments/2026-12-21-phase-4-p4-1-approval.md), 2026-12-21, stored verbatim

## Decision
WCAG 2.2 Level AA is the portfolio's formal accessibility target. Accessibility is built into the content model and the authoring conventions, not left to final testing: media, multimedia, semantic content, status communication, dates and language, and technical diagrams. Each requirement says whether the schema, an automated test, a manual test or editorial review enforces it, and the authoring guide explains the requirements in practical terms.

## As built
- Requirements A1–A16 in the [content model §2](../references/content-model.md#2-accessibility-target-and-how-requirements-are-enforced), each labelled Schema, Automated, Manual or Editorial.
- Schema and Markdown checks in `src/lib/content/schemas.ts` and `src/lib/content/markdown-checks.mjs`; the [authoring guide](../references/authoring-guide.md) and its checklist.
- The rendering requirements bind the Phase 6 page templates. The [Phase 4 audit](../reports/2026-12-21-phase-4-audit.md) records one automated check described but not built (G2, typed bullets).
