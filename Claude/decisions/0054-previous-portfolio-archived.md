# 0054: The previous portfolio is archived, not deployed

- **Status:** Accepted. On branch `claude/archive-pre-v1`; not merged
- **Date:** 2026-12-23
- **Decided by:** Dom Caracappa ("Additional requirement: preserve the previous portfolio"); Claude Code (the choice of commit and method, below)

## Decision

Before any cleanup or removal of legacy files, the site that Portfolio V1 replaced is preserved as a historical release:

| What | Where |
|---|---|
| The commit | `1b56489cc852c04fdcc03ff1938dc7fc1f5a84e6`, the last `main` before V1's merge (`846078d`) |
| A permanent tag | `archive/pre-portfolio-v1`, annotated, on that commit |
| The source tree | branch `archive/pre-portfolio-v1-source`, on that commit |
| A static snapshot | `archive/pre-portfolio-v1/` (`site/` opens from disk; `as-served/` is the unmodified build), with its README |
| A ZIP of it | `archive/domcaracappa-pre-portfolio-v1.zip` (5.7 MB) |

It isn't deployed, has no public route, and changes nothing in Netlify. The existing tags `pre-overhaul-2026` and `baseline/pre-phase2` are unchanged.

## Why this commit

Netlify publishes `main`, so the last version visitors saw is the last `main` before V1. `baseline/pre-phase2` (`3b70135`) was production when the redesign began, but Phases 2 to 5 published changes after it: page titles and descriptions, fonts, reduced-motion scrolling, and the `/design-system/` gallery. Both commits were built and compared. The old pages' content and layout are the same. The screenshots differ only in the homepage's drop cap. The README gives the evidence.

## Method

The commit was built with its own pinned toolchain. Its output was copied twice, once as served and once with root addresses made relative so it opens from disk. No content was changed. Verification is recorded in the archive's README.

## Consequences

- The ZIP is committed to the repository so that it can be downloaded from GitHub, which adds 5.7 MB. The two extracted copies share most of their files with existing history.
- `archive/` sits outside `src/` and `public/`. Astro, Tailwind, TypeScript, the content checks and the tests don't read it, and `dist/` never contains it.
- Removing the previous site's unused source files (handbook §11) can be considered once this is merged. It still needs Dom's approval.
