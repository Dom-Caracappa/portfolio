# Phase 4 step P4-0: content inventory

- **Date:** 2026-12-21
- **Author:** Claude Code
- **Step:** P4-0 of the Phase 4 plan, which Dom approved as recommended on 2026-12-21. The plan is recorded with the other Phase 4 decisions in step P4-6.
- **Checked against:** `main` at `86f5349` (after PRs #15 and #16)
- **Builds on:** §6 and §7 of the [Phase 0 reconnaissance report](2026-12-18-phase-0-reconnaissance-report.md), updated for what Phases 2 and 3 changed

This report lists every piece of content and source material in the repository, and maps each one to a content type and a destination. It also lists what the Charter calls for that doesn't exist yet, and the open questions only Dom can answer. It decides nothing. The mappings are a starting point for the content model in step P4-1, where the content types themselves come to Dom as decisions.

**Verification:** everything here is **Verified by Claude (local)**, read from the files on `main`, unless marked otherwise. Claude didn't open the external sites the work items link to: they are outside this session's network and repository access.

## 1. Summary

- **Structured content:** one file, `src/data/workItems.json`, with four work items. Nothing validates it.
- **Content inside pages:** the CivicGrid case study and two project write-ups are written directly into `.astro` pages. The old homepage's introduction and About text are written into React components.
- **Published documentation:** the two CivicGrid WebHelp editions in `public/civicgrid/` are compiled output. Their DITA source isn't in the repository.
- **Source material, not published:** `.history/` (554 editor snapshots, 2.2 MB), a six-slide PowerPoint file, the logo PNGs and a duplicate favicon.
- **Example text:** the design-system gallery pages use the canvas's example text and placeholders. None of it is content.
- **Missing:** everything for Practice, Laboratory and Journal. No Practice areas, no QUIRE entry, no Journal entries, no publications or research, no Rondo case study.

Of the eleven content types in Charter §8, only two have real material today: case studies (one complete, one partial) and projects.

## 2. What's on the site

| # | Item | Where it lives | Form | State | Proposed type | Destination |
|---|---|---|---|---|---|---|
| 1 | CivicGrid 500 Documentation System | `src/pages/civicgrid.astro` (818 words) | Markup in the page | Complete. The most developed piece on the site | Case study | Work |
| 2 | CivicGrid Operator and Installer WebHelp | `public/civicgrid/operator/`, `public/civicgrid/installer/` (5 topics each) | Compiled Oxygen WebHelp | Complete. Source not in the repository. Its `sitemap.xml` files use relative URLs, which sitemaps don't allow (Phase 0) | Technical artifact, linked from item 1 | Work |
| 3 | Docs-as-Code Starter Kit, write-up | `src/pages/projects/docs-as-code-starter.astro` | Markup in the page | **Unfinished:** placeholder link (`yourusername.github.io`), a heading cut off at "📁 GitHub R", emoji headings. Nothing links to it | Project | Work |
| 4 | Thermal Battery Assembly Docs | `src/pages/projects/thermal-battery-docs.astro` | Markup in the page | **Broken download:** links to `/pdfs/thermal-battery-assembly-sop.pdf`, which has never been in the repository. Nothing links to it | Technical artifact (or a case study, if more material exists) | Work |
| 5 | Work item: Docs-as-Code Starter Kit | `workItems.json` | JSON | Links to an external GitHub Pages site. Duplicates item 3 | Project, merged with item 3 | Work |
| 6 | Work item: FastAPI Docs Example | `workItems.json` | JSON | Links to an external GitHub Pages site. No page here | Project | Work, or Laboratory as a learning exercise |
| 7 | Work item: Pi-Hole Setup | `workItems.json` | JSON | Links to an external GitHub Pages site. No page here | Project | Work, or Laboratory |
| 8 | Work item: CivicGrid 500 | `workItems.json` | JSON | Links to `/civicgrid/`. Duplicates item 1 | Case study, merged with item 1 | Work |
| 9 | Homepage introduction ("Hi there. I'm Dom…") | `src/components/Home.tsx` | Text in a React component | Live | About, or the homepage lead | About |
| 10 | About text (six paragraphs and a three-point list) | `src/components/About.tsx` | Text in a React component | Live. Already states the documentation-as-infrastructure view that Xenodochial Documentation develops | About; parts are source material for Practice | About, Practice |
| 11 | Contact form | `src/components/Contact.tsx`; the design-system version in `ContactForm.tsx` | Formspree form | Whether the form is live is unconfirmed. The old component still has a "replace with real ID" comment | Not content: a page feature | Contact |
| 12 | Footer and navigation links | `Footer.tsx`, `Hero.tsx`; `ds/site-nav.ts` | Code | Links defined in three places | Site settings | — |
| 13 | `/projects/` | `src/pages/projects.astro` | Repeats the homepage work grid | Duplicate page; the design-system navigation's Work link points to it | Becomes the Work index | Work |

**Dates in `workItems.json`:** plain `YYYY-MM-DD` strings (2025-05-23, 2025-06-02, 2025-07-30, 2026-09-23). `WorkCard.tsx` still reads them as UTC midnight, so visitors west of UTC see the day before. This is the date part of the E8 fix, which P4-3 takes on.

**Tags in `workItems.json`:** twelve free-text tags across four items, in mixed case ("docs", "CI/CD", "Network Security", "DITA"). There's no controlled list, and the tag colours are kept in code. These are the starting material for the topic list in P4-1.

## 3. Source material that isn't published

| Item | What it is | Notes |
|---|---|---|
| `.history/` | 554 snapshots saved by an editor's local-history extension, 2025-05-14 to 2025-07-30: earlier versions of the site's components and pages (288 files), the Pi-Hole MkDocs docs (94), the FastAPI and Sphinx docs (86), the Docs-as-Code starter's MkDocs docs (79), and seven `.gitignore` and `netlify.toml` versions | Kept untouched (Charter §11). Holds earlier drafts of the three external projects' documentation. Useful if Dom wants their text on this site rather than only links. Whether new snapshots should stop being committed is still open from Phase 2 |
| `Presentation1 [Autosaved].pptx` | Six slides: three versions of the "DOM CARACAPPA · TECH WRITER" lockup, a "DC" monogram, a blank slide, and an unrelated protein-binding diagram | Appears to be the source of the logo PNGs. Committed 2025-06-10 |
| `public/assets/logo-lg-white.png`, `logo-sm-white.png` | White "Dom Caracappa · Tech Writer" logos, 4102×935 and 1466×1017 px | Used by the old header. The design system replaces them with the typographic wordmark |
| `favicon.png` (root) and `public/favicon.png` | The same file twice | Only the `public/` copy is served |

## 4. Example text in the design-system gallery

`/design-system/homepage/` composes the Concept E homepage with the canvas's example text. Three kinds of text appear there:

- **Real titles from the site:** CivicGrid 500, Docs-as-Code Starter Kit, Thermal Battery Assembly Docs, Wireframe Globe.
- **Names from the Charter:** QUIRE, Authoring Workbench.
- **Bracketed placeholders and Lorem ipsum:** the hero introduction, the case-study summary, the QUIRE description, and every Journal title and excerpt.

None of this is content, and none of it should be moved into a collection. The real text for those places has to come from Dom (plan item Q9).

## 5. The Charter's content types against what exists

| Charter §8 type | Material in the repository | Gap |
|---|---|---|
| Case studies | CivicGrid (complete). Thermal Battery (partial; no case-study structure, PDF missing) | Rondo case study (Charter §11) has no material here. CivicGrid lacks the "role" and "outcomes" parts Charter §5.2 asks for |
| Projects | Docs-as-Code, FastAPI, Pi-Hole | Only links and one-line descriptions, apart from the unfinished Docs-as-Code page |
| Technical artifacts | CivicGrid WebHelp; the Thermal Battery PDF (missing) | — |
| Publications | None | Charter §11 lists "existing publications and long-form reports"; none are in the repository |
| Research | None | — |
| Journal entries | None | All of it |
| Practice areas | Only the Charter's own descriptions (§3) and the TopicIndex card text | All five areas, technical project management and Xenodochial Documentation need writing |
| Competencies, methodologies | None as such; the CivicGrid "What this demonstrates" list is the nearest | — |
| Experiments | The Wireframe Globe (built, `Globe.tsx`) | QUIRE and the authoring workbench have no material here |
| Media assets | CivicGrid system diagram (`civicgrid_system_diagram.png`); logos | No provenance is recorded for any image yet, so even the diagram's creator isn't stated. Charter §7 requires it |

## 6. Defects that affect the content model

| Defect | Where | Handled in |
|---|---|---|
| Dates show a day early west of UTC | `WorkCard.tsx` | P4-3 (the date part of E8) |
| Missing Thermal Battery PDF | `thermal-battery-docs.astro` | Needs Dom's answer (§7, item 1) |
| Placeholder link and cut-off heading | `docs-as-code-starter.astro` | Needs Dom's answer (§7, item 2) |
| The same work appears twice (Docs-as-Code; CivicGrid) | `workItems.json` and the pages | P4-3: one entry each |
| Navigation defined in three places | `Hero.tsx`, `Footer.tsx`, `ds/site-nav.ts` | Phase 6 (the old components are replaced) |

No 404 page exists yet (also E8). It isn't content, so it stays with E8 or Phase 6.

## 7. Questions for Dom

Earlier phases raised items 1–5 and they're still open. Items 6–10 are new and affect P4-1.

1. **Thermal Battery PDF:** can you supply it, or should the download link be removed?
2. **Docs-as-Code page:** should it be finished as a project entry, or should the GitHub Pages link be the whole entry?
3. **Contact form:** is the Formspree form live and receiving messages? Claude can't check this.
4. **PowerPoint file:** keep it in the repository as the logo source, or remove it? It also holds an unrelated protein diagram.
5. **`.history/`:** keep it as it is (the default)? Should new snapshots stop being committed?
6. **FastAPI and Pi-Hole:** do they belong in Work, in the Laboratory, or not on the new site?
7. **External project docs:** should their documentation stay on GitHub Pages with a link from here, or should their text move into this site (the earlier drafts are in `.history/`)?
8. **Existing About and introduction text:** should it carry over into About as written, or will you rewrite it?
9. **Material outside the repository:** does any exist for Rondo, publications, research, QUIRE or the Practice areas that should shape the content model? Its presence or absence affects which fields the schemas need.
10. **CivicGrid source:** keep only the compiled WebHelp here, as now (Phase 0 question 4)? The content model treats it as a linked artifact either way.

## 8. What P4-1 takes from this

- **Collections with real entries:** `work` (four entries, after merging the duplicates: CivicGrid, Docs-as-Code, Thermal Battery, and FastAPI and Pi-Hole depending on question 6) and `lab` (the Wireframe Globe).
- **Collections that start empty:** `practice`, `journal`, and the rest of `lab`. Their schemas are defined in P4-2 but hold no entries until Dom writes them. No stand-in text is published.
- **Topics:** start from the twelve existing tags and the Journal subjects listed in Charter §5.4.
- **Media provenance:** the CivicGrid diagram is the first image entry, once Dom confirms who made it. The logos go when the old header does in Phase 6.
- **Case-study fields:** CivicGrid fills problem, approach, work and artifact today. Role and outcomes need Dom's text.
