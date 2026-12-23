# The previous portfolio: historical snapshot

**This is a historical snapshot, not a maintained or supported website.** It preserves domcaracappa.com as visitors last saw it before Portfolio V1 replaced it on 2026-12-23. It isn't deployed, has no public address, and isn't part of the current site's build. Nothing in it is kept up to date.

## What was archived

| | |
|---|---|
| **Commit** | `1b56489cc852c04fdcc03ff1938dc7fc1f5a84e6` ("Merge pull request #35", 2026-12-22) |
| **Git tag** | `archive/pre-portfolio-v1` (annotated, on that commit) |
| **Source branch** | `archive/pre-portfolio-v1-source` (the full source tree at that commit, `.history` included) |
| **Original address** | https://domcaracappa.com/ (Netlify site tech-writing-portfolio, published from `main`) |
| **Served until** | 2026-12-23, when PR #36 (Portfolio V1) merged as `846078d` |

### Why this commit

Netlify publishes `main` automatically, so the last version visitors saw before V1 is the last `main` commit before V1's merge: `1b56489`. Neither older tag is that version:

- `pre-overhaul-2026` (`6a5fbd8`, 2025-07-30) is older still: the CivicGrid case study and its documentation were added after it, in September 2026.
- `baseline/pre-phase2` (`3b70135`, 2026-10-28) was the verified production deploy when the redesign began (deploy `6ae2ae3f72e3ecada1c1f71a`). Phases 2 to 5 then merged more than 30 pull requests into `main`, each published. They kept the old pages, adding page titles and descriptions, the self-hosted fonts, reduced-motion scrolling, and the redesign's internal gallery at `/design-system/`.

Both commits were built and compared before choosing. The old pages' content and layout are the same; screenshots at 1280 and 390 pixels are identical except the homepage's large drop-cap letter, which is in a different font at `1b56489`. Each page's title changed (from "DomWrites" to, for example, "Work — Dom Caracappa"). Production after 2026-12-19 was confirmed by Dom only for `4f2fae4` (decision record 0005 and the production-environment reference); later deploys are inferred from Netlify's automatic publishing of `main`, not from deploy logs.

The original site of the 2025 tags can be rebuilt from either tag the same way; this snapshot doesn't include it.

## What's here

```
archive/
  domcaracappa-pre-portfolio-v1.zip   everything below, in one file
  pre-portfolio-v1/
    README.md          this file
    make_snapshot.py   how site/ and as-served/ were made
    MANIFEST.sha256    a checksum for every file in site/ and as-served/
    site/              the snapshot to open from disk
    as-served/         the build output exactly as Netlify served it
```

`site/` and `as-served/` hold the same 255 files: 25 pages (the 5 public pages, the 2 design-system gallery pages, and 18 pages of the CivicGrid operator and installer guides), their stylesheets and scripts, images, fonts and source maps. They differ only in addresses: `as-served/` uses root addresses (`/projects/`), which work only at the root of a web server; in `site/` those are rewritten as relative addresses (`../projects/index.html`) so the pages open straight from disk. No text, markup, style or script was changed.

The pages:

| Page | In `site/` |
|---|---|
| Home (intro, About, My Work, Contact) | `index.html` |
| Work | `projects/index.html` |
| CivicGrid 500 case study | `civicgrid/index.html` |
| CivicGrid operator and installer guides (Oxygen WebHelp) | `civicgrid/operator/index.html`, `civicgrid/installer/index.html` |
| Thermal Battery Assembly Docs | `projects/thermal-battery-docs/index.html` |
| Docs-as-Code Starter Kit | `projects/docs-as-code-starter/index.html` |
| Design-system gallery (the redesign's, public but unlinked) | `design-system/index.html`, `design-system/homepage/index.html` |

## Opening it

**From disk (no tools needed).** Unzip `domcaracappa-pre-portfolio-v1.zip` anywhere, or use the copy in this folder, and open `site/index.html` in a browser. Every page, stylesheet, image and font loads, and links between pages work.

Browsers don't run a page's module scripts when it's opened from disk, so the interactive parts don't work from disk:

- the menu button on narrow screens (the navigation links are hidden behind it);
- the contact form;
- the design-system gallery's 3D globe.

**With a local web server, to get the interactive parts too.** With Python 3 installed:

```bash
cd archive/pre-portfolio-v1/as-served
```

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/. Stop it with Ctrl+C. Any static file server works.

**Careful with the contact form when served:** it still sends to the live Formspree form (`xovdbaze`), the same one Portfolio V1 uses. A message sent from the archive reaches Dom like any other.

## How it was made

1. The commit was checked out in a separate working tree.
2. `pnpm install --frozen-lockfile` and `pnpm build` were run with the versions pinned at that commit (Node 22.23, pnpm 10.30.3, Astro 5.6.1), as Netlify does. The build produced 7 pages, plus the CivicGrid guides copied from `public/`.
3. The command `python3 -I make_snapshot.py <build-output> archive/pre-portfolio-v1` copied the output to `as-served/` and `site/`, rewrote `site/`'s root addresses, and wrote `MANIFEST.sha256`.
4. The ZIP was made from this folder.

To rebuild it yourself, check out the tag, run `pnpm install --frozen-lockfile` and `pnpm build`, then run step 3.

## Verified on 2026-12-23

- Each of the 25 pages in `site/` opened from disk in Chromium. Every local link, image, stylesheet and script address was resolved to a file. The one that doesn't exist is listed under the limitations below.
- The eight main pages were screenshotted at 1280 and 390 pixels, opened from disk and served from `as-served/`. The screenshots are identical pixel for pixel.
- Served, the homepage and Work page run their scripts without errors.

## Known limitations and missing material

- **The Thermal Battery PDF never existed in the repository.** The page's download link (`/pdfs/thermal-battery-assembly-sop.pdf`) was already broken on the live site. Git history has no PDF under that name or any other.
- **The Docs-as-Code Starter Kit page links to `https://yourusername.github.io/docs-as-code-starter`**, a template placeholder, broken on the live site too.
- **External links aren't archived.** The demos on GitHub Pages (docs-as-code-starter, fastapi-docs-starter, pi-hole-setup) and LinkedIn are live sites outside this snapshot, and may change or disappear.
- **Each page's canonical link points at domcaracappa.com**, which now serves Portfolio V1. These links aren't visible on the page.
- **The CivicGrid guides' search** gives a script error when its page opens with no search terms. This happens on the live site too. With search terms in its address, the page opens without errors, both served and from disk. Whether it returns the right results wasn't checked.
- **The interactive parts need a server.** See "Opening it" above.
- **Not a byte-for-byte copy of what Netlify served.** It's the same source built the same way, but Netlify's own deploy files weren't available. Netlify's response headers and redirects aren't part of it.
