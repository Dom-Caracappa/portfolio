// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import markdownChecks, { contentChecks } from './src/lib/content/markdown-checks.mjs';
// The local content workbench: added in `astro dev` only (Phase 5, H2).
import workbench from './src/workbench/integration.mjs';

export default defineConfig({
  // Production address; used for canonical and Open Graph URLs.
  site: 'https://domcaracappa.com',
  // Old addresses (Portfolio V1). Each becomes a small page that sends the
  // visitor on, so links to the previous site keep working.
  redirects: {
    '/projects/': '/work/',
    '/projects/docs-as-code-starter/': '/work/docs-as-code-starter/',
  },
  integrations: [react(), contentChecks(), workbench()],
  // Content entries' body rules (Phase 4 step P4-2): see the plugin's header.
  // They are remark plugins, so the site stays on Astro's remark pipeline
  // rather than Astro 7's default Markdown processor (decision 0064). The
  // content checker uses the same pipeline.
  markdown: { processor: unified({ remarkPlugins: [markdownChecks] }) },
  // Keep a single space between inline elements, as Astro 6 did. Astro 7's
  // default ('jsx') would remove it (decision 0064).
  compressHTML: true,
  vite: {
    build: {
      // The browsers the CSS is minified for, so the vendor prefixes they
      // need are kept: Vite's default targets (decision 0064).
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },
});