# 0019: Phase 3 acceptance requirements AR1–AR3

- **Status:** Accepted (applied in every Phase 3 step)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** AR1–AR3
- **Source:** Owner's written decision of 2026-12-20, stored verbatim in [Phase 3 D1–D9 decisions](../assignments/2026-12-20-phase-3-d1-d9-decisions.md)

## Decision
1. **AR1:** test the responsive boundaries 760, 761, 959, 960 and 961px, plus the comparison widths 390, 880 and 1440px.
2. **AR2:** treat the 145 proposed tokens as an inventory to rationalise, not a required count; avoid redundant or unused tokens.
3. **AR3:** Concept E stays the visual authority. D6 and D7 are authorised responsive corrections, not permission for broader aesthetic reinterpretation.

## As built
- **AR1:** `tests/pages.ts` lists the eight widths; the overflow and screenshot checks use all of them.
- **AR2:** the inventory went from 142 to 84 tokens, then 86 with the two statuses from D11. The audit found two spacing tokens used by no component (finding F6).
- **AR3:** applied in later decisions, for example D15 and D19, which kept the canvas as drawn.
