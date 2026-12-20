// Responsive check: no page scrolls sideways at any AR1 width. On failure the
// message lists the elements that reach past the right edge of the viewport.
import { expect, test } from "@playwright/test";
import { designSystemPages, pages, viewportHeight, widths } from "./pages";

for (const page of [...pages, ...designSystemPages]) {
  for (const width of widths) {
    test(`${page.name} has no horizontal overflow at ${width}px`, async ({
      page: browserPage,
    }) => {
      await browserPage.setViewportSize({ width, height: viewportHeight });
      await browserPage.goto(page.path, { waitUntil: "networkidle" });

      const result = await browserPage.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        const offenders = [...document.querySelectorAll("body *")]
          .filter((el) => el.getBoundingClientRect().right > viewport + 0.5)
          .slice(0, 10)
          .map((el) => {
            const id = el.id ? `#${el.id}` : "";
            const cls = el.classList.length ? `.${[...el.classList].join(".")}` : "";
            return `${el.tagName.toLowerCase()}${id}${cls} (right edge ${Math.round(
              el.getBoundingClientRect().right,
            )}px)`;
          });
        return {
          scrollWidth: document.documentElement.scrollWidth,
          viewport,
          offenders,
        };
      });

      expect(
        result.scrollWidth,
        `Page is ${result.scrollWidth}px wide in a ${result.viewport}px viewport. ` +
          `Elements past the edge:\n${result.offenders.join("\n")}`,
      ).toBeLessThanOrEqual(result.viewport);
    });
  }
}
