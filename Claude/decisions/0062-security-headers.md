# 0062: Security headers and a content security policy

- **Status:** Accepted. In effect once Dom merges the pull request: the headers on the next Netlify publish, the policy wherever visitors reach the Astro pages (after maintenance mode ends)
- **Date:** 2026-12-24
- **Decided by:** Dom Caracappa (authorized the `netlify.toml` change; confirmed that Cloudflare Web Analytics is on); Claude Code (the policy below)

## Context

Finding F10 of the engineering assessment: apart from HSTS (`max-age=31536000`, set by the hosting) and maintenance mode's `noindex`, the site sent no security headers.

What the pages need from other sites, checked in the built site on 2026-12-24:
- **The Astro pages** load only their own files, fonts included. They send the contact form to `https://formspree.io`. Cloudflare adds its Web Analytics script, from `static.cloudflareinsights.com`, which reports to `cloudflareinsights.com`.
- **Inline code:** pages set colours with `style=""` attributes (16 to 95 per page). Contact and the design-system gallery have small inline scripts that Astro adds to start the React islands.
- **The help systems under `/civicgrid/installer/` and `/civicgrid/operator/`** are generated oXygen WebHelp files. They load Google Fonts and build code at runtime (`new Function`, in 5 of their scripts).

## Decision

**1. Headers for every address, in `netlify.toml`,** in their own block outside the maintenance-mode markers, so they stay when maintenance mode ends:

| Header | Value | Why |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | Browsers trust the declared file type instead of guessing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Other sites see `domcaracappa.com`, not the full page address |
| `Permissions-Policy` | camera, microphone, geolocation, payment and USB off | The site never needs them |
| `X-Frame-Options` and `Content-Security-Policy: frame-ancestors 'self'` | same site only | Other sites can't frame the pages (clickjacking). The help systems can still frame their own pages |

HSTS stays as the hosting sets it. Adding `includeSubDomains` or `preload` would cover every subdomain and is hard to undo.

**2. A content security policy on the Astro pages,** as a `<meta>` tag in `src/layouts/BaseLayout.astro`, in the production build only. The policy is in `src/lib/site/security.ts`, with a reason for each source:

```
default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com;
style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self';
connect-src 'self' https://formspree.io https://cloudflareinsights.com;
form-action 'self' https://formspree.io; base-uri 'self'; object-src 'none'
```

| Choice | Why |
|---|---|
| A `<meta>` tag, not a header | A Netlify header for `/*` would also cover the help systems, and a header rule can't leave out a folder. The tag reaches exactly the Astro pages, and the tests can check it in the built site on every pull request |
| `'unsafe-inline'` for styles and scripts | The `style=""` attributes can't be allowed any other way. Hashing Astro's inline scripts needs an experimental Astro setting. The policy still allows scripts, fonts and connections only from this site, Formspree and Cloudflare's analytics |
| Production build only | The dev server and the workbench add their own scripts and connections |
| No policy for the help systems | Generated samples that need runtime code and Google Fonts. They get the headers from part 1 |
| Redirect pages from old addresses get no policy | Astro writes them as one-line pages with no scripts or styles |

## Checks

- `tests/security.spec.ts`: every built Astro page has the policy; the 13 pages in `tests/pages.ts` load with no policy violations; the contact form reaches Formspree (intercepted, nothing is sent); a request to another site is blocked.
- The Netlify headers aren't part of `pnpm preview`. Check them on the pull request's deploy preview (browser developer tools, Network tab, response headers).

## If something stops working

A blocked script, font or request shows as a "Content Security Policy" error in the browser console. Add the source to `src/lib/site/security.ts` with a reason, and the tests check it. If Cloudflare Web Analytics is turned off, its two sources can go.
