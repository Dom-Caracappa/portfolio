# 0058: Screenshots in a pinned Playwright image

- **Status:** Accepted, in effect since its pull request merged. Updated 2026-12-25 for Playwright 1.66.1 (see the end)
- **Date:** 2026-12-24
- **Decided by:** Dom Caracappa (chose "Pinned Docker image" after the first CI run under 0057); Claude Code (the method below)

## Context

Under decision 0057, CI's first run passed 410 of the 498 site tests but failed all 88 screenshot comparisons. The baselines had been recorded on another machine, and GitHub's runner draws text slightly differently:
- in 64 screenshots, 1–3% of the pixels differed;
- in 24, a line wrapped one word earlier, so the page was up to about 70 px taller.

Nothing had regressed: the same commit matched its baselines on the machine that recorded them.

## Decision

The screenshot baselines are recorded, and compared, only in Playwright's official image for v1.63.0 on Ubuntu 24.04, pinned by digest:

`mcr.microsoft.com/playwright@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27`

| Choice | Why |
|---|---|
| CI's whole job runs in the image (`container:`), with `setup-node` still installing Node from `.nvmrc` | One environment for every test; the Node pin still holds. The image brings the browsers, so the browser-install step from 0057 is gone |
| Pinned by digest, not by tag | A tag can be moved; a digest can't. Same as the commit-pinned actions |
| A CI step checks that `@playwright/test` is 1.63.0 | Updating Playwright without the image (or the reverse) fails loudly instead of rendering differently |
| `scripts/playwright-docker.sh` runs Playwright in the same image locally (`pnpm test:visual`, `test:visual:update`, `test:docker`). It reads the image from `ci.yml` | One place to change the image. Baselines recorded locally match CI's |
| Outside the image, `tests/visual.spec.ts` is skipped, with its reason shown | A comparison there would fail on rendering alone. CI always runs it, so no visual regression can merge unseen once `main` is protected |
| All 88 baselines re-recorded in the image | They differ from the old ones only in how text is drawn and, where that moves a line break, in page height. Reviewed side by side before committing |
| No tolerance added | A tolerance can't absorb a change in height, and it would hide small real regressions |

## Consequences

- Updating a screenshot needs Docker (Docker Desktop on a Mac).
- `pnpm test` on your own machine runs every test except the 88 comparisons.
- The image is 3.5 GB; CI downloads it at the start of each run, which adds time (measured on the first run).
- Supersedes the "Install the test browser" step of decision 0057.

## Update, 2026-12-25: Playwright 1.66.1

Playwright moved from 1.63.0 to 1.66.1, approved by Dom. The pinned image is now:

`mcr.microsoft.com/playwright@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199` (tag `v1.66.1-noble`)

The CI step checks for 1.66.1. Everything else in this decision holds.

- **Baselines:** 80 of the 88 are unchanged. The 8 of `/civicgrid/` were re-recorded: the new image's system monospace font, used for code names under decision D14, is slightly narrower, so one line in the "Reusable content" card wraps differently. Visitors see their own computer's monospace font, so the site itself doesn't change.
- **`scripts/playwright-docker.sh`:** the new image's Node.js 26 has no corepack, so the script installs pnpm at the version `package.json`'s `packageManager` names. Inside the container the tests run on Node 26. CI still installs Node 22 from `.nvmrc`, which has corepack, so CI is unchanged.
- **Playwright's breaking changes from 1.64 to 1.66** (actions wait for elements that aren't inert; CSS imports in tests; text in closed `<details>` left out of accessible names; cookie, proxy and API-request changes) don't affect these tests: the full suite passed in the new image apart from the 8 baselines.
