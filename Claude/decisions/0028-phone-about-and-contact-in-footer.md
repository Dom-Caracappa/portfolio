# 0028: On phones, About and Contact stay in the footer

- **Status:** Accepted (implemented in PR #12)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D19
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendation in the Phase 3 decision register

## Decision
Accepted as designed: on phones the Menu link jumps to the topic index (the four destinations), and About and Contact are reached from the footer. Revisit only with evidence, and with a canvas design first.

## As built
- `Masthead.astro` shows Menu below 761px; `tests/chrome.spec.ts` checks that it moves focus to the index heading.
