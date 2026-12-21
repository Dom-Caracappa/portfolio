# 0032: Destinations without a page are plain text, not links

- **Status:** Accepted (implemented in PRs #12 and #14)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** Owner decision in P3-5
- **Source:** Owner's answer "Plain text until built (Recommended)" to Claude's question in the Claude Code session, 2026-12-21

## Decision
Practice, Laboratory and Journal have no pages yet, so they render as plain text, not links, until their pages exist. No URLs are invented ahead of Phase 4. The RSS link is left out until a feed exists.

## As built
- `site-nav.ts` gives Work an `href` (`/projects/`) and leaves the others without one; the masthead, footer and topic index render text for them. The journal entries and the "Continue reading" button wait for the journal too.
- Tested in `tests/chrome.spec.ts` and `tests/home.spec.ts`.
