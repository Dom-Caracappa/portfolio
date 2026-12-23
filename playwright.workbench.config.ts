// Playwright harness for the workbench (Portfolio V1). The workbench exists
// only in `astro dev`, so these tests start the dev server, unlike the main
// suite, which tests the built site. Run with: pnpm test:workbench
import { defineConfig } from "@playwright/test";

const port = 4331;

export default defineConfig({
  testDir: "tests/dev",
  // The tests write real files in src/content/ and clean up after themselves,
  // so they run one at a time.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${port}`,
    browserName: "chromium",
    reducedMotion: "reduce",
    trace: "off",
  },
  webServer: {
    command: `pnpm dev --port ${port}`,
    url: `http://localhost:${port}/_workbench/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
