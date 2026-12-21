# 0016: The stacked hero centres a 300px picture below 960px

- **Status:** Accepted (implemented in PR #14)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D7 and K6
- **Source:** Owner's written decision of 2026-12-20, stored verbatim in [Phase 3 D1–D9 decisions](../assignments/2026-12-20-phase-3-d1-d9-decisions.md); K6 approved by the owner's reply "approved" the same day

## Context
Between the boards, the stacked hero kept its desktop picture size and the teal disc was cut off by the viewport edge.

## Decision
Below 960px the hero picture is centred at a maximum of 300px, with breakout offsets reduced in proportion and no clipping or horizontal overflow. K6 limits the offset reduction (×0.68) to 761–959px; on phones the offsets stay as drawn on the approved phone board.

## As built
- Built in `Hero.astro` (`--k: 0.68` at 761–959px). Tested in `tests/home.spec.ts` at 390px.
- At 320px (400% zoom) the decorative shapes are partly clipped; no content is lost ([audit](../reports/2026-12-21-phase-3-audit.md)).
