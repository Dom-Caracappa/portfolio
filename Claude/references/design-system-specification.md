# Design system specification (as built)

- **Status:** the Phase 3 design system as built on `main` at merge commit `6c64d10` (PR #14), and audited in the [Phase 3 audit](../reports/2026-12-21-phase-3-audit.md).
- **Recorded:** 2026-12-21, by Claude Code under decision D23 ([0033](../decisions/0033-record-and-audit-phase-3.md)).
- **History:** this is the reviewed form of the draft written for [Phase 3 Assignment 01](../assignments/2026-12-20-phase-3-assignment-01.md) (revision 2, 2026-12-20). The draft and its working files are not stored. Where the build differs from the draft, [§13](#13-where-the-build-differs-from-the-draft) says so.
- **Companion:** [component reference](design-system-components.md), one entry per built component.

> **Authority.** Charter v1.1 governs. For anything visual, the Concept E boards on the [design canvas](design-canvas.md) win over this text ([decision 0003](../decisions/0003-design-canvas-is-design-authority.md)). This document turns Concept E into rules and names. Where it goes beyond the canvas it says **extension**; where it fixes a problem in the canvas it says **fix** and names the problem. Numbered decisions are linked where they apply.
>
> **The code is the source of values.** Tokens live in `src/styles/tokens.css`, base rules in `src/styles/base.css`, fonts in `src/styles/fonts.css` and `public/fonts/`. When this document and the code disagree on a value, the code is right and this document needs correcting.

**Contents:**
1. [Principles and hierarchy](#1-principles-and-hierarchy)
2. [Colour](#2-colour)
3. [Typography](#3-typography)
4. [Spacing and layout](#4-spacing-and-layout)
5. [Grids](#5-grids)
6. [The Frame System](#6-the-frame-system)
7. [Responsive behaviour](#7-responsive-behaviour)
8. [Components](#8-components)
9. [Interaction and motion](#9-interaction-and-motion)
10. [Accessibility](#10-accessibility)
11. [Visual modes](#11-visual-modes)
12. [The older pages](#12-the-older-pages)
13. [Where the build differs from the draft](#13-where-the-build-differs-from-the-draft)
14. [Open decisions](#open-decisions) and [follow-ups](#follow-ups)
15. [Decision index](#15-decision-index)

---

## 0. Where it lives

| Part | Files |
|---|---|
| Tokens | `src/styles/tokens.css` (86 custom properties) |
| Base rules on the design-system surface | `src/styles/base.css`: body type, type-role classes, links, focus ring, skip link, code, reduced motion, lift and land. All scoped under `.ds`, so the older pages are untouched |
| Fonts | `src/styles/fonts.css`; files, licences and how they were made in `public/fonts/` |
| Components | `src/components/ds/` (see the [component reference](design-system-components.md)) |
| Layout | `src/layouts/BaseLayout.astro` with `surface="ds"` |
| Gallery | `/design-system/` and `/design-system/homepage/`, both `noindex` and unlinked ([0029](../decisions/0029-gallery-production-noindex.md), [0030](../decisions/0030-phase-3-stops-at-components.md)) |
| Tests | `tests/` (Playwright and axe-core, [0014](../decisions/0014-playwright-and-axe-testing.md)); see `tests/README.md` |

A page joins the design system by passing `surface="ds"` to `BaseLayout`, which adds the `.ds` class, the skip link, the colour key, the masthead and the footer. In Phase 3 only the two gallery pages do; the public pages move in Phase 6.

## 1. Principles and hierarchy

### 1.1 Principles as checkable rules

| Charter principle | Rule |
|---|---|
| **Loud. Bordered. A little crooked.** | Structure is drawn in ink: every frame, chip, button and colour field has an ink border. Colour supplies the volume. "Crooked" is rationed: at most one tilted element per section, only `--tilt-cw` (2°) or `--tilt-ccw` (−1.5°). |
| **Complexity underneath, clarity on the surface** | Expression (tilts, breakouts, marker bands, colour shadows) sits on a disciplined layout, never instead of it. Readable text never sits on grid lines, tilts or breakouts. |
| **Technology in service of humanity** | No glows, gradients, glass or neon. Imagery is human-made geometry, diagrams and photography. Optimism comes from the palette, the sun-over-horizon footer and plain language. |
| **Editorial confidence** | Typography composes the page: condensed Archivo display set large, Literata for anything meant to be read, generous section spacing. |
| **Context-sensitive expression** | Four modes ([§11](#11-visual-modes)) switch expression on or off per page and section. |
| **Personality** ([0009](../decisions/0009-site-personality.md)) | Serious: structure, readable type, honest status labels. Not entirely serious: the tilt, the hub, the sun, plain-spoken copy. Small imperfections are allowed; broken function never is. |

**Excluded:** faux operating-system windows, terminal windows, pixel art, retro-computing aesthetics, generic SaaS hero patterns, gradient blobs, AI-generated imagery.

### 1.2 Hierarchy

1. **Display:** Archivo 900 at 68% width, uppercase. The hero headline and the footer call to action; at most one per viewport.
2. **Section identity:** a 4px rule, a numbered chip, then a condensed uppercase heading.
3. **Item titles:** condensed Archivo for features (case study, quadrants); Archivo 800–900 at normal width for cards and rows; Literata 600 for anything editorial.
4. **Reading text:** Literata 400, 16–21px.
5. **Interface and metadata:** Archivo 700–800; boxed uppercase labels at 12px (11px for dense lists only).

### 1.3 Composition

- **Rhythm:** bands alternate cream and colour, ending on the ink footer. Two colour bands are never adjacent. The homepage has two (the topic index on cream graph paper inside a framed index, and the Laboratory on leaf graph paper).
- **Colour is semantic first:** destination colours mean destinations; status colours mean statuses. Purple appears only in the footer stripe.
- **The largest shadow belongs to the most important frame:** on the homepage, the topic index (14px), then the lead case study (12px).

## 2. Colour

### 2.1 Palette

| Token | Hex | Role |
|---|---|---|
| `--color-ink` | `#17131B` | All text on light and colour surfaces, every border and rule, the inverse surface |
| `--color-cream` | `#FFF9F1` | Page surface, raised frames, text on ink |
| `--color-teal` | `#04A8B4` | Practice |
| `--color-pink` | `#F3587A` | Work; the default colour shadow on primary actions |
| `--color-leaf` | `#78A66A` | Laboratory; the footer horizon; Complete status |
| `--color-blue` | `#90D0EC` | Journal; graph-paper lines on cream; marker band; Dormant status |
| `--color-yellow` | `#FFB530` | Contact and attention; the sun; marker band; In development status; topics with no destination |
| `--color-purple` | `#A166AA` | **Decorative only:** the footer stripe. Never text, never behind text. `palette.ts` refuses it as a fill or shadow |

### 2.2 Semantic roles

| Role | Token |
|---|---|
| Page surface / inverse surface | `--surface-page` (cream) / `--surface-inverse` (ink) |
| Text / text on ink | `--text-primary` (ink) / `--text-inverse` (cream) |
| Text on any palette colour | `--text-primary`: **always ink** |
| Emphasis on ink | `--emphasis-inverse` (yellow) |
| Borders and rules | `--border-frame` (ink) |
| Focus ring | `--focus-color` (ink), `--focus-color-inverse` (cream, [0017](../decisions/0017-cream-focus-ring-on-ink.md)) |
| Default hard-shadow colour | `--shadow-color` (ink) |
| Destinations | `--dest-practice`, `--dest-work`, `--dest-lab`, `--dest-journal` (teal, pink, leaf, blue) |
| Contextual accent | `--accent`, set by `[data-destination]`; yellow outside a destination |
| Statuses ([0021](../decisions/0021-status-chip-colours.md)) | `--status-in-development` yellow, `--status-dormant` blue, `--status-planned` cream, `--status-complete` leaf, `--status-archived` cream plus a hatched leading strip |
| Topics ([0022](../decisions/0022-topic-chip-colours.md)) | the destination's colour; yellow when the topic has no destination |

### 2.3 Contrast

Calculated (WCAG 2.2):

| Pairing | Ratio | Rule |
|---|---|---|
| Ink on cream | 17.52 | Default |
| Ink on blue / yellow / leaf / teal / pink | 10.84 / 10.39 / 6.51 / 6.34 / 5.66 | Allowed at any size |
| Ink on purple | 4.36 | **Prohibited** (purple is decorative) |
| Cream on ink / yellow on ink | 17.52 / 10.39 | Footer, primary button, hub |
| Cream on any palette colour | 1.62–4.02 | **Prohibited**: text on colour is ink |

**Non-text contrast (1.4.11):** against cream, teal, leaf, blue and yellow are all below 3:1, so a colour fill alone can't mark a boundary or a control. **That is why the ink border is mandatory.** Graph-paper lines are decorative and never the only way information is shown.

**As built:** the [audit](../reports/2026-12-21-phase-3-audit.md) measured 1,011 text elements from rendered pixels on both gallery pages; none falls below AA, and the lowest is 5.66:1 (ink on pink), matching the table.

## 3. Typography

### 3.1 Families and roles

| Role | Family | Settings |
|---|---|---|
| Display | Archivo (variable) | weight 900, `font-stretch: 68%` (`--stretch-condensed`), uppercase ([0012](../decisions/0012-archivo-68-percent-condensed-display.md)) |
| Wordmark | Archivo | weight 900, stretch 88% (`--stretch-wordmark`), tracking 0.06em, uppercase |
| Interface | Archivo | stretch 100%, weight 500–800 |
| Labels | Archivo | 12px, weight 800, tracking 0.14em (`--tracking-label`), uppercase |
| Reading | Literata (variable, optical size 7–72) | weight 400; italic 400–500; 600 for titles |
| Code | system monospace stack (`--font-mono`) | 0.9em, technical samples only ([0024](../decisions/0024-system-monospace-for-code.md)) |

Use the percentage for width, never the CSS keyword `condensed` (which means 75%).

### 3.2 Type scale

Each role is a class in `base.css` (`.type-display-hero`, `.type-body` and so on). Fluid sizes copy the canvas `clamp()` values; ranges are for 320–1440px viewports.

| Token / class | Size | Line height | Face | Used for |
|---|---|---|---|---|
| `display-hero` | 46–96px | 0.92 | Archivo 900 · 68% · upper | Hero headline |
| `display-cta` | 48–88px | 0.90 | Archivo 900 · 68% · upper | Footer "We should talk." |
| `display-tile` | 40–60px | 0.95 | Archivo 900 · 68% · upper | Quadrant titles |
| `heading-feature` | 36–56px | 0.95 | Archivo 900 · 68% · upper | "Four ways in" |
| `heading-section` | 32–48px | 0.95 | Archivo 900 · 68% · upper | Numbered section headings |
| *(component constant)* | 34–48px | 0.95 | Archivo 900 · 68% · upper | Case-study title ([0023](../decisions/0023-spacing-onto-the-4px-scale.md)) |
| `title-serif-lead` | 30–42px | 1.15 | Literata 600 | Journal lead title |
| `title` | 24px | 1.2 | Archivo 900 · 100% | Lab plate titles; the wordmark |
| `title-sm` / `title-sm-serif` | 22px | 1.3 | Archivo 800 / Literata 600 | Work rows / journal list |
| `lead` | 18–21px | 1.6 | Literata 400, max 52ch | Hero introduction |
| `body-reading` | 19px | 1.7 | Literata 400, max 62ch (`--measure-reading`) | Journal excerpts and articles |
| `body` | 18px | 1.55 | Literata 400 | Quadrant text, case-study summary |
| `body-sm` | 16px | 1.55 | Literata 400 | Plate text |
| `ui` | 15px | 1.4 | Archivo 700 | Navigation, definition lists, picture captions |
| `label` / `label-sm` | 12px / 11px | 1.2 | Archivo 800 · tracking 0.14em · upper | Chips / dense metadata only |

**Rules:**
- Uppercase condensed display is for short strings. Long titles step down a level or switch to Literata 600; journal titles are always Literata.
- Measures: 52ch for the hero lead, 62ch for reading text, 34ch for quadrant descriptions; nothing to be read runs wider than 70ch.
- No text below 11px; 11px only for repeated metadata such as reading time.
- No justified or hyphenated body text. Literata italic is for emphasis and asides.
- **Marker band** ([0026](../decisions/0026-marker-bands.md)): `Marker.astro`; display type only, at most two per headline (blue, then yellow), expressive mode only, repeated on each wrapped line, dropped in forced colours.
- Sizes are in rem, so the type follows the reader's font-size setting.

### 3.3 Fonts ([0011](../decisions/0011-self-hosted-subset-fonts.md), [0031](../decisions/0031-one-off-font-subsetting-tool.md))

- **Files:** Archivo roman (width and weight axes) and Literata roman and italic (optical size and weight), as Latin WOFF2 subsets in `public/fonts/`, with each family's `OFL.txt`. 241,568 bytes in all (236 KiB) against a 250 KiB budget.
- **Coverage:** the subsets include → (U+2192) and · – — & ’ “ ”. Archivo has no ↗, ✓ or ⚠, so components use inline SVG for those marks.
- **`@font-face`:** Archivo declares `font-weight: 100 900` and `font-stretch: 62% 125%`; Literata declares its weight and style ranges. All use `font-display: swap`.
- **Loading:** only the Archivo file is preloaded.
- **Fallbacks:** `"Archivo Fallback"` (local Arial or Liberation Sans) and `"Literata Fallback"` (local Georgia), with size and metric overrides to limit layout shift. The audit measured shift of 0.10–0.13 when fonts arrive slowly (finding F1): one fallback face can't match the condensed display width, Literata isn't preloaded, and Georgia is missing on Android and Linux.

## 4. Spacing and layout

### 4.1 Containers

- Content width `--content-max: 1240px`, centred, with `--gutter: clamp(20px, 4vw, 48px)` on each side and `box-sizing: border-box` (the `.wrap` pattern).
- Full-bleed bands (topic index, Laboratory, footer) run edge to edge; their content sits back inside the container.
- Page wrappers clip horizontal overflow (`overflow-x: clip`), so breakout shapes never cause sideways scrolling.

### 4.2 Spacing scale

A 4px base with only the steps components share: `--space-1` to `--space-12` (4–48px) and `--space-18` (72px). Single-use values stay inside their component.

**Off-scale canvas values ([0023](../decisions/0023-spacing-onto-the-4px-scale.md)):** 6→8, 10→12, 14→16, 18→16, 22→24 and 26→28px, each within 2px. The heading patch keeps 4px/10px.

`--space-11` and `--space-18` are currently used by no component, only by the gallery's spacing chart (audit finding F6).

### 4.3 Section rhythm

| Section | Top | Bottom |
|---|---|---|
| Hero | 56–104px | 64–120px |
| Colour band: topic index | 56–96px | 72–112px |
| Colour band: Laboratory | 64–96px | 80–120px |
| Cream section | 72–112px (`--section-top`) | 80–128px (`--section-bottom`) |
| Last section before the footer | 72–112px | 88–140px |

Only the cream-section pair is a token; the others are constants of their components.

## 5. Grids

### 5.1 Layout

Each composite component sets its own columns with CSS Grid or flexbox, at the canvas's proportions:

| Composition | Below 960px | From 960px |
|---|---|---|
| Hero | stacked; picture 300px, centred | flexbox at the canvas proportions: text `3 1 520px`, picture `2 1 340px`, max 440px |
| Topic index | one column | two columns with the hub |
| Case-study feature | stacked | picture 7fr, text 5fr |
| Work rows | one column (two from 761px) | two columns |
| Lab plates | one column | three columns |
| Journal | stacked | lead 7fr, list 5fr |

The draft proposed one shared 12-column grid; the build doesn't have one ([§13](#13-where-the-build-differs-from-the-draft)).

### 5.2 The Working Grid

A visible graph-paper surface that marks **navigation** (the topic index) and **investigation** (the Laboratory). Built as `GridPaper.astro`.

| Property | Value |
|---|---|
| Cell / line | `--grid-cell` 40px / `--grid-line` 2px |
| Lines on cream / on leaf | `--grid-line-on-cream` (blue) / `--grid-line-on-leaf` (cream at 38%) |
| Band edges | 4px ink rule top and bottom |

**Rules:**
1. Text never sits on grid lines. Headings sit on a solid patch: on cream, the heading itself with a cream fill, 4px/10px padding and a −10px left pull so the text aligns with the container (`.grid-patch`); on leaf, a solid leaf strip. Everything else sits in raised frames.
2. The grid is decorative, anchored to the band's top-left corner, and doesn't align to the layout.
3. Use it only for the topic index, Laboratory bands and lab pages, and technical diagrams; never behind reading text, the Journal or case-study prose.
4. Two variants (cream, leaf). A third needs approval.
5. In forced colours the grid disappears; that is expected.

## 6. The Frame System

### 6.1 Primitives

| Element | Spec |
|---|---|
| Frame | `--frame-width` (4px) ink border, square corners, optional hard shadow. `Frame.astro` |
| Hard shadow | `box-shadow: <o> <o> 0 <colour>`, `<o>` one of xs 4, sm 6, md 8, lg 10, xl 12, 2xl 14px (`--shadow-*`); x always equals y; no blur, spread or inset |
| Section rule | 4px ink top border across the container |
| List rule | 2px ink (`--frame-width-sm`) between rows of lists and definition lists |
| Chip | 3px ink border (`--frame-width-md`), 4px/8px padding, label type, palette or cream fill, ink text (cream only on an ink chip). `Chip.astro` |
| Nested frame | a frame inside a frame; inner frames have no shadow |
| Breakout | a circle, square or leaf (`--radius-leaf`) overlapping a frame's edge, 4px ink border, `aria-hidden` |
| Tilt | the CSS `rotate` property with `--tilt-cw` or `--tilt-ccw`, so it combines with the lift's `transform`; the shadow rotates with the frame |

### 6.2 Shadows

| Step | Canvas use |
|---|---|
| xs 4px | Nav Contact button (pink), phone Menu (ink) |
| sm 6px | Large buttons |
| md 8px | Secondary work rows |
| lg 10px | Lab plates (ink), hero picture (pink) |
| xl 12px | Lead case study (pink) |
| 2xl 14px | Topic index (ink) |

1. Ink is the default.
2. A colour shadow carries meaning: the destination colour of the content, or pink (yellow inside a pink context) on primary actions.
3. The shadow colour must differ from the frame's fill. `Frame` refuses a match at build time.
4. Colour shadows are the first thing to cut if a page feels busy.

### 6.3 Irregularity, rationed

| Device | Allowance | Canvas instance |
|---|---|---|
| Tilt | ≤1 per section; expressive mode only; never on a frame wider than half the container or on reading text | Hero picture 2°; middle lab plate −1.5° |
| Breakout | ≤3 shapes per composition, decorative | Hero: yellow panel, teal disc, leaf; case study: teal disc 220px |
| Staggered padding | asymmetric padding clearing a central element | Quadrants, 120px on the hub side (from 960px only) |
| Overlapping label | heading patch pulled −10px over the grid | "Four ways in" |
| Interrupted border | **extension**, not on the homepage; needs approval before use | — |

### 6.4 Colour bands

- **Colour key:** 8px, four equal segments (teal, pink, leaf, blue) at the top of every design-system page, `aria-hidden`. `ColourKey.astro`.
- **Footer stripe:** 16px, six segments (teal, pink, yellow, leaf, blue, purple) over a 4px ink rule; the only place purple appears.

## 7. Responsive behaviour

| Name | Min width | What changes |
|---|---|---|
| base | 0 | One column. Masthead shows the wordmark and **Menu**, which jumps to the topic index. Index stacked with the ink "Dom Caracappa · Index" strip, no hub. Hero picture 300px, centred. |
| nav | **761px** ([0018](../decisions/0018-breakpoints-760-and-960.md)) | Full primary navigation replaces Menu. Work rows go two-up. Hero breakout offsets scale by 0.68 (to 959px). |
| wide | **960px** | Index with hub and staggered padding; hero text and picture side by side; case study and journal 7:5; lab plates three across. |
| max | 1240px plus gutters | The container stops growing. |

Breakpoints are written literally in component CSS (custom properties can't be used in media queries) and listed in the header of `tokens.css`.

**Fixes to the canvas between its boards** ([0015](../decisions/0015-topic-index-tablet-layout.md), [0016](../decisions/0016-stacked-hero-below-960.md)):
- **Topic index:** hub and staggered padding only from 960px; below it, one column with uniform 28px/24px padding and no hub.
- **Hero:** below 960px the picture is centred at 300px. The breakout offsets scale by 0.68 at 761–959px only; on phones they stay as drawn.

These keep the 1440px and 390px boards unchanged; they aren't a licence for broader reinterpretation ([0019](../decisions/0019-phase-3-acceptance-requirements.md), AR3).

**Test widths (AR1):** 390, 760, 761, 880, 959, 960, 961 and 1440px. At each: no horizontal overflow, no clipped breakouts, no hub below 960px.

**Reflow:** no horizontal scrolling at 320px (400% zoom). The audit found one control that clips there (F2) and a display word that clips at 320px with text-spacing overrides (F3).

## 8. Components

See the [component reference](design-system-components.md): 19 components in three groups.
- **Primitives:** ColourKey, Frame, Chip, Button, SectionHeading, GridPaper, Picture.
- **Site chrome:** Masthead, Footer.
- **Homepage sections:** Hero, TopicIndex, CaseStudyFeature, WorkRow, LabPlate, JournalLead, JournalEntry, Marker, ContactForm, GlobeExhibit.

Interior page templates are not built; they wait for canvas designs (open decision D20).

## 9. Interaction and motion

### 9.1 States ([0020](../decisions/0020-lift-and-land.md))

| State | Framed control with a hard shadow (`.press`) | Text link |
|---|---|---|
| Rest | As drawn | Underlined |
| Hover | Lifts `translate(-2px, -2px)`, shadow +2px; only under `(hover: hover)` | Underline 3px |
| Pressed | Lands: `translate(<o>, <o>)`, shadow 0 | Underline 3px |
| Focus-visible | 3px outline, 4px offset; ink on light surfaces, cream on ink | Same |
| Disabled (buttons only) | `aria-disabled="true"`; stays focusable; no shadow, no lift, `cursor: not-allowed`; dashed border in forced colours. A link can't be disabled; render it as text | — |
| Current page (nav) | 3px underline at 6px offset, with `aria-current="page"` | — |

- **Timing:** 120ms ease-out, on `transform` and `box-shadow` only.
- **Reduced motion:** no transforms, no transitions, no smooth scrolling. Hover and press turn the shadow ink, so the state still shows.
- **Exceptions:** topic-index quadrants don't lift (it would break their shared borders): the call to action underlines and the focus ring is drawn inside the quadrant.

### 9.2 Motion

1. Motion explains or responds; it never decorates. No scroll-triggered reveals, parallax, carousels or looping backgrounds.
2. Interactive exhibits are opt-in, with a visible pause/play control. They start paused under reduced motion and otherwise stop after 5 seconds unless the visitor starts them (WCAG 2.2.2). Built: `GlobeExhibit`.
3. Smooth scrolling only without a reduced-motion preference (`global.css`, PR #13; in `reset.css` since R3, decision 0055).

## 10. Accessibility

**Target:** WCAG 2.2 AA throughout, AAA contrast where the palette allows.

| Area | Requirement as built |
|---|---|
| Landmarks | One banner, a `nav` labelled "Primary", one `main`, one contentinfo, a `nav` labelled "Footer"; header and footer outside `main` |
| Skip link | First focusable element, "Skip to content", shown on focus as a yellow chip; leads to `#main` |
| Headings | One `h1`; section `h2`s; item `h3`s; no skipped levels. Number chips sit outside the heading, so it reads "Selected work", not "02 Selected work" |
| Colour | Text on colour is ink. Status, topic and destination chips always carry words. Navigation swatches sit beside their names |
| Non-text contrast | Ink borders on every coloured control and meaningful shape |
| Focus | Always visible; 3px outline at 4px offset, cream on ink ([0017](../decisions/0017-cream-focus-ring-on-ink.md)). `outline`, not `box-shadow`, so it survives forced colours. Nothing focusable sits behind a breakout |
| Target size | WCAG 2.5.8 met without changing the canvas sizes: 48px and 44px controls, smaller links pass on spacing ([0025](../decisions/0025-nav-contact-keeps-canvas-height.md)) |
| Card links | A whole-card link's accessible name is its on-screen text (title, description, call to action), so it always contains what sighted users see (2.5.3). Number chips, corner labels and arrows are `aria-hidden` |
| Decoration | Colour key, stripe, sun, horizon, hub, breakouts, plate figures and the hero chips ([0027](../decisions/0027-hero-chips-decorative.md)) are `aria-hidden` |
| Images | Content images need alt text that conveys their purpose, plus creator and licence when not the owner's own work (Charter §7). `Picture` requires `alt`. No AI-generated imagery |
| Forms | Visible labels, required fields marked, errors beside the field linked with `aria-describedby`, an error summary with `role="alert"`, colour never the only error signal |
| Forced colours | Borders carry the structure; shadows, graph paper, marker bands and decorative shapes drop away |
| Destinations without pages | Rendered as text, not links ([0032](../decisions/0032-unbuilt-destinations-as-plain-text.md)) |
| Testing | Playwright and axe-core at the AR1 widths, plus manual review ([0014](../decisions/0014-playwright-and-axe-testing.md)). Results: [Phase 3 audit](../reports/2026-12-21-phase-3-audit.md) |

## 11. Visual modes

A page or section sets `data-mode` (`BaseLayout`'s `mode` prop sets it on `main`); components read it, so expression switches centrally.

| | Expressive | Professional | Technical | Reading |
|---|---|---|---|---|
| Where | Homepage, About, destination landing pages | Case studies, Practice detail pages | Laboratory entries, architecture, diagrams | Journal articles and lists |
| Display type | Full scale, marker bands | Section scale, no marker bands | Section scale | Literata titles |
| Tilt | ≤1 per section | None | None | None |
| Breakouts | ≤3 | None | Diagrams and plates only | None |
| Working Grid | Index band | No | Yes | No |
| Shadows | Colour by destination | Ink, except the lead frame | Ink | Ink, blue on the primary action |

**As built:** only expressive mode changes anything so far. Tilt (Frame, Picture, LabPlate) and marker bands apply only inside `[data-mode="expressive"]`; outside it they render plain. Professional, technical and reading are accepted values with no styles yet, because no page in those modes exists. They get styles when Phase 6 builds those pages.

**Destination accent:** `data-destination="practice|work|lab|journal"` sets `--accent`, which drives the number chip, the lead-frame shadow and the current-page marker. A page belongs to one destination.

**Coherence:** every mode keeps ink borders, the label style, the section-heading pattern, the masthead and the footer.

## 12. The older pages

The five public pages (`/`, `/projects/`, `/civicgrid/` and the two project pages) don't use the design system yet. They keep the pre-redesign look until Phase 6 ([0030](../decisions/0030-phase-3-stops-at-components.md)). The conflicts the draft listed between them and Concept E now stand as follows:

| # | Older implementation | Status |
|---|---|---|
| C1 | Dark slate theme | Remains on the older pages until Phase 6 |
| C2 | No web fonts | **Resolved for the design system** (P3-1); older pages unchanged |
| C3–C6 | Rounded corners, soft shadows, Tailwind tag colours, blue focus and buttons | Remain on the older pages; the design system replaces them |
| C7 | PNG logo in the header | Design system uses the typographic wordmark; PNGs kept for the older pages |
| C8 | Old nav with a JavaScript hamburger | Design system has the new nav with a no-JavaScript Menu link |
| C9 | Header and footer inside `main` | Fixed on design-system pages |
| C10 | Every homepage section a React island | Design-system sections are static; the composition ships no JavaScript |
| C11 | `global.css` never loaded | **Resolved** (E4, PR #5) |
| C12 | Two Tailwind versions installed | **Resolved** (E3, PR #4); Tailwind 3 stays ([0010](../decisions/0010-design-tokens-css-custom-properties.md)) |
| C13 | `prose` classes without the plugin | Remains; reading-mode styles come with Phase 6 |
| C14 | Globe with no pause control | **Resolved in the gallery** (`GlobeExhibit`); `Globe.tsx` kept, with optional props |
| C15 | Client-side copyright year; mixed footer links | Design-system footer is static |
| C16 | Emoji headings on the Docs-as-Code page | Remains; page content is Phase 6 |

## 13. Where the build differs from the draft

| Draft said | Built | Why |
|---|---|---|
| One shared 12-column grid; hero 7:5 | Each component sets its own columns; the hero uses flexbox at the canvas's proportions (text `3 1 520px`, picture `2 1 340px`) | At 7:5 the hero headline wrapped one word earlier than the canvas at 1440px (found in P3-6) |
| Whole-card links named by the title, with the description through `aria-describedby` | The name is the card's full on-screen text | WCAG 2.5.3 (label in name), flagged by axe in P3-6 |
| Disabled: hatched or 50% cream overlay | No shadow, no lift, `cursor: not-allowed`, `aria-disabled`; dashed border in forced colours | Simpler, still distinct; only buttons can be disabled |
| Homepage bands previewing other destinations stay expressive | The composition's journal section is set to reading mode | No visible effect: only expressive mode has styles and the journal section uses neither tilt nor markers. To align in Phase 6 |
| Destinations as links in the nav, index, footer and journal | Practice, Laboratory and Journal are text until their pages exist | Owner's decision in P3-5 ([0032](../decisions/0032-unbuilt-destinations-as-plain-text.md)) |
| A component per quadrant and a separate hub (`TopicQuadrant`, `Hub`), plus `SelectedWork` and `LabSection` wrappers | Quadrants and hub are inside `TopicIndex`; the selected-work and laboratory sections are composed on the page | Fewer components with no loss; the wrappers can be extracted when a second page needs them |
| 84 tokens | 86 | D11 added `--status-complete` and `--status-archived` |
| The gallery is one page (D21) | Two noindex pages: `/design-system/` and `/design-system/homepage/` | D22 asked for the homepage as a gallery composition |

## 14. Open items

### Open decisions

| ID | Question | Recommendation | Needed by |
|---|---|---|---|
| D16 | The hero picture: portrait or illustration, who makes it | Owner's choice; no AI imagery. Phase 3 uses a labelled placeholder | Phase 6 |
| D20 | Interior page templates: approve an extrapolated direction, or design them on the canvas first | Design on the canvas first | Phase 6 |
| D25 | Run the Playwright and axe suite in CI | Approve as its own step, keeping pinned actions and read-only permissions | Optional |

### Follow-ups

- **Audit findings F1–F7:** see the [Phase 3 audit](../reports/2026-12-21-phase-3-audit.md). Each fix is a separate authorised step.
- **Stale code comments:** `Hero.astro` still describes the layout as "text 7 / picture 5", and the comment at the end of `tokens.css` shows tilt with `transform` rather than the `rotate` property. Correct them with the next change to those files.
- **Taxonomy:** the topic-to-destination map is hard-coded for the canvas examples until Phase 4 defines topics ([0022](../decisions/0022-topic-chip-colours.md)).
- **Tailwind:** remove it once Phase 6 has moved the older pages. **Done** in R3 ([0055](../decisions/0055-old-site-cleanup.md)).

## 15. Decision index

| Register ID | Record |
|---|---|
| D1 | [0010: Design tokens are CSS custom properties; Tailwind 3 stays during the transition](../decisions/0010-design-tokens-css-custom-properties.md) |
| D2 | [0011: Fonts are self-hosted WOFF2 subsets](../decisions/0011-self-hosted-subset-fonts.md) |
| D3 | [0012: Condensed display type is Archivo at 68% width](../decisions/0012-archivo-68-percent-condensed-display.md) |
| D4 | [0013: Phase 2 steps E3–E5 come before the fonts](../decisions/0013-phase-2-prerequisites-first.md) |
| D5 | [0014: Playwright and axe-core are the test tools; manual review stays](../decisions/0014-playwright-and-axe-testing.md) |
| D6 | [0015: The topic index shows its hub only from 960px](../decisions/0015-topic-index-tablet-layout.md) |
| D7, K6 | [0016: The stacked hero centres a 300px picture below 960px](../decisions/0016-stacked-hero-below-960.md) |
| D8 | [0017: The focus ring is cream on ink surfaces](../decisions/0017-cream-focus-ring-on-ink.md) |
| D9 | [0018: Breakpoints are 760/761px and 960px](../decisions/0018-breakpoints-760-and-960.md) |
| AR1–AR3 | [0019: Phase 3 acceptance requirements AR1–AR3](../decisions/0019-phase-3-acceptance-requirements.md) |
| D10 | [0020: Framed controls lift on hover and land on press](../decisions/0020-lift-and-land.md) |
| D11 | [0021: Status colour is a system rule; Complete is leaf, Archived is hatched cream](../decisions/0021-status-chip-colours.md) |
| D12 | [0022: A topic chip takes its destination's colour](../decisions/0022-topic-chip-colours.md) |
| D13 | [0023: Off-scale canvas spacing rounds onto the 4px scale](../decisions/0023-spacing-onto-the-4px-scale.md) |
| D14 | [0024: Code samples use the system monospace stack](../decisions/0024-system-monospace-for-code.md) |
| D15 | [0025: The navigation Contact button keeps the canvas height](../decisions/0025-nav-contact-keeps-canvas-height.md) |
| D16 | Open (above) |
| D17 | [0026: Marker bands stay, under rules](../decisions/0026-marker-bands.md) |
| D18 | [0027: The hero destination chips are decorative](../decisions/0027-hero-chips-decorative.md) |
| D19 | [0028: On phones, About and Contact stay in the footer](../decisions/0028-phone-about-and-contact-in-footer.md) |
| D20 | Open (above) |
| D21 | [0029: The design-system gallery is a production noindex page](../decisions/0029-gallery-production-noindex.md) |
| D22 | [0030: Phase 3 stops at components and the gallery](../decisions/0030-phase-3-stops-at-components.md) |
| D23 | [0033: Phase 3 is recorded and audited in two pull requests](../decisions/0033-record-and-audit-phase-3.md) |
| D24 | [0031: A one-off subsetting tool produces the font files](../decisions/0031-one-off-font-subsetting-tool.md) |
| D25 | Open (above) |
| P3-5 owner decision | [0032: Destinations without a page are plain text, not links](../decisions/0032-unbuilt-destinations-as-plain-text.md) |
