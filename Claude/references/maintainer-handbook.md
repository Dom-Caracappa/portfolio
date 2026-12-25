# Maintainer handbook

- **Status:** current, for Portfolio V1
- **Date:** 2026-12-23
- **Author:** Claude Code
- **For:** Dom, as the site's maintainer. No engineering background assumed.

This handbook explains how to run, write for, check, publish and safely change domcaracappa.com. For writing entries step by step, the [authoring quick start](authoring-quickstart.md) is shorter; the [authoring guide](authoring-guide.md) has every rule in full.

## Contents

1. [Running the site on your computer](#1-running-the-site-on-your-computer)
2. [The workbench](#2-the-workbench)
3. [Creating each kind of content](#3-creating-each-kind-of-content)
4. [Editing and previewing](#4-editing-and-previewing)
5. [Images and other media](#5-images-and-other-media)
6. [Checking your work](#6-checking-your-work)
7. [Preparing and publishing changes](#7-preparing-and-publishing-changes)
8. [How the content is organized](#8-how-the-content-is-organized)
9. [Changing design or content safely](#9-changing-design-or-content-safely)
10. [Build and deploy](#10-build-and-deploy)
11. [Known limitations and technical debt](#11-known-limitations-and-technical-debt)

## 1. Running the site on your computer

### Setting up a computer

Once per computer, for example a new one. Nothing in the project is tied to a particular machine: there are no secrets or credentials to copy, Netlify publishes from GitHub, and CI runs on GitHub.

1. **GitHub access**, so you can push branches: an SSH key or Git credentials for your GitHub account on this computer.
2. **The project:**

   ```bash
   git clone https://github.com/Dom-Caracappa/portfolio.git
   ```

   Run the remaining steps in the `portfolio` folder.
3. **nvm**, the [Node version manager](https://github.com/nvm-sh/nvm), so the project's own Node version is used. On a Mac, in Terminal (zsh), make sure the shell's settings file exists, so the installer can add nvm to it:

   ```bash
   touch ~/.zshrc
   ```

   Then install nvm:

   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash
   ```

   Open a new Terminal window, then check that it's there:

   ```bash
   nvm --version
   ```

   It prints `0.42.0`. If it says `command not found`, close the window, open a new one, and try again. Use nvm's Node for this project, not Homebrew's: a Homebrew Node can be a different version, and can break when Homebrew updates its libraries (for example, `node` fails with "Library not loaded").
4. **Node.js 22.23.4**, the version in `.nvmrc`. nvm reads that file:

   ```bash
   nvm install
   ```

   Then check it:

   ```bash
   node --version
   ```

   It prints `v22.23.4`.
5. **pnpm 10.30.3**, the version `package.json` pins. Node's Corepack provides it:

   ```bash
   corepack enable
   ```

6. **The packages:**

   ```bash
   pnpm install --frozen-lockfile
   ```

   This installs exactly the versions in `pnpm-lock.yaml`. `node_modules` is never copied between computers.
7. **The test browser** (for `pnpm test`), once:

   ```bash
   pnpm exec playwright install chromium
   ```

8. **Docker Desktop** (only for the screenshot tests). `pnpm test:visual` runs them in the same pinned Playwright image as CI (decision 0058). The first run downloads the image, about 3.5 GB. Without Docker, `pnpm test` runs everything else and skips the screenshot comparisons, saying why.

### Running the site

Each time:

```bash
pnpm dev
```

The site is at `http://localhost:4321/` and the workbench at `http://localhost:4321/_workbench/`. The page updates when you save a file. Stop the server with Ctrl+C.

`pnpm dev` shows drafts nowhere except the workbench's preview, just like the real site.

## 2. The workbench

The workbench is a set of pages that exist only while `pnpm dev` runs on your computer. The built site and Netlify never have them (a test checks this). They answer only the computer running `pnpm dev`: with `pnpm dev --host`, a phone on your network can preview the site's pages, but gets a refusal for the workbench (decision 0059).

| Screen | What it does |
|---|---|
| **Entry list** | Every entry and media item, with its state: passes, unfinished (a draft with work left) or errors. Edit and Preview links for each |
| **New entry** | Starts an entry from its collection's template, as a draft |
| **Edit** | A form for the entry's fields, each with a description and an example; the Markdown body; "Check without saving" and "Save"; whether it's ready to publish; the real page at phone and desktop widths |
| **Media** | Every image with its provenance, problems and the entries using it; a form to add an image |
| **Problems** | Every problem in the project, by file, with its line |
| **Changes** | The content files you've changed since the last commit, and the Git commands to publish them |

**What keeps it safe.** It answers only on your own computer (localhost), only to its own pages, and only with a code made fresh each time `pnpm dev` starts. It writes only in `src/content/`, `src/assets/` and `public/media/`. It never commits, pushes or deploys: it shows you the commands, and you run them. If a file changed on disk since the form loaded it (say you edited it in your editor), saving is refused rather than overwriting your edit.

**What it doesn't do** (edit these by hand in your editor; the form lists them with their line numbers):

- fields with nested values: `cover`, `figures`, `artifacts`;
- an existing media record (`src/content/media.yaml`);
- video and audio;
- deleting or renaming an entry;
- topics (`src/content/topics.yaml`).

## 3. Creating each kind of content

In the workbench: **New entry**, choose the collection, give a title (the address is made from it), and **Create the draft**. The edit screen opens. Or copy a template from `Claude/templates/content/` by hand.

| Collection | Use it for | It must have |
|---|---|---|
| **Work** | What you've done. Kind: case study, project, publication, research or artifact | Title, summary, kind, date, at least one topic. A case study also needs a role and six body sections (Problem, My role, Approach, Work performed, Artifact, Outcomes). A publication needs a venue |
| **Laboratory** | Experiments and prototypes, with honest status | Title, summary, status, date, topics, what works, planned (may be empty), limitations. What works and limitations may be empty only when the status is planned |
| **Journal** | Essays, research pieces, notes | Title, summary, format, date, topics |
| **Practice** | Practice areas, the cross-cutting discipline, the philosophy | Title, summary, kind, order |

Everything else (updated date, context, tools, practice links, featured, cover image) is optional. Work that lives on another site, or on an existing page, uses **Link to** and has no body.

**Where things appear once published:**

- the collection's index (`/work/`, `/lab/`, `/journal/`, `/practice/`) and the entry's own page;
- each topic's page;
- the homepage: work (a case study ticked **Featured** leads it), the three newest Laboratory entries, the newest Journal entries;
- a practice area's page lists the work that names it in **Practice areas**;
- every entry page shows up to three related entries that share its topics.

## 4. Editing and previewing

Open an entry from the Entry list. Change fields and the body, then:

- **Check without saving** runs every check on what's in the form and writes nothing;
- **Save** writes the file and shows the result.

A field still holding a template `<<placeholder>>` is shaded. Fields the form can't change are listed under "Edit these by hand".

The **preview** is the real page template, in the real layout, drafts included, as saved on disk; it reloads after each save. The desktop preview is shown at half size and appears only on a wide window. "Open the preview on its own" lets you resize it to any width.

If you edit the file in your editor while the form is open, the dev server reloads the page. With no unsaved changes in the form, that just shows your edit. With unsaved changes, the browser asks before leaving: stay, then decide which version to keep.

The workbench's own writes do the same. About half a second after **Create the draft** or **Save**, the dev server reloads the page, because Astro reloads every open page when anything in `src/content/` changes. Let that reload finish before you type. If you start typing first, the browser asks whether to leave the page: choose to stay, and your typing is kept. Decision 0061.

## 5. Images and other media

Every image used by an entry is recorded in `src/content/media.yaml`, with who made it, whether it's your own work (otherwise credit and licence), whether it's AI-generated (it must not be), and, for a diagram, chart or screenshot, a text equivalent. Alt text is written per use, in the entry, because the same image can mean different things in different places.

To add an image: workbench **Media** → **Add an image**. It refuses an incomplete record, and checks that the file is the image type its name says. The image goes to `src/assets/media/`. Then use it in an entry by hand, for example:

```yaml
cover:
  purpose: informative
  media: my-image-id
  alt: "What the image shows, for someone who can't see it"
```

Use `purpose: decorative` (and no alt) only when the image adds nothing a reader needs. Sections 6 and 7 of the authoring guide explain alt text, text equivalents, captions, credits, video and audio.

A media item marked `draft: true` can't be used by a published entry: the build stops.

## 6. Checking your work

Three checks, from quickest to final:

| Check | How | What it tells you |
|---|---|---|
| The workbench | Edit screen, or Problems | One entry's problems and readiness, as you work |
| `pnpm content:check` | In a terminal | Every problem in every entry, with file and line |
| `pnpm typecheck` | In a terminal | TypeScript's errors in the code, `.astro` files included (decision 0060) |
| `pnpm build` | In a terminal | The final word: Netlify runs the same build. It must end with `Complete!` |

**Errors** stop the build; fix each one (the message says how). **To do** items are unfinished work in a draft: allowed while it's a draft, errors once you untick Draft. "Ready to publish" means a draft passes everything: untick Draft and save.

The checker and the build agree: `tests/parity.spec.ts` gives both the same broken content in 19 ways and fails if they ever disagree. If you change a rule (section 9), add a case there.

## 7. Preparing and publishing changes

The workbench's **Changes** screen lists the files you've changed and gives the commands. In short:

```bash
git switch -c content/2026-12-23
```

```bash
pnpm build
```

```bash
git add src/content/work/my-entry.md
```

```bash
git commit -m "Content: add my entry"
```

```bash
git push -u origin content/2026-12-23
```

Then open a pull request into `main` on GitHub. The pull request runs "Install and build": the build, the content checker and both test suites. When it passes and you're happy, merge it: Netlify publishes `main` automatically, usually within a few minutes.

Never commit directly to `main`: it publishes straight away.

## 8. How the content is organized

```
src/content/
  practice/*.md     practice areas, discipline, philosophy
  work/*.md         case studies, projects, publications, research, artifacts
  lab/*.md          Laboratory entries
  journal/*.md      Journal entries
  topics.yaml       the controlled list of topics
  media.yaml        every image, video and audio file, with provenance
src/assets/         image files (src/assets/media/ for ones the workbench adds)
public/media/       video, audio and caption files
src/site/about.md   the About page's text
```

The rules for every field are in `src/lib/content/schemas.ts`; the [content model](content-model.md) explains them. The workbench form's descriptions and examples are in `src/workbench/fields.mjs`.

Pages read content through `src/lib/site/entries.ts`, which leaves drafts out in one place. Each collection has one page template in `src/components/site/` (`WorkDetail`, `LabDetail`, `JournalDetail`, `PracticeDetail`); the public pages and the workbench preview both use them.

**The homepage, About and Contact.** The homepage's introduction is in `src/pages/index.astro` (the `intro` text). About's text is `src/site/about.md`. The contact form sends through Formspree, to the same form the previous site used.

## 9. Changing design or content safely

- **Words on a page:** About is `src/site/about.md`; index-page introductions are the `intro` text near the top of each `src/pages/*/index.astro`; the destinations' blurbs on the homepage index are in `src/components/ds/TopicIndex.astro`.
- **A new topic:** add it to `src/content/topics.yaml` (id, label, optionally destination). Never remove or rename one that entries use.
- **Colours, type and spacing:** the design tokens in `src/styles/tokens.css`. The design-system gallery at `/design-system/` shows every component; change it there first and look. Concept E is the design authority.
- **A field's rules:** `src/lib/content/schemas.ts`. Then run `pnpm content:check`, the build, and the tests (`pnpm test`); add a parity case in `tests/parity.spec.ts` for a new rule; and add the field to `src/workbench/fields.mjs` so the form offers it.
- **A new `.mjs` file under `src/`:** start it with `// @ts-check`, as every existing one does, so `pnpm typecheck` checks it. Its types are JSDoc comments (`@param`, `@returns`, `@type`). Check a value's kind (`typeof`, `instanceof`) rather than casting it; a cast needs a comment saying why (decision 0060).
- **Chips or other inline components side by side in a template:** put `{" "}` between them where a space should be read, for example `<Chip …>Case study</Chip>{" "}<TopicChip … />`. Astro 7's compiler doesn't keep the whitespace a component leaves after itself, so without it a screen reader runs the words together (decision 0064).
- **Before merging any change:** `pnpm build`, `pnpm typecheck` and `pnpm test`. The tests check every page for sideways scrolling at eight widths and for accessibility (axe) at the narrowest and widest, compare screenshots, check every internal link and image, and check that no draft is built. Outside the pinned Playwright image `pnpm test` skips the screenshot comparisons; run `pnpm test:visual` (needs Docker) or rely on CI, which runs in that image. A screenshot difference you intended is accepted with `pnpm test:visual:update` (decision 0058).
- **The workbench:** `pnpm test:workbench` runs its own tests in a dev server.

## 10. Build and deploy

- **Build:** `pnpm build` writes the site to `dist/`. `pnpm preview` serves `dist/` at `http://localhost:4321/` to look at it.
- **Deploy:** Netlify (site tech-writing-portfolio) builds and publishes `main` on every merge, with `pnpm build` and `dist/` (`netlify.toml`). There is nothing to run by hand.
- **Checks on GitHub:** each pull request into `main` runs "Install and build" (`.github/workflows/ci.yml`): a frozen install, `pnpm build`, `pnpm content:check`, `pnpm typecheck`, `pnpm test` (the built site) and `pnpm test:workbench` (the dev server). The job runs inside Playwright's pinned Docker image (decision 0058). If a test fails, the run keeps the Playwright report for 7 days under the run's Artifacts. The check only blocks a merge if `main` is protected on GitHub (Settings → Branches → require "Install and build"); otherwise it warns. Decision 0057.
- **Maintenance mode:** while the `MAINTENANCE MODE` block is in `netlify.toml`, every address shows the "Under construction" page. How to turn it off: [`maintenance/README.md`](../../maintenance/README.md).
- **Old addresses:** `/projects/` and `/projects/docs-as-code-starter/` send visitors to `/work/` (the `redirects` in `astro.config.mjs`). `/civicgrid/` and `/projects/thermal-battery-docs/` are still pages.

## 11. Known limitations and technical debt

**Content waiting for you:**

- **CivicGrid 500** (`work/civicgrid-500.md`) is a draft until you write its `role`. Until then it isn't listed in Work or on the homepage, though `/civicgrid/` still works. This is the most valuable single fix.
- **Thermal Battery** needs its date; the Wireframe Globe needs what works, planned and limitations; the CivicGrid diagram needs who made it, own work, and its text equivalent.
- **The practice entries** were written from your V1 directive's positioning and your old About text. They claim no achievements, but please read each and make it yours; add competencies and methods you want to claim.
- **The Journal is empty** and says so. The homepage shows an empty state there.
- **The hero picture** is a plain colour field until there's a portrait or original illustration.

**Workbench:**

- Nested fields (`cover`, `figures`, `artifacts`), existing media records, video and audio, topics, deleting and renaming are hand edits.
- The first entry in a collection that was empty when `pnpm dev` started (today, Journal) can't be previewed until you restart `pnpm dev`. The workbench says so when it happens.
- Saving content that fails the checks is allowed (so you never lose work); the build refuses it, and the edit screen says so.
- The Changes screen reads Git's state; it doesn't stage, commit or push.

**Site:**

- **No social-preview image** (Open Graph image) yet: links shared on social media show text only.
- **CivicGrid and Thermal Battery pages** keep their text in the page files, not in their entries. When their entries are published, their long-form text can move into the entries and the pages can redirect (content model §11).
- **The previous site's components and Tailwind** were removed in cleanup steps R1 to R3 (decision 0055); they're in the archive. The site-wide reset that Tailwind provided is now plain CSS in `src/styles/reset.css`. `src/components/Globe.tsx` stays: the design-system gallery uses it. `.history/` and `Presentation1 [Autosaved].pptx` are unchanged, pending your decision.
- **The previous site is archived** in `archive/pre-portfolio-v1/` (tag `archive/pre-portfolio-v1`, decision 0054): a snapshot you can open from disk, and a ZIP. It isn't deployed and isn't part of the build. Don't edit it; it's a record.
- **Images aren't optimized** (Astro's image service needs `sharp`, which isn't built here); images are served as uploaded, so keep them reasonably sized.
- **An empty collection** makes the build print "The collection … does not exist or is empty". It's harmless and stops once the Journal has an entry.
- **The tests aren't in the GitHub check.** Adding them would make every pull request slower (a few minutes); it's your call.
