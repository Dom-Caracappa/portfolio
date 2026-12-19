# Homepage design exploration: Concepts A–E

- **Prepared by:** Claude Code
- **Delivered:** 2026-12-18
- **Briefs:** [Design Assignment 01](../assignments/2026-12-18-design-assignment-01.md); [Iteration 02](../assignments/2026-12-18-design-iteration-02.md); [Iteration 03](../assignments/2026-12-18-design-iteration-03.md)
- **Outcome:** Dom approved **Concept E** as the visual direction ([decision 0002](../decisions/0002-concept-e-approved.md)).

> **Approved visual authority:** https://claude.ai/artifact/DDND5LRA6WvfVLiC7M3C3m
>
> On that canvas, the Concept E boards are the design authority ([decision 0003](../decisions/0003-design-canvas-is-design-authority.md)). Concepts A–D and this record are kept for context only. Where this text and the canvas differ, the canvas wins.

**Verification**
- **Claude:** visual checks of each board on the canvas, and WCAG contrast calculations for the palette.
- **Dom:** design review and every approval decision.
- **Repository:** untouched throughout this work.

**Text:** each concept's rationale is kept as delivered. Only conversational lines are removed: offers, closing questions, and notes about what Claude had or hadn't re-checked.

## 1. Concepts A, B and C (Design Assignment 01)

**One rule applies to all three (from the contrast check last turn):** text on a coloured panel is always ink. Purple is only decorative, because neither ink nor cream text reaches 4.5:1 on it.

---

### Concept A: The Quarterly

**Organising idea:** the homepage as the front page of an independent intellectual journal. "Vol. I · No. 1 · Winter 2026" sits over a huge serif masthead with your name, and the four destinations appear as an **"In this issue" table of contents** numbered 01–04.

**Structure:**
- **Header:** a "DC" mark, the four destinations as text links, About as a link, Contact as a boxed button.
- **Masthead:** a teal sun with a leaf breaks past the right edge, between double rules.
- **Hero:** the proposition as a tilted yellow frame in large italic serif, next to the contents box.
- **Practice:** a five-column table of the practice areas. A full-width ink bar runs beneath all five, "Technical Project Management runs through all five", so the cross-cutting discipline literally spans the grid.
- **Work:** CivicGrid as the **cover story**, with a metadata table and a tilted "Fictional product. Real documentation architecture." label overlapping the frame. Three more pieces sit below in newspaper columns.
- **Laboratory:** a green band with three tilted "specimen" cards (QUIRE, the Wireframe Globe, the Authoring Workbench), each with a stated status.
- **Journal:** a lead essay with a drop cap, plus an "Also in the Journal" list.
- **Footer:** "We should talk." and a **colophon** that names the typefaces and states that no imagery is AI-generated.

**Visual specification:**
- **Type:** Fraunces for display and reading, Inter Tight for interface text, IBM Plex Mono for labels.
- **Colour:** mostly cream. One accent colour per section, matching that destination's swatch in the contents box.
- **Frames:** 3–4px ink borders, 14px hard shadows, boxed labels that sit on top of borders.
- **Grid:** a single column, max 1320px.

**Trade-offs:**
- **Strengths:** the strongest editorial voice, the best match for writing and case studies, the easiest to read, and the "issue" device leaves room for future issues.
- **Weaknesses:** the least Memphis of the three; it leans toward "magazine" more than "studio". The masthead uses about 400px before any proposition appears.

### Concept B: Progressive Abstraction

**Organising idea:** the homepage demonstrates the method instead of describing it. The hero is a **three-panel figure: 01 Concrete → 02 Systemic → 03 Abstract**. It shows a photo of a real assembly, then its parts and relationships drawn as a diagram, then a circle, triangle and square. That is Xenodochial Documentation in one picture.

**Structure:**
- **Header:** navigation drawn as **nodes on a rail**, one coloured dot per destination.
- **Hero:** a dark section. In the headline, "complicated things" sits in a dashed frame and "things that work" in a solid teal one.
- **Destinations:** a **2×2 system map**, with a "Dom Caracappa" hub breaking across all four quadrants.
- **Featured work:** CivicGrid as a **structured record** with fields A–F: Problem, Role, Approach, Work performed, Artifact, Outcome. That is the charter's case-study rule, made visible.
- **Laboratory ("On the bench"):** each experiment has a works/partial/planned legend and capability bars, plus a "Limitations" line.
- **Journal:** posts on a vertical timeline, with topic "threads".
- **Footer:** a yellow sun rising over a green horizon (the solarpunk note).

**Visual specification:**
- **Type:** Bricolage Grotesque at 78% width for display and interface, Newsreader for reading, Spline Sans Mono for labels.
- **Colour:** ink and cream frame the page; the accents carry meaning (one per destination).

**Trade-offs:**
- **Strengths:** the most intellectually distinctive of the three. It enforces honest structure: case-study fields and lab status become part of the design itself. It's the best fit for the technical/engineering visual mode.
- **Weaknesses:**
  - The most diagrammatic, so it could read as cold if overused.
  - The dark hero takes the first screen away from cream.
  - The hub is hidden below 760px, so mobile loses the map metaphor.
  - The hero depends on you supplying the right concrete photograph.

### Concept C: The Exhibition Wall

**Organising idea:** the homepage as a gallery wall. Every item is an **"exhibit"** in a modular 12-column grid, and every Laboratory piece gets a **museum-style wall label** (medium, year, status). This is the loudest, most Memphis of the three.

**Structure:**
- **Header:** an ink bar with **colour-coded tabs** (01 Practice in teal, 02 Work in pink, 03 Laboratory in green, 04 Journal in blue).
- **Hero:** the proposition in huge condensed capitals on yellow, with a pink circle breaking out of the frame, a squiggle, and a tilted portrait slot.
- **Destinations:** four big numbered colour tiles.
- **Work ("Now showing"):** CivicGrid at 7 columns, two smaller exhibits beside it. Thermal Battery carries a "Being re-hung" label (its PDF is missing).
- **Laboratory ("Works in progress"):** square geometric plates with wall labels.
- **Journal ("The reading room"):** deliberately quiet, so it demonstrates the professional/editorial mode inside the same site.
- **Footer:** a six-colour stripe over "WE SHOULD TALK."

**Visual specification:**
- **Type:** Archivo condensed (62% width, Black weight) for display and labels, Literata for reading.
- **Colour:** the widest spread of the three; each destination keeps its colour everywhere it appears.
- **Frames:** 5px borders.
- **Layout:** the tiles collapse to one column below 820px.

**Trade-offs:**
- **Strengths:** the most memorable and the most immediately "brand"; colour coding makes navigation obvious; it shows the contextual visual modes clearly.
- **Weaknesses:**
  - It risks the "portfolio grid" look the charter warns against.
  - All-caps condensed display needs restraint for long titles.
  - Writing is presented as one room rather than central to the identity.

---

### Recommendation: A as the base, borrowing from B and C

Use **A's editorial structure and typography** as the skeleton, because the charter makes writing and case studies central. Add these from the other two:
1. **From B:** the **concrete → systemic → abstract figure**, used as a Practice or Xenodochial Documentation feature rather than the homepage hero; the **A–F case-study record**; and the **lab status legend**. They turn charter rules into components.
2. **From C:** **one colour per destination**, used consistently in nav, labels and sections; the **wall-label format** for Laboratory items; and the idea of a calmer **reading room** for Journal pages.
3. **Use B's node-rail navigation sparingly**, if at all. It's clever, but A's plain text navigation is easier to read and better for accessibility.

**Why this combination:** A provides the hierarchy a substantial writing portfolio needs. B provides the thinking that makes the site *yours* rather than a style. C provides the Memphis energy and wayfinding.

### Feasibility in the existing Astro repo

- **All three are achievable with static `.astro` components and no new React islands.** The Frame System would be a small set of components (frame, label, section header, specimen card, case-study record) with props for tilt, shadow colour and accent. The only interactivity needed is the mobile menu and the contact form.
- **Fonts:** every typeface used here is open-licensed on Google Fonts. Hosting them yourself (via `@fontsource` packages) would be a dependency decision for you.
- **Tokens:** the palette and the destination-to-colour mapping become theme tokens. This ties back to the Tailwind 3 vs 4 decision from Phase 0.
- **Not yet verified:** I only checked the designs at desktop width. Phone-width behaviour is planned into the layouts but hasn't been looked at.

### Decisions that need you

1. Which direction to take forward, or whether the hybrid above suits you.
2. Typeface families: Fraunces, Bricolage Grotesque or Archivo for display.
3. The final colour for each destination. The concepts disagree: Laboratory is green in A and C and yellow in B.
4. How much tilt to use: everywhere, accents only, or none. The Tweaks switch is there to help you judge.
5. Whether "Dom Caracappa" or a "DC" mark leads the identity.
6. Which concrete subject and photograph should anchor the progressive-abstraction figure. The Rondo assemblies are a natural candidate if the confidentiality constraints allow.
7. Whether the lead story is CivicGrid permanently, or rotates.

**Outcome:** Dom asked for a refined Concept D, combining C's framed identity with B's four-topic grid and central hub, with a compact grotesk wordmark in place of A's serif masthead ([Iteration 02](../assignments/2026-12-18-design-iteration-02.md)).

## 2. Concept D: refined direction (Iteration 02)

### What changed from C, and why

**1. Compact wordmark (A's masthead dropped).** "DOM CARACAPPA" is set in Archivo Black at 88% width with wide letter-spacing. Beside it is a small ink square with a yellow dot breaking its corner, the only ornament in the header. It sits on one line with the navigation, under a single 4px rule. Each nav item carries a small square in its destination's colour, so the header introduces the colour coding without colour fields.

**2. A more controlled hero.**
- The proposition is one condensed all-caps headline in five even lines.
- Instead of C's cream boxes behind fragments, a single yellow marker band runs under "build things that work" only.
- The page has exactly **one tilted element** (the portrait/illustration slot, 2°) and **one geometric interruption** (a teal circle behind its corner).
- An introduction placeholder in serif and two buttons follow. The hero now ends well before the grid instead of filling the screen.

**3. The four-topic grid is the centrepiece.**
- B's 2×2 layout with the **DOM CARACAPPA hub** at the centre, drawn in C's language: 4px borders, one 10px ink shadow around the whole grid, no tilt.
- Every quadrant follows the same pattern: number top-left, name top-right, condensed title, a one-sentence description in serif, and a call to action.
- The inner corners have extra padding so the hub never covers text.
- Colours: Practice teal, Work pink, Laboratory green, Journal blue. Ink text passes contrast on all four (5.7:1 to 10.8:1).

**4. A consistent Frame System.** I reduced it to a few fixed values:
- Frames: 4px borders.
- Rules: 4px for section breaks, 2px inside lists and tables.
- Shadows: one hard 10px offset, ink by default. Only the lead case study gets a coloured shadow (pink, for Work).
- Section headers: the same pattern every time (rule, numbered colour chip, condensed title, link on the right), so the destination colour carries through without colour bands.

**5. Restraint and hierarchy.**
- There are only two **colour fields** on the page: the four-topic grid and the footer. C's yellow, teal and pink background blocks are gone.
- The two smaller work items became plain bordered rows, clearly secondary to the CivicGrid feature.
- Laboratory keeps C's wall-label format, but each plate uses only green as its accent.
- Journal is the quiet reading mode: serif, rules and white space.
- The content width narrowed to 1240px, and the gaps between sections roughly doubled.

### Phone behaviour (390px frame)
- The nav collapses to a single **Menu** link that jumps to the four-topic grid. On a phone, the grid *is* the menu.
- The grid becomes four stacked colour bands. The circular hub is replaced by an ink strip, "DOM CARACAPPA · Index", across the top of the grid.
- The hero portrait is hidden on phones so the proposition and buttons appear first. That's a decision for you: it could come back below the buttons instead.
- The case study stacks the image above the text. Buttons and links are at least 44–48px tall.

### Trade-offs to weigh
- **Gained:** calmer, clearly prioritised, and readable as a publication. The grid does the identity work that C spread across the whole page.
- **Given up:** some of C's exuberance. The page now has one tilt and two shapes. The "askew" switch in this frame's Tweaks panel shows it fully straight if you want to compare.
- **Still open:** the marker highlight in the hero is the only truly decorative typographic treatment left. It could go too, for an even plainer hero.

### Feasibility
The design is static Astro components, apart from the existing contact form and a small mobile menu. The hub and the quadrant pattern map directly onto one reusable component. This is still a design proposal; I haven't started implementation.

### Decisions for you
1. Destination colours as shown (Laboratory green, not yellow)?
2. Hero image: a portrait, an original illustration, or none? And whether it should show on phones.
3. Keep or drop the marker highlight in the headline.
4. Archivo plus Literata as the type pairing for Phase 3.
5. Intro copy and quadrant descriptions. The current ones are working placeholders drawn from the charter.

**Outcome:** Dom asked for more colour, contrast and energy on D's composition ([Iteration 03](../assignments/2026-12-18-design-iteration-03.md)).

## 3. Concept E: colour, contrast and energy (Iteration 03)

### What changed

**Colour presence**
- **Two full-width colour bands, and only two.** The four-topic grid now sits on **purple**, and the Laboratory section on **leaf green**. They alternate with cream sections (hero, Work, Journal), so the page reads cream → colour → cream → colour → cream → ink footer instead of a rainbow.
- **Header:** a thin four-colour band across the top in the destination colours. Contact is now a yellow button with a pink shadow.
- **Hero:** the destination names became four coloured chips. "Complicated things" gets a blue marker band to pair with the yellow one on "build things that work". The image slot now has a layered yellow panel behind it, a pink shadow, the teal circle, and a green leaf shape breaking out at the bottom.
- **Laboratory cards:** each plate is a solid colour field (yellow, blue, pink), and each status chip is colour-coded: yellow for in development, blue for dormant, cream for planned.
- **Journal:** topic labels became coloured chips, and the lead essay has a blue edge and a framed "Continue reading" button. The reading text stays plain serif on cream.
- **Footer:** a thicker six-colour stripe, "talk." in yellow, and a pink circle and teal square breaking in from the right edge (hidden on phones).

**Frame System**
- Ink borders stay structural everywhere, and colour now comes through **shadows**: a pink shadow on the hero image and the lead case study, teal and yellow on the secondary work rows, and pink on the primary button.
- The grid's shadow grew to 14px. The **central hub** gained a yellow ring between two ink rings, so it stands out from both the quadrants and the purple field.
- Quadrant numbers moved into cream chips, adding small points of high contrast inside each colour field.
- The case-study image sits on a blue field, with a teal circle breaking its corner.

### Contrast
- Every text-on-colour pairing uses ink, at 4.4:1 or better. The exception is the "Four ways in" heading, which sits directly on purple at 4.36:1; that passes the 3:1 rule for large text only, and the heading is 36–56px.
- The small "Index" label on the purple band sits in a cream chip, because small text on purple fails either way.
- I swapped a purple "Essay" chip for ink with cream text, since neither ink nor cream text passes on purple at small sizes.

### Trade-offs
- **Purple band.** It is the boldest move. It makes the grid read as the page's centrepiece, but it is also the one place where the colour choice limits text: only large type or chips can sit directly on it. A yellow band would allow more text, but it would compete with the hero's marker bands.
- **Phone length.** The phone page is about 20% longer than D's (roughly 7,300px against 6,100px). Part of that is because the hero image now appears on phones; D hid it there. You can choose either way.
- **Shadow colours.** There are now four shadow colours. It's coherent, because each matches its destination, but it is the first thing to tighten if the page starts to feel busy.
- **More to maintain.** The colour-to-meaning mapping (destinations, statuses, topics) becomes something the design system must document and enforce. Otherwise the colours drift into decoration.

### Decisions for you
1. Purple or another colour for the grid band.
2. Whether the hero image shows on phones.
3. Whether to keep the colour-coded status and topic chips as a system rule.
4. Whether to keep the two marker bands in the headline, or just one.

## 4. Refinements to Concept E before approval

All of these were made at Dom's request on 2026-12-18 and are reflected on the canvas:

1. **Footer sun.** Concept B's yellow sun rising over a leaf-green horizon replaced Concept E's pink circle and teal square. The small print sits in ink on the green band.
2. **Sun on phones.** It is reduced to 300 px and centred, so it rises clear of the footer links.
3. **Purple band removed.** Dom found the purple behind the four-topic grid "off". It became graph paper: pale blue 40 px grid lines on cream. The "Four ways in" heading sits on a cream patch, and the "Index" chip turned yellow. Purple now survives only in the colour key and the footer stripe.
4. **Graph paper in the Laboratory.** The same 40 px grid, drawn in pale cream on the leaf-green band, with the heading row on plain green.
5. **Approval.** Dom: "I think E in its current form is the winner."

These refinements supersede section 3 where they differ, most notably the purple band and the footer shapes.

## 5. Questions still open from the design work

- What image fills the hero slot (a portrait or an original illustration), and whether it shows on phones.
- Whether to keep one or both marker bands in the headline.
- Whether colour-coded status and topic chips become a design-system rule (Phase 3).
- Final introduction copy and quadrant descriptions. The current ones are placeholders drawn from the Charter.
