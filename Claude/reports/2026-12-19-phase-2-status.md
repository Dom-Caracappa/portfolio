# Phase 2 status

- **Prepared by:** Claude Code
- **As of:** 2026-12-19
- **Plan:** [Phase 2 technical foundation plan](2026-12-18-phase-2-plan.md)

Phase 2 is **in progress**. E2 does not complete it.

## Steps

| Step | Status | Verified by |
|---|---|---|
| E0 Safety baseline | Complete | Tag on GitHub (Dom and Claude); Netlify facts (Dom) |
| E1 Local build baseline | Complete | Locally (Claude) |
| E2 Toolchain pinning | Merged in PR #1; published to production as commit `4f2fae4`. Production log check pending | Locally (Claude); merge on GitHub (Claude); deploy preview log and production publish (Dom) |
| E3 Dependency tidy-up | Not started; changes the lockfile | — |
| E4 Stylesheet loading | Not started | — |
| E5 Titles and metadata | Not started | — |
| E6 CI | Not started; plan proposed | — |
| E7 Preview and deploy rules | Not started | — |
| E8 Defect fixes | Not started | — |
| E9 Accessibility baseline | Not started | — |
| E10 Release and rollback runbook | Not started | — |

None of the optional items has started.

## Open owner decisions
- Contact form: the Formspree integration requires owner verification.
- The missing Thermal Battery PDF: supply it, or remove the link?
- The unfinished Docs-as-Code page: finish it, or hide it?
- `.history/`: whether new snapshots should stop being committed.
- Root files: keep or remove `Presentation1 [Autosaved].pptx` and the duplicate `favicon.png`.
- Order: run E6 (CI) before E3?

## Manual Netlify checks outstanding
See the [E0 report](2026-12-19-phase-2-e0-baseline.md#netlify-settings-still-to-verify-by-hand). The most urgent is whether a `NODE_VERSION` environment variable is set.

## Risks
- **Live defects.** Missing custom CSS, the "DomWrites" titles, the broken PDF link and the likely date shift stay in production until E4, E5 and E8.
- **Node patches.** `.nvmrc` pins an exact Node release, so security patches must be adopted deliberately.
- **Old browser data.** The Browserslist data is about 20 months old.

## Recommendation
1. Add these governance records (a separate pull request).
2. Run E6 (CI: install and build only, no new dependencies) before E3, so every later change is checked automatically.
3. Then E7, E3, E4, E5, E8, E9 and E10, as one small, separately authorized pull request each.
