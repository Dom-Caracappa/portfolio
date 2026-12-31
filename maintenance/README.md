# Maintenance mode ("Under construction")

- **Status:** **Off** since decision 0065 (2026-12-31): the block is no longer in `netlify.toml`. The page and its test stay, so it can be turned on again (below)
- **Decided by:** Dom, 2026-12-23 (decision 0056)

While maintenance mode is on, every address on domcaracappa.com shows one page: a short notice that the portfolio is being rebuilt, with a LinkedIn link and "Back soon". Visitors keep the address they asked for. Search engines are told not to index it.

Nothing else on the site changes. Every page, entry and asset is still built into `dist/` exactly as before; Netlify just answers every request with the maintenance page instead. The workbench is unaffected: it runs only on your computer, under `pnpm dev`, which never reads `netlify.toml`.

## How it works

| Part | What it does |
|---|---|
| `netlify.toml`, between `MAINTENANCE MODE: START` and `END` | A rewrite from `/*` to `/maintenance.html` (status 200, `force = true`), so every address, including ones that exist and ones that don't, shows the page, with the address bar unchanged. A header block adds `X-Robots-Tag: noindex, nofollow` to every response |
| `public/maintenance.html` | The page. Self-contained: its styles and both fonts (Archivo and Literata, embedded) are inside the file, so it loads nothing else from the site. Generated; don't edit it by hand |
| `maintenance/page.template.html` | The page's source: edit this to change the wording or look |
| `maintenance/build.mjs` | Rebuilds `public/maintenance.html` from the template: `node maintenance/build.mjs` |
| `tests/maintenance.spec.ts` | Checks the page: noindex, no outside requests, no sideways scrolling, and accessibility (axe) at 390 and 1440 px |

The page also has `<meta name="robots" content="noindex, nofollow">`, and it names the address the visitor asked for, so a saved link doesn't look broken. Showing the address needs JavaScript; without it, the line is simply left out.

## Turning it off: restoring the normal site

1. In `netlify.toml`, delete everything from the line `# ── MAINTENANCE MODE: START` to the line `# ── MAINTENANCE MODE: END`, both included. Leave the `[build]` section and the security headers block above the markers as they are (decision 0062). The file should then read:

   ```toml
   [build]
   command = "pnpm build"
   publish = "dist"

   # Security headers for every address (decision 0062). Not part of maintenance
   # mode: keep this block when the maintenance block is removed. The content
   # security policy itself is a <meta> tag in src/layouts/BaseLayout.astro.
   [[headers]]
     for = "/*"
     [headers.values]
       X-Content-Type-Options = "nosniff"
       Referrer-Policy = "strict-origin-when-cross-origin"
       Permissions-Policy = "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
       X-Frame-Options = "SAMEORIGIN"
       Content-Security-Policy = "frame-ancestors 'self'"
   ```

2. Commit it on a branch, open a pull request, and check its Netlify deploy preview: the homepage, `/work/` and an entry page should show the real site. Merge it; Netlify publishes `main`.

That's all that's needed. The page itself can stay: without the rewrite, nobody is sent to it, and it's noindexed. To remove maintenance mode completely, also delete `public/maintenance.html`, `tests/maintenance.spec.ts`, this folder, and the three lines in `tests/site.spec.ts` that skip `maintenance.html` (a comment and the `if`).

## Turning it on again

Put the block back in `netlify.toml` (it's in Git history: `git log -p -- netlify.toml`), and merge it the same way.

## Changing the page

Edit `maintenance/page.template.html`, then:

```bash
node maintenance/build.mjs
```

```bash
pnpm build
```

```bash
pnpm exec playwright test tests/maintenance.spec.ts
```

Commit the template and the regenerated `public/maintenance.html` together.

## Limits

- The rewrite answers with status 200, as Netlify rewrites do, not 503 ("temporarily unavailable"). The noindex header and meta tag stop search engines from indexing the notice. Pages already in search results may drop out while it's on, and come back after it's turned off and recrawled.
- `pnpm dev` and `pnpm preview` don't apply Netlify's rules, so locally the normal site still shows. The page itself is at `/maintenance.html`.
- The rule covers every address, including the favicon, the fonts and any file a visitor asks for directly, which is why the page carries its own icon and fonts.
