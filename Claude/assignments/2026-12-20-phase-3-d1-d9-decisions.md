D1–D9 decisions are approved as follows:

* D1: Approve option A. CSS custom properties are the design-token source of truth; Astro scoped CSS consumes them. Retain Tailwind 3 during the transition. No Tailwind 4 migration.
* D2: Approve option A. Self-host subset WOFF2 files with `@font-face`, include OFL licenses, and avoid font dependencies.
* D3: Confirm Archivo variable font at 68% width-axis setting for condensed display typography. Verify the variable font's declared range and browser rendering.
* D4: Complete E3, E4 and E5 before P3-1. E6 CI is already implemented and passed its PR checks. Keep prerequisite work independently scoped.
* D5: Approve Playwright and axe-core as development dependencies. Use them for browser, responsive, interaction, screenshot and automated accessibility checks. Retain manual accessibility review. No separate visual-regression service.
* D6: Approve the tablet topic-index correction: hub and staggered padding only at ≥960px; single-column layout, uniform padding and no hub below 960px.
* D7: Approve the stacked hero correction below 960px: centred 300px picture, proportionally reduced breakout offsets, no clipping or horizontal overflow.
* D8: Approve a 3px cream focus ring with 4px offset on inverse/ink surfaces. Verify visibility and clipping.
* D9: Approve 760/761px for the navigation switch and 960px for wide compositions.

Additional acceptance requirements:

1. Test responsive boundaries at 760, 761, 959, 960 and 961px, as well as the existing 390, 880 and 1440px comparison widths.
2. Treat the 145 proposed tokens as an inventory to rationalize, not a required count. Avoid redundant or unused tokens.
3. Preserve Concept E as the visual authority. D6 and D7 are authorized responsive corrections, not permission for broader aesthetic reinterpretation.

Please record these decisions in the draft decision register and update any affected specifications. Do not begin implementation yet. Return the revised decision register and identify any contradictions between the decisions and the implementation sequence. No branch, commit, push or deployment.