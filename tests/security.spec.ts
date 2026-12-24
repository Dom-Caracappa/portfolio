// The content security policy (decision 0062; src/lib/site/security.ts).
// The policy is a <meta> tag in the built pages, so `pnpm preview` serves it
// and these tests check it. The headers in netlify.toml aren't part of
// `pnpm preview`; they're checked on the pull request's Netlify deploy preview.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { CONTENT_SECURITY_POLICY } from "../src/lib/site/security";
import { designSystemPages, pages } from "./pages";

/**
 * Built HTML files that come from Astro pages: not the help systems, not the
 * maintenance page, and not the redirects from old addresses (astro.config.mjs),
 * which Astro writes as one-line pages with no scripts or styles.
 */
function builtPages(dir = "dist"): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const path = join(dir, d.name);
    if (d.isDirectory()) return /^dist\/civicgrid\/(installer|operator)$/.test(path) ? [] : builtPages(path);
    return d.name.endsWith(".html") && d.name !== "maintenance.html" ? [path] : [];
  });
}

/** Collects every policy violation the page reports, from before its first script runs. */
async function watchViolations(page: Page): Promise<() => Promise<string[]>> {
  await page.addInitScript(() => {
    const seen: string[] = ((window as unknown as { __violations: string[] }).__violations = []);
    document.addEventListener("securitypolicyviolation", (e) => seen.push(`${e.violatedDirective}: ${e.blockedURI || "inline"}`));
  });
  return () => page.evaluate(() => (window as unknown as { __violations: string[] }).__violations);
}

test("every built Astro page carries the content security policy", () => {
  const files = builtPages();
  expect(files.length).toBeGreaterThan(20);
  const tag = `<meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}">`;
  const missing = files
    .map((f) => ({ f, html: readFileSync(f, "utf8") }))
    .filter(({ html }) => !html.includes('<meta http-equiv="refresh"') && !html.includes(tag))
    .map(({ f }) => relative("dist", f));
  expect(missing).toEqual([]);
});

for (const { name, path } of [...pages, ...designSystemPages]) {
  test(`${name}: nothing breaks the content security policy`, async ({ page }) => {
    const violations = await watchViolations(page);
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute("content", CONTENT_SECURITY_POLICY);
    expect(await violations()).toEqual([]);
  });
}

test("the policy lets the contact form reach Formspree, and blocks other sites", async ({ page }) => {
  const violations = await watchViolations(page);
  await page.goto("/contact/");
  let posted = false;
  await page.route("https://formspree.io/**", (route) => {
    posted = true;
    return route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true,"next":"/thanks"}' });
  });
  await page.getByLabel("Name").fill("Test");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Message").fill("Hello");
  await page.getByRole("button", { name: /send/i }).click();
  await expect(page.getByRole("status")).toContainText("Thanks");
  expect(posted).toBe(true);
  expect(await violations()).toEqual([]);

  // A request to any other site is refused by the browser before it is sent.
  await page.evaluate(() => fetch("https://example.com/").catch(() => undefined));
  await expect.poll(violations).toEqual(["connect-src: https://example.com/"]);
});
