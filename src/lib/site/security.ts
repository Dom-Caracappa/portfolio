// The site's content security policy (decision 0062). BaseLayout puts it in a
// <meta> tag on every Astro page of the production build; tests/security.spec.ts
// checks that no page breaks it.
//
// - 'unsafe-inline' for styles: pages set colours with style="" attributes.
// - 'unsafe-inline' for scripts: Astro adds small inline scripts that start
//   React islands (Contact, the design-system gallery). Hashing them needs an
//   experimental Astro setting, so it isn't used.
// - formspree.io: the contact form sends to it.
// - cloudflareinsights.com: Cloudflare Web Analytics, which Cloudflare adds to
//   pages it serves (on for domcaracappa.com, Dom confirmed 2026-12-24). The
//   script comes from static.cloudflareinsights.com and reports to
//   cloudflareinsights.com.
// Framing is set by a header in netlify.toml: frame-ancestors has no effect
// in a <meta> tag. The help systems under /civicgrid/ are plain files that
// don't use this layout, and get no policy (decision 0062).
const directives: Record<string, string[]> = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "'unsafe-inline'", "https://static.cloudflareinsights.com"],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:"],
  "font-src": ["'self'"],
  "connect-src": ["'self'", "https://formspree.io", "https://cloudflareinsights.com"],
  "form-action": ["'self'", "https://formspree.io"],
  "base-uri": ["'self'"],
  "object-src": ["'none'"],
};

export const CONTENT_SECURITY_POLICY = Object.entries(directives)
  .map(([name, sources]) => `${name} ${sources.join(" ")}`)
  .join("; ");
