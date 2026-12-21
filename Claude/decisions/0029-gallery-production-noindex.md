# 0029: The design-system gallery is a production noindex page

- **Status:** Accepted (implemented in PR #10; extended in PR #14)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D21
- **Source:** Owner's reply "Production noindex page" in the Claude Code session, 2026-12-20, choosing among the options in the Phase 3 decision register

## Context
Resolved contradiction K7: a preview-only page would have needed a Netlify build switch.

## Decision
The gallery is a production page at `/design-system/`, unlinked and marked `noindex`. There is no build switch, so deploy previews stay identical to production.

## As built
- `/design-system/` (PR #10). P3-6 added a second noindex page, `/design-system/homepage/`, under [0030](0030-phase-3-stops-at-components.md).
