# 0065: Go live: maintenance mode off, CivicGrid as a project, Thermal Battery removed

- **Status:** Accepted. Branch `claude/go-live`; in effect once Dom merges it
- **Date:** 2026-12-31
- **Decided by:** Dom Caracappa
- **Source:** Dom in the Claude Code session, 2026-12-31: "I need to get the new site up asap so that visitors can see the case studies I already have"; "Don't publish the Thermal Battery (I'm not sure what it is and its possibly something from a past role I cannot make public... CivicGrid is a fictional exercise I invented... not a real job"; and "Yes do both" to removing the Thermal Battery page and listing CivicGrid as a project.

## Decision

| Change | Why |
|---|---|
| **Maintenance mode off:** the `MAINTENANCE MODE` block is removed from `netlify.toml`, as `maintenance/README.md` describes. The security headers stay | Dom wants the new site up |
| **CivicGrid 500 is a project, not a case study,** and is published | CivicGrid is a fictional exercise Dom invented, not a job. A case study needs a `role` (Charter §5.2); a project doesn't. Its page, `/civicgrid/`, already says the product is fictional; its label there now reads "Project" too |
| **The Thermal Battery page and entry are removed from the site** (`src/pages/projects/thermal-battery-docs.astro`, `src/content/work/thermal-battery-docs.md`, its screenshots, its place in the tested pages, and its row in the design-system homepage mock-up) | Dom isn't sure what it is, and it may come from a past role that can't be made public. Unpublishing the entry wasn't enough: the old page was still built and would have been reachable at its address |

## Consequences

- With no featured case study, the homepage's "Selected work" lists the work entries as rows; CivicGrid comes first, as the newest.
- `/projects/thermal-battery-docs/` returns "not found".
- The Thermal Battery text stays in the repository's history, in the archived previous site (decision 0054) and in old reports. Removing it from there would rewrite history, which Dom's rules don't allow; if it proves confidential, that needs its own decision.
- The maintenance page (`public/maintenance.html`) and its test stay, as the README allows, so maintenance mode can be turned on again.
- Historical records (reports, earlier decisions, the P5-1 test fixtures) still mention Thermal Battery; they record what was true then.
