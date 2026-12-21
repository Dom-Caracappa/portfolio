# 0010: Design tokens are CSS custom properties; Tailwind 3 stays during the transition

- **Status:** Accepted (implemented in PR #9 (tokens), used by every later step)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D1
- **Source:** Owner's written decision of 2026-12-20, stored verbatim in [Phase 3 D1–D9 decisions](../assignments/2026-12-20-phase-3-d1-d9-decisions.md)

## Context
Option A of the specification's D1 options.

## Decision
CSS custom properties are the source of truth for design tokens, and Astro scoped CSS consumes them. Tailwind 3 stays installed while the older pages still use it. There is no Tailwind 4 migration.

## As built
- All tokens live in `src/styles/tokens.css` (86 as built). Components read them with `var(--…)` in scoped CSS; new design-system components use no Tailwind classes.
- Tailwind 3 still generates utilities from words it finds in source files. Two clashes were found and avoided by renaming or rewording (`.contents` in P3-5; `visible` and `inline` in P3-6). See the [implementation report](../reports/2026-12-21-phase-3-implementation.md).
- Tailwind can be removed once Phase 6 has moved the older pages onto the design system.
