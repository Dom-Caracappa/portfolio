# 0038: A controlled topic list, kept separate from tools

- **Status:** Accepted (implemented in PR #19 (list), #20 (entries))
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** Q5, Q30, R4, T2
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendations in the content model's decision register, reviewed in four groups (groups 1–3 approved) (Q5, Q30); Owner's reply "Approve and authorize" in the Claude Code session, 2026-12-21, to Claude's P4-2 plan (R4); Owner's reply "Approve and authorize" in the Claude Code session, 2026-12-21, to Claude's P4-3 plan (T2)

## Decision
Topics are subjects, from a controlled list of twelve; each has at most one destination, which sets its chip colour ([0022](0022-topic-chip-colours.md)). An unknown topic stops the build. Tools and formats (DITA, Sphinx, MkDocs…) are a separate plain-text `tools` list on work entries, not topics. The list was added with the schemas (R4). The existing tags map to topics and tools as in the P4-3 entries; CivicGrid will take the topics Structured authoring and Technical documentation, and the tools DITA and Oxygen XML Editor (T2).

## As built
- `src/content/topics.yaml`; references checked to exist in `src/content.config.ts`.
- The three P4-3 work entries use topics and tools as decided.
