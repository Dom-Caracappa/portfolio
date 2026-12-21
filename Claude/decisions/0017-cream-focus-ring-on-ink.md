# 0017: The focus ring is cream on ink surfaces

- **Status:** Accepted (implemented in PRs #9 and #12)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D8
- **Source:** Owner's written decision of 2026-12-20, stored verbatim in [Phase 3 D1–D9 decisions](../assignments/2026-12-20-phase-3-d1-d9-decisions.md)

## Decision
On inverse (ink) surfaces the focus ring is a 3px cream outline with a 4px offset. Its visibility and clipping are to be verified.

## As built
- `--focus-color-inverse` switches under `[data-surface="inverse"]`; the footer uses it.
- Verified on the built footer at 390 and 1440px (`tests/chrome.spec.ts`): every footer control keeps its whole ring inside the footer and the viewport.
