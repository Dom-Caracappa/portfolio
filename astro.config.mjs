// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

import react from '@astrojs/react';

export default defineConfig({
  // Production address; used for canonical and Open Graph URLs.
  site: 'https://domcaracappa.com',
  // global.css (imported in BaseLayout) includes @tailwind base, so the
  // integration must not inject its own copy.
  integrations: [tailwind({ applyBaseStyles: false }), react()],
});