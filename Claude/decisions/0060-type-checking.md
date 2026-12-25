# 0060: A type check on every pull request

- **Status:** Accepted. Branch `claude/type-check`; in effect once Dom merges it
- **Date:** 2026-12-24
- **Decided by:** Dom Caracappa (approved step 4 of the engineering assessment); Claude Code (the method below)

## Context

`tsconfig.json` asks for Astro's strict settings, but nothing ran TypeScript, so type errors could reach `main` unseen (finding F5 of the engineering assessment).

TypeScript wasn't a named dependency. `typescript` 5.8.3 was installed only because Astro needs it. `@types/node` was missing, so `tsc` reported an error for every `node:` import.

What a check finds on `main` (measured before this change):

| Check | What it reads | Errors |
|---|---|---|
| `tsc --noEmit`, with `@types/node` added | `.ts`, `.tsx` and `.mjs` | 0 |
| `astro check` | the same, plus every `.astro` file | 3 |

## Decision

| Choice | Why |
|---|---|
| Use `astro check` (script `pnpm typecheck`), not `tsc` alone | Most of the site's code is in `.astro` files, which `tsc` never reads. `astro check` also generates Astro's own types first, so it works on a fresh clone |
| Add it as a CI step, "Type check", after "Check content" | Every pull request into `main` runs it, alongside the other checks (decision 0057) |
| Fail on errors only (`astro check`'s default) | It also shows two hints today: an unused `React` import in `Globe.tsx`, and `e.returnValue` in the workbench's leave-page warning, which some browsers still need. Neither is a defect |
| Name three dev-only packages, pinned exactly: `typescript` 5.8.3, `@types/node` 22.20.8 (Node 22), `@astrojs/check` 0.9.12 | All three are free, need no account, and are never part of the published site. 5.8.3 is the version Astro already installed. TypeScript 7 is a major upgrade, left to the dependency refresh |
| Fix the 3 errors without casts | The two heading components now choose `"h2"` or `"h3"` directly instead of building the tag name as text. A choice field's options are declared as text in the workbench's edit screen |

## Consequences

- `@astrojs/check` brings in Astro's language server, which adds about 750 lines to `pnpm-lock.yaml`.
- Vite's optional `yaml` package moved from 2.7.1 to 2.9.1 in the lockfile, because the language server needs a newer one. This project doesn't use it: Vite reads YAML only for a PostCSS config, and there is none. The built site is byte-for-byte identical with the old and the new lockfile (270 files compared).
- The check takes about 8 seconds.
- Not included: strict checking of the `.mjs` files' JSDoc (`checkJs`), which the assessment measured at 212 diagnostics, mostly implicit `any`. That's a separate, larger choice.

## Update (2026-12-25): the `.mjs` files are checked too

Dom approved checking the JavaScript files' types as well. Branch `claude/check-mjs`.

| Choice | Why |
|---|---|
| `// @ts-check` at the top of each of the 10 `.mjs` files under `src/`, not `checkJs` in `tsconfig.json` | Each file says for itself that it is checked, and `astro check` honours the comment. A file is either checked or not, visibly, at its first line |
| Types as JSDoc comments | The files stay plain JavaScript that Node and the browser run as they are; nothing is compiled |
| Check a value's kind rather than cast it | A cast tells TypeScript to trust a guess. Where a cast remains (one, in `collections.mjs`, which predates this), a comment says why |
| `astro.config.mjs` left out | It's outside `src/`, which is all that `astro check` reads |

At the start there were 179 errors, all of the same few kinds: parameters with no type, the result of `document.querySelector` used as if it could never be missing, and `catch` values used as if they were always `Error`s. All are fixed; `pnpm typecheck` reports 0 errors.

What the checking found that changes behaviour:

- **The workbench endpoint** used fields of a request without checking their kind. A request with a number as its body saved that number as the entry's text. The workbench's own pages always send text, so only a request made by hand could do this. It now answers 400 with a plain message, and a new test covers it.
- **The edit screen's script** now names the missing element if a change to the page loses one ("The edit page has no HTMLTextAreaElement at "#f-body"."), instead of failing on `null`.

Nothing else changes: the built site is byte-for-byte identical, and the content checker's output is identical for the project and for a copy with broken entries added.

**Rule from now on:** a new `.mjs` file under `src/` starts with `// @ts-check`. The maintainer handbook says so in "Changing design or content safely".
