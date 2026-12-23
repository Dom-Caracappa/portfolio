# 0051: Six workbench screens, with patterns S1–S11

- **Status:** Accepted. S1 and S2 are implemented (#33); S3–S11 wait for the form and later steps
- **Date:** 2026-12-22
- **Decided by:** Dom Caracappa
- **Phase 5 register IDs:** H7 screen list; S1–S11
- **Source:** Owner's replies "Approve screen list" and "Approve S1 to S11" in the Claude Code session, 2026-12-22, to Claude's screen list and the [workbench screens](../references/workbench-screens.md) proposal (#32)

## Decision
The workbench has six screens: entry list, problems, entry form, preview, add media, and hand-off. Where the design system doesn't cover a part, it uses these patterns, built from existing tokens and the contact form's patterns only, with no new colour, typeface or shadow, and meaning carried in words and shape as well as colour:

| ID | Pattern |
|---|---|
| S1 | An entry's check state: "Passes" ✓ in cream; "Unfinished: N" ○ in yellow; "Errors: N" ▲ in cream with the pink inset strip |
| S2 | Warnings: the error layout, with a circle mark and a yellow strip |
| S3 | Help text under each label, linked with `aria-describedby` |
| S4 | True or false as native radios, where "not answered" differs from "no"; `aiGenerated` offers only "no" |
| S5 | Radios for five or fewer options, a native `select` for more, checkboxes for topics |
| S6 | Dates as a text input in `YYYY-MM-DD` |
| S7 | Lists with labelled items, remove and add buttons, managed focus and a live region |
| S8 | A 390 / 1440 px preview-width toggle using `aria-pressed` |
| S9 | The native file input, saying where the file will be copied |
| S10 | Changed files, each with its change as a word |
| S11 | Commands to copy in a plain code block with a copy button; no terminal styling |

The workbench uses a plain "Workbench, local only" header in place of the site's masthead.

## As built
- The entry list and problems screens (#33), with S1 and S2. axe-core finds no violations at 390 and 1440 px, run by a one-off script against the dev server; the suite doesn't include it yet ([0052](0052-p5-4-decisions.md) P5).
