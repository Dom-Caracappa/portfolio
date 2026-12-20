// Screenshot comparison: each page at each AR1 width, full page, against the
// recorded baseline in tests/__screenshots__/. Update baselines only on purpose,
// with `pnpm test:visual:update`.
import { expect, test } from "@playwright/test";
import { pages, viewportHeight, widths } from "./pages";

for (const page of pages) {
  for (const width of widths) {
    test(`${page.name} at ${width}px`, async ({ page: browserPage }) => {
      await browserPage.setViewportSize({ width, height: viewportHeight });
      await browserPage.goto(page.path, { waitUntil: "networkidle" });
      await expect(browserPage).toHaveScreenshot(`${page.name}-${width}.png`, {
        fullPage: true,
      });
    });
  }
}
