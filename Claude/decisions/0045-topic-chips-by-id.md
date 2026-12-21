# 0045: Topic chips take a topic id

- **Status:** Accepted (implemented in PR #21)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** U1, U2, U3, U4
- **Source:** Owner's reply "Approve and authorize" in the Claude Code session, 2026-12-21, to Claude's P4-4 plan

## Decision
On the design-system pages, topic chips take their label and colour from `topics.yaml` by id, instead of the canvas's example text (U1). The case-study example shows the Structured authoring topic instead of a DITA chip, since DITA is a tool (U2). `TopicChip` takes a topic id, as do the journal components; `Chip kind="topic"` stays as the lower-level primitive (U3). The gallery's Topics section lists all twelve topics (U4).

## As built
- `src/components/ds/TopicChip.astro` and `src/lib/content/topics.ts`. An unknown id stops the build.
- `tests/topic-chips.spec.ts`. Only the two design-system pages changed.
