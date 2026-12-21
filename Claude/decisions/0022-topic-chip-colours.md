# 0022: A topic chip takes its destination's colour

- **Status:** Accepted (implemented in PR #14)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D12
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendation in the Phase 3 decision register

## Decision
A topic takes the colour of the destination it belongs to. Topics with no destination are yellow.

## As built
- `Chip kind="topic"` with an optional `destination`. The canvas examples are hard-coded in the composition: Documentation (teal), Field note · QUIRE (leaf), AI governance (blue), Public policy (yellow).
- The real topic-to-destination map is Phase 4 taxonomy.
