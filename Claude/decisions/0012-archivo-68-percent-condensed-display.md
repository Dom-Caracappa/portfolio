# 0012: Condensed display type is Archivo at 68% width

- **Status:** Accepted (implemented in PRs #8 and #9)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D3
- **Source:** Owner's written decision of 2026-12-20, stored verbatim in [Phase 3 D1–D9 decisions](../assignments/2026-12-20-phase-3-d1-d9-decisions.md)

## Decision
Condensed display typography uses the Archivo variable font at `font-stretch: 68%`. The font's declared axis range and browser rendering were to be verified.

## As built
- Verified 2026-12-20 in Chromium: the upstream font declares width 62–125% and weight 100–900; 68% renders at 71% of normal width. Firefox and Safari have not been checked ([audit](../reports/2026-12-21-phase-3-audit.md), "Not tested here").
- `@font-face` declares `font-stretch: 62% 125%`, so engines apply the width axis. The CSS keyword `condensed` (75%) is never used.
