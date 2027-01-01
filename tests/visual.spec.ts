// Screenshot comparison: each page at each AR1 width, full page, against the
// recorded baseline in tests/__screenshots__/. Update baselines only on purpose,
// with `pnpm test:visual:update`.
//
// Text renders slightly differently from one machine to another, so the
// baselines are recorded, and compared, only in Playwright's pinned Docker
// image (decision 0058): in CI, and locally with `pnpm test:visual` (needs
// Docker). Anywhere else these tests are skipped, with this reason, because
// a comparison there would fail on rendering alone.
import { expect, test } from "@playwright/test";
import { pages, viewportHeight, widths } from "./pages";

test.skip(
  process.env.PLAYWRIGHT_PINNED_IMAGE !== "1",
  "Screenshots are compared only in the pinned Playwright image: run `pnpm test:visual` (needs Docker), or see CI.",
);

for (const page of pages) {
  for (const width of widths) {
    test(`${page.name} at ${width}px`, async ({ page: browserPage }) => {
      await browserPage.setViewportSize({ width, height: viewportHeight });
      await browserPage.goto(page.path, { waitUntil: "networkidle" });
      // The footer shows the year of the build. The baselines say 2026, so the
      // same year is shown here; otherwise every page would differ each January.
      await browserPage.locator("footer").getByText(/© \d{4} Dom Caracappa/).evaluate((el) => {
        el.textContent = (el.textContent ?? "").replace(/© \d{4}/, "© 2026");
      });
      await expect(browserPage).toHaveScreenshot(`${page.name}-${width}.png`, {
        fullPage: true,
      });
    });
  }
}
