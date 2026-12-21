# 0046: An authoring guide and templates that fail until filled in

- **Status:** Accepted (implemented in PR #22)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** W1, W2, W3, W4, W5
- **Source:** Owner's reply "Approve and authorize" in the Claude Code session, 2026-12-21, to Claude's P4-5 plan

## Decision
The authoring guide lives in `Claude/references/`, with a short pointer in `src/content/` (W1). Templates live in `Claude/templates/content/`, outside `src/`, so they're never loaded, published or scanned (W2). Placeholders are marked `<<like this>>`; a template copied without editing fails the build (W3). The guide's examples are generic, never text about real work (W4). Its checklist covers the editorial rules; screen-reader, keyboard and zoom checks belong to the Phase 6 templates (W5).

## As built
- [Authoring guide](../references/authoring-guide.md); seven templates; `tests/content-templates.spec.ts` checks each template both ways.
- The [Phase 4 audit](../reports/2026-12-21-phase-4-audit.md) found one guide error message that Astro replaces (G3) and that placeholders left in text fields don't fail on their own (G4).
