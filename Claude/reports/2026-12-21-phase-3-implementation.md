# Phase 3 implementation report

- **Date:** 2026-12-21
- **Author:** Claude Code, under decision D23 ([0033](../decisions/0033-record-and-audit-phase-3.md))
- **Covers:** the Phase 2 prerequisites E3–E5 that Phase 3 began with ([0013](../decisions/0013-phase-2-prerequisites-first.md)), and Phase 3 steps P3-T to P3-6: pull requests #4 to #14
- **Brief:** [Phase 3 Assignment 01](../assignments/2026-12-20-phase-3-assignment-01.md); decisions D1–D9 and AR1–AR3 in [the owner's approval](../assignments/2026-12-20-phase-3-d1-d9-decisions.md)
- **Results:** the [design system specification](../references/design-system-specification.md) and [component reference](../references/design-system-components.md) record what was built; the [Phase 3 audit](2026-12-21-phase-3-audit.md) records how it measures

## Summary

Phase 3 built the Concept E design system and stopped there, as D22 set ([0030](../decisions/0030-phase-3-stops-at-components.md)):

- **Foundations:** self-hosted fonts, 86 design tokens, base styles scoped to a `.ds` surface, and a Playwright and axe-core test suite.
- **Components:** 19, in `src/components/ds/`: seven primitives, the masthead and footer, eight homepage parts and two React islands.
- **Where to see it:** two unlinked `noindex` gallery pages, `/design-system/` and `/design-system/homepage/`. The second composes the Concept E homepage from the components.
- **Public pages:** unchanged in appearance. They don't use the design system and move to it in Phase 6. The only change to them was E5's page titles and metadata and PR #13's reduced-motion fix.

Every step was authorised separately by Dom; Dom merged every pull request.

## Steps

Merge times are UTC. All facts in this table are **Verified by Claude (GitHub)**.

| Step | Pull request | Branch | Merge commit | Merged |
|---|---|---|---|---|
| E3 | [#4 Remove duplicate Tailwind dependencies](https://github.com/Dom-Caracappa/portfolio/pull/4) | `claude/e3-dependency-tidy` | `6090329` | 2026-12-20 05:35 |
| E4 | [#5 Load global stylesheet from BaseLayout](https://github.com/Dom-Caracappa/portfolio/pull/5) | `claude/e4-stylesheet-loading` | `8c05cba` | 2026-12-20 05:52 |
| E5 | [#6 Add page titles and metadata](https://github.com/Dom-Caracappa/portfolio/pull/6) | `claude/e5-titles-metadata` | `9a72925` | 2026-12-20 06:06 |
| P3-T | [#7 Add Playwright and axe test harness](https://github.com/Dom-Caracappa/portfolio/pull/7) | `claude/p3t-test-harness` | `e309d95` | 2026-12-20 06:13 |
| P3-1 | [#8 Add self-hosted Archivo and Literata fonts](https://github.com/Dom-Caracappa/portfolio/pull/8) | `claude/p3-1-fonts` | `5903818` | 2026-12-20 06:20 |
| P3-2 | [#9 Add design tokens and base styles](https://github.com/Dom-Caracappa/portfolio/pull/9) | `claude/p3-2-tokens-base` | `6055aa7` | 2026-12-20 06:36 |
| P3-3 | [#10 Add design-system gallery page](https://github.com/Dom-Caracappa/portfolio/pull/10) | `claude/p3-3-gallery` | `dfcd9bc` | 2026-12-20 06:54 |
| P3-4 | [#11 Add design-system primitives](https://github.com/Dom-Caracappa/portfolio/pull/11) | `claude/p3-4-primitives` | `3c2a42c` | 2026-12-21 02:47 |
| P3-5 | [#12 Add site chrome to the design-system surface](https://github.com/Dom-Caracappa/portfolio/pull/12) | `claude/p3-5-chrome` | `e99e661` | 2026-12-21 03:39 |
| Fix | [#13 Respect reduced motion for smooth scrolling](https://github.com/Dom-Caracappa/portfolio/pull/13) | `claude/reduced-motion-scroll` | `671ac54` | 2026-12-21 03:45 |
| P3-6 | [#14 Build homepage sections as a gallery composition](https://github.com/Dom-Caracappa/portfolio/pull/14) | `claude/p3-6-home` | `6c64d10` | 2026-12-21 04:14 |
| P3-7a | [#15 Add Phase 3 design-system audit report](https://github.com/Dom-Caracappa/portfolio/pull/15) | `claude/p3-7a-audit` | — | open when this was written |

**Checks:** before each merge, the pull request's GitHub checks passed: "Install and build" (the workflow from E6, PR #3), GitGuardian, and the Netlify deploy preview that Netlify reports to GitHub. **Verified by Claude (GitHub).** Claude has no Netlify access; the production deploy after each merge is for Dom to confirm ([0005](../decisions/0005-netlify-owner-verification.md)).

## What each step delivered

### E3: duplicate Tailwind removed (#4)
- `package.json` and `pnpm-lock.yaml`: the unused Tailwind 4 Vite plugin (`@tailwindcss/vite`) and a second listing of `@astrojs/tailwind` removed from `dependencies`; the copy in `devDependencies` and Tailwind 3.4.1 stay for the older pages ([0010](../decisions/0010-design-tokens-css-custom-properties.md)). Resolves conflict C12.

### E4: global stylesheet loaded (#5)
- `BaseLayout.astro` now imports `global.css`, which no page had loaded before; the unused `src/pages/_app.astro` that tried to was removed, and the Tailwind integration no longer injects a second copy of its base styles (`applyBaseStyles: false`). Resolves C11.

### E5: titles and metadata (#6)
- Every public page has its own title and description; `BaseLayout` takes them as props, and `astro.config.mjs` sets the production address used for canonical and Open Graph URLs.

### P3-T: test harness (#7)
- Playwright and axe-core, pinned as development dependencies ([0014](../decisions/0014-playwright-and-axe-testing.md)); `playwright.config.ts`; visual baselines for the public pages at the AR1 widths; `tests/README.md` on how to run it. The suite runs locally; running it in CI is open decision D25.

### P3-1: fonts (#8)
- Archivo and Literata as subset variable WOFF2 files with their OFL licences and a README recording sources, tool versions and the subsetting command ([0011](../decisions/0011-self-hosted-subset-fonts.md), [0031](../decisions/0031-one-off-font-subsetting-tool.md)); `fonts.css` with metric-adjusted fallbacks; Archivo preloaded. 241,568 bytes in all, inside the 250 KiB budget.

### P3-2: tokens and base styles (#9)
- `tokens.css` (colour, type, space, layout, frame, shadow, tilt, grid, focus and control tokens) and `base.css` (type roles, links, focus ring, skip link, reduced motion), all under `.ds`. `BaseLayout` gains `surface="ds"`. Decisions applied: [0010](../decisions/0010-design-tokens-css-custom-properties.md), [0012](../decisions/0012-archivo-68-percent-condensed-display.md), [0017](../decisions/0017-cream-focus-ring-on-ink.md), [0018](../decisions/0018-breakpoints-760-and-960.md), [0023](../decisions/0023-spacing-onto-the-4px-scale.md), [0024](../decisions/0024-system-monospace-for-code.md).

### P3-3: gallery page (#10)
- `/design-system/`, `noindex` and unlinked ([0029](../decisions/0029-gallery-production-noindex.md)), showing the tokens and type roles; accessibility and responsive tests for it.

### P3-4: primitives (#11)
- ColourKey, Frame, Chip, Button, SectionHeading, GridPaper, Picture and `palette.ts`, each shown in the gallery in all variants and states; interaction tests for lift and land. Decisions applied: [0020](../decisions/0020-lift-and-land.md), [0021](../decisions/0021-status-chip-colours.md), [0022](../decisions/0022-topic-chip-colours.md); D11 added two status tokens, bringing the total to 86.

### P3-5: site chrome (#12)
- Masthead, Footer and `site-nav.ts`; `BaseLayout` adds the skip link, colour key, masthead and footer on the design-system surface, with header and footer outside `main` (C9). Destinations without pages render as text ([0032](../decisions/0032-unbuilt-destinations-as-plain-text.md)). Decisions applied: [0025](../decisions/0025-nav-contact-keeps-canvas-height.md), [0028](../decisions/0028-phone-about-and-contact-in-footer.md). Chrome tests added.

### Fix: reduced-motion scrolling (#13)
- `global.css` applied smooth scrolling to every visitor; it now does so only without a reduced-motion preference. Found during P3-5. Affects the public pages too.

### P3-6: homepage sections (#14)
- Hero, TopicIndex, CaseStudyFeature, WorkRow, LabPlate, JournalLead, JournalEntry and Marker; the ContactForm and GlobeExhibit islands; `/design-system/homepage/`, composing the Concept E homepage with no JavaScript; homepage tests and visual baselines.
- `Globe.tsx` gained optional props so the exhibit can pause it; its default behaviour is unchanged.
- Decisions applied: [0015](../decisions/0015-topic-index-tablet-layout.md), [0016](../decisions/0016-stacked-hero-below-960.md), [0026](../decisions/0026-marker-bands.md), [0027](../decisions/0027-hero-chips-decorative.md).
- Two changes from the draft specification, both found while building: the hero uses flexbox at the canvas's proportions instead of a 7:5 grid, and whole-card links are named by their full visible text (WCAG 2.5.3). See the specification's [§13](../references/design-system-specification.md#13-where-the-build-differs-from-the-draft).

## Not done in Phase 3

- No public page uses the design system. The public homepage, projects pages and CivicGrid page are Phase 6.
- No interior page templates (open decision D20) and no hero picture (open decision D16).
- The test suite doesn't run in CI (open decision D25).
- The audit's findings F1–F7 are recorded, not fixed; each fix is a separate step for Dom to authorise.
- Screen-reader testing is Dom's, using the checklist in the audit's Appendix A.

The preserved material (`.history`, the Three.js globe, CivicGrid, Thermal Battery) is untouched apart from `Globe.tsx`'s optional props, and the `pre-overhaul-2026` tag is unchanged.
