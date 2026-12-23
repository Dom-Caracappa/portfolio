# 0056: Temporary maintenance mode

- **Status:** Accepted. Branch `claude/under-construction`; not merged. Turned on only when Dom merges it
- **Date:** 2026-12-23
- **Decided by:** Dom Caracappa (the request: an "Under Construction" mode); Claude Code (the method below)

## Decision

While the portfolio is finished, every address on domcaracappa.com shows one self-contained "Under construction" page, in Concept E, with the address bar unchanged and noindex in place. The full site keeps building as before; only Netlify's answer changes.

| Choice | Why |
|---|---|
| A Netlify rewrite in `netlify.toml` (`/*` → `/maintenance.html`, status 200, `force = true`), between marked START and END lines | It's deployment-level: no page, content entry, component or workbench file changes. The URL is kept. Removing the block restores the site. Dom asked for a Netlify rewrite, which makes this repository change to `netlify.toml` authorized; the Netlify site's dashboard settings are unchanged |
| `X-Robots-Tag: noindex, nofollow` on every response, and the same in a meta tag | Search engines don't index the notice in place of the pages |
| The page embeds its CSS and both fonts (224 KB) | The rewrite answers every request, fonts included, so the page can't load anything else from the site |
| Contact through LinkedIn | A professional, public contact route that works without scripts or a form service. No email address is published |
| Status 200 rather than 503 | Netlify rewrites answer 200. Noindex covers the search-engine side |

## Consequences

- The workbench (`pnpm dev`) and local preview are unaffected: they don't read `netlify.toml`.
- Every pull request's deploy preview also shows the maintenance page while the block is on `main`. To review a branch's real pages, use `pnpm preview` locally. Alternatively, a branch can remove the block for its own preview.
- How to turn it off: `maintenance/README.md`.
