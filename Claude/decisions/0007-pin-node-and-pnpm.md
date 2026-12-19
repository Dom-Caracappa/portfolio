# 0007: Pin Node and pnpm to the production versions

- **Status:** Accepted (implemented in PR #1)
- **Date:** 2026-12-19
- **Decided by:** Dom Caracappa
- **Source:** [E2 authorization](../assignments/2026-12-19-phase-2-e2-authorization.md); [E2 report](../reports/2026-12-19-phase-2-e2-toolchain.md)

## Context
Nothing in the repository chose the Node or pnpm version, so Netlify used its defaults, which can change without warning.

## Decision
- `package.json`: `"packageManager": "pnpm@10.30.3"` and `"engines": { "node": "22.23.x" }`.
- `.nvmrc`: `22.23.4`.

These match the Netlify production build (Node 22.23.4, pnpm 10.30.3).

## Consequences
- Builds use the same versions locally, in CI and on Netlify.
- Node security releases must be adopted deliberately by updating `.nvmrc`.
- A `NODE_VERSION` environment variable set in Netlify would override `.nvmrc`; whether one is set remains a manual check.
