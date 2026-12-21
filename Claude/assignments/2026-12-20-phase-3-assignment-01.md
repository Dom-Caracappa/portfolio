Phase 3 — Design System
Assignment 01: Design System Specification
We are beginning Phase 3 of the portfolio redesign.
Phase 0 (Reconnaissance), Phase 1 (Product Definition), and Phase 2 (Technical Foundation) are substantially complete. The governance records are in `Claude/`. The approved Product Vision & Design Charter v1.1 is authoritative.
The approved visual reference is Concept E:
https://claude.ai/artifact/DDND5LRA6WvfVLiC7M3C3m
The objective of this assignment is to translate the approved visual direction into a coherent, documented design system that can guide implementation.
1. Governing design direction
The approved direction is:
Maximalist Neo-Brutalist Editorial × Memphis × Solarpunk.
The intended personality is:
"A very serious person who doesn't take himself entirely seriously, publishing from an optimistic future that never quite arrived."
Core design principles:

* Loud. Bordered. A little crooked.
* Complexity underneath. Clarity on the surface. Technology in service of humanity.
* Editorial confidence, intellectual curiosity, and professional credibility.
* Disciplined underlying grids with expressive, occasionally disruptive surface treatments.
* Context-sensitive visual expression: editorial, professional, technical, and interactive experiences need not all look identical.

The Frame System is a foundational brand device: heavy ink borders, hard offset shadows, boxed labels, visible grids, nested frames, numbered sections, deliberate asymmetry, and occasional boundary-breaking.
The Working Grid is a recurring visual element, particularly in navigation and laboratory-oriented sections.
2. Existing decisions that must be preserved
Typography:

* Archivo Condensed — headings.
* Literata — body text.

Palette:

* Ink: `#17131B`
* Warm cream: `#FFF9F1`
* Teal: `#04A8B4`
* Yellow: `#FFB530`
* Pink: `#F3587A`
* Purple: `#A166AA`
* Blue: `#90D0EC`
* Leaf green: `#78A66A`

Color assignments:

* Practice — teal.
* Work — pink.
* Laboratory — green.
* Journal — blue.

Purple is decorative only. Text on colored backgrounds must remain ink-colored.
The footer uses the approved yellow sun over a green horizon.
No AI-generated imagery in production. Original photography, human-created illustrations, licensed archival imagery, diagrams, SVG/CSS geometry, and data visualizations are acceptable.
Do not introduce faux operating-system interfaces, terminal windows, pixel-art interfaces, or retro-computing aesthetics.
Do not reopen settled aesthetic decisions without identifying a concrete design or usability problem.
3. Scope of work
Inspect the existing repository and the approved design reference.
Develop a proposed design-system specification covering:

1. Design principles and visual hierarchy.
2. Color tokens, semantic color roles, and contrast considerations.
3. Typography scale, weights, line heights, and responsive behavior.
4. Spacing and layout system.
5. Grid and Working Grid specifications.
6. Frame System specifications, including borders, shadows, offsets, and asymmetry.
7. Responsive behavior and breakpoint strategy.
8. Component specifications:
   * Masthead/navigation
   * Hero
   * Four-topic navigation
   * Section headings
   * Content frames/cards
   * Project/case-study presentation
   * Laboratory plates
   * Journal entries
   * Footer
   * Buttons and links
9. Interaction and motion principles.
10. Accessibility requirements.
11. Guidance for contextual visual modes across Practice, Work, Laboratory, and Journal.

Where possible, include concrete token names and proposed CSS custom properties.
Identify which existing components can be retained, adapted, or replaced. Do not assume every existing component needs rebuilding.
4. Required deliverables
Produce:

* A comprehensive Design System Specification.
* A proposed token inventory.
* A component inventory with specifications.
* A list of unresolved design decisions requiring Dom's input.
* A recommended implementation sequence for Phase 3.

The specification should be sufficiently concrete that a developer can implement it without having to reinterpret the original design direction.
5. Governance and restrictions
This is a specification assignment, not an implementation authorization.

* Do not modify application code.
* Do not modify existing stylesheets.
* Do not install dependencies.
* Do not change the package manifest or lockfile.
* Do not create a new branch, commit, push, merge, or deploy.
* Do not introduce new aesthetic concepts that conflict with the approved direction.
* Do not generate production imagery.
* Do not proceed to Phase 4 or content architecture.

Place the draft deliverables in your scratchpad for review, outside the repository.
Before drafting, identify the exact source documents and existing implementation files you consulted.
At the end, provide a concise report identifying:

* What you inspected.
* What you specified.
* Which decisions are already settled.
* Which decisions still need approval.
* Any conflicts between the approved design and the existing implementation.

Stop and wait for Dom's review.