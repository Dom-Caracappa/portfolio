# 0011: Fonts are self-hosted WOFF2 subsets

- **Status:** Accepted (implemented in PR #8)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D2
- **Source:** Owner's written decision of 2026-12-20, stored verbatim in [Phase 3 D1–D9 decisions](../assignments/2026-12-20-phase-3-d1-d9-decisions.md)

## Context
Option A of the specification's D2 options.

## Decision
Archivo and Literata are self-hosted as subset WOFF2 files loaded with `@font-face`, with their OFL licences included, and no font package is added as a dependency.

## As built
- Files: `public/fonts/archivo/archivo-variable-latin.woff2`, `public/fonts/literata/literata-roman-variable-latin.woff2` and `…-italic-variable-latin.woff2`, each family with its `OFL.txt`. 241,568 bytes in all (236 KiB), within the 250 KiB budget.
- The subsets include → (U+2192), which Google's Latin subsets omit.
- Source commits and the subsetting command are recorded in `public/fonts/README.md` ([0031](0031-one-off-font-subsetting-tool.md)).
