# 0067: The three docs projects' pages carry Dom's existing text

- **Status:** Proposed. Branch `claude/project-thread-lfq3zr`; accepted if Dom merges it
- **Date:** 2027-01-01
- **Decided by:** Dom Caracappa asked for the work; Claude Code chose the text, below, for Dom's review
- **Source:** Dom in the project chat, 2027-01-01: "I want to get my portfolio ready for the public.. bring all legacy work examples into the page"

## Context

All four projects from the previous site were already listed under Work. Three of them, Docs-as-Code Starter Kit, FastAPI Docs Example and Pi-Hole Setup, had pages with a summary, facts and links but no text. Decision 0042 says Dom writes the content, and existing text moves unchanged.

## Decision

The three pages are filled with text Dom already wrote and published:

| Page | Text from |
|---|---|
| Docs-as-Code Starter Kit | The previous site's page (introduction, Features) and the project's `docs/index.md` (Why Docs-as-Code?) |
| FastAPI Docs Example | The project's README (Features) and `docs/source/ci-cd.rst` (How it works) |
| Pi-Hole Setup | The published guide (introduction, How it works, and its section names as the outline) and an earlier draft in `.history/` (Who this is for) |

Changes to the wording are limited to what the site's rules need or to fit a shorter page: emoji and arrows removed, indented lines made real lists, "Who This Is For" in sentence case, a few file paths left out, and the Pi-hole outline's short descriptions condensed from the guide. The previous page's placeholder link (`yourusername.github.io`) and cut-off heading were not carried over.

The pages also show that lists in long-form text had no bullets or numbers: the site-wide reset removes them and `Prose.astro` never put them back, though it kept their indent. `Prose.astro` now restores them, on every long-form page, About included.

## Not included

- **Thermal Battery** stays off the site (decision 0065).
- **The Wireframe Globe** stays a draft: what works, planned and limitations have no existing text to move.

## Consequences

- The Docs-as-Code page and About are screenshot-tested, so their baselines change.
- The footer's year became 2027, which made every screenshot differ. `tests/visual.spec.ts` now shows 2026 while it compares, so the other pages' baselines stay as they are.
