# P5-1 friction log: writing the T4 entries with today's tools

**Status:** waiting for Dom's entries. Started 2026-12-22. Dom asked for Lorem ipsum in place of his text, to return to it later (D1); since P5-3b (#31) the entries hold `<<placeholders>>` as drafts instead (see History, and [decision 0049](../decisions/0049-p5-1-plan.md)). The log closes when the entries hold Dom's text.
**Purpose:** record what gets in the way when an entry is written with the templates, the authoring guide and the build's checks. The editor's requirements (P5-1b, `Claude/references/workbench-requirements.md`) are traced to the items here (Phase 5 decision Y4; P5-1 decisions Z1–Z4).

## How to add an item

One row per thing that got in the way. Say what you were doing, what happened, and roughly how long it cost. Items from Dom are numbered **D1, D2…**; items Claude observed are **C1, C2…** and are labelled as Claude's (Z4). Severity:

- **High:** blocked the work, or let a mistake through.
- **Medium:** cost noticeable time or needed a question.
- **Low:** an annoyance.

## The four entries

Prepared by Claude from the sources the content model names (§14). Each `<<placeholder>>` is text only Dom can supply. Since P5-3b (workbench architecture H4, approved by Dom on 2026-12-22) each entry is a draft (`draft: true`): it may keep its placeholders, isn't built, and `pnpm content:check` lists what is left, at each line. Setting `draft: false` with a placeholder left fails the build.

| Entry | File | Dom writes |
|---|---|---|
| CivicGrid 500 | `src/content/work/civicgrid-500.md` | `role` |
| Thermal Battery Assembly Docs | `src/content/work/thermal-battery-docs.md` | `date` |
| Wireframe Globe | `src/content/lab/wireframe-globe.md` | `summary`, `date`, `topics`, `works`, `planned`, `limitations`, the body |
| CivicGrid system diagram | `src/content/media.yaml` | `creator`, `ownWork`, `aiGenerated` (confirm), `textEquivalent` |

The diagram file is a copy of `public/civicgrid/operator/media/civicgrid_system_diagram.png` at `src/assets/civicgrid/civicgrid-system-diagram.png`, because media entries for images need the file in `src/assets/`. The original is unchanged.

**History.** P5-1a first committed the entries with placeholders (#26), which broke main's build (C14). At Dom's request (D1) #27 replaced them with Lorem ipsum marked `FILLER`, as drafts, and left the diagram entry out, because filler provenance would have been a false record. P5-3b put the placeholders back and restored the diagram entry as a draft, now that drafts may hold them.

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

**Addressed so far:** C1, C2, C3, C4, C5, C6 and C9 by `pnpm content:check` (P5-3a); C10, C12, C13 and C14 by the draft rules (P5-3b, H4).

So far: Claude's simulation needed six builds to pass with placeholders (C1). The entries now hold their placeholders as drafts, the build passes, and the built site is unchanged. To be completed when Dom writes the text: the builds he needed, the questions asked, and which items the requirements doc carries forward.
