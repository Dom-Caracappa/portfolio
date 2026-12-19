# 0008: Deny the esbuild and sharp install scripts

- **Status:** Accepted (implemented in PR #1)
- **Date:** 2026-12-19
- **Decided by:** Dom Caracappa
- **Source:** [E2 report](../reports/2026-12-19-phase-2-e2-toolchain.md)

## Context
`pnpm-workspace.yaml` held placeholder text ("set this to true or false") under `allowBuilds` for esbuild and sharp. pnpm 10 treats that as "not allowed" and printed an "Ignored build scripts" warning, both locally and on Netlify.

## Decision
`allowBuilds` explicitly sets `esbuild: false` and `sharp: false`.

## Reasons
- **Not needed.**
  - esbuild 0.25.2's `postinstall` only checks for, or fetches, the platform binary, and pnpm already installs it.
  - sharp 0.33.5's `install` script only compiles from source when no prebuilt binary exists.
  - Both work without their scripts.
- **Safer.** Install scripts run arbitrary code at install time, including on Netlify, where build settings and environment variables are available. pnpm 10 blocks them by default for that reason.

## Consequences
- The warning is gone, and the build output is unchanged.
- Revisit sharp only if a build fails on a platform without a prebuilt binary.
