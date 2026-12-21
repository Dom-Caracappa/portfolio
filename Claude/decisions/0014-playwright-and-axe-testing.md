# 0014: Playwright and axe-core are the test tools; manual review stays

- **Status:** Accepted (implemented in PR #7)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D5
- **Source:** Owner's written decision of 2026-12-20, stored verbatim in [Phase 3 D1–D9 decisions](../assignments/2026-12-20-phase-3-d1-d9-decisions.md)

## Decision
Playwright and axe-core are development dependencies for browser, responsive, interaction, screenshot and automated accessibility checks. Manual accessibility review continues. No separate visual-regression service is used.

## As built
- Added in PR #7 with screenshot baselines of the five existing pages at the AR1 widths. `@axe-core/playwright` wraps axe-core.
- The suite runs locally only. Running it in CI is open decision D25 ([specification](../references/design-system-specification.md#open-decisions)).
- The manual review was carried out in the [Phase 3 audit](../reports/2026-12-21-phase-3-audit.md); the screen-reader part is a checklist for the owner.
