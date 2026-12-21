# 0025: The navigation Contact button keeps the canvas height

- **Status:** Accepted (implemented in PR #12)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D15
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendation in the Phase 3 decision register

## Context
44px would have been consistency, not compliance; AR3 governs.

## Decision
The masthead Contact button stays about 38px tall, as on the canvas, rather than being raised to 44px. It passes WCAG 2.2 AA target size (2.5.8). On phones the navigation is replaced by the 44px Menu button.

## As built
- `Button variant="contact"`.
