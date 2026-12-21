// Interaction states of the design-system primitives, on the gallery
// (Phase 3 step P3-4; decision D10, spec §9.2). Hover lifts a framed control
// 2px toward the light and grows its shadow by 2px; press lands it on its
// shadow. Under reduced motion nothing moves and the shadow turns ink.
// Hover applies only on devices that can hover.
import { expect, test, type Locator } from "@playwright/test";
import { designSystemPages } from "./pages";

const path = designSystemPages[0].path;
const INK = "rgb(23, 19, 27)";
const CREAM = "rgb(255, 249, 241)";
const PINK = "rgb(243, 88, 122)";

const style = (l: Locator, prop: string) =>
  l.evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);

test.describe("full motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("primary button lifts on hover and lands on press", async ({ page }) => {
    await page.goto(path);
    const btn = page.locator("a.btn--primary").first();
    expect(await style(btn, "box-shadow")).toBe(`${PINK} 6px 6px 0px 0px`);
    await btn.hover();
    await expect.poll(() => style(btn, "transform")).toBe("matrix(1, 0, 0, 1, -2, -2)");
    await expect.poll(() => style(btn, "box-shadow")).toBe(`${PINK} 8px 8px 0px 0px`);
    await page.mouse.down();
    await expect.poll(() => style(btn, "transform")).toBe("matrix(1, 0, 0, 1, 6, 6)");
    await expect.poll(() => style(btn, "box-shadow")).toBe(`${PINK} 0px 0px 0px 0px`);
    await page.mouse.up();
  });

  test("a linked frame lifts and keeps its tilt; a static frame doesn't move", async ({ page }) => {
    await page.goto(path);
    const tilted = page.locator("a.frame--tilt-ccw");
    await tilted.hover();
    await expect.poll(() => style(tilted, "transform")).toBe("matrix(1, 0, 0, 1, -2, -2)");
    expect(await style(tilted, "rotate")).toBe("-1.5deg");

    const linked = page.locator("a.frame--link").first();
    await linked.hover();
    await expect.poll(() => style(linked.locator(".frame-cta"), "text-decoration-thickness")).toBe("3px");

    const plain = page.locator(".frame:not(.frame--link)").first();
    await plain.hover();
    await page.waitForTimeout(200);
    expect(await style(plain, "transform")).toBe("none");
  });

  test("a disabled button has no shadow and doesn't lift", async ({ page }) => {
    await page.goto(path);
    const btn = page.locator('button[aria-disabled="true"]');
    await btn.hover();
    await page.waitForTimeout(200);
    expect(await style(btn, "transform")).toBe("none");
    expect(await style(btn, "box-shadow")).toBe("none");
  });
});

test("reduced motion: nothing moves, the shadow turns ink and the label underlines", async ({ page }) => {
  // The config default is reducedMotion: "reduce".
  await page.goto(path);
  const btn = page.locator("a.btn--primary").first();
  await btn.hover();
  expect(await style(btn, "transform")).toBe("none");
  expect(await style(btn, "box-shadow")).toBe(`${INK} 6px 6px 0px 0px`);
  expect(await style(btn.locator(".btn-label"), "text-decoration-line")).toBe("underline");
  await page.mouse.down();
  expect(await style(btn, "transform")).toBe("none");
  await page.mouse.up();
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 }, reducedMotion: "no-preference" });

  test("no hover lift on a device that can't hover", async ({ page }) => {
    await page.goto(path);
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);
    // After a tap, mobile browsers keep :hover on the element; the lift must not apply.
    const btn = page.locator("a.btn--primary").first();
    await btn.hover();
    await page.waitForTimeout(300);
    expect(await style(btn, "transform")).toBe("none");
  });
});

test("keyboard focus ring: ink on light surfaces, cream on ink", async ({ page }) => {
  await page.goto(path);
  const expected = [
    { sel: "a.btn--primary", colour: INK },
    { sel: "button.btn--menu", colour: INK },
    { sel: 'button[aria-disabled="true"]', colour: INK },
    { sel: "a.frame--link >> nth=0", colour: INK },
    { sel: "a.btn--contact-inverse", colour: CREAM },
  ];
  for (const { sel, colour } of expected) {
    const el = page.locator(sel).first();
    await el.focus();
    // Programmatic focus after a key press counts as keyboard focus.
    await page.keyboard.press("Shift");
    expect(await el.evaluate((e) => e.matches(":focus-visible")), sel).toBe(true);
    expect(await style(el, "outline-style"), sel).toBe("solid");
    expect(await style(el, "outline-width"), sel).toBe("3px");
    expect(await style(el, "outline-color"), sel).toBe(colour);
    expect(await style(el, "outline-offset"), sel).toBe("4px");
  }
});

test.describe("forced colours", () => {
  test.use({ forcedColors: "active" });

  test("shadows, graph paper and the archived hatch drop out; the words stay", async ({ page }) => {
    await page.goto(path);
    expect(await style(page.locator("a.btn--primary").first(), "box-shadow")).toBe("none");
    expect(await style(page.locator(".grid-paper").first(), "background-image")).toBe("none");
    const archived = page.locator(".chip--archived");
    expect(await archived.evaluate((e) => getComputedStyle(e, "::before").display)).toBe("none");
    await expect(archived).toHaveText("Archived");
  });
});
