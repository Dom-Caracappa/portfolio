# 0053: Portfolio V1, built to Dom's implementation directive

- **Status:** Accepted. Implemented on branch `claude/v1-site`; not merged
- **Date:** 2026-12-23
- **Decided by:** Dom Caracappa (the directive); Claude Code (the engineering choices below, as the directive authorizes)
- **Source:** Dom's "Portfolio V1 — Implementation Directive" in the Claude Code session, 2026-12-23

## Decision

Dom directed Claude to take the repository to a complete, content-driven Portfolio V1: every page type built from the content collections in Concept E, a working local workbench, checks that agree with the build, and documentation for Dom as maintainer. Routine engineering choices are Claude's, recorded here; visual direction, positioning, paid services, security trade-offs and irreversible repository operations stay Dom's. Claude may branch, commit and push; Dom merges.

Where the directive conflicts with earlier records, the directive wins. The earlier records stay as they were; what V1 supersedes is listed below.

## What it supersedes

| Earlier | Now |
|---|---|
| 0052 P1: the form waits for Dom's T4 entries | The form is built (the directive asks for it). Dom's T4 entries are still drafts |
| 0052 P3: media is read-only in the workbench; media is P5-6 | The workbench adds images with complete provenance; existing records are still hand edits |
| 0050 H6 / requirement R23: the workbench runs no Git | The Changes screen runs read-only `git status` and `git rev-parse` to list changed files. It runs nothing that writes, and the endpoint still runs no Git |
| P3-5: a destination without a page is plain text | Every destination has its page |
| D22: the live homepage keeps the old site until Phase 6 | The homepage is the Concept E composition, filled from the collections |
| Phase plan P6 and P7 as separate phases | V1 covers the pages, QA and handover in one branch, in logical commits |

## Engineering choices

| # | Choice | Why |
|---|---|---|
| V1 | Pages read entries only through `src/lib/site/entries.ts`, which leaves drafts out | One place for the draft rule (0050's gap: drafts were unbuilt only because nothing rendered entries) |
| V2 | One detail template per collection (`src/components/site/*Detail.astro`), picked by `EntryDetail`; work uses one template that adapts to its kind | The workbench preview renders the same template, so the preview is the real page; the directive asks not to force every work into a case study |
| V3 | Addresses as the content model set (Q3); topic pages at `/topics/<id>/`, only for topics with published entries | No empty pages; every topic chip on an entry leads somewhere |
| V4 | `/projects/` and `/projects/docs-as-code-starter/` redirect to `/work/` with Astro's `redirects` (small redirect pages in the build) | No Netlify configuration changes |
| V5 | `/civicgrid/` and `/projects/thermal-battery-docs/` stay as pages, restyled onto the design system, text unchanged. Their entries keep `linkTo` | Their entries are drafts waiting for Dom's text (role, date); moving the text into entries waits for that (content model §11). The Thermal page's PDF link is left out: the PDF was never in the repository |
| V6 | Seven practice entries written from the directive's positioning and Dom's old About text; published, claiming no achievements; flagged for Dom's review | The directive asks for the Practice pages and gives the positioning; an empty Practice section would misrepresent the site's structure. Dom reviews before merging |
| V7 | About's text in `src/site/about.md`, Dom's own words plus a short "What I do" | Editable as Markdown without touching code. No aspirations are stated: the directive gives none to state |
| V8 | Contact uses the design-system form with the existing Formspree form; a no-JavaScript notice and LinkedIn as another route | A working mechanism with no new account or service |
| V9 | The hero shows a plain colour field, not "placeholder" text | No placeholder words in production; no AI imagery |
| V10 | Workbench screens render on request (`prerender = false`), only in `astro dev` | They need the query string and the files as they are now. The build never sees them |
| V11 | Unsaved form changes are protected by the browser's leave-page prompt; a save survives the dev server's reload | Astro reloads every page when content changes |
| V12 | `tests/parity.spec.ts`: 19 cases, each running checkAll and `astro build` on a changed copy of the project | Closes 0050's parity gap with evidence rather than a shared module; a new rule needs a new case |
| V13 | Workbench tests run in a dev server (`pnpm test:workbench`, `tests/dev/`), with axe at 390 and 1440 px | 0052 P5 |
| V14 | The previous site's components and `workItems.json` are left in place, unused | The charter asks to keep existing material until Dom decides |

## Consequences

- The four known contrast failures are gone with the old pages; every page passes axe at the tested widths.
- Dom's first content tasks (CivicGrid role, Thermal date, Globe, diagram provenance, review of the practice entries) are listed in the [authoring quick start](../references/authoring-quickstart.md).
- Limitations and debt are in the [maintainer handbook](../references/maintainer-handbook.md) §11.
