// Dates (Phase 4 step P4-3; decisions Q6, Q25 and the date part of E8).
// A stored date reads the same for every visitor. Before P4-3 the old work
// cards showed the day before in time zones west of UTC once their React
// island loaded, because new Date("2025-05-23") is midnight UTC.
import { expect, test } from "@playwright/test";
import { datetimeValue, formatDate } from "../src/lib/content/dates";

test.describe("date helpers", () => {
  test("format a stored date with the month as a word (Q25)", () => {
    expect(formatDate("2026-12-21")).toBe("December 21, 2026");
    expect(formatDate("2025-01-01")).toBe("January 1, 2025");
    expect(formatDate("2028-02-29")).toBe("February 29, 2028");
  });

  test("leave anything that isn't a real date unchanged", () => {
    expect(formatDate("2026-02-30")).toBe("2026-02-30");
    expect(formatDate("soon")).toBe("soon");
    expect(datetimeValue("2026-02-30")).toBeUndefined();
    expect(datetimeValue("2026-12-21")).toBe("2026-12-21");
  });
});

// The four work items and their dates, from src/data/workItems.json.
const cards = [
  ["Docs-as-Code Starter Kit", "May 23, 2025"],
  ["FastAPI Docs Example", "June 2, 2025"],
  ["Pi-Hole Setup", "July 30, 2025"],
  ["CivicGrid 500 Documentation System", "September 23, 2026"],
];

for (const timezoneId of ["America/Los_Angeles", "Pacific/Auckland"]) {
  test.describe(`work-card dates in ${timezoneId}`, () => {
    test.use({ timezoneId });

    for (const path of ["/", "/projects/"]) {
      test(`${path} shows each card's own date after its script loads`, async ({ page }) => {
        await page.goto(path);
        const section = page.locator("astro-island", { has: page.getByRole("heading", { name: cards[0][0] }) });
        await section.scrollIntoViewIfNeeded();
        // The island loses its "ssr" attribute once React has hydrated it.
        await expect(section).not.toHaveAttribute("ssr", /.*/);
        for (const [title, date] of cards) {
          const card = section.locator("div", { has: page.getByRole("heading", { name: title, exact: true }) }).last();
          await expect(card, title).toContainText(date);
        }
      });
    }
  });
}
