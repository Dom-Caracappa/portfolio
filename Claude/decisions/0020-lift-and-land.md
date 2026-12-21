# 0020: Framed controls lift on hover and land on press

- **Status:** Accepted (implemented in PR #11)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D10
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-20, to Claude's recommendation in the Phase 3 decision register

## Context
The alternative was the canvas's underline-only behaviour.

## Decision
Framed controls with a hard shadow lift on hover (−2px/−2px, shadow +2px) and land on their shadow when pressed, over 120ms ease-out, animating only `transform` and `box-shadow`. The lift applies only where the device can hover. Under reduced motion nothing moves; the shadow turns ink instead. Exceptions: topic-index quadrants (underline and an inset focus ring) and text links (underline).

## As built
- Shared `.ds .press` rules in `src/styles/base.css`, used by `Button` and by `Frame` when it is a link. Tested in `tests/interaction.spec.ts`.
