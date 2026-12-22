# P5-1 friction log: writing the T4 entries with today's tools

**Status:** open. Started 2026-12-22. Closed when the four entries pass every check with Dom's text.
**Purpose:** record what gets in the way when an entry is written with the templates, the authoring guide and the build's checks. The editor's requirements (P5-1b, `Claude/references/workbench-requirements.md`) are traced to the items here (Phase 5 decision Y4; P5-1 decisions Z1–Z4).

## How to add an item

One row per thing that got in the way. Say what you were doing, what happened, and roughly how long it cost. Items from Dom are numbered **D1, D2…**; items Claude observed are **C1, C2…** and are labelled as Claude's (Z4). Severity:

- **High:** blocked the work, or let a mistake through.
- **Medium:** cost noticeable time or needed a question.
- **Low:** an annoyance.

## The four entries

Prepared by Claude from the sources the content model names (§14). Each `<<placeholder>>` is text only Dom can supply; since P5-0 the build fails while any is left.

| Entry | File | Dom writes |
|---|---|---|
| CivicGrid 500 | `src/content/work/civicgrid-500.md` | `role` |
| Thermal Battery Assembly Docs | `src/content/work/thermal-battery-docs.md` | `date` |
| Wireframe Globe | `src/content/lab/wireframe-globe.md` | `summary`, `date`, `topics`, `works`, `planned`, `limitations`, the body |
| CivicGrid system diagram | `src/content/media.yaml` | `creator`, `ownWork`, `aiGenerated` (confirm), `textEquivalent` |

The diagram file is a copy of `public/civicgrid/operator/media/civicgrid_system_diagram.png` at `src/assets/civicgrid/civicgrid-system-diagram.png`, because media entries for images need the file in `src/assets/`. The original is unchanged.

## Dom's items

| # | Entry | What you were doing | What got in the way | Time | Severity |
|---|---|---|---|---|---|
| | | | | | |

## Claude's items (observed while preparing the entries, 2026-12-22)

To see what Dom will meet, Claude built the prepared entries, then filled the placeholders with test text one entry at a time and rebuilt after each, before restoring the prepared files. It took **six builds** to reach a passing build.

| # | Entry | What happened | Severity |
|---|---|---|---|
| C1 | All | The build stops at the first entry whose fields fail and reports only that entry. Fixing four entries took five failing builds, each a full build followed by finding the message in the output. An author can't see everything that's left in one pass. | Medium |
| C2 | Thermal Battery | A placeholder left in `date` gives "Use a date in quotes in the form "YYYY-MM-DD"". It doesn't say "placeholder", and it doesn't name the field: Astro drops the field path from custom messages (see the P4-6a audit). | Medium |
| C3 | Diagram | A placeholder in `ownWork` gives "ownWork: Expected type `"boolean"`, received `"string"`". The template can't hold a placeholder for a true/false field without this type error, so the message is about the type, not the missing answer. Same for `aiGenerated`. | Low |
| C4 | Wireframe Globe | Body checks run only after every entry's fields pass, so the body placeholder appeared in round 5, after the fields were fixed. | Low |
| C5 | Wireframe Globe | The body placeholder message appears three times in one build's output, from the Markdown parser, the loader and the content-checks step. | Low |
| C6 | Wireframe Globe | The message quotes the placeholder with curly apostrophes ("you’re") where the file has straight ones ("you're"), so searching the file for the quoted text finds nothing. | Low |
| C7 | CivicGrid 500 | The content model (§14) says CivicGrid's Outcomes section needs Dom's text, but the entry uses `linkTo`, and an entry with `linkTo` can't have a body (V8). There is nowhere to put Outcomes until Phase 6 rebuilds the page. The entry asks only for `role`. | Medium |
| C8 | Diagram | Using an image already in `public/` meant copying it into `src/assets/`. Nothing tells the author this, and the two copies can drift apart. | Low |
| C9 | All | Every error comes with a stack trace of library paths, about ten lines, that means nothing to an author. | Low |
| C10 | All | While any placeholder is left, the build fails, so the full test suite (which builds the site first) can't run on the branch either. | Low |

## Outcome

To be completed when the entries pass: the number of builds Dom needed, the questions asked, and which items the requirements doc carries forward.
