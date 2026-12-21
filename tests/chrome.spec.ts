// Site chrome on the design-system surface (Phase 3 step P3-5; decisions
// D8, D9, D15, D19): landmarks, the navigation switch at 760/761px, the
// phone Menu link, and the cream focus ring in the footer.
import { expect, test } from "@playwright/test";
import { designSystemPages, viewportHeight } from "./pages";

const path = designSystemPages[0].path;

test("one banner, main and contentinfo landmark, and two labelled navs", async ({ page }) => {
  await page.goto(path);
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Primary" })).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Footer" })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Dom Caracappa, home" })).toHaveAttribute("href", "/");
});

test("the skip link is the first stop and leads to main", async ({ page }) => {
  await page.goto(path);
  await page.keyboard.press("Tab");
  const skip = page.locator(".skip-link");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await expect(skip).toHaveAttribute("href", "#main");
});

test("unbuilt destinations are text, not links", async ({ page }) => {
  await page.goto(path);
  for (const name of ["Practice", "Laboratory", "Journal"]) {
    await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
  }
  const primary = page.getByRole("navigation", { name: "Primary" });
  await expect(primary.getByRole("link", { name: "Work", exact: true })).toHaveAttribute("href", "/projects/");
});

test("761px: full navigation, no Menu", async ({ page }) => {
  await page.setViewportSize({ width: 761, height: viewportHeight });
  await page.goto(path);
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.locator(".masthead .menu")).toBeHidden();
});

test("760px: Menu replaces the navigation and moves focus to the index", async ({ page }) => {
  await page.setViewportSize({ width: 760, height: viewportHeight });
  await page.goto(path);
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
  const menu = page.locator(".masthead .menu");
  await expect(menu).toBeVisible();
  const box = await menu.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await menu.click();
  await expect(page.locator("#index-h")).toBeFocused();
});

for (const width of [390, 1440]) {
  test(`footer focus ring is cream and unclipped at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: viewportHeight });
    await page.goto(path);
    const footer = page.getByRole("contentinfo");
    const targets = footer.locator("a");
    const n = await targets.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const a = targets.nth(i);
      await a.focus();
      await page.keyboard.press("Shift");
      // Measure the link and the footer in one step: global.css still scrolls
      // smoothly, so separate reads could land at different scroll positions.
      const m = await a.evaluate((e) => {
        const c = getComputedStyle(e);
        const f = e.closest("footer")!.getBoundingClientRect();
        const b = e.getBoundingClientRect();
        return {
          color: c.outlineColor,
          reach: parseFloat(c.outlineWidth) + parseFloat(c.outlineOffset),
          b: { l: b.left, r: b.right, t: b.top, btm: b.bottom },
          f: { l: f.left, r: f.right, t: f.top, btm: f.bottom },
          vw: document.documentElement.clientWidth,
        };
      });
      expect(m.color).toBe("rgb(255, 249, 241)");
      // The whole ring stays inside the footer (it clips overflow) and the viewport width.
      expect(m.b.l - m.reach).toBeGreaterThanOrEqual(m.f.l);
      expect(m.b.r + m.reach).toBeLessThanOrEqual(Math.min(m.f.r, m.vw));
      expect(m.b.t - m.reach).toBeGreaterThanOrEqual(m.f.t);
      expect(m.b.btm + m.reach).toBeLessThanOrEqual(m.f.btm);
    }
  });
}
