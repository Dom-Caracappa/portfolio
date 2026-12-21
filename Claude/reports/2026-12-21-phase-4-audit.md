# Phase 4 audit: the content architecture as built (P4-6a)

- **Date:** 2026-12-21
- **Prepared by:** Claude Code, at Dom's authorization of P4-6a under the approved P4-6 plan (decisions X1–X5)
- **Scope:** what Phase 4 built: the content collections, schemas and Markdown checks (P4-2), the first work entries and the work-card date fix (P4-3), topic chips (P4-4), the authoring guide and templates (P4-5). Measured against the approved [content model](../references/content-model.md) and its validation checklist (V1–V25) and accessibility requirements (A1–A16).
- **Code audited:** `main` at merge commit `75cefdd` (PR #22, P4-5). Compared with `86f5349`, `main` just before Phase 4 (PR #17).
- **Where verified:** locally, in a cloud container. Built with `pnpm build` and served with `astro preview`. Nothing here was checked on Netlify or on production.
- **Tools:** headless Chromium, Playwright 1.63.0, axe-core 4.14.1 through `@axe-core/playwright`, Node 22. All were already installed; nothing new was added.
- **Status:** findings are recorded only. Under the approved plan (X3), each fix is a separate step that needs Dom's authorization.

## Summary

Phase 4 does what the content model says for nearly every rule it puts in the schema or the Markdown checks. Each was confirmed in a real build: a bad entry stops the build with a message that names the problem. The public site changed in one way only: work-card dates no longer show a day early west of UTC. There are ten findings: two medium (a uniqueness rule and a list check that the specification describes but the build doesn't enforce), four low and four informational. Rules that apply to rendered pages wait, as specified, for the Phase 6 page templates.

| Area | Result |
|---|---|
| Built site, before and after Phase 4 | 255 files either way. Real changes: the work-card date code, and the two design-system pages' topic chips. `/` and `/projects/` differ only in island ids and script file names |
| Schema and Markdown rules, in real builds | **24 builds:** one valid control entry and 23 cases. Every rule tried stops the build with its intended message, except where the findings say otherwise (G1, G2, G3) |
| Test suite | **233 passed, 4 failed.** The 4 are the known contrast failures on the old `/` and `/projects/`, unchanged by Phase 4 |
| axe on the design-system pages | **0 violations** in 16 runs: 2 pages × 8 widths |
| Work-card dates | Same date in Los Angeles and Auckland, on `/` and `/projects/`, after the script loads (`tests/dates.spec.ts`) |
| Templates | Each fails a real build unedited and passes filled in (P4-5); 26 template tests pass |
| Dependencies | None added in Phase 4. `package.json` unchanged since Phase 3 |

## Findings

**Severity:**
- **High:** bad content could reach a public page unnoticed and harm accessibility.
- **Medium:** a rule the specification says is enforced isn't, so bad content passes the build.
- **Low:** an edge case, or documentation that doesn't match behaviour.
- **Info:** worth knowing; no action implied.

No public page reads the collections yet, so no finding is high today. G1 and G2 would matter once Phase 6 pages do.

| ID | Severity | Area | Finding | Reproduce | Fix to consider later |
|---|---|---|---|---|---|
| **G1** | Medium | V9, ids unique | A second item with an id already in `topics.yaml` passes the build. The later item silently replaces the earlier one: with a duplicate `quire`, the gallery chip read "Duplicate QUIRE". `media.yaml` uses the same loader, so the same applies to media ids. The content model lists uniqueness under the schema | Append `- id: quire` with another label to `topics.yaml`, build, look at the Topics section of `/design-system/` (`integration-builds.json`, case `duplicate-topic-id`) | Count ids when `existingIds` reads the file (`src/content.config.ts`) and stop the build on a repeat |
| **G2** | Medium | A11, lists | The content model says typed bullets are caught automatically "for the common cases" (§7, and A11 in §2.1). No check exists: a body of paragraphs starting with "•" passes | `integration-builds.json`, case `typed-bullets` | Add a check to `markdown-checks.mjs` for paragraphs that start with •, ·, ▪, –, * or an emoji followed by a space, or correct the specification to say Editorial only |
| **G3** | Low | Authoring guide §10 | The guide says a media entry with `aiGenerated` not false fails with "Set `aiGenerated: false`…". In a real build Astro shows its own message instead: "aiGenerated: Expected `false`, received `true`". The schema's message appears only in the unit tests. Every other message checked comes through as written | `integration-builds.json`, case `media-ai-generated` | Correct the guide's table, or check the value with a refinement whose message Astro keeps |
| **G4** | Low | Templates (W3) | A placeholder left in a text field, such as `title: "<<Title>>"`, doesn't stop the build once required fields are filled. The guide says to search for `<<`, and the PR said so, but nothing enforces it | Fill a template except its title, and build | A content check that fails on `<<` anywhere in an entry |
| **G5** | Low | V4, V9 in the test suite | Reference existence (V4) and the file-name rule (V9) are enforced only by `src/content.config.ts` during a build. The test suite replaces references with plain strings, so it can't catch a regression in either. Both were confirmed here in real builds | Read `tests/content-schema.spec.ts` (stand-in helpers) | A test that runs `existingIds` and `slugFromFileName` directly, after moving them to a module the tests can import |
| **G6** | Low | YAML references | The reference check finds YAML ids only when `id` is the first line of an item (`- id: …`). An item written another way fails loudly, as intended, but the message ("There is no … in topics") doesn't say why. The guide and templates say to keep `id` first | Write an item as `- label: …` then `id: …` | Say so in the error message, or read the YAML with a parser |
| **G7** | Info | Tests | The template test loads `js-yaml` and Astro's Markdown processor through Astro's own dependencies, not the project's. If Astro stops depending on either, the test fails loudly; it can't pass wrongly | `tests/content-templates.spec.ts` | None now. Revisit when Astro is upgraded |
| **G8** | Info | Types | No type checker runs, so TypeScript types in the content code and components aren't verified. Nothing found depends on that today | — | `astro check` is a dependency change; decide with D25 |
| **G9** | Info | CI | The content tests, like the rest of the suite, run only locally. The build-time checks do run on every pull request, because they're part of `astro build` (R1) | — | D25 (tests in CI) is still open |
| **G10** | Info | Build log | Every build warns "No files found" for the empty `practice`, `lab` and `journal` folders and "No items found" for `media.yaml`. Harmless; the warnings stop as entries arrive | Any `pnpm build` | None |

**Checked and not counted as findings:**
- **Old pages' contrast:** `/` and `/projects/` fail axe colour contrast on 10 work-card tag elements at both widths. Pre-existing, listed in `tests/README.md`, and those pages are replaced in Phase 6.
- **Empty-alt body images** produce a warning, not a failure. That's decision R2: empty alt is right for a decorative image.
- **axe "needs review" items** on the design-system pages (7 and 12–13 elements): arrows, markers and the hub label on gradient or patterned backgrounds, the same kinds the Phase 3 audit measured by pixel. None is a topic chip.

## Specification against the build

How each rule in the content model's [validation checklist](../references/content-model.md#12-validation-checklist) stands. "Build" means a real `pnpm build` was run with a bad sample (`integration-builds.json`); "unit" means the test suite covers it.

| # | Rule | Status | Evidence |
|---|---|---|---|
| V1 | Required fields present and of the right type | Built | Unit; build (missing title, unknown field) |
| V2 | Title and summary lengths | Built | Unit |
| V3 | Real dates, in quotes; `updated` not before `date` | Built | Unit; build (unquoted, impossible) |
| V4 | References exist | Built | Build (unknown topic). Not in the unit tests (G5) |
| V5 | Values from their lists | Built | Unit; build (unknown kind) |
| V6 | Laboratory lists | Built | Unit; build (dormant with empty `works`) |
| V7 | Case-study sections | Built | Unit; build (missing "My role") |
| V8 | `linkTo` means no body | Built | Unit; build |
| V9 | Slugs well formed and unique | **Partly built** | Build (bad file name). File names are unique by nature; YAML ids aren't checked (G1) |
| V10 | Image purpose and alt | Built | Unit; build (decorative with alt) |
| V11 | Media provenance; `aiGenerated` false | Built | Unit; build (not own work without credit; AI-generated, message differs: G3) |
| V12 | Text equivalents | Built | Unit; build |
| V13 | Video and audio requirements | Built | Unit; build (video without captions) |
| V14 | Headings | Built | Unit; build (h1, skipped level) |
| V15 | Link text | Built | Unit; build (vague phrase, bare address) |
| V16 | Empty-alt images listed | Built, as a warning | Build |
| V17 | Language tags | Built | Unit |
| V18 | Built pages pass axe | Built for the design-system pages | 16 runs, 0 violations. Entry pages come in Phase 6; the old pages fail as before |
| V19 | Unique page titles | Phase 6 | No pages from collections yet |
| V20 | Dates in `<time datetime>` | Phase 6 | `datetimeValue()` exists for the templates; the old work card shows plain text |
| V21 | Statuses, kinds, formats and topics in words | Partly built | `Chip.astro` always renders words: a status chip falls back to the status name. `topic-chips.spec.ts` checks topic labels; no test covers status chips yet. Page use in Phase 6 |
| V22 | Screen reader, keyboard, zoom on each template | Phase 6 | Manual |
| V23–V25 | Editorial judgement | Guide | The authoring guide's checklist covers each |

**Accessibility requirements (A1–A16):** the schema and content-check parts of A1–A3, A5–A7, A9, A10, A12 (header rows, through Markdown) and A15 are built, as above. A11's automated part isn't (G2). The rendering parts (A4, A8, A13's component test, A14's markup, A16's uniqueness, and marking external links) bind the Phase 6 templates, as the content model says in §2.1.

## Method

- **Built files:** both commits built, every file hashed with generated file-name hashes normalised. Where a page differed, it was compared again with island ids removed (`built-files.json`).
- **Real builds:** a valid control entry and 23 cases, each a temporary entry added to `src/content/` and a full build. Media cases used a temporary image in `src/assets/`. Everything temporary was removed afterwards, and `git status` was clean (`integration-builds.json`).
- **Test suite:** the whole Playwright suite, with its JSON reporter (`test-suite.json`).
- **axe:** a temporary script, not committed, ran axe with the suite's WCAG tags on both design-system pages at the eight widths, and on `/` and `/projects/` at 390 and 1440px (`axe-summary.json`).
- **Documents:** the content model, authoring guide, templates and tests README were read against the code.

## Not tested here

| Not tested | Why | What would cover it |
|---|---|---|
| The live site, including the date fix in production | Production can't be reached from this container, and Netlify facts come from Dom ([decision 0005](../decisions/0005-netlify-owner-verification.md)) | Dom checks a work-card date on `/projects/` from a time zone west of UTC |
| Screen readers on the changed design-system pages | None runs here | The Phase 3 audit's [screen-reader checklist](2026-12-21-phase-3-audit.md#appendix-a-screen-reader-checklist) still applies. The topic chips are plain text labels, as before |
| Rendering rules (V19–V22) | No page reads the collections until Phase 6 | The Phase 6 templates and their tests |
| Type correctness | No type checker installed (G8) | `astro check`, if approved |

## Appendix: evidence

Folder: [`evidence/2026-12-21-phase-4-audit/`](evidence/2026-12-21-phase-4-audit/)

| File | Contents |
|---|---|
| `built-files.json` | Built files that changed between `86f5349` and `75cefdd`, with what changed in each |
| `integration-builds.json` | The 24 real builds (control and 23 cases): setup, exit status and message |
| `test-suite.json` | Test results by file, and the failing tests |
| `axe-summary.json` | All 20 axe runs: violations and needs-review items with their elements |
