# 0015: The topic index shows its hub only from 960px

- **Status:** Accepted (implemented in PR #14)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D6
- **Source:** Owner's written decision of 2026-12-20, stored verbatim in [Phase 3 D1–D9 decisions](../assignments/2026-12-20-phase-3-d1-d9-decisions.md)

## Context
Between the canvas's 1440px and 390px boards, the hub floated over a single column and the padding zig-zagged (seen at 880px).

## Decision
The hub and staggered padding of the four-topic index appear only at 960px and wider. Below 960px the index is one column with uniform padding and no hub.

## As built
- Built in `TopicIndex.astro`. Below 960px an ink "Dom Caracappa · Index" strip from the phone board stands in for the hub.
- Tested in `tests/home.spec.ts` at 959 and 960px.
