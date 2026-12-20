// Automated accessibility scan with axe-core, for WCAG 2.2 A and AA rules,
// at the narrowest and widest AR1 widths. Each run saves the full axe results
// as test-results/<test>/axe-results.json. Automated checks find only some
// issues: manual review is still required.
import { writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { designSystemPages, pages, viewportHeight } from "./pages";

const scanWidths = [390, 1440] as const;
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

for (const page of [...pages, ...designSystemPages]) {
  for (const width of scanWidths) {
    test(`${page.name} passes axe at ${width}px`, async ({ page: browserPage }, testInfo) => {
      await browserPage.setViewportSize({ width, height: viewportHeight });
      await browserPage.goto(page.path, { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page: browserPage }).withTags(wcagTags).analyze();

      // Saved under test-results/ and linked from the HTML report.
      const resultsFile = testInfo.outputPath("axe-results.json");
      await writeFile(resultsFile, JSON.stringify(results, null, 2));
      await testInfo.attach("axe-results.json", {
        path: resultsFile,
        contentType: "application/json",
      });

      const summary = results.violations.map(
        (v) => `${v.id} (${v.impact}): ${v.help}, ${v.nodes.length} element(s)`,
      );
      expect(summary, `axe violations on ${page.path} at ${width}px`).toEqual([]);
    });
  }
}
