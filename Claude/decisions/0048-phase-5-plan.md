# 0048: Phase 5 builds a local authoring workbench in eight steps

- **Status:** Accepted. P5-0 to P5-4a are implemented (PR #25 to #34); P5-4b to P5-7 are not
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 5 register IDs:** The Phase 5 plan; Y1–Y7
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's Phase 5 plan. Until this record, the plan existed only in Claude's session notes, outside the repository; this record is written from those notes and the session transcript, on 2026-12-23

## Decision
Phase 5 builds a tool for writing and checking content, in eight steps, each its own pull request and authorization:

| Step | What |
|---|---|
| P5-0 | Fix the Phase 4 audit findings G1–G4: duplicate YAML ids fail; typed bullets are checked; the guide's `aiGenerated` message is corrected; leftover `<<placeholders>>` fail |
| P5-1 | Requirements from real authoring: Dom writes the four T4 entries, a friction log records what gets in the way, and a requirements document follows |
| P5-2 | Architecture: compare scripts (A), a local browser workbench (B, the leaning), a hosted tool using the GitHub API (C) and an off-the-shelf CMS (D). Docs only |
| P5-3 | Foundation: a development-only workbench, kept out of the production build, with a read-only list of entries and their check results |
| P5-4 | Structured entry: forms built from the schemas, writing only inside `src/content/` |
| P5-5 | Preview with the real design-system components |
| P5-6 | Media entries and publishing: a checklist, the changes, and the git commands. The workbench never commits or pushes |
| P5-7 | Record and audit |

With seven decisions:

| ID | Decision |
|---|---|
| Y1 | Local only: it runs in `astro dev` on Dom's computer. No hosting, logins or credentials |
| Y2 | One author: Dom |
| Y3 | Git and GitHub stay the source of truth. The workbench shows the changes and the commands; Dom commits, pushes and opens pull requests |
| Y4 | Requirements come from real authoring: the T4 entries |
| Y5 | G1–G4 are fixed first, as one step |
| Y6 | No new dependencies by default |
| Y7 | Built from the existing design-system components and tokens. Screens they don't cover are brought to Dom first. The workbench meets WCAG 2.2 AA, with ATAG 2.0 Part B as the reference for authoring tools |

## As built so far
- P5-0 (#25); P5-1a (#26, #27); P5-1b (#28); P5-2 (#29); P5-3a (#30); P5-3b (#31); P5-3c (#32); P5-3d (#33); P5-4a (#34).
- Y4 hasn't been met yet: the T4 entries hold placeholders, not Dom's text ([0049](0049-p5-1-plan.md)). P5-3 and P5-4a were built on the architecture Dom approved ([0050](0050-workbench-architecture.md)) before the requirements were revised from his authoring; [0052](0052-p5-4-decisions.md) P1 holds the form until they are.
- Y6: no dependency has been added. The only `package.json` change in Phase 5 is the `content:check` script.
- **Authorization note.** On 2026-12-22 Dom gave a one-hour general yes ("For the next hour, just assume I say yes to everything", about 19:46 to 20:46 UTC). Under it, Claude built, committed and opened P5-3c (#32) and P5-3d (#33), and stacked #33 on #31 and #32, without asking for each step by name. Dom approved the content of P5-3c's patterns explicitly ([0051](0051-workbench-screen-patterns.md)). Dom merged every pull request.
