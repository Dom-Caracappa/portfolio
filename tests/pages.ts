// Pages and viewport widths that every check covers.

/** The site's Astro pages. Paths match the built URLs (trailing slash). */
export const pages = [
  { name: "home", path: "/" },
  { name: "projects", path: "/projects/" },
  { name: "civicgrid", path: "/civicgrid/" },
  { name: "thermal-battery-docs", path: "/projects/thermal-battery-docs/" },
  { name: "docs-as-code-starter", path: "/projects/docs-as-code-starter/" },
] as const;

/**
 * Design-system pages. Covered by the overflow and accessibility checks, which
 * must pass, but not by screenshot baselines: later steps keep adding to them.
 */
export const designSystemPages = [
  { name: "design-system", path: "/design-system/" },
  { name: "design-system-homepage", path: "/design-system/homepage/" },
] as const;

/**
 * Acceptance requirement AR1: the responsive boundaries (760/761, 959/960/961)
 * plus the comparison widths 390, 880 and 1440.
 */
export const widths = [390, 760, 761, 880, 959, 960, 961, 1440] as const;

/** Viewport height for every check; full-page screenshots ignore it. */
export const viewportHeight = 900;
