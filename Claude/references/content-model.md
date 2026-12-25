# Content model specification

- **Status:** approved. Dom approved the decisions in groups 1–3 as recommended on 2026-12-21; the five in group 4 (Q17, Q18, Q19, Q23, Q28) stay open. Built as Astro Content Collections in step P4-2 (`src/content.config.ts`, `src/lib/content/`). The decisions are recorded in [0034–0047](../decisions/0034-phase-4-plan.md) and audited in the [Phase 4 audit](../reports/2026-12-21-phase-4-audit.md).
- **Step:** P4-1 of Phase 4 (content architecture)
- **Date:** 2026-12-21
- **Author:** Claude Code
- **Based on:** the [P4-0 content inventory](../reports/2026-12-21-phase-4-content-inventory.md); Charter v1.1 §5 (information architecture), §7 (images) and §8 (content); the [design system specification](design-system-specification.md)

This document defines what the site's content is made of: the collections, their fields, how entries relate, the rules every entry must meet, and how accessibility is built into the content rather than checked at the end. Step P4-2 turns it into Astro Content Collections with Zod schemas; step P4-5 turns it into a practical [authoring guide](authoring-guide.md).

Every choice that is Dom's to make is listed in the [decision register](#13-decision-register) with a recommendation. Where the draft needed an answer to go on, it uses a **provisional default**, marked as such, which Dom can overturn without breaking anything else here.

**Contents:**
1. [Principles](#1-principles)
2. [Accessibility target and how requirements are enforced](#2-accessibility-target-and-how-requirements-are-enforced)
3. [Collections](#3-collections)
4. [Fields every content collection shares](#4-fields-every-content-collection-shares)
5. [Collection fields](#5-collection-fields)
6. [Media and accessibility](#6-media-and-accessibility)
7. [Writing in Markdown: semantic conventions](#7-writing-in-markdown-semantic-conventions)
8. [Status and other meaningful distinctions](#8-status-and-other-meaningful-distinctions)
9. [Dates and language](#9-dates-and-language)
10. [Lifecycle, URLs and slugs](#10-lifecycle-urls-and-slugs)
11. [Existing content mapped to entries](#11-existing-content-mapped-to-entries)
12. [Validation checklist](#12-validation-checklist)
13. [Decision register](#13-decision-register)
14. [What P4-2, P4-4 and P4-5 take from this](#14-what-p4-2-p4-4-and-p4-5-take-from-this)

---

## 1. Principles

1. **Git is the source of truth.** Content lives in the repository as Markdown and YAML files next to the code (Charter §8).
2. **The build is the first reviewer.** Anything a schema can check, it checks, and an entry that fails doesn't build.
3. **Accessibility is part of the content, not a finishing step.** Each requirement in §2 says who or what checks it.
4. **Nothing is invented.** Collections without real material stay empty. Claude moves existing text unchanged and writes none in Dom's voice (Q9).
5. **No new dependencies.** Everything here is buildable with Astro's built-in Content Collections, loaders and Zod (Astro 5.6.1 when this was written; Astro 7 since decision 0064, which also added the `yaml` package for the content checker). MDX is a separate decision (Q2).
6. **Public by default.** The repository is public, so anything committed can be read on GitHub, even if the site doesn't publish it (Q10).

## 2. Accessibility target and how requirements are enforced

**Target:** WCAG 2.2 Level AA, adopted by Dom on 2026-12-21 as the portfolio's formal accessibility target. The design system already works to it; this section extends it to content.

Each requirement in this document carries one or more enforcement labels:

| Label | Meaning | When it runs |
|---|---|---|
| **Schema** | The Zod schema rejects the entry; the build fails | Every build, locally and in CI |
| **Automated** | A test checks the built pages or the Markdown: axe-core, Playwright, or a content check added in P4-2 | When the test suite runs (locally today; in CI if D25 is approved) |
| **Manual** | A person tests with a keyboard, screen reader, zoom or similar | At release (Phase 7), and Dom's screen-reader checklist |
| **Editorial** | A person reads the content and judges it, using the P4-5 checklist | Before an entry is published |

A schema can make sure something is **present**, such as alt text or a transcript. Only editorial review can judge whether it is **adequate**. Most requirements therefore have two labels.

### 2.1 Accessibility requirements at a glance

| # | Requirement | WCAG 2.2 | Enforced by |
|---|---|---|---|
| A1 | Every image use says whether the image is **informative** or **decorative** | 1.1.1 | Schema |
| A2 | Informative images have meaningful alt text; decorative images have empty alt (`alt=""`) | 1.1.1 | Schema (present or empty); Editorial (meaningful); Automated (axe: `image-alt`) |
| A3 | Images that carry substantive information (diagrams, charts, screenshots) have a **text equivalent** beyond the alt text | 1.1.1, 1.3.1 | Schema (present); Editorial (adequate) |
| A4 | Captions, credits and long descriptions are supported and rendered as text | 1.1.1; Charter §7 | Schema (fields exist); Automated (rendered) |
| A5 | No images of text, except logos | 1.4.5 | Editorial |
| A6 | Prerecorded video has captions, and audio description or a statement that the audio already conveys everything visual | 1.2.2, 1.2.3, 1.2.5 | Schema (files or statement present); Editorial (accurate) |
| A7 | Prerecorded audio has a transcript | 1.2.1 | Schema (present); Editorial (accurate) |
| A8 | Media never plays automatically; controls are always available | 1.4.2, 2.2.2 | Automated (component test) |
| A9 | Headings form a logical hierarchy: the title is the only `h1`, the body starts at `h2`, no levels are skipped | 1.3.1, 2.4.6 | Automated (content check); Editorial (descriptive) |
| A10 | Link text says where the link goes, out of context; downloads say format and size; links to other sites say so | 2.4.4 | Automated (banned phrases, bare URLs); Editorial (meaningful) |
| A11 | Lists are real Markdown lists, not typed bullets, numbers or emoji | 1.3.1 | Automated (content check); Editorial |
| A12 | Tables are for data only, have a header row, and are introduced by a heading or sentence that says what they show | 1.3.1 | Automated (axe on built pages); Editorial |
| A13 | Statuses and other distinctions are always written in words; colour only adds to them | 1.4.1 | Schema (status from the list); Automated (component test) |
| A14 | Dates are stored unambiguously, shown with the month as a word, and marked up with `<time datetime>` | 1.3.1 (house rule for clarity) | Schema (format); Automated (rendered markup) |
| A15 | The page language is set; an entry in another language says so; phrases in another language are marked | 3.1.1, 3.1.2 | Schema (`lang` format); Automated (`html-has-lang`, `valid-lang`); Editorial (phrases) |
| A16 | Every page has a unique, descriptive title | 2.4.2 | Schema (`title` required); Automated (unique titles) |

Rendering requirements, such as how a long description is linked to its image, bind the Phase 6 page templates. They're listed here so the templates are built to meet them.

## 3. Collections

Six collections (Q1). Four hold the destinations' content; two are shared data.

| Collection | Holds | Destination | Files | Loader | Day one |
|---|---|---|---|---|---|
| `practice` | The five practice areas, technical project management, Xenodochial Documentation | Practice | `src/content/practice/<slug>.md` | `glob` | **Empty** |
| `work` | Case studies, projects, publications, research, technical artifacts | Work | `src/content/work/<slug>.md` | `glob` | 4 entries (§11) |
| `lab` | Experiments, prototypes and demonstrations, including QUIRE | Laboratory | `src/content/lab/<slug>.md` | `glob` | 1 entry, provisional (§11) |
| `journal` | Essays, research notes and shorter pieces | Journal | `src/content/journal/<slug>.md` | `glob` | **Empty** |
| `topics` | The controlled topic list | All | `src/content/topics.yaml` | `file` | Proposed list, for Dom to approve (§5.5) |
| `media` | Every image, diagram, video or audio file, with its provenance and accessibility text | All | `src/content/media.yaml`; files in `src/assets/` | `file` | 1 entry (§11) |

**How the Charter's eleven content types fit (Charter §8):**
- Case studies, projects, publications, research and technical artifacts are one `work` collection with a `kind` field. They share almost every field, and the Work destination lists them together.
- Practice areas, competencies and methodologies are the `practice` collection. Competencies and methods are fields of a practice entry, not entries of their own, until there's a reason to link to one separately.
- Experiments are `lab`; journal entries are `journal`; media assets are `media`.

## 4. Fields every content collection shares

These apply to `practice`, `work`, `lab` and `journal`.

| Field | Type | Required | Rule | Enforced by |
|---|---|---|---|---|
| `title` | text | Yes | 1–120 characters; plain text | Schema; Editorial (descriptive, A16) |
| `summary` | text | Yes | 1–240 characters; plain text. Used on cards, in lists and as the page's meta description | Schema; Editorial |
| `date` | date | `work`, `lab`, `journal` | `YYYY-MM-DD` (§9) | Schema |
| `updated` | date | No | `YYYY-MM-DD`; not earlier than `date` | Schema |
| `topics` | list of topic references | `work`, `lab`, `journal`: at least one | Every topic must exist in `topics` (Q5) | Schema |
| `draft` | true or false | No, default false | A draft isn't built; it is still public in the repository (Q10). A draft may keep `<<placeholders>>` and leave required fields out; every other rule still applies (H4, P5-3b). Templates start with `draft: true` | Schema |
| `lang` | language tag | No | BCP 47 tag, such as `fr` or `es-MX`. Set only when the whole entry isn't in the site's language (§9.2) | Schema (format) |
| `cover` | image use (§6.2) | No | Shown on cards and at the top of the entry | Schema |

The page's `h1` is always the `title`. The entry body starts at `h2` (A9).

## 5. Collection fields

### 5.1 `work`

| Field | Type | Required | Rule |
|---|---|---|---|
| `kind` | one of `case-study`, `project`, `publication`, `research`, `artifact` | Yes | |
| `role` | text | Case studies: yes | What Dom did, in a sentence (Charter §5.2) |
| `context` | text | No | Organisation or setting, at the level of detail confidentiality allows |
| `practice` | list of practice references | No, for now (Q14) | Practice areas the work demonstrates |
| `tools` | list of text | No | Tools and formats used (DITA, Sphinx, MkDocs…). Plain text, not chips, not topics (§5.5) |
| `linkTo` | URL or site path | No (Q11) | The entry's content lives elsewhere: another site, or a page not yet built from this collection. An entry with `linkTo` has no body |
| `artifacts` | list of `{ label, href, format, size, lang }` | No | Downloads and published outputs. `format` and `size` are shown in the link text (A10) |
| `featured` | true or false | No | Candidate for the homepage |
| `venue` | text | Publications: yes | Where it was published |
| `citation` | text | No | Formal citation, for publications and research |

**Case-study structure (Q8):** a case study's body has these `h2` sections, in this order: **Problem**, **My role**, **Approach**, **Work performed**, **Artifact**, **Outcomes** (Charter §5.2). Other sections may follow. *Automated:* a content check confirms the six headings are present, unless the entry has `linkTo`.

### 5.2 `lab`

| Field | Type | Required | Rule |
|---|---|---|---|
| `status` | one of `in-development`, `dormant`, `planned`, `complete`, `archived` | Yes | The statuses of [decision 0021](../decisions/0021-status-chip-colours.md); always shown in words (§8) |
| `works` | list of text | Yes (Q12) | What currently works. May be empty only when `status` is `planned` |
| `planned` | list of text | Yes | What is planned but not built. May be empty |
| `limitations` | list of text | Yes | Known limitations. May be empty only when `status` is `planned` |
| `linkTo` | URL or site path | No | As in `work` |
| `repository` | URL | No | Source code |

Charter §5.3 asks experiments to separate completed from planned functionality and to document limitations; the canvas's Laboratory section says "Status is always stated". These fields make both checkable. *Schema* enforces the fields and the empty-list rules; *Editorial* judges whether the lists are honest and complete.

### 5.3 `journal`

| Field | Type | Required | Rule |
|---|---|---|---|
| `format` | one of `essay`, `research`, `note` | Yes | Shown as the format chip on the canvas |
| `minutes` | — | — | **Not authored.** Reading time is calculated from the body at build time |

### 5.4 `practice`

| Field | Type | Required | Rule |
|---|---|---|---|
| `kind` | one of `area`, `discipline`, `philosophy` | Yes | The five areas are `area`; technical project management is `discipline`; Xenodochial Documentation is `philosophy` |
| `order` | whole number | Yes | Display order |
| `competencies` | list of text | No | |
| `methods` | list of text | No | |

Practice entries take `date` and `topics` as optional.

### 5.5 `topics`

| Field | Type | Required | Rule |
|---|---|---|---|
| `id` | slug | Yes | Unique; used in references |
| `label` | text | Yes | As shown on chips |
| `destination` | one of `practice`, `work`, `lab`, `journal` | No | At most one, which sets the chip colour ([decision 0022](../decisions/0022-topic-chip-colours.md)). Without one, the chip is yellow |
| `description` | text | No | |

**Topics are subjects, not tools.** The twelve existing tags mix the two. The proposal is to keep subjects as topics, which appear as coloured chips and link entries together, and move tools and formats to each work entry's `tools` list, shown as plain text.

**Proposed starting list (provisional, for Dom to approve as part of Q5):** Charter §5.4's Journal subjects, plus the subjects among the existing tags.

| id | Label | Destination (proposed) | Source |
|---|---|---|---|
| `technical-documentation` | Technical documentation | `work` | Charter §5.4; tag "docs" |
| `structured-authoring` | Structured authoring | `work` | Tag "Structured Authoring" |
| `docs-as-code` | Docs-as-code | `work` | Existing project |
| `information-architecture` | Information architecture | `practice` | Charter §5.4 |
| `ai-adoption-and-governance` | AI adoption and governance | `practice` | Charter §5.4 |
| `technical-project-management` | Technical project management | `practice` | Charter §5.4 |
| `organizational-systems` | Organizational systems | — | Charter §5.4 |
| `process-automation` | Process automation | — | Charter §5.4 |
| `public-policy-and-technology` | Public policy and technology | `journal` | Charter §5.4 |
| `human-centered-engineering` | Human-centered engineering | — | Charter §5.4 |
| `quire` | QUIRE | `lab` | Charter §5.4 |
| `network-security` | Network security | — | Tag "Network Security" |

The other tags become `tools`: Markdown, CI/CD, FastAPI, reStructuredText, Sphinx, Pi-hole, Raspberry Pi, DITA, Oxygen XML Editor.

### 5.6 `media`

See §6.1.

## 6. Media and accessibility

Images are described in two places, because the two questions are different:
- **The media entry** records what the file *is*: who made it, its licence, and any text equivalent of what it shows. These stay the same wherever it's used.
- **Each use** records what the image *does in that place*: whether it's informative or decorative, its alt text there, and its caption. The same photograph can be informative on one page and decorative on another (WCAG 1.1.1).

### 6.1 Media entries

| Field | Type | Required | Rule | Enforced by |
|---|---|---|---|---|
| `id` | slug | Yes | Unique | Schema |
| `file` | path | Yes | Images in `src/assets/` so Astro can optimise them; video and audio in `public/media/` | Schema (file exists) |
| `kind` | one of `photo`, `illustration`, `diagram`, `chart`, `screenshot`, `logo`, `video`, `audio` | Yes | | Schema |
| `creator` | text | Yes | Who made it | Schema; Editorial (true) |
| `ownWork` | true or false | Yes | | Schema |
| `credit` | text | When `ownWork` is false | As it should appear | Schema |
| `licence` | text | When `ownWork` is false | Licence name, and link if there is one | Schema |
| `sourceUrl` | URL | No | Where it came from | Schema (format) |
| `draft` | true or false | No, default false | A media item still being written. It may keep placeholders and leave required fields out (H4), and no published entry can use it (R12). `aiGenerated: true` is refused even in a draft | Schema |
| `aiGenerated` | must be `false` | Yes | A declaration that the file isn't AI-generated (Charter §7). Any other value fails the build | Schema; Editorial (true) |
| `textEquivalent` | Markdown | `diagram`, `chart`, `screenshot`: yes | A full text version of the information (§6.3) | Schema (present); Editorial (adequate) |
| `captions` | path to a WebVTT file | `video` with speech or meaningful sound: yes | | Schema (present); Editorial (accurate) |
| `transcript` | Markdown or path | `video` and `audio`: yes | | Schema (present); Editorial |
| `silent` | true or false | No, default false | A video with no sound at all needs no captions or audio description, only the transcript (1.2.1). Added in P4-2 | Schema |
| `audioDescription` | path, or the value `visuals-in-audio` | `video` with sound: yes | Either a described version, or a statement that the soundtrack already conveys everything shown | Schema (present); Editorial (true) |

### 6.2 Image uses

Wherever an entry uses an image (the `cover` field, and figures in front matter), the use has these fields:

| Field | Type | Required | Rule | Enforced by |
|---|---|---|---|---|
| `media` | media reference | Yes | Must exist in `media` | Schema |
| `purpose` | `informative` or `decorative` | Yes, no default | An explicit choice every time (A1) | Schema |
| `alt` | text | When informative: yes, 1–250 characters. When decorative: must be absent | Rendered as `alt="…"`, or `alt=""` for decorative images (A2) | Schema; Editorial (meaningful) |
| `caption` | text | No | Rendered in `<figcaption>`, visible to everyone | Schema |
| `showCredit` | true or false | No, default true when not own work | Credit and licence appear with the image | Schema |
| `describedInText` | true or false | No | For a diagram, chart or screenshot whose information the surrounding text already gives in full; the text equivalent is then not repeated (§6.3) | Schema; Editorial (confirms) |

**Images in the body of an entry** use Markdown: `![Alt text](../../assets/file.png)`. An empty alt (`![](…)`) is decorative. Markdown can't express the difference between "decorative" and "forgotten", so *Automated:* the content check lists every body image with empty alt for editorial review, and *Editorial:* the reviewer confirms each is truly decorative. Images that need a credit or a text equivalent go through `media` and a front-matter figure, not inline Markdown.

**Writing alt text** (detailed in P4-5): say what the image contributes in that place, not what it looks like in general; don't start with "Image of"; don't repeat the caption or surrounding text; for a logo, use the organisation's name.

### 6.3 Text equivalents for diagrams, charts and screenshots

A short alt attribute isn't enough when an image carries substantive information, such as the CivicGrid system diagram (A3).

- **Required:** a `diagram`, `chart` or `screenshot` media entry needs a `textEquivalent`. The schema checks that it exists.
- **What it contains:** the information the image conveys, in a form that stands on its own:
  - a diagram: its parts and how they connect, in a list or short paragraphs;
  - a chart: the data, as a table, plus the main finding in a sentence;
  - a screenshot: the information or interface state it's there to show.
- **Alt text, then:** says what the image is and that a description follows: "CivicGrid 500 system architecture. Described below."
- **Rendering (Phase 6 templates):** the text equivalent is shown in the page, either directly after the figure or in a `<details>` element labelled "Text description" immediately after it, and the image is associated with it. *Automated:* a component test checks the association.
- **If the surrounding text already says it all:** the use may set `describedInText: true` instead. *Editorial:* the reviewer confirms that the body really covers the information.
- **Diagrams as SVG:** labels are real text, not outlines, so they scale and can be read by assistive technology.
- **Colour in diagrams and charts:** never the only way a series or state is distinguished. Labels, patterns or line styles carry it too (1.4.1, 1.4.11). *Editorial.*

### 6.4 Video and audio

No video or audio exists today. When it does (A6–A8):
- **Video with speech or meaningful sound:** captions, as a WebVTT file. Not auto-generated captions without correction.
- **Video:** audio description, or a statement that the soundtrack already conveys everything shown (`visuals-in-audio`). AA requires description for prerecorded video (1.2.5).
- **Audio and video:** a transcript, shown on the page or linked next to the player.
- **Playback:** never automatic, always with visible controls, nothing that flashes more than three times a second (2.3.1).
- **Third-party players** (for example, an embedded video service) must meet the same rules; if one can't show the site's captions, the video isn't embedded.

## 7. Writing in Markdown: semantic conventions

These apply to every entry body. P4-5 turns them into a practical guide with examples.

**Headings (A9):**
- The entry's `title` is the page's `h1`; the body never uses `#`. *Automated.*
- The body starts at `##`; levels are never skipped (`##` then `####`). *Automated.*
- Headings describe the section that follows; they aren't used for emphasis or size. *Editorial.*
- No emoji in headings. (The current Docs-as-Code page uses them; that page is replaced in Phase 6.)

**Links (A10):**
- Link text makes sense on its own: "Read the CivicGrid operator guide", not "click here", "read more" or "this link". *Automated:* a list of banned phrases. *Editorial:* everything else.
- No bare URLs as link text, except where the address itself is the point. *Automated.*
- A link to a file says its format and size: "Thermal battery assembly SOP (PDF, 1.2 MB)". *Schema* for `artifacts`; *Editorial* in body text.
- A link to another site is marked as external in the rendered page. *Automated* (component test).
- Links don't open new windows or tabs. *Editorial.*

**Lists (A11):**
- Use Markdown lists (`-` or `1.`), never typed bullets, dashes at the start of paragraphs, or emoji as bullets. *Automated* for the common cases; *Editorial.*
- Use a numbered list only when order matters.

**Tables (A12):**
- Only for data with rows and columns, never for layout. *Editorial.*
- Every table has a header row (Markdown requires one) with no empty header cells. *Automated* (axe).
- A heading or sentence before the table says what it shows. *Editorial.*
- Keep tables simple: no merged cells. If a table needs row headers or more structure than Markdown allows, raise it, because it may need MDX or HTML (Q2). *Editorial.*
- A table that doesn't fit a phone screen scrolls within its own container rather than the page. *Automated* (reflow test in Phase 6).

**Other conventions:**
- **Emphasis:** `**bold**` and `*italic*` for meaning, not CAPITALS. Display type is uppercased by CSS, so the source stays in sentence case.
- **Abbreviations:** spelled out on first use in each entry: "Darwin Information Typing Architecture (DITA)". (House rule; WCAG 3.1.4 is AAA.)
- **Code:** fenced code blocks with a language name; never screenshots of code (1.4.5).
- **Emoji:** only where they mean something, and then with the meaning also in words.
- **Quotations:** Markdown block quotes, with the source in the text.

## 8. Status and other meaningful distinctions

Colour may reinforce a distinction but never carries it alone (A13, WCAG 1.4.1).

| Distinction | In the content model | How it's shown | Enforced by |
|---|---|---|---|
| Laboratory status | `status` field, one of five values | A chip with the status in words; colour from [decision 0021](../decisions/0021-status-chip-colours.md); Archived also has a hatched strip | Schema (value); Automated (chip contains text) |
| What works / what's planned / limitations | `works`, `planned`, `limitations` lists | Three labelled lists | Schema; Editorial |
| Destination | Collection | The destination's name, with its colour | Automated (component test) |
| Topic | `topics` reference | A chip with the topic's label | Schema; Automated |
| Work kind | `kind` field | A label in words ("Case study", "Project") | Schema; Automated |
| Journal format | `format` field | A chip in words | Schema; Automated |
| Featured | `featured` field | Position and size, never colour alone | Editorial (Phase 6 design) |
| External or download link | `linkTo`, `artifacts` | Words in or next to the link text | Automated |
| Draft | `draft` field | Not shown: drafts aren't built | Schema |

## 9. Dates and language

### 9.1 Dates (A14)

**Stored (Q6):** `YYYY-MM-DD`, with no time or time zone, **written in quotes**: `date: "2026-12-21"`. The schema accepts only real calendar dates in that form. The quotes are needed because the YAML parser turns an unquoted date into a time-zone date before the schema sees it, and silently rolls an impossible date over (`2026-02-30` becomes 2 March); the schema refuses an unquoted date with a message saying so (found in P4-2). Dates are treated as calendar days, never converted through a time zone, which fixes the current bug that shows work-item dates a day early west of UTC (P4-0 §6).

**Shown (Q25):**
- Month as a word, no abbreviations or ordinals: "December 21, 2026" (provisional default: US order, as the current site uses). Never `12/21/2026`, which reads differently in other countries.
- Always marked up as `<time datetime="2026-12-21">December 21, 2026</time>`. *Automated.*
- Updated dates are labelled: "Updated December 21, 2026".
- No relative dates ("3 days ago"): the site is built ahead of time, so they would go stale.
- Reading time is written out in full where space allows ("6 minutes"), and calculated, not authored.

### 9.2 Language (A15)

- **Page language:** the site's pages declare `lang="en"`, as `BaseLayout` already does (Q26). *Automated* (axe: `html-has-lang`, `valid-lang`).
- **Entry language:** an entry written wholly in another language sets `lang`, and its page declares that language. *Schema* (valid tag); *Automated.*
- **Phrases in another language:** marked in the body with `<span lang="…">`, for example a quotation in French. Markdown allows this inline HTML. *Editorial:* no tool can reliably find unmarked foreign phrases.
- **Artifacts in another language:** the `artifacts` entry sets `lang`, and the link is marked with `hreflang`.

## 10. Lifecycle, URLs and slugs

**Lifecycle (Q4):**
- An entry is published unless `draft: true`. Drafts aren't built.
- **Unfinished drafts (H4, P5-3b):** in a draft, a field may still hold a `<<placeholder>>` or be left out, and the body may keep placeholders and leave case-study sections out (W3 and V7 become warnings). Every other rule applies to drafts too: unknown fields, wrong values that aren't placeholders, broken headings, vague links, typed bullets and `aiGenerated: true` all fail. Once `draft` is false, every rule applies in full. `pnpm content:check` lists what a draft still lacks.
- Laboratory entries also carry a `status`, which describes the work, not the entry.
- **Drafts and the public repository (Q10):** a draft isn't on the site, but anyone can read it on GitHub. The recommendation is that unfinished writing stays out of the repository until it is fine to be read, and `draft` is used only for entries that are fine to be seen in progress.

**URLs (Q3):**

| Collection | Index | Entry |
|---|---|---|
| `practice` | `/practice/` | `/practice/<slug>/` |
| `work` | `/work/` | `/work/<slug>/` |
| `lab` | `/lab/` | `/lab/<slug>/` |
| `journal` | `/journal/` | `/journal/<slug>/` |

URLs end with a slash, as `/civicgrid/` and `/projects/` do now. Redirects from the current `/civicgrid/` and `/projects/…` pages are decided in Phase 6, when those pages are rebuilt. The pages aren't built in Phase 4.

**Slugs (Q13):** taken from the file name; lowercase letters, numbers and hyphens; up to 60 characters; never changed once published (a change needs a redirect). *Schema.*

## 11. Existing content mapped to entries

**As of P4-3:** docs-as-code-starter, fastapi-docs-example and pi-hole-setup exist in `src/content/work/`, with titles, summaries, dates and links copied unchanged from `workItems.json` and topics and tools as decided in T2. The other four wait for Dom's text (T4): CivicGrid's `role`, Thermal Battery's date, the Globe's `works` and `limitations`, and the diagram's creator and text equivalent.

The old homepage and `/projects/` keep reading `workItems.json` until Phase 6 replaces them (T1), so their cards don't change. Existing pages aren't changed: an entry whose content still lives on a page points to it with `linkTo`, and its long-form text moves into the entry when Phase 6 rebuilds the page.

| Entry | Collection, kind | Fields from | `linkTo` | Notes |
|---|---|---|---|---|
| `civicgrid-500` | `work`, `case-study` | `workItems.json`; title and summary as written | `/civicgrid/` | `role` and the Outcomes section need Dom's text (§5.1). Its WebHelp editions are `artifacts` (Q24) |
| `docs-as-code-starter` | `work`, `project` | `workItems.json`; the unfinished page's text | The GitHub Pages site (provisional, Q16) | One entry replaces the duplicate card and page |
| `thermal-battery-docs` | `work`, `artifact` | The page's title and description | `/projects/thermal-battery-docs/` | No download until Dom supplies the PDF (provisional, Q15) |
| `fastapi-docs-example` | `work`, `project` | `workItems.json` | The GitHub Pages site | Work rather than Laboratory (provisional, Q20) |
| `pi-hole-setup` | `work`, `project` | `workItems.json` | The GitHub Pages site | As above |
| `wireframe-globe` | `lab` | `Globe.tsx` and the gallery's exhibit | None yet | Status, `works`, `planned` and `limitations` need Dom (provisional status: `dormant`, Q29) |
| `civicgrid-system-diagram` | `media`, `diagram` | `public/civicgrid/operator/media/civicgrid_system_diagram.png` and the page's caption | — | `creator`, `ownWork` and a `textEquivalent` need Dom; the page's current caption describes the line styles but not the components |

`practice` and `journal` start empty, and so does the rest of `lab`. The `topics` list holds the twelve topics Dom approved (Q5).

**Not entries:** the About and homepage introduction text (Q22), the contact form, the logos (replaced by the wordmark in Phase 6), `.history/` and the PowerPoint file (Q18, Q19).

## 12. Validation checklist

P4-2's schema and tests implement this list. **S** schema, **A** automated, **M** manual, **E** editorial.

| # | Rule | S | A | M | E |
|---|---|:-:|:-:|:-:|:-:|
| V1 | Required fields present and of the right type | ● | | | |
| V2 | `title` ≤ 120 and `summary` ≤ 240 characters | ● | | | ● |
| V3 | Dates are real `YYYY-MM-DD` dates; `updated` not before `date` | ● | | | |
| V4 | Topic, practice and media references exist | ● | | | |
| V5 | `kind`, `status`, `format`, `purpose` from their lists | ● | | | |
| V6 | Laboratory lists present; empty only as allowed | ● | | | ● |
| V7 | Case studies have the six sections | | ● | | ● |
| V8 | An entry with `linkTo` has no body | ● | | | |
| V9 | Slugs well formed and unique; ids in `topics.yaml` and `media.yaml` unique (P5-0) | ● | | | |
| V10 | Image uses say informative or decorative; alt present or absent to match | ● | | | ● |
| V11 | Media provenance complete; `aiGenerated` is false | ● | | | ● |
| V12 | Diagrams, charts and screenshots have a text equivalent | ● | | | ● |
| V13 | Video has captions, a transcript and audio description; audio has a transcript | ● | | | ● |
| V14 | No `h1` in a body; no skipped heading levels | | ● | | ● |
| V15 | No banned link phrases or bare-URL link text | | ● | | ● |
| V16 | Body images with empty alt listed for review | | ● | | ● |
| V17 | `lang` values are valid tags | ● | ● | | |
| V18 | Built pages pass axe with no violations (images, headings, lists, tables, language, links) | | ● | | |
| V19 | Page titles unique | | ● | | |
| V20 | Dates rendered in `<time datetime>` | | ● | | |
| V21 | Statuses, kinds, formats and topics rendered as text | | ● | | |
| V22 | Screen reader, keyboard and zoom pass on each template | | | ● | |
| V23 | Alt text, text equivalents, captions and transcripts are accurate and adequate | | | | ● |
| V24 | Phrases in another language are marked | | | | ● |
| V25 | Link text, headings and table introductions are meaningful | | | | ● |

## 13. Decision register

Status: **Open** (Dom's decision, recommendation given), **Provisional** (the draft uses the default shown until Dom decides), **Decided**. Dom approved every recommendation and default marked Decided on 2026-12-21, after reviewing them in four groups.

### Decided

| # | Decision | Decided |
|---|---|---|
| A0 | WCAG 2.2 Level AA is the portfolio's formal accessibility target, built into the content model and authoring conventions | Dom, 2026-12-21 ([assignment](../assignments/2026-12-21-phase-4-p4-1-approval.md)) |

### From the Phase 4 plan

| # | Question | Recommendation | Status |
|---|---|---|---|
| Q1 | Collections | The six in §3 | Decided 2026-12-21 |
| Q2 | Markdown or MDX | Markdown now. MDX is a new dependency, to be approved on its own when a page needs components or complex tables in its body | Decided 2026-12-21 |
| Q3 | URL scheme | §10 | Decided 2026-12-21 |
| Q4 | Lifecycle states | `draft` plus published; Laboratory `status` | Decided 2026-12-21 |
| Q5 | Taxonomy | Controlled topics, at most one destination each; tools kept separate; the starting list in §5.5 | Decided 2026-12-21 |
| Q6 | Date storage | Plain `YYYY-MM-DD`, no time zone | Decided 2026-12-21 |
| Q7 | Image provenance | The `media` fields in §6.1 | Decided 2026-12-21 |
| Q8 | Case-study structure | Six required sections (§5.1) | Decided 2026-12-21 |
| Q9 | Who writes content | Dom. Claude moves existing text unchanged and writes nothing in Dom's voice | Decided 2026-12-21 |
| Q10 | Drafts in a public repository | Unfinished writing stays out of the repository until it may be read | Decided 2026-12-21 |
| Q11 | External-only entries | Allowed, with `linkTo` and no body | Decided 2026-12-21 |
| Q12 | Laboratory honesty fields | `works`, `planned`, `limitations` required (§5.2) | Decided 2026-12-21 |
| Q13 | Slugs | §10 | Decided 2026-12-21 |
| Q14 | Work → Practice links | Optional until Practice entries exist, then required for case studies | Decided 2026-12-21 |

### From the P4-0 inventory

The numbers in brackets are the questions in [P4-0 §7](../reports/2026-12-21-phase-4-content-inventory.md#7-questions-for-dom).

| # | Question | Provisional default | Status |
|---|---|---|---|
| Q15 | (1) Thermal Battery PDF: supply it, or remove the link? | The entry has no download until the PDF is supplied. The current page is unchanged | Decided 2026-12-21 |
| Q16 | (2) Docs-as-Code page: finish it, or let the GitHub Pages site be the entry? | One `work` entry, `linkTo` the GitHub Pages address already in `workItems.json` | Decided 2026-12-21 |
| Q17 | (3) Is the contact form live? | No default needed: it isn't content. Stays open for Phase 6 | Open |
| Q18 | (4) Keep the PowerPoint file? | No default needed: untouched | Open |
| Q19 | (5) Keep `.history/`; stop committing new snapshots? | Kept untouched | Open |
| Q20 | (6) FastAPI and Pi-Hole: Work, Laboratory, or neither? | `work`, kind `project` | Decided 2026-12-21 |
| Q21 | (7) External project docs: stay external, or move here? | Stay external, linked with `linkTo` | Decided 2026-12-21 |
| Q22 | (8) The existing About and introduction text | Not a collection entry. It stays where it is until the About page is built in Phase 6, then carries over unless Dom rewrites it | Decided 2026-12-21 |
| Q23 | (9) Material outside the repository (Rondo, publications, research, QUIRE, Practice) | The model covers all the Charter's types whether or not material exists; fields can be adjusted when it arrives | Provisional |
| Q24 | (10) CivicGrid source: compiled output only? | Yes. The WebHelp editions are `artifacts` of the case study | Decided 2026-12-21 |

### Raised while drafting

| # | Question | Recommendation or default | Status |
|---|---|---|---|
| Q25 | Date display format | "December 21, 2026" (US order, month as a word) | Decided 2026-12-21 |
| Q26 | Site language tag | `en`, as now. (`en-US` is the alternative if US spelling should be declared) | Decided 2026-12-21 |
| Q27 | Where text equivalents for diagrams appear | In the page after the figure, or in a "Text description" disclosure directly after it (§6.3) | Decided 2026-12-21 |
| Q28 | Video and audio hosting | Self-hosted files, or a third-party player only if it shows the site's captions and doesn't autoplay | Open; not needed until media exists |
| Q29 | The Wireframe Globe's Laboratory status and lists | `dormant`; `works`, `planned` and `limitations` for Dom to write | Decided 2026-12-21 |
| Q30 | Topics versus tools | Two vocabularies, as in §5.5 | Decided 2026-12-21 |

### Raised in P4-3 planning

| # | Question | Decision | Status |
|---|---|---|---|
| T1 | What the old homepage and `/projects/` read | `workItems.json`, until Phase 6 replaces those pages. The collection is the source for everything new | Decided 2026-12-21; superseded by [0055](../decisions/0055-old-site-cleanup.md) |
| T2 | How the existing tags map to topics and tools | As in the three P4-3 entries and §11; CivicGrid: topics Structured authoring and Technical documentation, tools DITA and Oxygen XML Editor | Decided 2026-12-21 |
| T3 | Limit what Tailwind scans | `tailwind.config.mjs` skips `src/content/` and `src/lib/content/`, so words in entries never add CSS to the old pages | Decided 2026-12-21; superseded by [0055](../decisions/0055-old-site-cleanup.md) |
| T4 | Entries that need Dom's text | The three project entries in P4-3; CivicGrid, Thermal Battery, the Globe and the diagram follow when Dom sends their text | Decided 2026-12-21 |

### Raised in P4-4 planning

| # | Question | Decision | Status |
|---|---|---|---|
| U1 | The gallery's topic examples | Real topics from `topics.yaml`, so their labels and colours follow the list instead of the canvas examples: Technical documentation (Work), AI adoption and governance (Practice), Public policy and technology (Journal), QUIRE (Lab) | Decided 2026-12-21 |
| U2 | The "DITA" topic chip on the case-study example | Replaced with the Structured authoring topic. DITA is a tool (Q30), shown as plain text once pages show tools (Phase 6) | Decided 2026-12-21 |
| U3 | How components take topics | `TopicChip` takes a topic id; JournalLead and JournalEntry take an id; `Chip kind="topic"` stays as the lower-level primitive | Decided 2026-12-21 |
| U4 | The gallery's Topics section | Lists all twelve topics from the list, in list order | Decided 2026-12-21 |

### Raised in P4-5 planning

| # | Question | Decision | Status |
|---|---|---|---|
| W1 | Where the authoring guide lives | `Claude/references/authoring-guide.md`, with a short `src/content/README.md` pointing to it | Decided 2026-12-21 |
| W2 | Where the templates live | `Claude/templates/content/`, outside `src/`, so they're never loaded, published or scanned by Tailwind | Decided 2026-12-21 |
| W3 | Placeholders | Marked `<<like this>>`. A template copied without editing fails the build; filled in, it passes. A test checks both. Since P5-0, any placeholder left in a field or the body fails the build. Since P5-3b, a draft may keep them (H4), and templates start as drafts | Decided 2026-12-21 |
| W4 | Examples in the guide | Generic and labelled as examples, never text about real work (Q9) | Decided 2026-12-21 |
| W5 | The guide's checklist | Covers the editorial rules; screen-reader, keyboard and zoom checks (V22) belong to the Phase 6 page templates | Decided 2026-12-21 |

## 14. What P4-2, P4-4 and P4-5 take from this

**P4-2 (schemas), as built:**
- `src/lib/content/schemas.ts`: the Zod schemas for the six collections, carrying the rules marked **S** in §12. They are written once and take Astro's `reference()` and `image()` as inputs, so tests can check them without a build.
- `src/content.config.ts`: the six collections. Entry ids come from file names and a name that isn't a valid slug stops the build (V9). Every reference is checked against the entries that exist (V4), because Astro 5.6 doesn't check references until a page looks one up.
- `src/content/topics.yaml`: the twelve approved topics (Q5). `src/content/media.yaml`: empty until media details are confirmed.
- `src/lib/content/markdown-checks.mjs`: the body checks V7, V8, V14 and V15, run while Astro loads each entry, plus V16 as a warning. Astro only logs errors raised while loading entries, so an integration registered in `astro.config.mjs` fails `astro build` at the end if any were found.
- `tests/content-schema.spec.ts` and `tests/content-markdown.spec.ts`: valid and invalid samples for each rule, kept in the test folder so none is published.
- No pages, no changes to existing pages, no new dependencies.

**P4-4 (topic chips), as built:**
- `src/components/ds/TopicChip.astro` and `src/lib/content/topics.ts`: a topic chip drawn from a topic id. An id that isn't in `topics.yaml` stops the build.
- JournalLead and JournalEntry take a topic id. The two gallery pages use real topics (U1–U4).
- `tests/topic-chips.spec.ts`: every topic chip on the gallery pages matches the list in label and colour.
- Only the two gallery pages change. Every other built file is the same as before.

**P5-3b (unfinished drafts), as built:** workbench architecture decision H4, approved by Dom on 2026-12-22.
- `src/lib/content/schemas.ts`: the work, lab, journal, practice and media schemas let a draft's unfinished fields through (`isUnfinished`) and apply every other rule. `schemas.strict` applies every rule regardless, for listing what a draft lacks.
- Media items have a `draft` field. A published entry that uses a draft media item fails the build (`src/content.config.ts`, `src/lib/content/ids.ts`).
- `src/lib/content/markdown-checks.mjs`: W3 and V7 are warnings in a draft, and the build names each draft.
- `pnpm content:check` lists a draft's unfinished fields as warnings, at their lines.
- Every template starts with `draft: true`.
- The T4 entries hold `<<placeholders>>` again, as drafts, in place of the Lorem ipsum and `FILLER` markers, and the diagram's media entry is back, as a draft.

**P5-0 (audit fixes), as built:** the fixes for [Phase 4 audit](../reports/2026-12-21-phase-4-audit.md) findings G1–G4, approved with the Phase 5 plan (Y5).
- **G1:** a repeated id in `topics.yaml` or `media.yaml` stops the build (V9). `src/lib/content/ids.ts`, used by `src/content.config.ts`.
- **G2:** a body line that starts with •, ·, ▪, – or an emoji and a space stops the build (A11). An em dash, ©, ® and ™ are allowed.
- **G3:** the authoring guide quotes the `aiGenerated` messages the build actually shows.
- **G4:** a `<<placeholder>>` left in any text field, video or audio path, or the body stops the build, with a message naming it (W3). Code may show one.
- Tests: `tests/content-ids.spec.ts`, and new cases in the schema, Markdown and template tests. The built site is unchanged.

**P4-5 (authoring guide), as built:** the [authoring guide](authoring-guide.md), templates in `Claude/templates/content/`, `src/content/README.md`, and `tests/content-templates.spec.ts`, which checks that each template, filled in, passes its schema and the Markdown checks, and that copied without editing it fails (W1–W5). The guide covers what the specification asked of it:
- **Images:** deciding between informative and decorative, with examples; writing alt text; when a text equivalent is needed and how to write one for a diagram, a chart and a screenshot; captions and credits.
- **Video and audio:** captions, transcripts and audio description, and how to check them.
- **Structure:** headings, link text, lists and tables, each with a right and a wrong example.
- **Statuses:** how to fill in `works`, `planned` and `limitations` honestly.
- **Dates and language:** how to write dates (in quotes, and why), when to set `lang`, how to mark a foreign phrase.
- **Checklist:** a short pre-publication checklist covering every **E** rule in §12.
- **Templates:** one per collection, with every required field.
