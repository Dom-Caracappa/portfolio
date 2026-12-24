# Workbench architecture

- **Status:** approved. Dom approved H1–H7 on 2026-12-22, the H4 content-model changes included. H4 is built in P5-3b; H1 and H3's checker in P5-3a; H2's integration and the read-only entry list and problems screens in P5-3d, from the approved [screen patterns](workbench-screens.md). P5-4a builds the H5 writer and the H6 endpoint (see §7.1). Recorded as decisions [0050](../decisions/0050-workbench-architecture.md) (H1–H7) and [0052](../decisions/0052-p5-4-decisions.md) (P1–P5).
- **Step:** P5-2 of Phase 5 (authoring workbench)
- **Date:** 2026-12-22
- **Author:** Claude Code
- **Based on:** [the workbench requirements](workbench-requirements.md) (P5-1b): constraints K1–K10, requirements R1–R32 and open questions O1–O5; the [content model](content-model.md); a throwaway spike run on 2026-12-22 (§4)

This document chooses how the workbench is built. It compares four approaches against the requirements, recommends one, and answers the open questions the requirements left for this step. Nothing here is built yet. P5-3 builds the foundation once Dom approves.

## 1. Summary

**Recommended:** a local browser workbench, served only by `astro dev` through a small Astro integration in the repository (option B). Its checks are one module that a command-line script can run too (option A), so the build-time checks, the workbench and a `pnpm content:check` command all give the same answers.

- It needs no new dependency, no network and no account (K1, K4).
- It can't reach the production site: the integration adds nothing unless the command is `dev` (K7). The spike confirmed that the build output doesn't change.
- It uses the real schemas and design-system components, so what it checks and previews is what the site does (K5, K9).

## 2. The options

| | Option | What it is |
|---|---|---|
| A | Scripts | Command-line tools: check every entry at once, start an entry from a template, list what changed |
| B | Local browser workbench | Pages and a local endpoint added to `astro dev` by an integration in the repository. Opened in a browser on Dom's computer |
| C | Hosted, using the GitHub API | A web app that edits the repository through GitHub, from anywhere |
| D | Off-the-shelf content tool | An existing Git-based content editor added to the site, such as Decap CMS, Keystatic or TinaCMS |

## 3. Comparison

● meets the constraint or requirement; ◐ in part; ○ doesn't.

| | A Scripts | B Local workbench | C Hosted | D Off-the-shelf |
|---|---|---|---|---|
| K1 Local only, no accounts or network | ● | ● | ○ needs hosting and a GitHub sign-in | ◐ local modes exist; most expect an account or a hosted backend |
| K3 Never commits or pushes | ● | ● | ○ editing through the GitHub API commits | ○ the Git-based tools commit by design |
| K4 No new dependencies | ● | ● | ○ | ○ each is a dependency, usually with many of its own |
| K5 Existing design-system components | n/a | ● | ◐ | ○ brings its own interface |
| K6 Its interface meets WCAG 2.2 AA | ◐ terminal output only | ● under our control, tested with axe | ● under our control | ◐ depends on the product; not under our control |
| K7 Not in the production build | ● | ● confirmed by the spike | ● separate app | ○ usually served with the site, at `/admin` or similar |
| K9 Uses the site's own schemas | ● | ● confirmed by the spike | ◐ a copy, or a build to check | ○ its own field definitions, kept in step by hand |
| R2, R13 All problems at once, as you write | ◐ all at once, but not as you write | ● | ● | ◐ field rules only; not the Markdown or duplicate-id checks |
| R5, R6, R22 Help text, controls, prompts at each field | ○ | ● | ● | ◐ |
| R18 Preview with the real components | ○ | ● | ◐ needs a build | ○ its own preview |
| R23 Shows changes and git commands | ● | ● | ○ | ○ |
| Cost to build | Low | Medium | High | Low to set up; high to fit K1–K10 |

**C and D are ruled out.** C breaks K1 and K3. D breaks K3, K4 and K9, and most products need a hosted sign-in or a Netlify setting, which the governance rules don't allow.

**A alone** fixes the worst friction (C1, one problem at a time). It can't meet the help-text, form, preview or prompt requirements (R5, R6, R18, R22), which are most of the Musts.

**B meets every constraint**, and adopting A's check-everything script inside it costs little. So the recommendation is B, with A's checker as a shared module.

## 4. The spike

On 2026-12-22, to answer O3 and to test K7, Claude added a throwaway integration to a working copy, ran it, then removed it. Nothing from it is committed.

- **What it did:**
  - When the command was `dev`, it added a page at `/_workbench/` and a local endpoint at `/_workbench/api/check`.
  - The page listed the work collection with `getCollection`.
  - The endpoint loaded `src/lib/content/schemas.ts` through the dev server, built the schemas with stand-ins for `reference()` and `image()` (as the unit tests do), and checked a sample entry.
- **What it showed:**
  - In development, the page rendered and listed the 5 work entries.
  - The endpoint ran the real schemas and returned the sample's 4 problems.
  - `pnpm build` then passed with **255 files**, the same count as without the integration, and no `_workbench` path or text in the output. So K7 holds.
- **What it didn't test:** writing files, the Markdown checks through the endpoint, or the design-system components on the page. Those are tested in P5-3 and P5-4.

## 5. The architecture

```
Dom's browser ──► astro dev (localhost only)
                  ├─ /_workbench/…            pages: list, problems, form, preview, media, hand-off
                  │                            built from src/components/ds/
                  └─ /_workbench/api/…        local endpoint
                       ├─ check   ──► src/lib/content/check-all   ◄── pnpm content:check
                       │               (schemas + Markdown checks + duplicate ids)
                       └─ write   ──► only src/content/, src/assets/, public/media/
```

### 5.1 Parts

| Part | What it does | Where | Requirements |
|---|---|---|---|
| Integration | Adds the pages and endpoint only when the command is `dev`. Adds nothing to `build`, `preview` or `sync` | `src/workbench/integration.mjs`, registered in `astro.config.mjs` | K7, R30 |
| Checker | One function that reads every file in `src/content/`, checks each entry against the schemas, the Markdown checks and the duplicate-id check, and returns every problem with its file, field, line and message | `src/lib/content/check-all` | R2, R13–R16, K9 |
| Command | Runs the checker from the terminal and prints every problem | `pnpm content:check`, a script in `package.json` (a script, not a dependency) | R2 |
| Pages | The entry list, problems, the entry form, the preview, adding media, and the hand-off. Astro pages from the design-system components, with small React islands only where a form needs interaction | `src/workbench/pages/` | R1, R3–R6, R17–R24, K5 |
| Endpoint | Reads, checks and writes files for the pages. It runs no shell commands and no git | `astro:server:setup`, on the dev server's own middleware | R7, R23, R31 |

### 5.2 How the checker reaches the same answers as the build (O3)

- **Schemas:** the checker builds them with `makeSchemas`, as the tests do. For `reference()` it checks that the referenced entry exists in the files it has read; for `image()` it checks that the file exists. These are the two checks the build makes and the tests leave out.
- **Markdown checks:** it runs `checkTree` from `src/lib/content/markdown-checks.mjs` on each body, through the same Markdown parser the build uses (`@astrojs/markdown-remark`, already installed with Astro).
- **Duplicate ids:** it uses `src/lib/content/ids.ts`.
- **Messages:** Astro's build output drops the field path (P4-6a audit), but the checker keeps it, so every message names its field (R14). It also prints no stack trace (R14), reports each problem once (R15), and quotes the file exactly as written, with no curly apostrophes (R16).
- **Kept in step:** the checker uses the same schemas (`schemas.ts`) and Markdown checks (`markdown-checks.mjs`) as the build, so most rules can't drift apart (K9). This document first said the content tests would also run each rule through both the build and the checker; they don't. The tests run the checker, and builds were run by hand at each step. The id, reference, slug and image-file checks are written twice, once for the build and once for the checker, and could drift (recorded in [0050](../decisions/0050-workbench-architecture.md)).

## 6. Decisions

| # | Question | Recommendation | Alternatives |
|---|---|---|---|
| H1 | Which approach? | **B**, a local browser workbench, with A's checker as a shared module and a `pnpm content:check` command (§3) | A alone; C and D are ruled out by K1, K3, K4 and K9 |
| H2 | How is it kept out of production? | An integration that adds the pages and endpoint only when the command is `dev` (§4, §5.1). A test confirms the built files don't change | A separate app (more to maintain); an environment variable (easy to set by mistake) |
| H3 | Where are the workbench's files? | `src/workbench/` for the integration and pages; `src/lib/content/check-all` for the checker, beside the other content code | A separate package (adds structure a single author doesn't need) |
| H4 | How is unfinished work held (O1)? | Make the placeholder the unfinished marker (R9). In a **draft**, text fields may hold `<<placeholders>>`, and any required field may be left out. The build lists these as warnings and builds nothing from the draft. When `draft` is false, every rule applies in full, as now. Templates start with `draft: true`, so a copied template can be merged without breaking the build (C14). Media items gain a `draft` field too, and a page can't use a draft media item (R12). **These are content-model changes**: P5-3 makes them, with tests, once Dom approves | Keep unfinished entries out of `src/content/` until finished (they can't be previewed or checked there); hand-written `FILLER` comments, as now (C12: nothing enforces them) |
| H5 | How does it write files without losing comments (O2)? | No new dependency. A new entry is written from its template's text. An edit changes only the lines of the fields that changed, for top-level text, date, true-or-false and simple list fields. For anything else, such as nested artifacts or figures, the workbench says which file and line to edit by hand. A test opens and saves every existing entry, and checks it is byte-identical (R8) | Add `yaml` as a direct dev dependency. It is already in the install, as an optional peer of Vite's tooling, and keeps comments. It needs Dom's approval under K4, and isn't needed for P5-3 |
| H6 | How is the local endpoint kept safe? | The dev server listens on `localhost` only, its default. Whatever it listens on, the endpoint and the workbench's pages answer only connections whose own address is this computer (a loopback address), so `--host` exposes neither; headers alone could be forged (added by decision [0059](../decisions/0059-workbench-local-connections.md)). The endpoint refuses any request whose `Origin` isn't the dev server itself, so another website open in the browser can't use it. Writes must also carry a token that changes every time the dev server starts. Paths are resolved and refused if they fall outside `src/content/`, `src/assets/` or `public/media/` (R7). It runs no shell commands or git (R23) | Fewer checks (a web page in the same browser could write to the repository) |
| H7 | How is the interface designed? | From the design-system components and tokens (K5). `ContactForm.tsx` already has labelled fields and error text, and gives the pattern for forms. Before P5-3, Claude lists the screens the components don't cover and brings them to Dom, rather than designing them unasked. Each screen is tested with axe at 390 px and 1440 px (R29) | A separate design for the workbench (outside K5) |

## 7. Steps

The Phase 5 plan already gives the order. This architecture fits it as follows:

| Step | Builds | Requirements |
|---|---|---|
| P5-3 Foundation | The integration (H2); the checker and `pnpm content:check`; the H4 content-model changes; a read-only list of entries and their problems | R1, R2, R13–R16, R30–R32; R9–R11 |
| P5-4 Structured entry | The form built from the schemas, with the help text and controls; writing files (H5, H6) | R4–R8, R12, R26–R28 |
| P5-5 Preview | The preview with the real components and axe | R18, R19 |
| P5-6 Media and hand-off | Adding media; the pre-publish checklist; the changes and git commands | R20–R25 |
| P5-7 Record and audit | Decision records, and the audit against R1–R32 | All |

### 7.1 P5-4 decisions

Dom approved these on 2026-12-22, and authorized P5-4a.

| # | Question | Decision |
|---|---|---|
| P1 | Go ahead before the provisional requirements are revised? | P5-4a, the file writer and the endpoint, goes ahead: it doesn't depend on the provisional items. P5-4b (fields and help text from the schemas) and P5-4c (the form) wait until Dom has written one or more T4 entries and the requirements are revised |
| P2 | `yaml` as a dependency? | No. The writer changes only the lines of simple fields; nested fields stay hand edits |
| P3 | Nested fields and media provenance in the form? | Not in P5-4. The form shows them read-only, with the file and line to edit. Media is P5-6 |
| P4 | Deleting entries? | No. Removing an entry stays a hand edit, visible in git |
| P5 | Testing the screens in dev? | A second test setup that starts `astro dev`, so the workbench screens get axe at 390 and 1440 px. Built with the form in P5-4c |

**P5-4a, as built:**
- **Writer** (`src/workbench/write.mjs`):
  - Changes only the lines of the fields that change, keeping a list's style (one line, or one item per line).
  - Writes dates in quotes, and quotes any text YAML would misread.
  - Refuses a nested field, or a field with a comment in it, and gives the line to edit by hand.
  - Writes a new entry from its collection's template, as a draft.
- **Endpoint** (`src/workbench/api.mjs`):
  - Added by the integration's `astro:server:setup` hook, which only `astro dev` runs.
  - Load, check, save and new.
  - Applies every H6 rule, and refuses to save over a file that changed since it was loaded.
- **Tests** (`tests/workbench-write.spec.ts`): every entry and template, saved unchanged, gives the same bytes; and each refusal is tested.

## 8. Risks

| Risk | Mitigation |
|---|---|
| Astro changes the integration hooks in a later version | The hooks used (`astro:config:setup` with `command`, `injectRoute`, `astro:server:setup`) are documented in Astro 5. The P5-3 test fails if the workbench appears in a build, or stops working in development |
| The checker and the build disagree | The content tests run each rule through both (§5.2) |
| A line edit (H5) corrupts a file | The edit is refused unless the file passes the checker before and after, and the original is kept in memory until the write succeeds. The byte-identical round-trip test covers every existing entry |
| The H4 rules let an unfinished entry be published | When `draft` is false, every rule applies in full, and the existing W3 placeholder check stays. A test publishes an entry with a placeholder and expects the build to fail |

## 9. What's left open

- **Dom's own authoring** (requirements §2) may change the provisional requirements. If it does, this document is checked against the changes before the step that builds them.
- **O4, CivicGrid's Outcomes section,** is a content-model question for Dom, not an architecture one.
