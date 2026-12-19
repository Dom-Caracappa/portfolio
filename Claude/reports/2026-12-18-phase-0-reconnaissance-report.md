# Phase 0: Technical reconnaissance

- **Prepared by:** Claude Code
- **Delivered:** 2026-12-18
- **Brief:** [Phase 0 reconnaissance brief](../assignments/2026-12-18-phase-0-reconnaissance-brief.md)
- **Verified by:** Claude Code, by read-only inspection of the repository source. Nothing was built or run, and no Netlify facts were available at the time.
- **Text:** as delivered, apart from the two edits listed below.

> **Public-release edits**
> - One sentence about what the `.history` secret scan matched has been generalised.
> - A closing offer to share the report has been removed.
>
> **Superseded or updated since delivery**
> - **The globe.** The recommendation to remove the unused globe code and dependencies is overridden by the Charter, which preserves the Three.js globe unless the owner approves removal.
> - **Build verification.** The build was later verified locally ([E1](2026-12-19-phase-2-e1-build-baseline.md)), and Netlify's production build was verified by Dom ([E0](2026-12-19-phase-2-e0-baseline.md)).
> - **Deploy previews.** The note "not configured today" is superseded: Netlify deploy previews ran on PR #1 ([E2](2026-12-19-phase-2-e2-toolchain.md)).
> - **Toolchain.** The Node and pnpm pins and the `pnpm-workspace.yaml` placeholders are resolved by PR #1.

**Scope kept:** I only read and inspected. I changed no files, installed nothing and made no commits. The working tree is still clean on `claude/loving-lamport-6jgot3`.
**Limit:** `node_modules/` isn't present and installing dependencies was prohibited, so **I never ran a build or the dev server.** Every runtime claim below comes from reading the code. The one exception is the date-rendering bug, which I reproduced with a one-line Node command.

---

## 1. Executive Summary

- **Verified:** The site is a small **Astro 5 + React 19 + Tailwind CSS 3** static site, deployed on **Netlify** (`netlify.toml`, using `pnpm build` and the `dist` folder).
- **Verified:** There are 5 routes. The homepage is a single scrolling page built from 6 React components. There is one strong case-study page (`/civicgrid`), two unfinished project pages that nothing links to, and a duplicate `/projects` page.
- **Verified:** There is **no content layer**. Prose is hard-coded inside JSX and `.astro` templates. The only structured content is `src/data/workItems.json`, a 4-item array with no schema.
- **Verified:** The CivicGrid case study ships two pre-built **Oxygen WebHelp** outputs (about 3 MB each) under `public/civicgrid/`. The DITA source for them is not in this repo.
- **Observed:** About 300 lines of real UI code, with several confirmed defects:
  - a global stylesheet that is never loaded
  - a link to a PDF that doesn't exist
  - a date display that is off by one day
  - an ignored page-title prop
  - no SEO metadata at all
  - dead 3D/globe code and unused dependencies
- **Observed:** Astro's architecture is well suited to a structured, Git-based authoring model. Content Collections with Zod schemas are built into the framework and currently unused. The existing *implementation* adds little that would carry forward beyond the deployment setup, the CivicGrid case study and its WebHelp outputs, and the work-item data shape.

---

## 2. Application Architecture

| Aspect | Finding |
|---|---|
| Languages | TypeScript/TSX, Astro templates, CSS. **Verified** |
| Framework | Astro `5.6.1` (locked), producing static output. No `output:` or adapter setting, so it uses the static default. **Verified** (`astro.config.mjs`) |
| UI library | React `19.1.0`, used through `@astrojs/react` as islands. **Verified** |
| Styling | Tailwind `3.4.1` through `@astrojs/tailwind` 6.0.2. `tailwind.config.mjs` uses the default theme with no extensions. **Verified** |
| Package manager | pnpm. Lockfile v9, and `.npmrc` sets `frozen-lockfile=true`. **Verified** |
| Commands | `dev`, `build`, `preview`, `astro` (`package.json`). **Verified** |
| Deployment | Netlify runs `pnpm build` and publishes `dist`. Node and pnpm versions are not pinned (no `.nvmrc`, no `packageManager` field, no `NODE_VERSION`). **Verified** |
| Routing | File-based, under `src/pages/`. **Verified** |
| Tests / CI | None. No GitHub Actions workflows for this repo. **Verified** |

**How a page is assembled (Observed):** Astro renders each `.astro` page to HTML at build time. The homepage (`src/pages/index.astro`) wraps six React components in `BaseLayout.astro`, and **each one is hydrated with `client:visible`**:

```astro
<Hero client:visible />
<Home client:visible />
<About client:visible />
<WorkSection client:visible />
<Contact client:visible />
<Footer client:visible />
```

Only `Hero` (the mobile menu state) and `Contact` (Formspree) need JavaScript. The other four are static markup, but they still ship React to the browser and hydrate. That cancels out Astro's main advantage of sending no JavaScript by default.

**Architectural decisions already in the code (Observed):**
- Content and presentation are mixed together in React components.
- There is one layout, and it has no shared header or navigation. The navigation lives inside `Hero.tsx`, which only the homepage uses.
- Large third-party outputs (WebHelp) are served as static files from `public/` rather than being integrated into the site.

---

## 3. Repository Structure

```
portfolio/
├── src/
│   ├── pages/            index.astro, projects.astro, civicgrid.astro, _app.astro,
│   │                     projects/docs-as-code-starter.astro, projects/thermal-battery-docs.astro
│   ├── layouts/          BaseLayout.astro  (the only layout)
│   ├── components/       Hero, Home, About, WorkSection, WorkCard, Contact, Footer, Globe (.tsx)
│   ├── context/          GlobeRotationContext.tsx  (unused)
│   ├── hooks/            useGlobeRotation.ts       (unused)
│   ├── data/             workItems.json            (the only structured content)
│   └── styles/           global.css                (never loaded, see §8)
├── public/
│   ├── favicon.png, assets/logo-lg-white.png, assets/logo-sm-white.png
│   └── civicgrid/{operator,installer}/   Oxygen WebHelp output (~3 MB each)
├── .history/             554 files, VS Code Local History snapshots, committed to Git
├── .vscode/              extension recommendation and launch config
├── Presentation1 [Autosaved].pptx   (6-slide logo/branding draft, committed)
├── favicon.png           (byte-identical duplicate of public/favicon.png; root copy is not served)
├── astro.config.mjs, tailwind.config.mjs, postcss.config.mjs, tsconfig.json
├── netlify.toml, package.json, pnpm-lock.yaml, pnpm-workspace.yaml, .npmrc
└── README.md             (pnpm cheat sheet only)
```

**Verified:** `.history/` makes up 554 of the 813 tracked files. It holds editor snapshots of this site and of **other projects**: `docs-as-code-starter`, `fastapi-docs-starter` and `pihole-docs`. `.gitignore` excludes `/Projects/` but not `.history/`. I scanned it for secrets and found none. The only hits were workflow references to secrets by name and setup instructions in prose. *[Edited for public release.]*

---

## 4. Dependencies and Tooling

| Package | Locked version | Status |
|---|---|---|
| `astro` | 5.6.1 | In use |
| `@astrojs/react`, `react`, `react-dom` | 4.2.3 / 19.1.0 | In use |
| `@astrojs/tailwind` | 6.0.2 | In use. **Listed in both `dependencies` and `devDependencies`** (Verified) |
| `tailwindcss` | 3.4.1 (exact pin) | In use |
| `@tailwindcss/vite` | 4.1.3 | **Not used anywhere.** It pulls Tailwind 4.1.3 into the lockfile next to 3.4.1 (Verified) |
| `@formspree/react` | 3.0.0 | In use (Contact form) |
| `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three` | 0.175 / 9.1.1 / 10.0.6 | **Unused.** `Globe.tsx` is never imported, and `drei` is never imported at all (Verified) |
| `postcss`, `autoprefixer` | 8.5.3 / 10.4.21 | Used through `postcss.config.mjs` |

- **Observed:** The README says the project was "hardened against Tailwind v4 breakage." The unused `@tailwindcss/vite` v4 dependency looks like a leftover from an abandoned migration attempt.
- **Observed:** `@astrojs/tailwind` is the older Tailwind 3 integration path. Astro's current recommendation is Tailwind 4 through `@tailwindcss/vite`. This is not a defect today, but it is a decision point for the redesign.
- **Potential risk:** `pnpm-workspace.yaml` (added in commit `bdc481a`, "Social Media Clean Up") contains unfilled placeholder values:
  ```yaml
  allowBuilds:
    esbuild: set this to true or false
    sharp: set this to true or false
  ```
  I couldn't confirm how Netlify's pnpm version treats these values. Since pnpm isn't pinned, builds could behave differently between Netlify and a local machine.
- **Potential risk:** The locked versions date from April 2025, about 20 months old. I didn't check them for current advisories.
- **External integrations:** Formspree (form ID hard-coded in `Contact.tsx:5`, with the comment `// <- replace with real ID`; I can't tell whether that ID is live), a LinkedIn link, and Netlify. There is no analytics.

---

## 5. Existing Design and User Experience

All **Verified** from source, not from a rendered page:

- **Visual identity:** dark slate. The body is `bg-slate-800 text-white`. The hero band is `slate-600/500`, the nav bar is black, the work section is a light `slate-100` panel with dark cards inside it, and the footer is `gray-900`. Accents are `blue-400/600`, plus a per-tag colour map in `WorkCard.tsx`.
- **Typography:** Tailwind's default `font-sans` only. No custom fonts. The homepage opens with a drop cap ("H" + "i there").
- **Logo:** white PNG wordmarks, 4102×935 (127 KB) for desktop and 1466×1017 for mobile. The `.pptx` appears to be the source draft for this branding.
- **Layout:** `BaseLayout` wraps everything in `max-w-6xl px-6 py-10`. Each section also sets its own `max-w-*` and padding, so the CivicGrid page gets padding twice.
- **Navigation:** Home, About, My Work and Contact, all jumping to sections on the homepage. There is a mobile hamburger menu (`☰`) at the `md` breakpoint. The footer repeats the links (Home is `href="#"`).
- **Page hierarchy:** **Only the homepage has navigation.** `/civicgrid`, `/projects` and the `/projects/*` pages have no header, nav or footer, and no way back. The WebHelp outputs link to each other but never back to the portfolio.
- **Responsive behaviour:** one breakpoint (`md`) for the logo swap, nav mode and grid columns.
- **Interactive elements:** the mobile menu toggle, the Contact form (with Formspree validation and success state), and hover states.
- **Accessibility (Verified gaps):**
  - The homepage's only `h1` is "My Work". "About Me" is a `<p>`, not a heading.
  - There is no `<header>`, and the footer is a `<section>`, not a `<footer>`.
  - The hamburger button has `aria-label` but no `aria-expanded` or `aria-controls`.
  - `WorkSection.tsx:11` contains an empty `<a>` with no `href`.
  - Every card's link reads "View Details" with no context.
  - There is no skip link.
  - Logo images have no width or height set, so the layout shifts as they load.
  - **Observed:** the drop cap splits "Hi" into "H" and "i there" for screen readers.
- **Positives:** form labels are properly associated, the logo images have alt text, and the CivicGrid diagram has a good alt text and caption.

---

## 6. Content Architecture and Generation

| Question | Finding |
|---|---|
| Template-generated pages? | **No.** Each page is a hand-written `.astro` file. There are no dynamic routes (`[slug]`) and no `getStaticPaths`. **Verified** |
| Formats | Prose lives in JSX/Astro markup. Structured data is JSON (`workItems.json`). There are **no Markdown, MDX or YAML content files and no Content Collections** (`src/content/` doesn't exist). **Verified** |
| Metadata | Only the `title`, `description`, `link`, `tags` and `date` fields in the JSON. No front matter. **Verified** |
| Layout selection | Every page imports `BaseLayout` directly. **Verified** |
| Schema | Implicit only. The `WorkCardProps` TypeScript type includes an optional `pdf` field that no JSON item uses. Nothing validates the JSON at build time. **Verified** |
| Reusable content | None beyond the components. The nav links are defined twice (`Hero.tsx` and `Footer.tsx`). **Verified** |
| Images / downloads | Manual files in `public/`. No use of Astro's image optimisation (`astro:assets`). **Verified** |
| Internal links | Hard-coded strings. **Verified** |
| SEO metadata | **None.** `<title>DomWrites</title>` is hard-coded in `BaseLayout.astro:10`, and the layout **ignores** the `title` prop that `docs-as-code-starter.astro` passes in. There is no meta description, no Open Graph tags, no canonical URL, no sitemap and no robots.txt. **Verified** |
| CivicGrid | Authored in Oxygen XML Editor as DITA, published *outside* this repo, and committed here as compiled HTML. Only the output is versioned here, not the source. **Verified** |

**Limitations (Observed):**
- Adding a project means editing JSON *and* hand-writing a page, with no link between the two. The work cards already link to external sites instead of to the internal project pages.
- Tag colours are kept in code (`tagStyles`), separate from the data. The CivicGrid tags (`DITA` and the others) aren't in the map, so they fall back to grey.

---

## 7. Existing Content Inventory

| Route / area | Purpose | Format | Template | Status (Verified) |
|---|---|---|---|---|
| `/` | Homepage: hero, intro, about, work grid, contact, footer | Hard-coded JSX in 6 components | `BaseLayout` | Complete and live-ready. Page title is "DomWrites" while the footer reads "Dom Caracappa", which is inconsistent |
| `/projects` | Work grid on its own | `WorkSection` | `BaseLayout` | **Duplicates** the homepage section. No nav. Nothing links to it |
| `/civicgrid` | DITA case study | Hard-coded Astro markup | `BaseLayout` | Most complete and polished page. Links into both WebHelp editions. No nav back |
| `/civicgrid/operator/`, `/civicgrid/installer/` | Oxygen WebHelp outputs, 5 topics each, filtered by audience | Static HTML/JS | Oxygen template | Complete. The bundled `sitemap.xml` uses relative `../` URLs, which the sitemap protocol doesn't allow |
| `/projects/docs-as-code-starter` | Project write-up | Astro markup | `BaseLayout` | **Unfinished.** Placeholder link `https://yourusername.github.io/...`, a heading cut off at "📁 GitHub R", and `prose` classes that do nothing because `@tailwindcss/typography` isn't installed. Nothing links to it |
| `/projects/thermal-battery-docs` | Industry work sample | Astro markup | `BaseLayout` | **Broken download.** Links to `/pdfs/thermal-battery-assembly-sop.pdf`, which doesn't exist and never existed in Git history. Nothing links to it |
| `workItems.json` | 4 work cards | JSON | `WorkCard` | 3 cards link to external GitHub Pages sites and 1 to `/civicgrid/` |

**Inconsistencies (Verified):**
- The Docs-as-Code project appears twice: as a card linking to GitHub Pages, and as an unlinked internal page with a placeholder URL.
- The Thermal Battery page has no work card.
- `Footer.tsx:57` contains a stray `{/* Portfolio infrastructure test — September 2026 */}` at module level. It's harmless but looks like leftover deploy-test code.

---

## 8. Technical Quality Assessment

**Confirmed defects (Verified):**
1. **`global.css` is never loaded.** Its only import is in `src/pages/_app.astro`. `_app` is a Next.js convention, not an Astro one, and Astro skips files that start with `_` in `pages/`. As a result, `.drop-cap-style` and `scroll-behavior: smooth` don't apply. Tailwind still works only because `@astrojs/tailwind` injects its own base styles.
2. **Work-card dates show one day early** for visitors west of UTC. `new Date("2026-09-23")` is read as UTC midnight. I reproduced it: in `America/New_York` the card shows *September 22, 2026*, and in UTC it shows *September 23, 2026*. The build server's time zone can also differ from the visitor's, which risks a hydration mismatch.
3. A link to a PDF that doesn't exist (thermal-battery page).
4. The layout ignores the page-title prop, so every page is titled "DomWrites".
5. `prose` classes with no typography plugin installed.
6. Dead code: `Globe.tsx`, `GlobeRotationContext.tsx` and `useGlobeRotation.ts`. There are also two conflicting `useGlobeRotation` implementations.

**Potential risks / improvement opportunities:**
- **Performance (Observed):** React hydrates six components when only two need it. The desktop logo is about 7× larger than its display size. Images skip Astro's optimisation pipeline.
- **Maintainability (Observed):** Imports mix the `~/` alias with relative paths. Indentation is inconsistent. There is no linting or formatting config. Nav links are duplicated.
- **Error handling:** The Contact form handles validation errors through Formspree. I found no error handling anywhere else, and the static site doesn't really need it.
- **Security (Observed):** Static site, no secrets in the tracked tree. The bundled WebHelp includes jQuery, jQuery UI and DOMPurify at Oxygen 28.1 versions; I didn't check whether those versions are current.
- **Testing:** None. **Documentation:** the README covers pnpm only and says nothing about the site or the content workflow.
- **Version control (Observed):**
  - 50 commits on a single branch.
  - Many iterative messages ("Test deployment script change2…15", "Fixing Pi-Hole tag colors 1–4"), which suggests a commit-push-deploy trial-and-error loop with no preview builds.
  - `.history/` and the `.pptx` are committed, and a commit titled "Social Media Clean Up" introduced the unrelated `pnpm-workspace.yaml` change.
  - Commits use two different author identities ("Dom" and "Dom Caracappa").

---

## 9. Future Structured Authoring Feasibility

- **Structured content types (Observed: high feasibility).** Astro 5's **Content Collections** (the Content Layer API) provide typed collections with **Zod schemas** that are validated at build time. They support Markdown/MDX bodies with YAML front matter, plus JSON/YAML data collections. None of this needs a new dependency because it's part of `astro`.
- **Different content models.** The current templates are too hard-coded to take on different content models. A dynamic route such as `pages/work/[slug].astro`, combined with per-type layouts, would be new work. `WorkCard` and `workItems.json` already roughly match a "project" content type.
- **Metadata validation.** Zod schemas can enforce required fields, enums (a controlled tag vocabulary instead of `tagStyles` in code), dates (which also fixes the time-zone bug at the source) and URL formats.
- **Relationships.** Content Collections support `reference()` between collections, for example project → skills, case study → artifacts. The pattern of a DITA-style key or controlled vocabulary maps onto this naturally.
- **Browser-based authoring + Git as the source of truth (Observed: feasible, with constraints).**
  - The site is fully static, so a browser workbench would have to commit to Git through the GitHub API, or run locally against the working tree. There is no server runtime to write to.
  - Preview options include Astro's dev server, Netlify deploy previews per branch or PR (not configured today), or rendering in the browser with the same schema.
  - Sharing schemas between the build and an authoring UI is practical, because Zod runs in the browser too.
- **Constraints (Potential risk):**
  - The CivicGrid WebHelp is compiled outside the repo. Bringing its DITA source into a unified pipeline would be a separate decision, and it would need Oxygen or the DITA-OT toolchain in CI.
  - There is no CI today to run validation before deploy.
  - Netlify builds straight from the main branch, with no review gate.
  - Any authoring UI that writes to GitHub needs authentication, and the site has no backend to hold credentials.

---

## 10. Technical Constraints and Risks

| # | Item | Type |
|---|---|---|
| 1 | I couldn't verify the build locally (no `node_modules`, installs prohibited) | Limitation |
| 2 | `pnpm-workspace.yaml` placeholder values combined with unpinned pnpm/Node on Netlify | Potential risk |
| 3 | Two Tailwind majors in the lockfile. Choosing Tailwind 3 or 4 affects all styling work | Potential risk |
| 4 | About 6 MB of vendored WebHelp output with no source in the repo, so it can't be regenerated here | Observed constraint |
| 5 | `.history/` contains snapshots of other projects' files in a public-facing repo | Potential risk (review recommended) |
| 6 | Formspree ID hard-coded with a "replace with real ID" comment, so its live status is unknown | Potential risk |
| 7 | No preview environment, tests or CI, so every change reaches production directly | Observed |

---

## 11. Questions Requiring Owner Input

1. Is the live site actually built from the `main` branch on Netlify? Does it build successfully today, given `pnpm-workspace.yaml`?
2. Should the unfinished pages (`docs-as-code-starter`, `thermal-battery-docs`) be finished, merged into a new model, or dropped? Does the thermal-battery PDF exist anywhere?
3. Is the Formspree endpoint live, and should the contact form stay?
4. Should the CivicGrid DITA source live in this repo, or stay external with only the published output committed here?
5. Brand: "DomWrites" or "Dom Caracappa"? Is the `.pptx` the current logo source?
6. Should `.history/` and the `.pptx` stay in version control?
7. Was the 3D globe a planned feature, or abandoned?
8. For the authoring workbench: local-only or hosted? Single author only? Is GitHub the assumed Git host?
9. Tailwind 3 or 4 for the redesign? Is there a preferred hosting setup beyond Netlify?

---

## 12. Repository Readiness Assessment

Each recommendation below needs owner approval.

- **Retain:** Astro as the framework (it fits a static, Git-backed, schema-validated content model well); the Netlify deployment setup; the CivicGrid case study and its WebHelp outputs; the `workItems.json` field set as a starting point for a "project" content type; the Formspree contact flow, if the endpoint is live.
- **Recommendation (approval required):** Before redesign work starts:
  - pin the Node and pnpm versions
  - resolve the `pnpm-workspace.yaml` placeholders
  - decide on Tailwind 3 vs 4
  - remove the unused globe code and dependencies
  - confirm the build passes locally

  **Reasoning:** these are the variables most likely to make redesign changes fail for reasons unrelated to the design.
- **Recommendation (approval required):** Enable Netlify deploy previews, or work on a branch, before redesign work begins. **Reasoning:** the commit history shows production was being used as the test environment.

**Overall:** The repository is **ready for a controlled redesign, as a rebuild of the presentation and content layer on the existing Astro foundation.** The current page code is small, carries several defects, and has no content model, so little of it constrains the redesign. Little of it would carry forward unchanged, either. The main prerequisites are a verified clean build, a pinned toolchain, a preview workflow, and owner decisions on the questions in §11.