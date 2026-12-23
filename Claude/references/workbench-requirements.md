# Workbench requirements: the local editor for site content

- **Status:** draft for Dom's review. Requirements marked **Provisional** rest on Claude's observations only, and are confirmed or changed once Dom writes the T4 entries himself (see [Evidence and its limits](#2-evidence-and-its-limits)). Merged in #28; Dom hasn't approved its content yet. The decisions it cites are recorded in [0048](../decisions/0048-phase-5-plan.md) (Y1–Y7) and [0049](../decisions/0049-p5-1-plan.md) (Z1–Z4).
- **Step:** P5-1b of Phase 5 (authoring workbench)
- **Date:** 2026-12-22
- **Author:** Claude Code
- **Based on:** the [P5-1 friction log](../reports/2026-12-22-p5-1-friction-log.md); Phase 5 decisions Y1–Y7 and P5-1 decisions Z1–Z4, approved by Dom on 2026-12-21 and 2026-12-22; the [content model](content-model.md); the [authoring guide](authoring-guide.md); [ATAG 2.0](https://www.w3.org/TR/ATAG20/) Part B as a reference (Y7)

This document says what the workbench must do, and how each requirement will be checked. It doesn't choose how the workbench is built: that is P5-2 (architecture). Every requirement traces to a friction-log item, a decision or a part of ATAG 2.0, and the P5-7 audit checks each one.

## 1. What the workbench is for

The workbench is a local editor for the six content collections in `src/content/`. Dom uses it on his own computer, while the site runs in development (`astro dev`). It helps him write and check entries and media, then shows him what changed and the git commands to publish it. It never publishes anything itself.

Today an entry is written by copying a template, editing YAML and Markdown by hand, and running `pnpm build` to find out what's wrong. P5-1 showed where that gets in the way:
- the build reports one entry at a time (C1);
- some messages don't say which field or what to do (C2, C3);
- unfinished text can't be held safely (C12, C13, C14);
- the person writing wasn't told what each piece of text was for (C11, D1).

## 2. Evidence and its limits

- **What there is:** Claude's simulation of filling in the four T4 entries, which took six builds to pass, and thirteen items Claude observed (C1–C13). One item from Dom (D1): before starting, he asked what the text was for, then chose Lorem ipsum to return to later. This document adds C14, the merge of unfinished entries to main (§6).
- **What there isn't yet:** Dom's own experience of writing an entry, which is the evidence decision Y4 calls for. The entries hold marked filler as drafts until he writes them.
- **So:** requirements that rest only on Claude's items are marked **Provisional**. When Dom writes the entries, his items (D2…) are added to the friction log, and this document is revised before P5-3 starts building. Requirements that come from a decision (Y1–Y7) or from the content model are not provisional.

## 3. Constraints

These come from decisions already made. The architecture (P5-2) must meet all of them.

| # | Constraint | Source |
|---|---|---|
| K1 | Runs only on Dom's computer, in development. No hosting, logins, accounts, credentials or network services | Y1 |
| K2 | One author, Dom. No roles, permissions or concurrent editing | Y2 |
| K3 | Git and GitHub stay the source of truth. The workbench never commits, pushes, opens pull requests or deploys; Dom does | Y3 |
| K4 | No new dependencies unless Dom approves one for a stated reason | Y6 |
| K5 | Built from the existing design-system components and tokens. A screen they don't cover is brought to Dom before it is built | Y7 |
| K6 | The workbench's own interface meets WCAG 2.2 AA | Y7; decision 0035 |
| K7 | Not part of the production site: excluded from `pnpm build` and from what Netlify publishes | Phase 5 plan (P5-3) |
| K8 | The content files stay plain, hand-editable YAML and Markdown. The templates and the authoring guide keep working without the workbench | Y3; decision 0046 |
| K9 | The content schemas and checks in `src/content.config.ts` and `src/lib/content/` stay the one definition of what is valid. The workbench uses them; it doesn't copy them | Decisions 0036 and 0043 |
| K10 | No AI-generated media, and no false provenance | Charter §7; Z3 |

## 4. Authoring tasks

The requirements in §5 serve these tasks, in the order an entry goes through them.

1. **See what exists:** every entry and media item, and which need attention.
2. **Start an entry** in a collection.
3. **Write and edit** its fields and body.
4. **Hold unfinished work** safely until it can be finished.
5. **Check** it against every rule, and fix what fails.
6. **Preview** it as the site will show it.
7. **Add media** with its provenance and text alternatives.
8. **Hand off to publish:** see what changed, and the commands to commit and push.

## 5. Requirements

**Priority:** **Must** is needed before the workbench is used for real entries. **Should** is expected in Phase 5 unless P5-2 shows it costs too much. **Could** is useful, and can wait.

**Check:** how P5-7 confirms the requirement. *Test* is an automated Playwright or unit test. *Inspect* is a review of the workbench or its code. *Dom* is Dom's judgement while using it.

### 5.1 Seeing the state (task 1)

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R1 | Lists every entry by collection, and every media item, with its title, address, whether it's a draft, and whether it passes its checks | Must | Phase 5 plan (P5-3) | Test: the list matches the files in `src/content/` |
| R2 | Shows **all** problems in **all** entries at once, each with the entry, the field and the message. Field problems and body problems appear together | Must | C1, C4. Provisional | Test: four entries with problems all appear in one view |
| R3 | Lists unfinished entries separately from finished ones (see R9) | Should | C12, D1. Provisional | Test |

### 5.2 Writing (tasks 2 and 3)

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R4 | Forms are built from the content schemas, so a field, its type and its rules come from one place. A schema change appears in the form without a separate edit | Must | K9; Phase 5 plan (P5-4) | Test: a field added to a schema appears in the form |
| R5 | Each field says, next to it, what it is for and where it appears on the site, in the words of the authoring guide. For example: "role: what you did, in one sentence. Shown on the case study's card and page." | Must | C11, D1. Provisional | Inspect: every field of every collection has this text |
| R6 | True-or-false and choice fields use controls, not typed text. A question not yet answered looks different from an answer of "no" | Must | C3, C13. Provisional | Test |
| R7 | Writes only inside `src/content/`, `src/assets/` and `public/media/`. A file elsewhere is never created, changed or deleted | Must | Phase 5 plan (P5-4); K3 | Test: a run leaves every other path unchanged |
| R8 | Keeps the comments, field order and formatting of a file it edits, apart from the fields changed. Comments carry notes such as `FILLER` markers and source notes | Should | P5-1a entries; K8 | Test: open and save with no change, and the file is byte-identical |

### 5.3 Unfinished work (task 4)

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R9 | Unfinished text is marked as unfinished in a way the workbench and the build both recognise, in place of hand-written `FILLER` comments | Must | C12, D1. Provisional | Test |
| R10 | An entry with unfinished text can't be set to published (`draft: false`) until the text is finished | Must | C12, C14 | Test |
| R11 | An unfinished entry can be saved and committed **without breaking main's build**. Merging it must never stop the site from publishing | Must | C14, C10 | Test: a build with an unfinished draft entry passes, and the entry isn't built |
| R12 | A media item whose provenance isn't known yet can be held as unfinished, never as a false answer, and never used on a page until it's complete | Should | C13; K10 | Test |

### 5.4 Checking (task 5)

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R13 | Runs the same checks as the build, as you write: the schemas, the Markdown content checks and the duplicate-id check, without a full build | Must | C1, C4; K9 | Test: each rule that fails the build also shows in the workbench |
| R14 | Every message names the field and says what to do, in plain words. No library paths or stack traces | Must | C2, C3, C9 | Inspect: each message in the content tests is reviewed in the workbench |
| R15 | Each problem appears once | Should | C5 | Test |
| R16 | A message that quotes the file quotes it exactly as written, so it can be searched for | Should | C6 | Test: a quoted placeholder is found in the file |
| R17 | From a problem, one action takes you to the field or the line in the body | Should | C1 | Test |

### 5.5 Preview (task 6)

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R18 | Previews an entry with the real design-system components, at 390 px and 1440 px, as the site will show it | Must | Phase 5 plan (P5-5); K5 | Test: the preview uses the same components as the built page |
| R19 | The preview runs the same axe checks as the site's tests, and shows the result | Should | Decision 0035; ATAG B.3.1 | Test |

### 5.6 Media (task 7)

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R20 | Adding an image puts the file in `src/assets/` and creates its media entry in one step. For an image already in `public/`, it says that a copy is made, and where | Must | C8 | Test |
| R21 | Asks for provenance (creator, own work or credit and licence, not AI-generated) before a media item can be used. `aiGenerated` can only be answered "no"; an AI-generated file is refused, with the reason | Must | K10; content model §6 | Test |
| R22 | Where an image is used, asks whether it is informative or decorative, and then for alt text, or for a text equivalent for a diagram, chart or screenshot | Must | Content model §6; ATAG B.2.3 | Test |

### 5.7 Handing off to publish (task 8)

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R23 | Shows what changed since the last commit, file by file, and the exact `git` commands to commit and push it. Runs none of them | Must | K3; Phase 5 plan (P5-6) | Test: no git command is run by the workbench |
| R24 | Before the handoff, a checklist: every check passes, the build passes, no published entry has unfinished text, and every media item used is complete | Must | C14, R10 | Test |
| R25 | Says which pages the change will affect once merged | Could | C14 | Inspect |

### 5.8 Accessibility support (ATAG 2.0 Part B)

ATAG 2.0 Part B asks an authoring tool to support the production of accessible content. Several of the requirements above already serve it; this table names the mapping, and adds what is missing.

| ATAG 2.0 | What it asks | Met by |
|---|---|---|
| B.1.1, B.1.2 | Content the tool produces automatically is accessible; accessibility information is kept when content is restructured | R8 (files keep what they hold); R26 |
| B.2.1 | Accessible content can be produced | R4, R13 (the content model's rules are the tool's rules) |
| B.2.2 | Authors are guided to produce accessible content | R5, R14, R22 |
| B.2.3 | Help with text alternatives for non-text content | R22 |
| B.2.4 | Accessible templates | R27 |
| B.3.1, B.3.2 | Help to check, and to repair | R13, R14, R17, R19 |
| B.4.1 | Accessibility features are on by default | R28 |
| B.4.2 | Documentation promotes accessible authoring | R5 (the authoring guide's words at each field) |

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R26 | Anything the workbench writes for the author, such as a new entry's starting text, passes the content checks once the author's text is in, and adds nothing that fails WCAG 2.2 AA | Must | ATAG B.1.1 | Test |
| R27 | A new entry starts from the collection's template in `Claude/templates/content/`, so the workbench and hand-editing begin from the same place | Should | ATAG B.2.4; K8 | Test: the new entry's fields match the template |
| R28 | The accessibility checks and prompts can't be turned off | Must | ATAG B.4.1 | Inspect |

### 5.9 The workbench itself

| # | Requirement | Priority | Source | Check |
|---|---|---|---|---|
| R29 | Its interface meets WCAG 2.2 AA: keyboard operation, visible focus, labelled form controls, errors identified in text and linked to their fields, and 4.5:1 text contrast | Must | K6; ATAG Part A | Test: axe on each screen; Dom's keyboard and screen-reader pass |
| R30 | Not in the production build: `pnpm build` and the Netlify deploy contain none of it | Must | K7 | Test: the built files are unchanged by the workbench's code |
| R31 | Uses no network and stores no credentials | Must | K1 | Inspect |
| R32 | Adds no dependency unless Dom has approved it | Must | K4 | Inspect: `package.json` and the lockfile |

## 6. Added to the friction log: C14

| # | Entry | What happened | Severity |
|---|---|---|---|
| C14 | All | Pull request #26 merged the prepared entries while they still held placeholders. Since P5-0 a placeholder fails the build, so main's build failed until #27 replaced them with marked filler, 13 minutes later. Whether Netlify kept the previous deploy live is for Dom to confirm on its dashboard. Nothing stopped an unfinished entry reaching main. | High |

C14 is the main source for R10, R11 and R24.

## 7. What the workbench won't do

- Publish, commit, push, open pull requests or deploy (K3).
- Run anywhere but Dom's computer, or need an account (K1).
- Support more than one author (K2).
- Generate text or media for the author. Its own words are help text, prompts and messages only.
- Replace the authoring guide or the templates (K8).
- Change the content model. A change it suggests goes to Dom as a content-model change.

## 8. Traceability

| Item | Requirements |
|---|---|
| C1 | R2, R13, R17 |
| C2 | R14 |
| C3 | R6, R14 |
| C4 | R2, R13 |
| C5 | R15 |
| C6 | R16 |
| C7 | Not a workbench requirement: a content-model gap (§9, O4) |
| C8 | R20 |
| C9 | R14 |
| C10 | R11 |
| C11 | R5 |
| C12 | R3, R9, R10 |
| C13 | R6, R12 |
| C14 | R10, R11, R24, R25 |
| D1 | R3, R5, R9 |

## 9. Open questions for P5-2 (architecture)

The [workbench architecture](workbench-architecture.md) (P5-2) answers O1 in H4, O2 in H5 and O3 in §5.2.

| # | Question | Why it matters |
|---|---|---|
| O1 | How is an unfinished entry held so that main's build still passes (R9–R11)? For example: a schema rule that lets a draft hold marked unfinished text; or unfinished entries kept out of `src/content/` until finished | The current rules make a draft with placeholders fail the build (C14), and filler passes unnoticed (C12) |
| O2 | Can R8 (keep comments and formatting) be met with no new dependency? `js-yaml`, which Astro uses, drops comments when it writes. The `yaml` package can keep them, and is in the install as an optional peer of Vite's tooling, but neither is a direct dependency of the site | K4 |
| O3 | Can the workbench run the schemas and Markdown checks directly, without a build (R13)? The schemas need Astro's `image()` and `reference()` helpers | K9; R13 |
| O4 | CivicGrid's Outcomes section (C7): the content model asks for it, but an entry with `linkTo` can't have a body. Should the rule change, or does Outcomes wait for Phase 6? | A content-model decision for Dom, outside the workbench |
| O5 | Which provisional requirements change once Dom writes the entries? | §2 |

## 10. Next

1. Dom reviews this document. Changes he asks for are made before it is approved.
2. When Dom writes the T4 entries, his friction items are added to the log and this document is revised.
3. P5-2 answers O1–O3 and chooses the architecture, against K1–K10 and R1–R32.
