# 0027: The hero destination chips are decorative

- **Status:** Accepted (implemented in PR #14)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D18
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendation in the Phase 3 decision register

## Decision
The four destination chips above the hero headline are decorative (`aria-hidden`). The masthead navigation already links the destinations.

## As built
- Built in `Hero.astro`; tested in `tests/home.spec.ts`.
