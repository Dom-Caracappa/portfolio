// Playwright test harness (Phase 3 step P3-T).
// Builds the site, serves dist/ with `astro preview`, and runs the checks in
// tests/ against it in Chromium. See tests/README.md for how to run them.
import { defineConfig } from "@playwright/test";

const port = 4322;

export default defineConfig({
  testDir: "tests",
  // The workbench's dev-server tests have their own config.
  testIgnore: ["dev/**"],
  // Screenshot baselines live in one folder; {platform} keeps Linux and macOS
  // baselines apart, because fonts render differently on each.
  snapshotPathTemplate: "tests/__screenshots__/{testFilePath}/{arg}-{platform}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: "chromium",
    reducedMotion: "reduce",
    trace: "off",
  },
  expect: {
    toHaveScreenshot: { animations: "disabled" },
  },
  webServer: {
    command: `pnpm build && pnpm preview --host 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
