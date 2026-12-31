# Workbench screens: patterns the design system doesn't cover yet

- **Status:** approved. Dom approved the list of six screens (architecture H7) and the patterns S1–S11 on 2026-12-22. Where Dom changes one later, this document is changed first. Recorded as decision [0051](../decisions/0051-workbench-screen-patterns.md).
- **Step:** P5-3c of Phase 5 (authoring workbench)
- **Date:** 2026-12-22
- **Author:** Claude Code
- **Based on:** the [workbench architecture](workbench-architecture.md) (H7) and [requirements](workbench-requirements.md); the [design system specification](design-system-specification.md) and [components](design-system-components.md); the Concept E canvas, which stays the design authority

The workbench is built from the design-system components and tokens (K5). Six screens need parts the system doesn't have yet. Each part below is proposed **from tokens and patterns already approved**, chiefly the contact form's fields, errors and summary (spec C8). There's no new colour, typeface or shadow. Every pattern meets WCAG 2.2 AA (R29), and carries its meaning in words and shape, never in colour alone (spec §10).

The workbench is a local tool (K1, K7), so it doesn't use the site's masthead or navigation, which would suggest it is part of the site. Each screen has a plain header, "Workbench, local only", in the label style, and the six screens are links in a row of secondary Buttons. No operating-system, terminal or retro interface styling is used anywhere (governance).

## 1. The six screens and what each needs

| Screen | Existing parts | New patterns (§2) |
|---|---|---|
| Entry list | Frame, WorkRow-style rows, Chip | S1 |
| Problems | ContactForm's error text and summary | S2 |
| Entry form | ContactForm's labels, inputs, errors, summary; Button | S3, S4, S5, S6, S7 (New entry: S12) |
| Preview | The real components; Button | S8 |
| Add media | ContactForm's fields; Button | S4, S9 |
| Hand-off | Frame; the code style (`--font-mono`, decision 0024); Button | S10, S11 |

## 2. Patterns

### S1. Check state on an entry

Each entry row shows its state as a word in a Chip, with a mark of its own shape. Colour is the third cue, not the only one.

| State | Word | Mark | Chip fill | Why this colour |
|---|---|---|---|---|
| Passes | "Passes" | ✓ | Cream (neutral) | Leaf already means Laboratory and Complete; a pass needs no colour |
| Unfinished (a draft with warnings) | "Unfinished: 3" | ○ | Yellow | Yellow already means attention (spec, `--color-yellow`) |
| Errors | "Errors: 2" | ▲ | Cream, with the pink inset strip | The pink inset strip already means an error in forms (`.ds-input[aria-invalid]`, `.ds-summary`) |

The count is part of the accessible name ("Errors: 2"). The marks are `aria-hidden`.

### S2. A warning, distinct from an error

Errors keep the contact form's style: the warning mark (▲), bold sans text, and the pink inset strip on the summary. Warnings, which in practice are unfinished drafts, use the same layout with:
- a circle mark (○) in place of the triangle, so the two differ in shape;
- a yellow inset strip in place of pink;
- the word "Unfinished" or "Warning" at the start of the message.

Problem lists are grouped by file. Each problem is a link to its field (R17), as the contact form's summary links do.

### S3. Help text under a label

The text from the authoring guide that says what a field is for and where it appears (R5). It sits between the label and the input, in sans at `--fs-ui`, regular weight, and is linked to the input with `aria-describedby`, as errors are. If the field also has an error, the input is described by both.

### S4. True or false, with "not answered yet"

A `fieldset` whose `legend` is in the label style, holding two native radio buttons, "Yes" and "No". Neither is selected until the author chooses, so "not answered" looks different from "no" (R6, C3, C13). Native radios keep keyboard behaviour and forced-colours support. They are sized to the control's minimum height and drawn in ink (`accent-color`).

`aiGenerated` is the exception: it offers only "No, it isn't AI-generated". An AI-generated file is refused with the reason (R21).

### S5. Choosing one of a list

Five or fewer options, such as Laboratory status or work kind, use radio buttons, as in S4, so every option is visible. More than five use a native `select`, styled like `.ds-input`. Topics, a list of twelve to choose several from, use native checkboxes in a `fieldset`, each labelled with its topic's name.

### S6. Dates

A text input styled like `.ds-input`, with the help text "YYYY-MM-DD, for example 2026-12-22" (S3). The site stores dates in that form (Q6), and browsers' date pickers show other formats and vary in how accessible they are. The check gives the same messages as the build.

### S7. Lists you can add to and remove from

Used for `works`, `planned`, `limitations`, tools and similar fields.
- Each item is a `.ds-input` with its own label, for example "Works, item 2".
- A secondary Button, "Remove item 2", follows each item.
- A secondary Button, "Add an item to Works", follows the list.
- Adding moves focus to the new item. Removing moves focus to the next item, or to the Add button.
- A polite live region says what changed, for example "Item 2 removed".

### S8. Preview width

Two secondary Buttons, "390 px" and "1440 px", in a labelled group, "Preview width". The selected one has `aria-pressed="true"` and the primary look, so the state shows in more than colour. The preview frame takes the chosen width, and scrolls sideways when the window is narrower.

### S9. Choosing a file

The native file input, inside a `.ds-field` with a label and help text. Native input is the most reliable choice for keyboard and screen-reader use. Once a file is chosen, the field shows its name, and where it will be copied: "Will be copied to src/assets/…" (R20, C8).

### S10. Changed files

A list. Each item has the file's path in the code style and its change as a word in a neutral Chip: "Added", "Changed" or "Removed". Words carry the meaning; there is no colour coding.

### S11. Commands to copy

A block in the code style (`--font-mono`, 0.9em), inside a Frame with an ink border, the same as code samples on the site. There is no window frame or terminal styling. A secondary Button, "Copy commands", follows the block; a polite live region says "Copied". The workbench never runs the commands (R23).

### S12. New entry: collection cards, slug and page address

Added 2026-12-31 at Dom's request (the New entry UX brief). It changes how the New entry screen applies S5; S5 still holds for the other lists of choices.

- **Two numbered steps**, "Choose a collection" and "Name the entry", each under a 4px rule with a number in a small yellow box, like the site's section headings.
- **Collection cards.** The four collections are a `fieldset` of native radio buttons, each inside a `label` that is the whole card, so the card is one large target and the group keeps the browser's arrow-key behaviour. Each radio is named by the collection alone; its description is its accessible description. The card has a 6px strip in the collection's destination colour, the colour the site already uses for it. The chosen card gets the heavy border, a hard ink shadow and a "Selected" tag, so the choice shows in words and shape, not colour alone. The focus ring goes round the whole card. Work stays first and chosen to begin with.
- **URL slug** (was "Address"). The slug follows the title until the author types in it. Under it, a framed box shows the **page address** and the **file**, built from the collection's route (`collectionNames`) and the site's address (`astro.config.mjs`), so the address is never spelled out twice. Until the slug is valid, the box says "(a valid slug)" rather than show an address that can't exist.
- **Checks.** No error before a field has been used. Afterwards, each field is checked when the author leaves it, and the slug as they type. Errors use the contact form's style (a pink strip, bold text), sit between the help text and the field, are linked with `aria-describedby`, and set `aria-invalid`. One message names every problem with the slug. Pressing Create checks both fields and moves focus to the first problem. The rule is the checker's own (`SLUG`, `SLUG_MAX`). The endpoint still checks everything, and its answer is final: a taken slug is shown on the slug field. Leaving a field for the Create button doesn't show an error, because the message would push the button down mid-click; pressing Create shows it.
- **Sending.** One request at a time. The button stays disabled, and the form `aria-busy`, until the answer comes, and after a success until the editor opens. A refusal or no answer keeps everything typed. No answer at all says only that the workbench didn't answer and to check the Entry list.
- **Layout.** The form's actions follow the fields rather than stick to the window's bottom, since the form is short. The cards are one column below 640px and two above; the address box stacks its labels below 640px.

## 3. What Dom approved

1. The two patterns that use existing colours in a new place: S1 (yellow for unfinished, the pink inset strip for errors, no colour for a pass) and S2 (a yellow inset strip and a circle mark for warnings).
2. Native form controls (S4, S5, S6, S9) in place of custom ones.
3. The plain "Workbench, local only" header in place of the site's masthead.

Once approved, P5-3d builds the integration (H2) and the entry list and problems screens, the read-only first screens. These patterns then go into the design-system specification as built, as Phase 3's components did.
