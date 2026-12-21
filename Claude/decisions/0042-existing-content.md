# 0042: Dom writes the content; existing content moves unchanged

- **Status:** Accepted (implemented in PR #20)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** Q9, Q15, Q16, Q20, Q21, Q22, Q24, Q29, T1, T4
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendations in the content model's decision register, reviewed in four groups (groups 1–3 approved) (Q9–Q29); Owner's reply "Approve and authorize" in the Claude Code session, 2026-12-21, to Claude's P4-3 plan (T1, T4)

## Decision
Dom writes the site's content. Claude moves existing text unchanged and writes nothing in Dom's voice. Docs-as-Code, FastAPI and Pi-Hole are `work` entries of kind `project`, linking to their GitHub Pages sites, which stay external. The Thermal Battery entry has no download until the PDF is supplied. CivicGrid is a case study with its WebHelp editions as artifacts. The About and introduction text stays where it is until the About page is built. The Wireframe Globe is a `dormant` Laboratory entry, with its lists for Dom to write. The old homepage and `/projects/` keep reading `workItems.json` until Phase 6 replaces them (T1). Entries that need Dom's text wait for it (T4).

## As built
- `src/content/work/`: `docs-as-code-starter.md`, `fastapi-docs-example.md`, `pi-hole-setup.md`, copied unchanged from `workItems.json`.
- Waiting for Dom's text: CivicGrid (role), Thermal Battery (date), the Globe (`works`, `limitations`), the CivicGrid diagram (creator, text equivalent).
- Still open: Q17 (contact form), Q18 (PowerPoint), Q19 (`.history/`), Q23 (material outside the repository, provisional).
