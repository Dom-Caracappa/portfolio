# 0024: Code samples use the system monospace stack

- **Status:** Accepted (implemented in PR #9)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D14
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-20, to Claude's recommendation in the Phase 3 decision register

## Decision
`--font-mono` is the system monospace stack, at 0.9em of the surrounding text, for technical samples only. Concept E has no monospace face.

## As built
- `--font-mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;` applied to `code`, `kbd`, `samp` and `pre` in `.ds`.
