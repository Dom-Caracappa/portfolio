# 0021: Status colour is a system rule; Complete is leaf, Archived is hatched cream

- **Status:** Accepted (implemented in PR #11)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D11
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-20, to Claude's recommendation in the Phase 3 decision register

## Decision
Status colour is a system rule. Every chip carries its word and a 3px ink border, so colour is never the only signal. Complete is leaf. Archived is cream with a diagonal hatch on a leading strip only, never behind the text; the hatch is dropped in forced colours. Topic colours are decided separately (D12).

## As built
- Tokens `--status-in-development` (yellow), `--status-dormant` (blue), `--status-planned` (cream), `--status-complete` (leaf), `--status-archived` (cream). Built in `Chip.astro` and shown in the gallery.
