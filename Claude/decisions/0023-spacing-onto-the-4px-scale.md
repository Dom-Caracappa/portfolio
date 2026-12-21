# 0023: Off-scale canvas spacing rounds onto the 4px scale

- **Status:** Accepted (implemented in PR #9)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D13
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-20, to Claude's recommendation in the Phase 3 decision register

## Context
AR3 argued for caution; the rounding keeps every change within 2px.

## Decision
The canvas's off-scale spacing values (6, 10, 14, 18, 22 and 26px) round onto the 4px scale, each by 2px or less. The heading patch keeps its 4px/10px padding. The case-study title keeps its own size range (34–48px) as a component constant rather than merging into section headings.

## As built
- The mapping is in the [specification](../references/design-system-specification.md#42-spacing-scale).
