// Homepage sections, shown as a composition on the noindex gallery page
// /design-system/homepage/ (Phase 3 step P3-6; decisions D6, D7, D12, D17,
// D18, D22), plus the two islands on the gallery: the globe exhibit and the
// contact form.
import { expect, test } from "@playwright/test";
import { designSystemPages, viewportHeight } from "./pages";

const home = designSystemPages[1].path;
const gallery = designSystemPages[0].path;

test("D6, 960px and up: two columns, staggered padding, the hub, no strip", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: viewportHeight });
  await page.goto(home);
  await expect(page.locator(".index-strip")).toBeHidden();
  await expect(page.locator(".hub")).toBeVisible();
  const boxes = await page.locator(".quadrant").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
  expect(boxes).toHaveLength(4);
  expect(Math.round(boxes[0].top)).toBe(Math.round(boxes[1].top));
  expect(boxes[1].left).toBeGreaterThan(boxes[0].left);
  const pads = await page.locator(".quadrant").evaluateAll((els) => els.map((e) => getComputedStyle(e).paddingTop));
  expect(new Set(pads).size).toBeGreaterThan(1);
});

test("D6, below 960px: one column, uniform padding, the ink strip, no hub", async ({ page }) => {
  await page.setViewportSize({ width: 959, height: viewportHeight });
  await page.goto(home);
  await expect(page.locator(".index-strip")).toBeVisible();
  await expect(page.locator(".hub")).toBeHidden();
  const boxes = await page.locator(".quadrant").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
  for (const b of boxes) expect(Math.round(b.left)).toBe(Math.round(boxes[0].left));
  const pads = await page.locator(".quadrant").evaluateAll((els) => els.map((e) => getComputedStyle(e).padding));
  expect(new Set(pads).size).toBe(1);
});

test("D7, 390px: the hero picture is 300px, centred, with its shapes on screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: viewportHeight });
  await page.goto(home);
  const pic = (await page.locator(".hero-picture").boundingBox())!;
  expect(Math.round(pic.width)).toBe(300);
  expect(Math.abs(pic.x + pic.width / 2 - 195)).toBeLessThanOrEqual(1);
  const shapes = await page.locator(".hero-picture .shape").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
  for (const s of shapes) {
    expect(s.left).toBeGreaterThanOrEqual(0);
    expect(s.right).toBeLessThanOrEqual(390);
  }
});

test("D18: the hero chips are hidden from assistive technology", async ({ page }) => {
  await page.goto(home);
  await expect(page.locator(".hero-chips")).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/I make sense of complicated things\s+& build things that work\./);
});

test("D17: marker bands show only in expressive mode", async ({ page }) => {
  await page.goto(home);
  const marker = page.locator("#hero-h .marker").first();
  expect(await marker.evaluate((e) => getComputedStyle(e).backgroundImage)).toContain("gradient");
  await page.locator("main").evaluate((m) => m.removeAttribute("data-mode"));
  expect(await marker.evaluate((e) => getComputedStyle(e).backgroundImage)).toBe("none");
});

test("every quadrant of the index links to its destination (V1)", async ({ page }) => {
  await page.goto(home);
  const index = page.locator("#index");
  await expect(index.locator("a.quadrant")).toHaveCount(4);
  await expect(index.locator("div.quadrant")).toHaveCount(0);
  await expect(index.locator("a.quadrant--work")).toHaveAttribute("href", "/work/");
});

test("the Work quadrant's focus ring sits inside the quadrant", async ({ page }) => {
  await page.goto(home);
  const work = page.locator("a.quadrant--work");
  await work.focus();
  await expect(work).toBeFocused();
  const ring = await work.evaluate((e) => {
    const s = getComputedStyle(e);
    return { style: s.outlineStyle, offset: parseFloat(s.outlineOffset), width: parseFloat(s.outlineWidth) };
  });
  expect(ring.style).not.toBe("none");
  expect(ring.offset + ring.width).toBeLessThanOrEqual(0);
});

test("760px: Menu moves focus to the index heading", async ({ page }) => {
  await page.setViewportSize({ width: 760, height: viewportHeight });
  await page.goto(home);
  await page.locator(".masthead .menu").click();
  await expect(page.locator("#index-h")).toBeFocused();
});

test("the composition is noindex", async ({ page }) => {
  await page.goto(home);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("globe exhibit: paused under reduced motion, and the control toggles it", async ({ page }) => {
  await page.goto(gallery);
  const control = page.getByRole("button", { name: "Play globe" });
  await control.scrollIntoViewIfNeeded();
  await expect(control).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".ds-exhibit-status")).toHaveText(/reduced motion/);
  await control.click();
  const pause = page.getByRole("button", { name: "Pause globe" });
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  await pause.click();
  await expect(page.getByRole("button", { name: "Play globe" })).toHaveAttribute("aria-pressed", "false");
});

test("globe exhibit: plays without the reduced-motion preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(gallery);
  await page.locator(".ds-exhibit").scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Pause globe" })).toHaveAttribute("aria-pressed", "true");
});

test("contact form: every field has a label and the submit button is named", async ({ page }) => {
  await page.goto(gallery);
  await page.locator(".ds-form").scrollIntoViewIfNeeded();
  for (const name of ["Name", "Email", "Message"]) {
    await expect(page.getByLabel(name, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();
});

test("contact form: the gallery's copy sends nothing and shows the success panel (decision 0063)", async ({ page }) => {
  const sent: string[] = [];
  await page.route("https://formspree.io/**", (route) => {
    sent.push(route.request().url());
    return route.abort();
  });
  await page.goto(gallery);
  await page.locator(".ds-form").scrollIntoViewIfNeeded();
  // The form is a client:visible island: it only works once its script has
  // loaded, which on a slow machine can be after it scrolls into view. Astro
  // removes the island's ssr attribute when it has hydrated.
  await expect(page.locator("astro-island:has(.ds-form)")).not.toHaveAttribute("ssr", { timeout: 15_000 });
  await page.getByLabel("Name", { exact: true }).fill("Test");
  await page.getByLabel("Email", { exact: true }).fill("test@example.com");
  await page.getByLabel("Message", { exact: true }).fill("Hello");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status")).toContainText("Thanks for reaching out!");
  await expect(page.getByRole("status")).toContainText("nothing was sent");
  expect(sent).toEqual([]);
});
