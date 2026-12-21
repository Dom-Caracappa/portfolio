# Design system components (as built)

- **Status:** the components in `src/components/ds/` on `main` at merge commit `6c64d10` (PR #14).
- **Recorded:** 2026-12-21, by Claude Code under decision D23 ([0033](../decisions/0033-record-and-audit-phase-3.md)).
- **Rules they follow:** the [design system specification](design-system-specification.md). Concept E on the [design canvas](design-canvas.md) remains the visual authority.

The props listed are the ones a page passes; `class` (extra classes) is accepted by most primitives and isn't repeated below. The code is the source of truth: if this page and a component disagree, the component is right and this page needs correcting.

## Where they are used

| Page | Purpose | Components |
|---|---|---|
| `/design-system/` | The gallery: every primitive in every variant, state and colour, plus the two islands. `noindex`, unlinked ([0029](../decisions/0029-gallery-production-noindex.md)) | All of them |
| `/design-system/homepage/` | The Concept E homepage composed from the components, as a gallery page. `noindex`, unlinked ([0030](../decisions/0030-phase-3-stops-at-components.md)) | Site chrome, Hero, TopicIndex, SectionHeading, CaseStudyFeature, WorkRow, GridPaper, LabPlate, JournalLead, JournalEntry, Chip, TopicChip, Button, Marker. Ships no JavaScript |

No public page uses them yet. The public pages move in Phase 6.

**Shared helpers:**
- `palette.ts`: the types `PaletteName`, `Destination`, `Status` and `ShadowStep`; `colourVar`, `destinationVar` and `shadowVar`, which turn names into token references; `statusLabels`. Purple isn't a `PaletteName`, so it can't be passed as a fill or shadow.
- `site-nav.ts`: the destinations, About, Contact and LinkedIn links, shared by the masthead, topic index and footer. A destination without a built page has no `href` and renders as text ([0032](../decisions/0032-unbuilt-destinations-as-plain-text.md)).
- `islands.css`: styles for the two React islands.

## Page chrome

`BaseLayout.astro` with `surface="ds"` adds these, in order: the skip link, ColourKey, Masthead, `main#main`, Footer. Its props: `surface`, `destination` (sets `data-destination` and the masthead's current page), `mode` (sets `data-mode` on `main`), `menuHref`, `noindex`.

### ColourKey
- **File:** `ColourKey.astro`. No props.
- An 8px band of four equal segments (teal, pink, leaf, blue) at the top of the page. `aria-hidden`.

### Masthead
- **File:** `Masthead.astro`.
- **Props:** `current` (a destination; that link gets `aria-current="page"` and a 3px underline at 6px offset); `menuHref` (where the phone Menu button goes; the topic index on the homepage).
- **Layout:** the wordmark and Menu below 761px; the wordmark, the four destinations with colour swatches, About and a pink-shadowed Contact button from 761px ([0018](../decisions/0018-breakpoints-760-and-960.md)). Menu is a link, not a script.
- **Decisions:** [0025](../decisions/0025-nav-contact-keeps-canvas-height.md) (Contact keeps the canvas height), [0028](../decisions/0028-phone-about-and-contact-in-footer.md) (About and Contact in the footer on phones), [0032](../decisions/0032-unbuilt-destinations-as-plain-text.md).
- **Audit:** in dark forced colours the ink square of the wordmark disappears (finding F5).

### Footer
- **File:** `Footer.astro`. No props.
- Ink band: "We should talk." call to action, the yellow sun over a leaf horizon (decorative), a `nav` labelled "Footer", a copyright line whose year is set when the site is built (no client script), then the six-colour stripe; the only use of purple.
- **Decisions:** [0017](../decisions/0017-cream-focus-ring-on-ink.md) (cream focus ring), [0028](../decisions/0028-phone-about-and-contact-in-footer.md).

## Primitives

### Frame
- **File:** `Frame.astro`. The bordered box everything else is built from.
- **Props:** `as` (div, article, section, li, aside); `href` (makes the whole frame a link, with lift and land); `shadow` (none, xs–2xl); `shadowColor` (a palette name or `accent`); `fill` (a palette name); `tilt` (none, cw, ccw).
- **Rules:** the build fails if `shadowColor` equals `fill`. Tilt applies only in expressive mode, through the CSS `rotate` property.
- **Decisions:** [0020](../decisions/0020-lift-and-land.md).

### Chip
- **File:** `Chip.astro`. A boxed uppercase label.
- **Props:** `kind`; `destination` (for destination and topic chips); `status` (for status chips); `on` (cream or colour, which picks the fill on a coloured surface); `size` (md or sm, 12px or 11px); `as` (span, li, p).
- **Kinds:** `number` (the section number, in the destination or accent colour), `destination`, `status`, `topic`, `format`, `neutral`, `callout` (ink, cream text).
- **States:** Archived status has a hatched leading strip so it doesn't rely on colour.
- **Decisions:** [0021](../decisions/0021-status-chip-colours.md), [0022](../decisions/0022-topic-chip-colours.md).
- **For topics, use TopicChip.** `Chip kind="topic"` with a hand-typed destination is the lower-level primitive.

### TopicChip
- **File:** `TopicChip.astro` (Phase 4 step P4-4). A topic chip wired to the controlled topic list, `src/content/topics.yaml`.
- **Props:** `id` (a topic id from the list); `size`; `as`.
- **Behaviour:** takes the topic's label and its destination's colour from the list, or yellow when the topic has no destination ([0022](../decisions/0022-topic-chip-colours.md)). An id that isn't in the list stops the build. The chip carries `data-topic` with the id, for tests.
- **Lookup:** `src/lib/content/topics.ts` (`topicById`, `allTopics`).

### Button
- **File:** `Button.astro`. Renders an `<a>` when given `href`, otherwise a `<button>`.
- **Props:** `variant`; `href`; `type`; `disabled`; `arrow` (adds a → glyph, `aria-hidden`); `shadowColor` (overrides the variant's).

| Variant | Look | Shadow |
|---|---|---|
| `primary` | Ink, cream text | sm, pink |
| `secondary` | Cream, ink text | sm, ink |
| `outline` | Cream, ink text | sm, accent |
| `contact` | Yellow (nav Contact) | xs, pink |
| `contact-inverse` | Yellow with a cream border, for the ink footer | sm, pink |
| `menu` | Phone Menu | xs, ink |

- **States:** rest, hover (lift), pressed (land), focus-visible, disabled. Disabled sets `aria-disabled="true"`, keeps the button focusable, drops the shadow and lift, uses `cursor: not-allowed`, and draws a dashed border in forced colours. A link is never disabled.
- **Sizes:** 48px high for large buttons, 44px for compact ones.
- **Decisions:** [0020](../decisions/0020-lift-and-land.md), [0025](../decisions/0025-nav-contact-keeps-canvas-height.md).

### SectionHeading
- **File:** `SectionHeading.astro`. The 4px rule, number chip and condensed heading that open a section.
- **Props:** `title`; `id` (for in-page links); `number` (shown in a chip outside the heading, so it isn't read as part of it); `destination` (colours the number chip); `link` (`href` and `label`, an optional "see all" link on the right); `aside` (a short note on the right); `on` (cream or leaf; on leaf the heading sits on a solid strip over the grid); `level` (2 or 3).

### GridPaper
- **File:** `GridPaper.astro`. The Working Grid surface.
- **Props:** `on` (cream, blue lines; or leaf, translucent cream lines); `as` (section or div); `id`; `padding` (band padding or none).
- **Rules:** decorative and not aligned to the layout; text sits on patches or raised frames, never on the lines; disappears in forced colours.

### Picture
- **File:** `Picture.astro`. A framed image or a labelled placeholder.
- **Props:** `src`, `alt` (required), `width`, `height`; `ratio` (portrait, diagram or free); `shadow`, `shadowColor`, `tilt`; `credit`, `licence` and `ownWork` (attribution); `placeholderFill` and `placeholderText` (used when there's no `src`); `caption`.
- **Rules:** Charter §7: content images need alt text, and credit and licence unless `ownWork`. No AI-generated imagery. The placeholder states plainly that it is one.

## Homepage sections

These are the Concept E homepage parts, used on `/design-system/homepage/`.

### Hero
- **File:** `Hero.astro`.
- **Props:** `lead` (the introduction); `pictureText` (placeholder label); `picture` (`src`, `alt`, `width`, `height`, and attribution).
- **Slots:** the default slot is the `h1` headline (the page passes the words and up to two Marker spans); `actions` holds the buttons.
- **Layout:** stacked with a 300px centred picture below 960px; from 960px, flexbox with text `3 1 520px` and picture `2 1 340px` (max 440px). The picture tilts 2° in expressive mode; three breakout shapes; decorative hero chips.
- **Decisions:** [0016](../decisions/0016-stacked-hero-below-960.md), [0026](../decisions/0026-marker-bands.md), [0027](../decisions/0027-hero-chips-decorative.md). The picture itself is open decision D16.
- **Known issue:** its header comment still says "text 7 / picture 5". At 320px with text-spacing overrides, "COMPLICATED" clips by 27px (audit finding F3).

### TopicIndex
- **File:** `TopicIndex.astro`. No props: the four quadrants come from `site-nav.ts` and the component's own text.
- "Four ways in": a framed index on cream graph paper with a 2xl ink shadow. Each quadrant is a coloured link with title, description and call to action; destinations without pages render as text.
- **Layout:** one column with the ink "Dom Caracappa · Index" strip below 960px; two columns with the central hub and staggered padding from 960px.
- **Decisions:** [0015](../decisions/0015-topic-index-tablet-layout.md), [0032](../decisions/0032-unbuilt-destinations-as-plain-text.md). Quadrants don't lift; their focus ring is drawn inside.

### CaseStudyFeature
- **File:** `CaseStudyFeature.astro`.
- **Props:** `title`; `summary`; `href`; `record` (term and detail pairs for the definition list); `pictureText`; `cta`.
- The lead case study: picture 7fr and text 5fr from 960px, with a 12px pink shadow and a teal breakout disc. The title uses the component's own 34–48px size ([0023](../decisions/0023-spacing-onto-the-4px-scale.md)).

### WorkRow
- **File:** `WorkRow.astro`.
- **Props:** `href`; `label` (the corner label); `title`; `colour` (a palette colour, not ink or cream).
- A secondary work item: a framed link with a label, a title, an arrow box in the row's colour (`aria-hidden`) and an md shadow in the same colour. Two across from 761px. Its accessible name is its visible text.

### LabPlate
- **File:** `LabPlate.astro`.
- **Props:** `title`; `text`; `status` (a status chip); `figureFill` (the decorative figure's colour); `tilt` (none or ccw).
- A raised plate on the leaf Laboratory band with a 10px ink shadow; three across from 960px. The middle plate tilts −1.5° in expressive mode.

### JournalLead and JournalEntry
- **Files:** `JournalLead.astro`, `JournalEntry.astro`.
- **JournalLead props:** `title`; `excerpt`; `format` (a format chip); `topic` (a topic id from `src/content/topics.yaml`, drawn with TopicChip); `minutes`; `href`.
- **JournalEntry props:** `title`; `topic`; `minutes`; `href`.
- Literata titles. The lead sits at 7fr beside a 5fr list of entries from 960px. Without `href`, an entry renders as text and the lead leaves out its "Continue reading" button.

### Marker
- **File:** `Marker.astro`.
- **Props:** `colour` (blue or yellow).
- Wraps words in display type with a highlighter band, repeated on each line when it wraps. Expressive mode only; dropped in forced colours. At most two per headline ([0026](../decisions/0026-marker-bands.md)).

## Islands

Both are React, hydrated with `client:visible`, and used only on `/design-system/`.

### ContactForm
- **File:** `ContactForm.tsx`.
- **Props:** `formId` (the Formspree form; the same one the current site uses).
- Name, email and message, each with a visible label and `required`. Errors from Formspree show beside the field (linked with `aria-describedby`, `aria-invalid`) and in a summary with `role="alert"`. While sending, the submit button is `aria-disabled`. An empty submit is stopped by the browser: it focuses the first field and nothing is sent.
- The current site's own form is unchanged until Phase 6 ([0030](../decisions/0030-phase-3-stops-at-components.md)).

### GlobeExhibit
- **File:** `GlobeExhibit.tsx`. No props.
- Wraps the preserved Wireframe Globe (`src/components/Globe.tsx`) as an opt-in exhibit with a visible pause/play control and a status line. Paused at the start under reduced motion; otherwise it stops after 5 seconds unless the visitor starts it (WCAG 2.2.2).
- **Audit:** 846 KB raw, 227 KB gzip, loaded only when scrolled into view (finding F7). At 320px the stage overflows its column by 8px (finding F2).
