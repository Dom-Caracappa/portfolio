# 0041: Case studies have six sections; Laboratory entries state what works

- **Status:** Accepted (implemented in PR #19)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** Q8, Q11, Q12, Q14
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendations in the content model's decision register, reviewed in four groups (groups 1–3 approved)

## Decision
A case study's body has the sections Problem, My role, Approach, Work performed, Artifact and Outcomes, in that order, and needs a `role`. An entry whose content lives elsewhere uses `linkTo` and has no body. Every Laboratory entry lists what works, what's planned and its limitations; only a planned entry may leave `works` and `limitations` empty. Links from work to practice entries are optional until practice entries exist, then required for case studies.

## As built
- Schema rules in `src/lib/content/schemas.ts`; the section and `linkTo` checks in `src/lib/content/markdown-checks.mjs`.
- The Q14 requirement switches on in a later step, once practice entries exist.
