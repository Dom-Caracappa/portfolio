# Portfolio V1: final report

- **Date:** 2026-12-23
- **Author:** Claude Code
- **Branch:** `claude/v1-site`, from `main` at `1b56489`. Pushed; no pull request opened; nothing merged or deployed
- **Records:** [decision 0053](../decisions/0053-portfolio-v1.md); [maintainer handbook](../references/maintainer-handbook.md); [authoring quick start](../references/authoring-quickstart.md)

## Delivered

**Site, in Concept E, from the collections.** Homepage; Practice, Work, Laboratory and Journal indexes and detail pages; topic pages; About; Contact. 28 pages built. One template per collection, also used by the workbench preview. Drafts are left out in one place. Every list has an empty state. Each page has a title, description, canonical address and Open Graph tags; entry pages are typed as articles. Navigation, footer and the homepage index link every destination. `/projects/` and the unfinished docs-as-code page redirect to `/work/`. CivicGrid and Thermal Battery are restyled with their text unchanged.

**Workbench** (`pnpm dev`, `/_workbench/`). Entry list with edit and preview links; new entry from a template; edit form for every simple field, each with a description and example, with the body in Markdown, check without saving, save, readiness and problems; preview of the real page at 390 and 1440 px; media list and add-an-image with complete provenance required; problems; changes with Git commands. It stays local-only, token-checked, writes only in the content folders, and runs no Git that writes.

**Checks.** The checker and the build agree in 19 deliberate cases (`tests/parity.spec.ts`). The four known contrast failures are gone with the old pages.

**Content.** Seven practice entries from the directive's positioning (for Dom's review); About from Dom's own text. No other content was written; nothing claims an achievement.

## Commits

| Commit | What |
|---|---|
| `f5941d6` | Content-driven pages in Concept E |
| `127d024` | Tests for the new pages |
| `2d82903` | Workbench edit, new entry, preview, media and changes screens |
| `a49a378` | Checker and build parity test; an empty Planned list is kept |
| `f8d9606` | Parity builds kept out of the project's cache |
| `9cb7903` | Workbench screens checked at 390 and 1440 px |
| `39c3368` | Handbook, quick start, decision 0053 |

## Test results (final run, 2026-12-23)

| Check | Result |
|---|---|
| `pnpm content:check` | 0 errors, 13 warnings (all in Dom's four drafts and the draft diagram) |
| `pnpm build` | Complete, 28 pages |
| `pnpm test` (built site) | 496 passed: pages, accessibility (axe), sideways scrolling at eight widths, screenshots, links and images, metadata, drafts excluded, redirects, contact form, content rules, parity |
| `pnpm test:workbench` (dev server) | 17 passed: every screen with axe and no sideways scrolling at 390 and 1440 px; create, check, save and preview; refusal of a save after a hand edit; token, origin and folder refusals; incomplete and complete images |

## Defects found and fixed along the way

- A new entry's template placeholder topic stayed ticked in the form, so saving kept it.
- The form removed an empty Planned list, which lab entries need.
- Astro's dev reload after a save hid the save's result, and could have discarded unsaved form changes.
- The parity test's copies shared Astro's content cache, which let a test entry reach a real build. Found because the screenshot tests changed; the cache was cleared and the copies isolated.

## Outstanding

- **For Dom:** CivicGrid's role (then it leads the homepage), Thermal Battery's date, the Globe's lists, the diagram's provenance, a review of the practice entries and About. See the quick start.
- **Decisions for Dom:** whether to remove the previous site's unused components and Tailwind; whether the Playwright tests join the GitHub check; an Open Graph image.
- **Limitations:** listed in handbook §11.

## Not verified

- Formspree delivery: the test intercepts the request and confirms it goes to the existing form; a real message wasn't sent.
- The site on Netlify: nothing was deployed. The build Netlify runs passes locally with the pinned Node and pnpm.
