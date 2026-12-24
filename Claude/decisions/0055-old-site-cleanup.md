# 0055: The previous site's unused files and Tailwind are removed

- **Status:** Accepted (Dom approved R1 to R3 on 2026-12-23). Three pull requests, not merged
- **Date:** 2026-12-23
- **Decided by:** Dom Caracappa
- **Follows:** [0054](0054-previous-portfolio-archived.md). The previous site is archived (tag `archive/pre-portfolio-v1`), so nothing removed here is lost

## Decision

| Step | Removed | Why it was safe |
|---|---|---|
| **R1** | `src/components/{About,Contact,Footer,Hero,Home,WorkCard,WorkSection}.tsx`; `src/data/workItems.json`; `src/context/GlobeRotationContext.tsx`; `src/hooks/useGlobeRotation.ts`; `public/assets/logo-{lg,sm}-white.png`; the root `favicon.png` (a copy of `public/favicon.png`) | No page, component or test imports them since Portfolio V1 |
| **R2** | The `@react-three/drei` package | Nothing imports it |
| **R3** | Tailwind: `src/styles/global.css`, `tailwind.config.mjs`, `postcss.config.mjs`, and the packages `@astrojs/tailwind`, `tailwindcss`, `autoprefixer`, `postcss` | The site's pages used only Tailwind's base reset. The one utility class that matched an element, `.grid`, was already set by the page's own styles |

**Kept:** `src/components/Globe.tsx` (the design-system globe), `@formspree/react`, `three` and `@react-three/fiber`, and `.vscode/`. `.history/` and `Presentation1 [Autosaved].pptx` were not part of the approval and are unchanged.

## How R3 keeps every page the same

Tailwind's reset (preflight), exactly as Tailwind 3.4.1 generated it for this site, is kept as plain CSS in `src/styles/reset.css`, with its MIT notice. The smooth-scrolling rule from `global.css` moved there too. `global.css`'s `.drop-cap-style` was used only by the removed `Home.tsx`.

**Evidence:** I screenshotted all 28 pages at 390 and 1280 pixels before and after the change. All 56 screenshots are identical, pixel for pixel. Before the change I checked every rule Tailwind generated against the built pages to find which ones applied.

## Consequences

- The shared stylesheet drops from 28 KB to 16 KB.
- No PostCSS step remains, so there's no autoprefixer. The prefixes the reset needs are written in `reset.css`. New CSS that needs a vendor prefix must include it by hand.
- Content model decisions T1 and T3, and design-system register entry D1 ("Tailwind 3 stays during the transition"), are superseded.
