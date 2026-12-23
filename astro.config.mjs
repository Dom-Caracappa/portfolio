// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

import react from '@astrojs/react';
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
    '/projects/docs-as-code-starter/': '/work/#project-h',
  },
  // global.css (imported in BaseLayout) includes @tailwind base, so the
  // integration must not inject its own copy.
  integrations: [tailwind({ applyBaseStyles: false }), react(), contentChecks(), workbench()],
  // Content entries' body rules (Phase 4 step P4-2): see the plugin's header.
  markdown: { remarkPlugins: [markdownChecks] },
});