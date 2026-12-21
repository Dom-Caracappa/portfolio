# 0026: Marker bands stay, under rules

- **Status:** Accepted (implemented in PR #14)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D17
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendation in the Phase 3 decision register

## Decision
Both marker bands stay, as on the canvas: blue, then yellow. They are for display type only, at most two per headline, in expressive mode only, with `box-decoration-break: clone`, and dropped in forced colours.

## As built
- `Marker.astro`. Tested in `tests/home.spec.ts`: the band shows only when the section's mode is expressive.
