# Tests

Browser checks for the site, run with [Playwright](https://playwright.dev/) in Chromium. Each run builds the site, serves `dist/` with `astro preview` on port 4322, and tests the pages listed in `pages.ts`: the five site pages, plus the design-system gallery (`/design-system/`) and its homepage composition (`/design-system/homepage/`) in the overflow, accessibility, interaction and homepage checks.

## First-time setup

Playwright's browser isn't downloaded when packages are installed. Install it once:

```bash
pnpm exec playwright install chromium
```

## Commands

| Command | What it checks |
|---|---|
| `pnpm test` | Everything below |
| `pnpm test:visual` | Full-page screenshots of each page at 390, 760, 761, 880, 959, 960, 961 and 1440px, compared with the baselines in `__screenshots__/`. Runs in the pinned Playwright image, so it needs Docker (see Baselines below) |
| `pnpm test:responsive` | No page scrolls sideways at any of those widths |
| `pnpm test:a11y` | axe-core scan for WCAG 2.2 A and AA rules at 390 and 1440px |
| `pnpm exec playwright test tests/interaction.spec.ts` | Hover, press, reduced-motion, touch, keyboard-focus and forced-colours states of the design-system primitives on the gallery (decision D10) |
| `pnpm exec playwright test tests/chrome.spec.ts` | Site chrome on the gallery: landmarks, skip link, navigation switch at 760/761px, the phone Menu link, and the cream footer focus ring at 390 and 1440px |
| `pnpm exec playwright test tests/home.spec.ts` | The homepage composition: the topic index at 959/960px (D6), the 300px hero picture at 390px (D7), decorative hero chips (D18), marker bands only in expressive mode (D17), the index links and focus ring, the Menu target and noindex; and on the gallery, the globe exhibit's pause control and reduced-motion start, and the contact form's labels, and that the gallery's copy of the form sends nothing (decision 0063) |
| `pnpm exec playwright test tests/content-schema.spec.ts tests/content-markdown.spec.ts tests/content-ids.spec.ts` | The content schemas, Markdown checks and YAML id check (Phase 4 step P4-2; typed bullets, placeholders and unique ids added in P5-0): valid and invalid sample entries for each rule in `Claude/references/content-model.md` §12. These need no browser; the samples live only in the test files |
| `pnpm exec playwright test tests/dates.spec.ts` | Dates (Phase 4 step P4-3): the date helpers, and the old work cards' dates on `/` and `/projects/` in Los Angeles and Auckland time, after their scripts load |
| `pnpm exec playwright test tests/content-check.spec.ts` | The check-everything module and `pnpm content:check` (Phase 5 steps P5-3a and P5-3b; drafts list their unfinished fields as warnings, and a published entry can't use a draft media item): every problem in every entry reported in one pass, with its file, field and line; placeholders named in any field; body text quoted as written; and the build's rules (unique ids, slugs, references, image files, typed bullets, case-study sections, `linkTo` with a body, broken YAML) each reported. Each test works on a temporary copy of `src/content/`. No browser needed |
| `pnpm exec playwright test tests/workbench.spec.ts` | The local workbench (Phase 5 step P5-3d): its integration adds the pages in `astro dev` and nothing in a build, preview or sync; the built site has no `/_workbench/` page and no file mentions it; and the entry list's data. The screens themselves exist only in dev, so the suite's server (a build) can't reach them; they were checked with axe-core (WCAG 2.2 A and AA, no violations) and for sideways scrolling at 390 and 1440px when built |
| `pnpm exec playwright test tests/workbench-write.spec.ts` | The workbench's field writer and local endpoint (Phase 5 step P5-4a). Writer: every entry and template, saved unchanged, gives the same bytes; one changed field changes only its line; lists keep their style; values read back exactly; nested fields and fields with comments are refused; a new entry starts from its template as a draft. Endpoint, called as the dev server calls it, on a temporary copy: it refuses another origin, a missing or old token, a host other than localhost, GET and form posts; it refuses paths outside `src/content/`, `src/assets/` and `public/media/`, links leading out included; a save changes only its file and refuses a file changed since loading; a check writes nothing. No browser needed |
| `pnpm exec playwright test tests/content-yaml.spec.ts` | YAML (decision 0064): the content checker and the workbench read every content file's front matter, both YAML collections and some tricky values exactly as Astro's own YAML helper does, and refuse invalid YAML as it does. |
| `pnpm exec playwright test tests/content-templates.spec.ts` | Content templates (Phase 4 step P4-5): each template in `Claude/templates/content/`, filled in, passes its schema and the Markdown checks; copied without editing, it fails; and every field shown commented out is a real field. No browser needed |
| `pnpm exec playwright test tests/topic-chips.spec.ts` | Topic chips (Phase 4 step P4-4): on both gallery pages every topic chip has the label and colour `src/content/topics.yaml` gives it, and the gallery's Topics section lists every topic |
| `pnpm exec playwright test tests/security.spec.ts` | The content security policy (decision 0062): every built Astro page has it, each page in `tests/pages.ts` loads with no violations, the contact form reaches Formspree (intercepted), and a request to another site is blocked. The headers in `netlify.toml` aren't served by `pnpm preview`; check them on the deploy preview |
| `pnpm test:visual:update` | Re-records the screenshot baselines, in the pinned image (needs Docker). Use it only for an intended visual change, and review the new images before committing them |
| `pnpm test:docker` | The whole main suite in the pinned image, exactly as CI runs it (needs Docker). Arguments go to `playwright test` |

After a run, `pnpm exec playwright show-report` opens the HTML report, which shows screenshot differences side by side. Each accessibility test saves the full axe results as `test-results/<test>/axe-results.json`.

## Baselines and the pinned image

Text renders slightly differently from one machine to another, enough to change where lines wrap. So the screenshot baselines are recorded and compared in one place only: Playwright's official Docker image for version 1.66.1 on Ubuntu 24.04, pinned by digest in `.github/workflows/ci.yml` (decision 0058).

- **CI** runs its whole job in that image.
- **Locally,** `pnpm test:visual`, `pnpm test:visual:update` and `pnpm test:docker` run in the same image through `scripts/playwright-docker.sh`. They need Docker (Docker Desktop on a Mac).
- **Anywhere else,** for example `pnpm test` on your own machine, `tests/visual.spec.ts` is skipped and says why. Every other test runs as usual.

When `@playwright/test` is updated, update the image in `ci.yml` to the same version, and re-record the baselines with `pnpm test:visual:update` in the same pull request. CI checks that the two versions match.

## Content checks in the build

`astro build` itself checks every entry in `src/content/`: the schemas, the references between entries, the file names, and the Markdown body rules. A problem stops the build, so these checks also run in CI as part of "Install and build". Images with empty alt text are listed as warnings for editorial review.

## Current state

Every test passes in the pinned image: 498 in the main suite and 17 in the workbench suite (2026-12-24). Outside the image, the 88 screenshot tests are skipped.

Both suites run in CI on every pull request into `main`, in the "Install and build" check (`.github/workflows/ci.yml`, decision 0057), after the build, `pnpm content:check` and `pnpm typecheck`. If a test fails there, the run keeps the Playwright report for 7 days under the run's Artifacts.
