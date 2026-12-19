# 0001: Keep Astro as the framework

- **Status:** Accepted
- **Date:** 2026-12-18
- **Decided by:** Dom Caracappa
- **Source:** [Phase 2 plan brief](../assignments/2026-12-18-phase-2-plan-brief.md); [Phase 2 plan](../reports/2026-12-18-phase-2-plan.md)

## Context
The site is built with Astro 5 (static output) with React islands. The Charter's technical direction keeps Astro, and the Phase 2 brief made Astro the presumed framework unless the assessment found a compelling reason to reconsider.

## Decision
Astro stays. The Phase 2 assessment found no compelling reason to move: the site is static, deploys to Netlify, and Astro islands suit the few interactive parts (for example the Three.js globe and the contact form).

## Consequences
Framework upgrades are optional, separate changes, made only once CI exists.
