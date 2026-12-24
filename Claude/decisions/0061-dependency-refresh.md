# 0061: Dependencies refreshed within Astro 5; the dev server's reloads kept

- **Status:** Accepted. The reload part is in `main` (PR #48). The dependency part is on branch `claude/deps-refresh`, in effect once Dom merges it
- **Date:** 2026-12-24
- **Decided by:** Dom Caracappa (approved step 5a of the engineering assessment, and chose option 1 for the reloads); Claude Code (the method below)

## Context

The lockfile hadn't been refreshed since the site was set up (finding F3 of the engineering assessment). `pnpm audit` reported 92 advisories on `main`: 2 critical, 34 high, 41 moderate, 15 low. Almost all were in Astro and its build tools (Vite, Rollup, PostCSS, devalue, nanoid and others).

The site is static. Astro, Vite and their tools run only on Dom's computer and in CI, at build time or in the dev server, on Dom's own content. Visitors get only the built HTML, CSS and JavaScript.

## Decision: refresh within the current version ranges

| Choice | Why |
|---|---|
| `pnpm update` within the existing ranges: Astro 5.6.1 → 5.18.2, `@astrojs/react` 4.2.3 → 4.4.2, React and React DOM 19.1 → 19.3, `@react-three/fiber` 9.1 → 9.8, their type packages, and everything under them | No major version changes. It clears 65 of the 92 advisories, leaving **27** (1 critical, 8 high, 14 moderate, 4 low) |
| The `package.json` ranges move up to the installed versions | The lowest allowed version is then one without the fixed advisories |
| Left out: Playwright 1.63 → 1.66 | It needs a new pinned image and all 88 screenshots re-recorded (decision 0058). Better as its own small PR |
| Left out: three.js 0.175 → 0.188 | A range change that could alter the globe, with no advisory asking for it |
| Left out: TypeScript 7, and Astro 6 or 7 | Major upgrades, each a project of its own (see below) |

**What changes in the built site:** the same 270 files. Apart from file-name hashes and Astro's version stamp:
- the CSS minifier writes `@media(min-width:761px)` instead of `@media (min-width: 761px)`, which means the same;
- on 17 pages, the same CSS rules appear in a different order;
- on Contact and the design-system gallery, Astro writes its island-loading scripts as separate tags.

All 88 screenshot comparisons pass unchanged.

## The 27 advisories that remain

None can be fixed inside Astro 5.

| Where | What | Effect on this site |
|---|---|---|
| Astro (13) | Cross-site scripting through crafted props or slot names; server features (SSR error pages, server islands, the Node adapter's image endpoint); one critical: code execution through a crafted AVIF image during image optimisation | Pages are built from Dom's own content, and the server features aren't used. The AVIF one matters only when building with an image from someone else. Fixed in Astro 7 |
| sharp (3), svgo's `css-what` and `domutils` (9), zod (1) | Crafted images, SVGs or data that crash or slow the build | Build time only, on Dom's own files |
| esbuild (1, low) | The dev server can read files, on Windows only | Only Dom's own `pnpm dev`, and only on Windows |

**When to revisit:** plan Astro 7 (5 → 6 → 7, each with a migration guide) as its own project. Do it before the site builds anything with images or content from other people, or when Astro 5 stops getting fixes.

## Decision: the workbench keeps the dev server's reloads

Astro tells every open page in the dev server to reload whenever anything in `src/content/` changes. The workbench writes to `src/content/`, so its own page reloads about half a second after **Create the draft** or **Save**:
- If you've started typing by then, the browser asks "Leave site?". Staying keeps the typing.
- Anything changed during the reload itself is lost.

Vite offers no supported way for a page to opt out. Two options were weighed:
1. Keep the reload, document it, and make the tests wait for it.
2. Intercept the dev server's reload message so that only site pages reload. That means 30–40 lines wrapped around Vite's internals, which a future update could break.

Dom chose **option 1**. The test "create, edit, check, save and preview an entry" waits for the reload with `withReload()` instead of racing it (it failed about one run in two locally before). The maintainer handbook, §4, says what happens.

## Consequences

- `pnpm audit`: 92 → 27 advisories.
- `production-environment.md` now says Astro 5.18.2.
- The checks, run in the pinned image:
  - type check: 0 errors;
  - build: 28 pages;
  - content check: 0 errors;
  - site tests: 513 passed;
  - workbench tests: 20 passed, in 8 runs out of 8.
