# E1: Local build baseline

- **Prepared by:** Claude Code
- **Completed:** 2026-12-19
- **Authorized by:** Dom Caracappa ("Authorize E1")
- **Verified by:** Claude Code, locally. The Netlify figures in the comparison table were verified by Dom (see E0).
- **Outcome:** complete. The lockfile installs cleanly, and the build reproduces production. No tracked file changed.

## Method
Run in Claude Code's cloud container:
1. `pnpm install --frozen-lockfile`, using pnpm 10.30.3 run through `npx`.
2. `pnpm build`.

**Checks that nothing tracked changed:**
- `git status` was clean.
- `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` and `.npmrc` had the same checksums before and after.
- Only gitignored output was created: `node_modules/` and `dist/`.

## Environment compared with Netlify
| | E1 run (Claude, local) | Netlify production (Dom) |
|---|---|---|
| Node | 22.23.5 | 22.23.4 |
| pnpm | 10.30.3 | 10.30.3 |
| Install | 471 packages, 2.3 s | — |
| Build | 5 pages, about 3.8 s | about 3.7 s |
| Warnings | esbuild/sharp scripts ignored; Browserslist data 20 months old | the same two |

## Output inventory
- **Pages:** `/`, `/projects/`, `/projects/docs-as-code-starter/`, `/projects/thermal-battery-docs/`, `/civicgrid/`.
- **Total:** 6.4 MB, 240 files.
  - CivicGrid WebHelp, copied unchanged from `public/`: 5.9 MB.
  - `_astro` bundle: 248 KB.
  - Logo images: 204 KB.
- **JavaScript:**
  - React runtime `client.*.js`: 179.4 KB (56.6 KB gzipped).
  - Contact form: 18.6 KB.
  - Other components: under 9 KB each.
  - The Three.js globe is not bundled, because it is unused.
- **CSS:** one shared file, `civicgrid.qM0nwRjr.css`, 13.9 KB.

## Defects confirmed by the build
- **B1: global stylesheet not loaded.** The homepage uses `drop-cap-style`, but neither that rule nor smooth scrolling is in the CSS output.
- **B2: page titles.** Every page is titled "DomWrites", and none has a meta description.
- **D2: broken internal link.** `/pdfs/thermal-battery-assembly-sop.pdf` is missing. Every other internal link and anchor resolves.
- **D3: placeholder link.** The Docs-as-Code page links to `https://yourusername.github.io/docs-as-code-starter`.
- **D1: dates.** The built HTML shows correct dates, because the build runs in UTC. When the page loads in a US time zone, the browser re-renders the dates and will very likely show each one a day early.

## Not checked
- Links inside the CivicGrid WebHelp output.
- External links.
- A comparison with the live site, which was unreachable from the container.
