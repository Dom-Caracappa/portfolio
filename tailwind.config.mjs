export default {
    content: [
      "./src/**/*.{astro,html,js,jsx,ts,tsx,vue,svelte,mdx,md}",
      // Content entries and their schemas aren't pages (Phase 4 decision T3):
      // ordinary words in them, such as "block" or "hidden", would otherwise
      // add Tailwind classes to the old pages' CSS.
      "!./src/content/**",
      "!./src/lib/content/**",
      // The workbench is development only and uses the design-system styles
      // (Phase 5, H2); scanning it would change the built site's CSS.
      "!./src/workbench/**",
    ],
    theme: {
      extend: {},
    },
    plugins: [],
  };
