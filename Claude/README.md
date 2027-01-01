# Project governance records

Durable records for the redesign of domcaracappa.com: the product charter, the owner's assignments, numbered decisions, and technical reports.

This folder is documentation only. Astro publishes only `src/pages/` and `public/`, so nothing here is deployed to the website.

> **This repository is public.** Everything in this folder is public. Never store secrets, credentials, environment-variable values, personal network details, or private correspondence here.

## Authority

Dom Caracappa is the product owner, designer, developer of record, and final decision-maker.

When records disagree, this order applies:

1. Dom's latest written instruction.
2. The [Product Vision & Design Charter v1.1](charter/charter-v1.1.md).
3. [Decision records](decisions/), the most recent first.
4. [Reports](reports/), which describe and recommend but do not decide.

**Visual design:** the Concept E boards on the Claude design canvas are the **approved visual authority**:
**https://claude.ai/artifact/DDND5LRA6WvfVLiC7M3C3m**

Changes to the design need Dom's explicit approval. See [decision 0002](decisions/0002-concept-e-approved.md), [decision 0003](decisions/0003-design-canvas-is-design-authority.md) and [the design canvas reference](references/design-canvas.md).

## Roles

- **Dom Caracappa:** owner. Authorizes every step; reviews, merges, and releases.
- **Claude Code:** technical analyst and implementation assistant.
- **ChatGPT:** product advisor, architecture reviewer, learning partner, and quality-control resource.

Neither assistant commits, merges, pushes, tags, deploys, installs dependencies, or changes configuration without Dom's explicit authorization for that specific step.

## Contents

| Folder | Holds | Rule |
|---|---|---|
| `charter/` | The Product Vision & Design Charter | Stored verbatim. A new version is a new file; earlier versions are kept. |
| `assignments/` | Dom's briefs and authorizations | Stored verbatim, named by date and topic. |
| `decisions/` | One numbered record per decision | Never deleted or renumbered. A reversal is a new record that supersedes the old one. |
| `reports/` | Plans, baselines, results, and status reports | Dated. Each one says what was verified and where: locally, on GitHub, or in Netlify. |
| `reports/evidence/` | Measurements and screenshots behind a report, one folder per report, named after it | Kept with the report and not edited afterwards. Generated files only: no secrets, local paths or personal details. |
| `references/` | Stable facts: the design canvas and the production environment | Kept current. Names and identifiers only, never secret values. |
| `templates/` | Templates to copy when writing content | Kept in step with the content schemas by `tests/content-templates.spec.ts`. |

Conversation transcripts are not stored. Only durable assignments, decisions, and reports are.

**Redactions.** Assignments are verbatim except where Dom directs that private material be kept out of the public record. Each such passage is replaced in place by a bracketed note beginning "[Redacted at the owner's direction". The Charter is never redacted.

## Who verified what

Every report and reference says who verified each fact:

| Label | Meaning |
|---|---|
| **Verified by Claude (local)** | Claude Code checked it in the repository: reading files, or running installs and builds in its own environment. |
| **Verified by Claude (GitHub)** | Claude Code read it from GitHub: commits, tags, pull requests, and the deploy statuses Netlify reports there. |
| **Verified by Dom (Netlify)** | Dom checked it in the Netlify dashboard or a Netlify build log. Claude has no Netlify access ([decision 0005](decisions/0005-netlify-owner-verification.md)). |
| **Owner decision** | Dom decided it; nothing was measured. |

## Index

### Charter
- [Product Vision & Design Charter v1.1](charter/charter-v1.1.md) (December 2026)

### Decisions
- [0001: Keep Astro as the framework](decisions/0001-keep-astro.md)
- [0002: Concept E is the approved visual direction](decisions/0002-concept-e-approved.md)
- [0003: The design canvas is the design authority](decisions/0003-design-canvas-is-design-authority.md)
- [0004: Content Collections belong to Phase 4](decisions/0004-content-model-in-phase-4.md)
- [0005: Netlify is verified by the owner, without access tokens](decisions/0005-netlify-owner-verification.md)
- [0006: Production baseline tag](decisions/0006-production-baseline-tag.md)
- [0007: Pin Node and pnpm to the production versions](decisions/0007-pin-node-and-pnpm.md)
- [0008: Deny the esbuild and sharp install scripts](decisions/0008-deny-install-scripts.md)
- [0009: Site personality statement](decisions/0009-site-personality.md)
- [0010: Design tokens are CSS custom properties; Tailwind 3 stays during the transition](decisions/0010-design-tokens-css-custom-properties.md)
- [0011: Fonts are self-hosted WOFF2 subsets](decisions/0011-self-hosted-subset-fonts.md)
- [0012: Condensed display type is Archivo at 68% width](decisions/0012-archivo-68-percent-condensed-display.md)
- [0013: Phase 2 steps E3–E5 come before the fonts](decisions/0013-phase-2-prerequisites-first.md)
- [0014: Playwright and axe-core are the test tools; manual review stays](decisions/0014-playwright-and-axe-testing.md)
- [0015: The topic index shows its hub only from 960px](decisions/0015-topic-index-tablet-layout.md)
- [0016: The stacked hero centres a 300px picture below 960px](decisions/0016-stacked-hero-below-960.md)
- [0017: The focus ring is cream on ink surfaces](decisions/0017-cream-focus-ring-on-ink.md)
- [0018: Breakpoints are 760/761px and 960px](decisions/0018-breakpoints-760-and-960.md)
- [0019: Phase 3 acceptance requirements AR1–AR3](decisions/0019-phase-3-acceptance-requirements.md)
- [0020: Framed controls lift on hover and land on press](decisions/0020-lift-and-land.md)
- [0021: Status colour is a system rule; Complete is leaf, Archived is hatched cream](decisions/0021-status-chip-colours.md)
- [0022: A topic chip takes its destination's colour](decisions/0022-topic-chip-colours.md)
- [0023: Off-scale canvas spacing rounds onto the 4px scale](decisions/0023-spacing-onto-the-4px-scale.md)
- [0024: Code samples use the system monospace stack](decisions/0024-system-monospace-for-code.md)
- [0025: The navigation Contact button keeps the canvas height](decisions/0025-nav-contact-keeps-canvas-height.md)
- [0026: Marker bands stay, under rules](decisions/0026-marker-bands.md)
- [0027: The hero destination chips are decorative](decisions/0027-hero-chips-decorative.md)
- [0028: On phones, About and Contact stay in the footer](decisions/0028-phone-about-and-contact-in-footer.md)
- [0029: The design-system gallery is a production noindex page](decisions/0029-gallery-production-noindex.md)
- [0030: Phase 3 stops at components and the gallery](decisions/0030-phase-3-stops-at-components.md)
- [0031: A one-off subsetting tool produces the font files](decisions/0031-one-off-font-subsetting-tool.md)
- [0032: Destinations without a page are plain text, not links](decisions/0032-unbuilt-destinations-as-plain-text.md)
- [0033: Phase 3 is recorded and audited in two pull requests](decisions/0033-record-and-audit-phase-3.md)
- [0034: Phase 4 builds the content architecture in seven steps](decisions/0034-phase-4-plan.md)
- [0035: WCAG 2.2 Level AA is the formal accessibility target](decisions/0035-wcag-2-2-aa-target.md)
- [0036: Six content collections, written in Markdown](decisions/0036-six-collections-in-markdown.md)
- [0037: Entry addresses, slugs, drafts and the public repository](decisions/0037-urls-slugs-lifecycle-and-drafts.md)
- [0038: A controlled topic list, kept separate from tools](decisions/0038-controlled-topics-separate-from-tools.md)
- [0039: Dates are plain calendar dates in quotes; the site language is en](decisions/0039-dates-and-language.md)
- [0040: Media declares its provenance; informative images carry their information in text](decisions/0040-media-provenance-and-text-equivalents.md)
- [0041: Case studies have six sections; Laboratory entries state what works](decisions/0041-work-and-laboratory-entry-rules.md)
- [0042: Dom writes the content; existing content moves unchanged](decisions/0042-existing-content.md)
- [0043: Content checks run in the build](decisions/0043-content-checks-in-the-build.md)
- [0044: Tailwind doesn't scan the content folders](decisions/0044-tailwind-skips-content.md)
- [0045: Topic chips take a topic id](decisions/0045-topic-chips-by-id.md)
- [0046: An authoring guide and templates that fail until filled in](decisions/0046-authoring-guide-and-templates.md)
- [0047: Phase 4 is recorded and audited in two pull requests](decisions/0047-record-and-audit-phase-4.md)
- [0048: Phase 5 builds a local authoring workbench in eight steps](decisions/0048-phase-5-plan.md)
- [0049: P5-1 gathers requirements from Dom's own authoring](decisions/0049-p5-1-plan.md)
- [0050: The workbench is a local browser tool, built as H1–H7](decisions/0050-workbench-architecture.md)
- [0051: Six workbench screens, with patterns S1–S11](decisions/0051-workbench-screen-patterns.md)
- [0052: P5-4 writes files first, and holds the form for Dom's entries](decisions/0052-p5-4-decisions.md)
- [0053: Portfolio V1, built to Dom's implementation directive](decisions/0053-portfolio-v1.md)
- [0054: The previous portfolio is archived, not deployed](decisions/0054-previous-portfolio-archived.md)
- [0055: The previous site's unused files and Tailwind are removed](decisions/0055-old-site-cleanup.md)
- [0056: Temporary maintenance mode](decisions/0056-maintenance-mode.md)
- [0057: CI runs the content checker and the tests](decisions/0057-ci-runs-tests.md)
- [0058: Screenshots in a pinned Playwright image](decisions/0058-pinned-playwright-image.md)
- [0059: The workbench answers only this computer](decisions/0059-workbench-local-connections.md)
- [0060: A type check on every pull request](decisions/0060-type-checking.md)
- [0061: Dependencies refreshed within Astro 5; the dev server's reloads kept](decisions/0061-dependency-refresh.md)
- [0062: Security headers and a content security policy](decisions/0062-security-headers.md)
- [0063: The design-system gallery's contact form sends nothing](decisions/0063-gallery-form-demo.md)
- [0064: Astro 7](decisions/0064-astro-7.md)
- [0065: Go live: maintenance mode off, CivicGrid as a project, Thermal Battery removed](decisions/0065-go-live.md)
- [0066: The contact form posts, and sends without its script](decisions/0066-contact-form-posts.md)
- [0067: The three docs projects' pages carry Dom's existing text](decisions/0067-project-page-text.md)

### Assignments
- [Phase 0 reconnaissance brief](assignments/2026-12-18-phase-0-reconnaissance-brief.md)
- [Design Assignment 01: homepage exploration](assignments/2026-12-18-design-assignment-01.md)
- [Design Iteration 02: refined direction](assignments/2026-12-18-design-iteration-02.md)
- [Design Iteration 03: colour, contrast and energy](assignments/2026-12-18-design-iteration-03.md)
- [Phase 2 plan brief](assignments/2026-12-18-phase-2-plan-brief.md)
- [E0 brief](assignments/2026-12-18-phase-2-e0-brief.md)
- [E0 Netlify production verification](assignments/2026-12-19-phase-2-e0-netlify-verification.md)
- [E2 authorization](assignments/2026-12-19-phase-2-e2-authorization.md)
- [E2 close-out brief](assignments/2026-12-19-phase-2-e2-close-out-brief.md)
- [Governance and E6 brief](assignments/2026-12-19-governance-and-e6-brief.md)
- [Governance revision and E6 brief](assignments/2026-12-19-governance-revision-and-e6-brief.md) (one item redacted)
- [Phase 3 Assignment 01: design system](assignments/2026-12-20-phase-3-assignment-01.md)
- [Phase 3 decisions D1–D9 and acceptance requirements AR1–AR3](assignments/2026-12-20-phase-3-d1-d9-decisions.md)
- [P4-1 approval, with accessibility requirements](assignments/2026-12-21-phase-4-p4-1-approval.md)

### Reports
- [Phase 0 technical reconnaissance](reports/2026-12-18-phase-0-reconnaissance-report.md)
- [Homepage design exploration: Concepts A–E](reports/2026-12-18-design-concepts-a-to-e.md)
- [Phase 2 technical foundation plan](reports/2026-12-18-phase-2-plan.md)
- [E0: production baseline](reports/2026-12-19-phase-2-e0-baseline.md)
- [E1: local build baseline](reports/2026-12-19-phase-2-e1-build-baseline.md)
- [E2: toolchain pinning and PR #1 review](reports/2026-12-19-phase-2-e2-toolchain.md)
- [Phase 2 status](reports/2026-12-19-phase-2-status.md)
- [Phase 3 audit](reports/2026-12-21-phase-3-audit.md), with its evidence in `reports/evidence/2026-12-21-phase-3-audit/`
- [Phase 3 implementation](reports/2026-12-21-phase-3-implementation.md)
- [Phase 4 P4-0: content inventory](reports/2026-12-21-phase-4-content-inventory.md)
- [Phase 4 audit](reports/2026-12-21-phase-4-audit.md), with its evidence in `reports/evidence/2026-12-21-phase-4-audit/`
- [Phase 4 implementation](reports/2026-12-21-phase-4-implementation.md)
- [P5-1 friction log](reports/2026-12-22-p5-1-friction-log.md): writing the T4 entries with today's tools (on hold until Dom writes the text)

### References
- [Design canvas: Concept E, the approved visual authority](references/design-canvas.md)
- [Production environment](references/production-environment.md)
- [Design system specification (as built)](references/design-system-specification.md)
- [Design system components (as built)](references/design-system-components.md)
- [Content model specification](references/content-model.md) (approved)
- [Authoring guide](references/authoring-guide.md): how to write entries, with the accessibility rules in practical terms
- [Workbench requirements](references/workbench-requirements.md): what the local content editor must do (draft for Dom's review)
- [Workbench architecture](references/workbench-architecture.md): how the local content editor is built (H1–H7 approved)
- [Workbench screens](references/workbench-screens.md): patterns for the editor's screens that the design system doesn't cover yet (S1–S11 approved)
- [Maintainer handbook](references/maintainer-handbook.md): running, writing, checking, publishing and safely changing the site (Portfolio V1)
- [Authoring quick start](references/authoring-quickstart.md): the workbench loop and Dom's first content tasks

### Templates
- [Content templates](templates/content/): one per collection, plus topic and media items. See the authoring guide

## Adding records

1. Claude drafts the record; Dom reviews it.
2. It is added in a pull request that Dom merges.
3. Assignments are copied exactly as written.
4. A decision record names who decided, when, and where the decision was given.
5. Update this index in the same pull request.
