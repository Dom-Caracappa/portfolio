# 0052: P5-4 writes files first, and holds the form for Dom's entries

- **Status:** Accepted. P5-4a is implemented (#34); P5-4b and P5-4c are held by P1
- **Date:** 2026-12-22
- **Decided by:** Dom Caracappa
- **Phase 5 register IDs:** P1–P5
- **Source:** Owner's reply "Approve and build P5-4a" in the Claude Code session, 2026-12-22, to Claude's P5-4 plan ("Approve P1–P5 and authorize P5-4a?")

## Decision
| ID | Decision |
|---|---|
| P1 | P5-4a, the file writer and the endpoint, goes ahead. P5-4b (fields and help text from the schemas) and P5-4c (the form) wait until Dom has written one or more T4 entries and the requirements are revised |
| P2 | No `yaml` dependency: the writer changes only the lines of simple fields |
| P3 | Nested fields and media provenance aren't edited in the form; it shows them read-only, with the file and line. Media is P5-6 |
| P4 | The workbench doesn't delete entries; that stays a hand edit, visible in git |
| P5 | A second test setup starts `astro dev`, so the workbench screens get axe at 390 and 1440 px. Built with the form |

## As built
- `src/workbench/write.mjs` and `src/workbench/api.mjs`, with `tests/workbench-write.spec.ts` (#34). See the architecture document's §7.1.
- Not yet: P3 (needs the form) and P5 (built with the form).
- **Known gap for P5-4c.** The endpoint saves content that fails the checks and reports the problems; it doesn't refuse it. Setting `draft: false` while anything is unfinished is refused by the build, not by the endpoint (requirement R10).
