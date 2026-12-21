# 0044: Tailwind doesn't scan the content folders

- **Status:** Accepted (implemented in PR #20)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** T3
- **Source:** Owner's reply "Approve and authorize" in the Claude Code session, 2026-12-21, to Claude's P4-3 plan

## Decision
Tailwind's content scan skips `src/content/` and `src/lib/content/`, so words in entries and content code never add CSS to the old pages.

## As built
- Two negated globs in `tailwind.config.mjs`. Found when words such as "lowercase" and "filter" in new files added Tailwind classes to the built CSS. Verified by adding class names to an entry: the CSS stayed identical.
