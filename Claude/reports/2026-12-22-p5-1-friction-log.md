# P5-1 friction log: writing the T4 entries with today's tools

**Status:** on hold. Started 2026-12-22. On 2026-12-22 Dom asked for Lorem ipsum in place of his text, to return to it later (D1). The log closes when the entries hold Dom's text.
**Purpose:** record what gets in the way when an entry is written with the templates, the authoring guide and the build's checks. The editor's requirements (P5-1b, `Claude/references/workbench-requirements.md`) are traced to the items here (Phase 5 decision Y4; P5-1 decisions Z1–Z4).

## How to add an item

One row per thing that got in the way. Say what you were doing, what happened, and roughly how long it cost. Items from Dom are numbered **D1, D2…**; items Claude observed are **C1, C2…** and are labelled as Claude's (Z4). Severity:

- **High:** blocked the work, or let a mistake through.
- **Medium:** cost noticeable time or needed a question.
- **Low:** an annoyance.

## The four entries

Prepared by Claude from the sources the content model names (§14). Where only Dom can supply the text, the entry holds Lorem ipsum or a stand-in, marked on its line with `FILLER (P5-1)`. Each entry has `draft: true`, so it isn't built (decision 0037) until Dom replaces the filler and sets `draft: false`. To find what's left: `grep -rn "FILLER" src/content`.

| Entry | File | Filler for Dom to replace |
|---|---|---|
| CivicGrid 500 | `src/content/work/civicgrid-500.md` | `role` |
| Thermal Battery Assembly Docs | `src/content/work/thermal-battery-docs.md` | `date` (stand-in: 2025-05-18, when the page was added) |
| Wireframe Globe | `src/content/lab/wireframe-globe.md` | `summary`, `date` (stand-in: 2025-04-06, when `Globe.tsx` was added), `topics` (provisional: human-centered-engineering), `works`, `planned`, `limitations`, the body |
| CivicGrid system diagram | not added | `creator`, `ownWork`, `aiGenerated`, `textEquivalent` |

**The diagram entry is left out.** Its fields are facts about who made the image and whether it is AI-generated, and filler there would be a false record (Charter §7; P5-1 decision Z3). It is added, with a copy of the image in `src/assets/`, once Dom supplies them. Media entries for images need the file in `src/assets/`; the original stays in `public/civicgrid/`.

## Dom's items

| # | Entry | What you were doing | What got in the way | Time | Severity |
|---|---|---|---|---|---|
| D1 | All | Asked to write the entries on the branch | Before starting, Dom asked what the text was for, then chose Lorem ipsum to return to later (2026-12-22). Recorded by Claude from Dom's messages; the reason is Dom's to add. | — | — |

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
| C11 | All | The handoff to the author said which files and fields, but not what the text is for or where it will appear. Dom had to ask (D1). | Medium |
| C12 | All | Lorem ipsum passes every check. Only the `FILLER` comments and `draft: true` mark the entries as unfinished; nothing stops `draft: false` being set with filler still in place. | Medium |
| C13 | Diagram | There's no way to save a media entry while its provenance is unknown: every field is required, and `aiGenerated` must be `false`. The entry can only be left out. | Low |
| C14 | All | Pull request #26 merged the prepared entries while they still held placeholders. Since P5-0 a placeholder fails the build, so main's build failed until #27 replaced them with marked filler, 13 minutes later. Whether Netlify kept the previous deploy live is for Dom to confirm on its dashboard. Nothing stopped an unfinished entry reaching main. | High |

## Outcome

The requirements drawn from these items are in [the workbench requirements](../references/workbench-requirements.md) (P5-1b), with a traceability table in its §8.

So far: Claude's simulation needed six builds to pass with placeholders (C1). The entries now hold marked filler as drafts, the build passes, and the built site is unchanged. To be completed when Dom writes the text: the builds he needed, the questions asked, and which items the requirements doc carries forward.
