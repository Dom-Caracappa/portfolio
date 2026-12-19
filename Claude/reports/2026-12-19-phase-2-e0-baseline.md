# E0: Production baseline

- **Prepared by:** Claude Code
- **Completed:** 2026-12-19
- **Briefs:** [E0 brief](../assignments/2026-12-18-phase-2-e0-brief.md); [E0 Netlify verification](../assignments/2026-12-19-phase-2-e0-netlify-verification.md)
- **Outcome:** complete. The tag `baseline/pre-phase2` is on GitHub and verified.

## Production deploy

**Verified by Dom in Netlify.**

| Item | Value |
|---|---|
| Netlify site | `tech-writing-portfolio` |
| Branch | `main` |
| Commit | `3b70135c911097466cdcf3259f92c768d6117376` ("Social Media Clean Up_3") |
| Deploy ID | `6ae2ae3f72e3ecada1c1f71a` |
| Build ID | `6ae2ae3f72e3ecada1c1f718` |
| Published | 2026-10-28, successful |

At E0, this commit was also the tip of `origin/main`. Nothing had been committed since that deploy.

**Earlier deploy history:** unavailable in Netlify. Only the published deploy appeared under any status or time filter. Netlify's retention policy may explain the gap, but the account plan and its retention period are unverified. The earlier deploys are not described as failed. GitHub holds the full commit history.

## Baseline tag

```bash
git tag -a baseline/pre-phase2 3b70135c911097466cdcf3259f92c768d6117376 \
  -m "Baseline before Phase 2 technical foundation work." \
  -m "Production: Netlify site tech-writing-portfolio, branch main. Deploy ID 6ae2ae3f72e3ecada1c1f71a (build 6ae2ae3f72e3ecada1c1f718), published 2026-10-28." \
  -m "Build environment: Node 22.23.4, pnpm 10.30.3, Astro 5.6.1, image noble-new-builds. Command: pnpm build; publish: dist."
```

- Dom created the tag and pushed it to GitHub.
- **Verified by Claude on GitHub:** `git cat-file -t` returns `tag`. The tag object is `735f40552f80cfdd9437a017fe04f621f0b31b69`. It resolves to `3b70135…`.
- The earlier tag `pre-overhaul-2026`, on `6a5fbd8` from 2025-07-30, is preserved unchanged.

## Configuration record

| Setting | Netlify (verified by Dom) | Repository at baseline (verified by Claude) | Match |
|---|---|---|---|
| Build command | `pnpm build` | `pnpm build` (`netlify.toml`) | yes |
| Publish directory | `dist` | `dist` | yes |
| Production branch | `main` | — | yes |
| Node.js | 22.23.4 | not pinned | Netlify default |
| pnpm | 10.30.3 | not pinned (lockfile v9) | Netlify default |
| npm | 10.9.9 | not used | — |
| Astro | 5.6.1 | `^5.6.1`, locked at 5.6.1 | yes |
| Build image | `noble-new-builds` | — | — |
| Install scripts | esbuild 0.25.2 and sharp 0.33.5 ignored | `pnpm-workspace.yaml` held placeholder values | explains the warning |
| Environment variables read by the code | — | none | — |
| Contact form | — | Formspree integration; requires owner verification | — |
| Build time | about 3.7 s | — | — |

## Discrepancies found
1. Node and pnpm were not pinned, so production relied on Netlify's defaults. *(Resolved by E2.)*
2. Placeholder values in `pnpm-workspace.yaml` caused the "Ignored build scripts" warning. *(Resolved by E2.)*
3. The Browserslist data was reported as 18 months old. This is minor and doesn't block anything.
4. Naming is inconsistent: Netlify site `tech-writing-portfolio`, repository `portfolio`, page title "DomWrites". The page title is addressed by E5.
5. Netlify reported no statuses on the `main` commits. *(E2 later showed that Netlify does report deploy-preview statuses on pull requests.)*

## Repository visibility and `.history` (verified by Claude)
- **The repository is public.**
- `.history/` holds 554 tracked VS Code Local History snapshots, including drafts from other projects. A read-only scan found **no credentials, keys, tokens or environment files**.

## Netlify settings still to verify by hand (Dom)
1. The names of any environment variables, especially whether `NODE_VERSION` is set (it would override `.nvmrc`).
2. Domains: primary domain, aliases, DNS provider, and HTTPS certificate status.
3. Forms: whether detection is on, and notification settings.
4. Deploy contexts: branch deploys and deploy previews, and whether auto-publishing is locked (record only).
5. Account plan and deploy-retention period.
6. Build hooks, deploy notifications, and post-processing settings.
