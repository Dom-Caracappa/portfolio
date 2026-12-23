// Maintenance page (temporary; maintenance/README.md). Netlify's rewrite
// isn't part of `pnpm preview`, so this checks the page itself; the rewrite
// is checked on the pull request's Netlify deploy preview.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [390, 1440]) {
  test(`maintenance page at ${width}px: noindex, self-contained, accessible`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const outside: string[] = [];
    page.on("request", (r) => { if (!r.url().startsWith("data:") && !r.url().endsWith("/maintenance.html")) outside.push(r.url()); });
    await page.goto("/maintenance.html");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/being rebuilt/i);
    await expect(page.getByRole("link", { name: "Message me on LinkedIn" })).toHaveAttribute("href", "https://www.linkedin.com/in/dom-caracappa");
    await expect(page.getByText("Back soon.")).toBeVisible();
    expect(outside, "requests outside the page").toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  });
}
