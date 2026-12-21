# 0037: Entry addresses, slugs, drafts and the public repository

- **Status:** Accepted (implemented in PR #19)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** Q3, Q4, Q10, Q13
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendations in the content model's decision register, reviewed in four groups (groups 1–3 approved)

## Decision
Entries live at `/practice/<slug>/`, `/work/<slug>/`, `/lab/<slug>/` and `/journal/<slug>/`, with trailing slashes; redirects from today's pages are decided in Phase 6. The slug is the file name: lower-case letters, numbers and single hyphens, up to 60 characters, never changed once published. An entry is published unless `draft: true`; Laboratory entries also carry a work `status`. Because the repository is public, unfinished writing stays out of it until it may be read, and `draft` is only for entries that are fine to be seen in progress.

## As built
- `slugFromFileName` in `src/content.config.ts` stops the build on a bad file name. `draft` defaults to false.
- No pages are built from the collections until Phase 6. The [Phase 4 audit](../reports/2026-12-21-phase-4-audit.md) records that duplicate ids in the YAML collections aren't caught (G1).
