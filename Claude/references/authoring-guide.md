# Authoring guide

- **Status:** current. Written in step P4-5 of Phase 4, from the approved [content model](content-model.md). Updated for Portfolio V1 (2026-12-23): the pages now exist, and the workbench can create, edit, preview and check entries. For a short, task-by-task version, start with the [authoring quick start](authoring-quickstart.md).
- **Date:** 2026-12-21
- **Author:** Claude Code
- **For:** whoever writes entries for the site. Dom writes the content (decision Q9).

This guide explains how to write an entry for the site so that it passes the build and meets the site's accessibility target, **WCAG 2.2 Level AA**, from the first draft. The [content model](content-model.md) is the specification; this guide puts its rules in practical terms. Where the two disagree, the content model wins, and this guide should be corrected.

Examples in this guide are made up and labelled as examples. None of them describes real work.

## Contents

1. [Where things go](#1-where-things-go)
2. [Writing an entry, step by step](#2-writing-an-entry-step-by-step)
3. [Fields every entry has](#3-fields-every-entry-has)
4. [Each collection](#4-each-collection)
5. [Topics and tools](#5-topics-and-tools)
6. [Images](#6-images)
7. [Video and audio](#7-video-and-audio)
8. [Structure: headings, links, lists and tables](#8-structure-headings-links-lists-and-tables)
9. [Dates and language](#9-dates-and-language)
10. [When the build fails](#10-when-the-build-fails)
11. [Before you publish: checklist](#11-before-you-publish-checklist)
12. [Who checks what](#12-who-checks-what)

## 1. Where things go

| What | Folder or file | Template | Address on the site |
|---|---|---|---|
| Practice | `src/content/practice/<slug>.md` | [`practice.md`](../templates/content/practice.md) | `/practice/<slug>/` |
| Work: case study | `src/content/work/<slug>.md` | [`work-case-study.md`](../templates/content/work-case-study.md) | `/work/<slug>/` |
| Work: project, publication, research, artifact | `src/content/work/<slug>.md` | [`work.md`](../templates/content/work.md) | `/work/<slug>/` |
| Laboratory | `src/content/lab/<slug>.md` | [`lab.md`](../templates/content/lab.md) | `/lab/<slug>/` |
| Journal | `src/content/journal/<slug>.md` | [`journal.md`](../templates/content/journal.md) | `/journal/<slug>/` |
| Topics | `src/content/topics.yaml` (one list) | [`topic.yaml`](../templates/content/topic.yaml) | Shown as chips |
| Media details | `src/content/media.yaml` (one list) | [`media.yaml`](../templates/content/media.yaml) | Used by entries |
| Image files | `src/assets/` | | Optimised by the build |
| Video and audio files, captions | `public/media/` | | `/media/<file>` |

Since Portfolio V1 every published entry has its page at the address above, appears in its collection's index, on the pages of its topics (`/topics/<topic-id>/`) and, where it fits, on the homepage. An entry with `linkTo` has no page of its own: its card leads to that address. Drafts appear nowhere on the site; the workbench's preview is the only place they're shown.

**The repository is public.** Anything committed can be read on GitHub, including drafts (decision Q10). Keep unfinished writing out of the repository until it is fine to be read.

## 2. Writing an entry, step by step

1. **Copy the template** for the collection into its folder.
2. **Name the file.** The name becomes the address: lower-case letters, numbers and single hyphens, up to 60 characters, ending in `.md`. `accessible-release-notes.md` works; `Release Notes.md` and `release_notes.md` don't. Don't rename a file once it's published: the old address would break.
3. **Replace every `<<placeholder>>`.** A template starts as a draft (`draft: true`), so you can commit it with placeholders still in it and come back later: a draft isn't built, and `pnpm content:check` lists what it still lacks. When you set `draft: false`, any placeholder left in a field or in the body fails the build, and the message names it. Placeholders shown inside code, such as a code sample about templates, are allowed.
4. **Delete the optional fields you don't use**, and remove the `#` from any commented-out field you want.
5. **Write the body** below the closing `---`, starting any headings at `##`.
6. **Check it:** run `pnpm content:check`. It lists every problem in every entry at once, each with its file, line and field, and takes a few seconds. Then run `pnpm build`, which must pass before you publish. If either fails, [section 10](#10-when-the-build-fails) explains the messages. To see the same problems in a browser, run `pnpm dev` and open `http://localhost:4321/_workbench/`: the workbench lists every entry with its state (passes, unfinished or errors), and its edit screen shows each entry's problems, whether it is ready to publish, and the real page at phone and desktop widths. It exists only on your computer, in `pnpm dev`; it isn't part of the built site. The workbench's checks and the build agree: a test (`tests/parity.spec.ts`) runs both on the same broken content and fails if they ever differ.
7. **Go through the [checklist](#11-before-you-publish-checklist).** The build can't judge whether alt text is meaningful or a link is clear; the checklist covers what only a person can check.

## 3. Fields every entry has

| Field | Required | How to write it |
|---|---|---|
| `title` | Yes | Up to 120 characters. It becomes the page title and the page's only level-1 heading, so it must say what the page is and be different from every other title |
| `summary` | Yes | One or two sentences, up to 240 characters. Shown on cards and in search results |
| `date` | Yes, except practice | `"YYYY-MM-DD"`, **in quotes**. See [section 9](#9-dates-and-language) |
| `updated` | No | The same form. Not earlier than `date` |
| `draft` | No | `true` keeps the entry off the site. A draft may keep `<<placeholders>>` and leave required fields out; every other rule still applies. Templates start with `true`; set it to `false` to publish |
| `lang` | No | Only when the whole entry is in another language. See [section 9](#9-dates-and-language) |
| `cover`, `figures` | No | Images used by the entry. See [section 6](#6-images) |

## 4. Each collection

### Work

`kind` is one of `case-study`, `project`, `publication`, `research` or `artifact`.

- **Case study:** needs `role`, one sentence saying what you did. The body has six sections as `##` headings, in this order: **Problem**, **My role**, **Approach**, **Work performed**, **Artifact**, **Outcomes**. More sections may follow them. The template already has them.
- **Publication:** needs `venue`, where it was published. `citation` is optional.
- **Content that lives elsewhere:** set `linkTo` to the address, and leave the body empty. An entry can't both point elsewhere and have its own text.
- **Downloads and outputs:** list them in `artifacts`. Every link that isn't a web page gives its `format` and `size`, because people need to know before they download (`format: PDF`, `size: "240 KB"`). A web page needs only `format: HTML`. If the file is in another language, set its `lang`.
- **`context`:** the organisation or setting, only as far as confidentiality allows.
- **`featured`:** a candidate for the homepage. The page design shows it by position and size, never by colour alone.

### Laboratory

Every Laboratory entry says how far the work has got, honestly. That's what makes the Laboratory trustworthy.

- **`status`:** one of `in-development`, `dormant`, `planned`, `complete` or `archived`. The site always shows it in words; colour only adds to it.
- **`works`:** what actually works today. Specific and checkable.
- **`planned`:** what is planned but not built. May be empty (`planned: []`).
- **`limitations`:** what doesn't work, or works only in some conditions.

`works` and `limitations` may be empty only when the status is `planned`. Every other entry has at least one of each, even a complete one.

| Example (made up) | Weak | Better |
|---|---|---|
| `works` | "Mostly works" | "Converts a single Markdown file to accessible HTML" |
| `limitations` | "Some issues" | "Handles one file at a time; tables lose their header row" |
| `planned` | "Improvements" | "Converting a whole folder at once" |

### Journal

`format` is one of `essay`, `research` or `note`. There's no reading-time field: it's calculated from the text.

### Practice

`kind` is `area` (the five practice areas), `discipline` (technical project management) or `philosophy` (Xenodochial Documentation). `order` is a whole number that sets the display order. `competencies` and `methods` are optional lists.

## 5. Topics and tools

**Topics are subjects; tools are things you used.** "Structured authoring" is a topic; DITA, Sphinx and MkDocs are tools.

- **Topics** come from the controlled list in `src/content/topics.yaml`. Use the `id`: `topics: [docs-as-code, technical-documentation]`. A topic that isn't in the list fails the build. Work, Laboratory and Journal entries need at least one.
- **Tools** go in a work entry's `tools` list as plain text: `tools: [MkDocs, GitHub Actions]`. They aren't chips and don't need to be in any list.

**Adding a topic:** add an item to `topics.yaml` from the [`topic.yaml`](../templates/content/topic.yaml) template.
- `id` is the first line of the item, in lower-case words joined by hyphens. The build looks for ids written that way.
- `label` is what the chip says.
- `destination` (`practice`, `work`, `lab` or `journal`) sets the chip's colour. Without one, the chip is yellow (decision 0022). Give at most one.

The gallery's Topics section at `/design-system/` shows every topic with its colour.

## 6. Images

The site uses no AI-generated images. Every media entry declares `aiGenerated: false`, and any other value fails the build. The declaration must be true.

### 6.1 Adding an image

1. Put the file in `src/assets/`.
2. Add a media entry to `src/content/media.yaml` from the [`media.yaml`](../templates/content/media.yaml) template. The file path is relative to `media.yaml`: `file: "../assets/example-chart.png"`.
3. Say who made it (`creator`) and whether it's your own work (`ownWork`). If it isn't, give `credit` as it should appear and the `licence`.
4. Use it in an entry through `cover` or `figures`, with its media `id`.

### 6.2 Informative or decorative

Each time an entry uses an image, it says which (`purpose`). There's no default: the choice is made every time.

- **Informative:** the image tells the reader something the text doesn't. It needs `alt` text.
- **Decorative:** the image adds atmosphere only, and the page loses nothing for someone who can't see it. It has no `alt` field at all, and the site gives it an empty `alt=""` so screen readers skip it.

| Example (made up) | Purpose |
|---|---|
| A chart of support tickets before and after a documentation change | Informative |
| A screenshot showing where a setting is | Informative |
| A photo of the hardware a guide documents | Informative |
| A texture behind a heading | Decorative |
| A photo next to text that already says everything the photo shows | Decorative |

If you're unsure, ask: "If the image didn't load, would the reader miss information?" If yes, it's informative.

### 6.3 Writing alt text

Say what the image contributes in that place, in up to 250 characters.

| Example (made up) | Don't | Do |
|---|---|---|
| A bar chart | "Image of a chart" | "Bar chart: support tickets fell from 120 to 45 a month after the new guide. Described below." |
| A screenshot | "Screenshot" | "The Export dialog, with the PDF option selected" |
| A photo | "IMG_2041.jpg" | "The control panel, with the status light on" |
| A logo | "Logo" | The organisation's name |

- Don't start with "Image of" or "Picture of": screen readers already say it's an image.
- Don't repeat the caption or the surrounding text.
- No images of text: if the words matter, write them as text. Logos are the exception.

### 6.4 Diagrams, charts and screenshots need a text equivalent

When an image carries real information, a short alt text isn't enough. A media entry of kind `diagram`, `chart` or `screenshot` needs a `textEquivalent`: the information the image shows, in words, complete enough to stand on its own.

- **A diagram:** its parts and how they connect. *Example (made up):* "The editor writes source files in Git. A build server turns them into HTML and PDF. HTML goes to the help site; PDF goes to the print vendor."
- **A chart:** the data, as a table, plus the main finding in one sentence.
- **A screenshot:** the information or setting it's there to show.

The alt text then says what the image is and that a description follows: "Publishing pipeline diagram. Described below."

If the body of the entry already explains everything the image shows, the image use can set `describedInText: true`, and the text equivalent isn't repeated on the page. Check that the body really does cover it all.

In diagrams and charts, colour is never the only way to tell things apart: use labels, patterns or line styles too. In SVG diagrams, keep labels as real text, not outlines.

### 6.5 Captions and credits

- `caption` is shown under the image, to everyone. Use it for what a sighted reader should also be told.
- Credit and licence are shown with images that aren't your own work. `showCredit` on an image use turns this on or off for that one use.

### 6.6 Images in the body

`![Alt text](../../assets/file.png)` works for a simple informative image. `![](…)`, with empty alt, makes it decorative, and the build lists it as a warning so a person confirms it's meant to be. An image that needs a credit or a text equivalent goes through `media` and `figures` instead.

## 7. Video and audio

There's no video or audio on the site yet. When there is:

| | Video with sound | Video with no sound | Audio |
|---|---|---|---|
| Captions (WebVTT file, corrected, not raw auto-captions) | Required | Not needed (`silent: true`) | — |
| Transcript | Required | Required | Required |
| Audio description | Required, or `visuals-in-audio` | Not needed | — |

- **Captions** include who is speaking when that isn't obvious, and meaningful sounds ("[alarm sounds]").
- **Audio description:** either a version of the video with the visuals described, or `audioDescription: visuals-in-audio` when the soundtrack already says everything shown, for example a talk where nothing on screen matters that isn't said.
- **Transcript:** everything said, plus anything important that's only shown.
- **Never autoplay.** Controls are always visible. Nothing flashes more than three times a second.
- **Check them** by watching with captions on and the sound off, and by reading the transcript without the video.

## 8. Structure: headings, links, lists and tables

### Headings

The title is the page's only level-1 heading, so the body starts at `##` and never skips a level.

```markdown
<!-- Don't -->
# Background
#### Details

<!-- Do -->
## Background
### Details
```

Headings describe the section that follows. Don't use them to make text big, and don't put emoji in them.

### Links

Link text says where the link goes, so it makes sense read on its own, as a screen reader's list of links presents it.

| Don't | Do |
|---|---|
| `For the guide, [click here](…)` | `Read the [installation guide](…)` |
| `[Read more](…)` | `[How the release process works](…)` |
| `[https://example.org/docs](…)` | `[Example project documentation](…)` |
| `[Checklist](…)`, for a PDF | `[Installation checklist (PDF, 240 KB)](…)` |

The build rejects the commonest vague phrases ("click here", "here", "read more", "more", "learn more", "this link", "link", "this page") and bare web addresses. Everything else is up to you. Links don't open new windows or tabs.

### Lists

Use real Markdown lists: start lines with `- ` or `1. `. Don't type bullets (•), start paragraphs with dashes, or use emoji as bullets. The build rejects a line that starts with •, ·, ▪, – or an emoji followed by a space. An em dash is allowed, for an attribution such as "— A. Writer". Use a numbered list only when order matters.

### Tables

Tables are for data with rows and columns, never for layout.

- Put a sentence or heading before the table that says what it shows.
- Every column has a header.
- No merged cells. If a table needs row headers or more structure than Markdown allows, raise it: it may need HTML or MDX.

```markdown
Support tickets by month, before and after the new guide (made-up example):

| Month | Tickets |
|---|---|
| March | 120 |
| April | 45 |
```

### Other conventions

- **Emphasis:** `**bold**` and `*italic*` for meaning. Write in sentence case, not CAPITALS: display type is uppercased by the design.
- **Abbreviations:** spell out on first use in each entry: "Darwin Information Typing Architecture (DITA)".
- **Code:** a fenced code block with the language named after the opening fence (for example `yaml`). Never a screenshot of code.
- **Emoji:** only where they mean something, with the meaning also in words.
- **Quotations:** Markdown block quotes (`> `), with the source in the text.

## 9. Dates and language

### Dates

Write every date as `"YYYY-MM-DD"`, **in quotes**:

```yaml
date: "2026-12-21"
```

Without quotes, the YAML reader turns the date into a timestamp before the site's checks see it, and quietly turns an impossible date like 2026-02-30 into 2 March. The build refuses an unquoted date and tells you to add the quotes.

The site shows dates with the month as a word ("December 21, 2026"), the same for every visitor in every time zone. Don't write dates as "12/21/2026" in body text either: it reads differently in other countries. Don't write relative dates ("last week"): the site is built ahead of time, so they go stale.

### Language

- **The site is in English** and every page says so.
- **A whole entry in another language:** set `lang` to its language tag, such as `fr`, `es` or `es-MX`.
- **A phrase in another language** inside an English entry: mark it, so screen readers pronounce it correctly.

  ```markdown
  The team called it <span lang="fr">la grande migration</span>.
  ```

  The build can't find unmarked phrases; this is yours to check.

## 10. When the build fails

Run `pnpm content:check` to see every problem at once, with its line. `pnpm build` stops at the first entry with a problem, and its messages don't always name the field. The messages below are the build's; `pnpm content:check` gives the same problems, and says when a field still holds a placeholder. The common ones:

| Message says | What to do |
|---|---|
| "Put the date in quotes" | Write the date as `"2026-12-21"`, with the quotes |
| "… is not a real calendar date" | Correct the date |
| "`updated` is earlier than `date`" | Correct one of them |
| "There is no "…" in topics" | Use an id from `topics.yaml`, or add the topic there first |
| "There is no "…" in media" | Add the media entry first, or correct the id |
| "Unrecognized key(s) in object" | A field name is misspelt, or the field doesn't belong in this collection |
| "Required" | A required field is missing |
| "Give at least one topic" | Add a topic |
| "A case study needs `role`" | Add `role` |
| "A publication needs `venue`" | Add `venue` |
| "A download needs its size" | Add `size` to the artifact |
| "Say what works…" / "State the limitations…" | Fill in the Laboratory lists |
| "A case study needs the sections…" | Add the six `##` sections, in order |
| "…has `linkTo`, so…can't also have a body" | Delete the body, or remove `linkTo` |
| "Heading … is level 1" | Start the body's headings at `##` |
| "Don't skip heading levels" | Use the next level down |
| "Link text … doesn't say where it goes" / "is a bare web address" | Rewrite the link text ([section 8](#links)) |
| "A diagram needs `textEquivalent`" | Add the text equivalent ([section 6.4](#64-diagrams-charts-and-screenshots-need-a-text-equivalent)) |
| "aiGenerated: Expected `false`, received `true`" / "aiGenerated: Required" | Set `aiGenerated: false`. If the file is AI-generated, it can't be used |
| "Media that isn't your own work needs `credit`" (or `licence`) | Add them |
| "…file names must be lower-case words joined by hyphens…" | Rename the file |
| "…is used as the id of more than one item" | Two items in `topics.yaml` or `media.yaml` share an id. Give one a different id |
| "…still holds the placeholder <<…>>" / "The placeholder <<…>> is still in the body" | Replace the placeholder with your text. In a draft these are warnings, not errors |
| ""…" in media is a draft. Finish it, and set its draft to false, before using it" | A published entry uses a media item that is still a draft. Finish the media item first |
| "Line … starts with … as a typed bullet" | Make the lines a Markdown list, each starting with `- ` ([section 8](#lists)) |

A warning that an image "has empty alt text" doesn't stop the build. Confirm the image is decorative, or give it alt text.

The content checks can also be run on their own, without a build:

```bash
pnpm exec playwright test tests/content-schema.spec.ts tests/content-markdown.spec.ts tests/content-ids.spec.ts tests/content-templates.spec.ts
```

## 11. Before you publish: checklist

The build checks the form of an entry. These need a person. Each item gives the content model's checklist number.

- [ ] No `<<` placeholders are left.
- [ ] The title says what the page is, and the summary says why it matters, within their lengths (V2).
- [ ] **Laboratory:** `works`, `planned` and `limitations` are specific and honest (V6).
- [ ] **Case study:** each of the six sections says something real (V7).
- [ ] Every image's purpose is right: informative images have alt text that says what the image contributes, and decorative images really are decorative (V10, V16, V23).
- [ ] Every media entry's creator, credit and licence are true, and none of the media is AI-generated (V11).
- [ ] Every diagram, chart and screenshot has a text equivalent a reader could use instead of the image (V12, V23).
- [ ] Video has accurate captions, a transcript and audio description; audio has an accurate transcript (V13, V23).
- [ ] Headings describe their sections, in order, starting at `##` (V14, V25).
- [ ] Every link's text says where it goes; downloads say format and size (V15, V25).
- [ ] Lists are real lists; tables have headers and an introduction (V25).
- [ ] Phrases in another language are marked (V24).
- [ ] Dates are in quotes, and `updated` is set if the entry changed meaningfully.

Screen-reader, keyboard and zoom testing (V22) applies to the page templates, which are built and tested in Phase 6. You don't need to test individual entries that way.

## 12. Who checks what

The content model labels every rule by who or what enforces it:

| Label | Meaning | Examples |
|---|---|---|
| **Schema** | The build refuses the entry | Required fields, dates, topics that exist, `aiGenerated: false` |
| **Automated** | A content check or test catches it | Heading levels, vague link text, case-study sections |
| **Manual** | A person tests the built pages | Screen reader, keyboard, zoom (Phase 6) |
| **Editorial** | The author judges it | Whether alt text is meaningful, whether a Laboratory list is honest |

The full list is the content model's [validation checklist](content-model.md#12-validation-checklist) and [accessibility requirements](content-model.md#21-accessibility-requirements-at-a-glance).
