# 0043: Content checks run in the build

- **Status:** Accepted (implemented in PR #19)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** R1, R2, R3
- **Source:** Owner's reply "Approve and authorize" in the Claude Code session, 2026-12-21, to Claude's P4-2 plan

## Decision
The Markdown checks run during `astro build`, so they run on every pull request through the existing build check, not only in local tests (R1). A body image with empty alt is listed as a warning, not a failure, because empty alt is right for a decorative image (R2). Link text that is only "click here", "here", "read more", "more", "learn more", "this link", "link" or "this page" stops the build (R3).

## As built
- `src/lib/content/markdown-checks.mjs`: a remark plugin and the `contentChecks()` integration in `astro.config.mjs`. Astro only logs errors raised while it loads entries, so the integration fails the build when any were found.
- Checks: case-study sections, `linkTo` with no body, heading levels, link text and bare addresses; empty alt as a warning.
