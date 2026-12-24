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
