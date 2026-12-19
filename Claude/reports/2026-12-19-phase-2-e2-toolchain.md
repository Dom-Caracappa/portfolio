# E2: Toolchain pinning and PR #1 review

- **Prepared by:** Claude Code
- **Completed:** 2026-12-19
- **Briefs:** [E2 authorization](../assignments/2026-12-19-phase-2-e2-authorization.md); [E2 close-out brief](../assignments/2026-12-19-phase-2-e2-close-out-brief.md)
- **Decisions:** [0007](../decisions/0007-pin-node-and-pnpm.md), [0008](../decisions/0008-deny-install-scripts.md)
- **Outcome:** PR #1 passed review and its Netlify deploy preview. It was merged on 2026-12-19 and published to production as commit `4f2fae4`.

## Change
- **Commit:** `40a3e58cc93fb399f55eb99d14db4428bdc8da75`, "Pin Node and pnpm; deny esbuild/sharp install scripts (Phase 2 E2)".
- **Author:** Claude. Dom decided not to amend it.
- **Pull request:** [Dom-Caracappa/portfolio#1](https://github.com/Dom-Caracappa/portfolio/pull/1), from `claude/loving-lamport-6jgot3` into `main` (base `3b70135`).

| File | Change |
|---|---|
| `.nvmrc` (new) | `22.23.4` |
| `package.json` | `"packageManager": "pnpm@10.30.3"`; `"engines": { "node": "22.23.x" }` |
| `pnpm-workspace.yaml` | `allowBuilds`: `esbuild: false`, `sharp: false` (replacing placeholder text) |

**Unchanged:** dependencies, `pnpm-lock.yaml` (zero changed lines), `src/`, `public/`, `astro.config.mjs`, `netlify.toml`, `.npmrc`, and the Tailwind, PostCSS and TypeScript configs.

## Install-script investigation
- **esbuild 0.25.2.** Its `postinstall` script (`node install.js`) checks for, or fetches, the platform binary. pnpm already installs it as an optional dependency (`@esbuild/linux-x64`). `esbuild --version` works without the script.
- **sharp 0.33.5.** Its `install` script (`node install/check`) builds from source only when no prebuilt binary exists. The prebuilt `@img/sharp-linux-x64` and libvips binaries are installed, and sharp loads without the script (libvips 8.15.3).
- **Where sharp comes from:** it is an optional dependency of Astro, used only for image optimisation. The site does not use that yet.
- **Security:** install scripts run arbitrary code at install time, including during Netlify builds. Because neither script is needed, both were denied.

## Verified by Claude (local and GitHub)
| Check | Result |
|---|---|
| pnpm pin | The container's pnpm 10.28.0 switched itself to 10.30.3 because of `packageManager`. |
| `pnpm install --frozen-lockfile` | 471 packages; "Lockfile is up to date"; no "Ignored build scripts" warning. |
| Node engine | 22.23.5 satisfies `22.23.x`; no engine warning. |
| esbuild and sharp | Both work. |
| `pnpm build` | 5 pages. Only the Browserslist warning remains. |
| Output compared with E1 | Identical routes, file names, content hashes and sizes; 240 files. |

## Verified in Netlify
- **Claude, from GitHub:** deploy preview `6b2605859c919f08b65cc502` for commit `40a3e58` reports "Deploy Preview ready!".
- **Dom, from the Netlify build log:**
  - Node 22.23.4;
  - pnpm 10.30.3;
  - successful install, with no ignored-build-scripts warning;
  - a successful five-page build.
- **Claude, from GitHub:** Netlify's checks (informational): no redirect rules; no header rules; "All files already uploaded by a previous deploy with the same commits".
- **Claude, from GitHub:** GitGuardian found no secrets.

## Observations
- Netlify reports deploy-preview statuses on pull requests, although E0 found no statuses on `main` commits.
- The "already uploaded" note suggests an earlier deploy of the same commit, probably a branch deploy. That would mean branch deploys are on, which needs manual confirmation.

## Remaining for E2
PR #1 was merged on 2026-12-19 (verified by Claude on GitHub), and Netlify published production commit `4f2fae4` (reported by Dom).

Production log check pending (Dom): confirm that the production deploy log shows Node 22.23.4 and pnpm 10.30.3.
