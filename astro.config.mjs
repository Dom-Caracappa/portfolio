// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

import react from '@astrojs/react';
import markdownChecks, { contentChecks } from './src/lib/content/markdown-checks.mjs';

export default defineConfig({
  // Production address; used for canonical and Open Graph URLs.
  site: 'https://domcaracappa.com',
  // global.css (imported in BaseLayout) includes @tailwind base, so the
  // integration must not inject its own copy.
  integrations: [tailwind({ applyBaseStyles: false }), react(), contentChecks()],
  // Content entries' body rules (Phase 4 step P4-2): see the plugin's header.
  markdown: { remarkPlugins: [markdownChecks] },
});