export default {
    content: [
      "./src/**/*.{astro,html,js,jsx,ts,tsx,vue,svelte,mdx,md}",
      // Content entries and their schemas aren't pages (Phase 4 decision T3):
      // ordinary words in them, such as "block" or "hidden", would otherwise
      // add Tailwind classes to the old pages' CSS.
      "!./src/content/**",
      "!./src/lib/content/**",
    ],
    theme: {
      extend: {},
    },
    plugins: [],
  };
