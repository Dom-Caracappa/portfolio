# Production environment

Names and identifiers only. Never record secret values here.

- **Last updated:** 2026-12-19
- **Verified by:** Dom, in the Netlify dashboard. Repository-derived rows (pins, scripts) were verified by Claude. See [decision 0005](../decisions/0005-netlify-owner-verification.md).

| Item | Value |
|---|---|
| Host | Netlify, site `tech-writing-portfolio` |
| Production branch | `main` |
| Build command / publish directory | `pnpm build` / `dist` |
| Build image | `noble-new-builds` |
| Node.js | 22.23.4, pinned by `.nvmrc` after PR #1 |
| pnpm | 10.30.3, pinned by `packageManager` after PR #1 |
| Framework | Astro 5.18.2, static output (decision 0061) |
| Install scripts | esbuild and sharp denied (`pnpm-workspace.yaml`) |
| Deploy previews | On; they report to GitHub pull requests |
| Contact form | Formspree, not Netlify Forms; integration requires owner verification |
| Security headers | `nosniff`, referrer policy, permissions policy and same-site framing for every address (`netlify.toml`); a content security policy on the Astro pages (decision 0062) |
| Analytics | Cloudflare Web Analytics, added by Cloudflare (on, per Dom, 2026-12-24) |
| Last verified production deploy | Commit `4f2fae4` (merge of PR #1), published 2026-12-19. Deploy ID to be supplied by Dom |
| Baseline tag | `baseline/pre-phase2` |

## Rollback
To restore a previous build immediately, publish an earlier deploy from the Netlify dashboard. Then revert the change in Git. The full runbook is Phase 2 step E10.

## Still to record
Environment-variable names, domains and DNS, HTTPS status, forms settings, branch-deploy settings, auto-publish state, plan and retention, build hooks and notifications.
