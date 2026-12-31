// Portfolio V1 site checks: drafts stay out, every internal link and image
// resolves, old addresses still arrive, and every page has its metadata.
// Reads the built site in dist/ (the webServer builds it first).
import { expect, test } from "@playwright/test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name.endsWith(".html") ? [full] : [];
  });
}

/** The site's own pages: not the CivicGrid WebHelp, which is published as supplied. */
const sitePages = () => htmlFiles(dist).filter((f) => !/[\\/]civicgrid[\\/](operator|installer)[\\/]/.test(f));
const pathOf = (file: string) => "/" + file.slice(dist.length + 1).replace(/\\/g, "/").replace(/index\.html$/, "");

/** Whether a site path is in the build. */
function resolves(href: string): boolean {
  const path = decodeURI(href.split("#")[0].split("?")[0]);
  if (path === "") return true;
  const target = join(dist, path);
  if (path.endsWith("/")) return existsSync(join(target, "index.html"));
  return existsSync(target) || existsSync(join(target, "index.html"));
}

test("no draft and no <<placeholder>> reaches a built page", () => {
  for (const file of sitePages()) {
    const html = readFileSync(file, "utf8");
    expect(html, pathOf(file)).not.toContain("&lt;&lt;");
    expect(html, pathOf(file)).not.toContain("<<");
    expect(html, pathOf(file)).not.toContain("This entry isn't published");
  }
  // Drafts on main today: they must have no page.
  for (const path of ["lab/wireframe-globe"]) {
    expect(existsSync(join(dist, path, "index.html")), path).toBe(false);
  }
  // Removed before launch, as it may come from a past role (decision 0065).
  expect(existsSync(join(dist, "projects/thermal-battery-docs/index.html"))).toBe(false);
});

test("every internal link, image and stylesheet in the site's pages resolves", () => {
  const broken: string[] = [];
  for (const file of sitePages()) {
    const html = readFileSync(file, "utf8");
    for (const [, attr, value] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
      if (!value.startsWith("/") || value.startsWith("//")) continue;
      if (!resolves(value)) broken.push(`${pathOf(file)}: ${attr}=${value}`);
    }
  }
  expect(broken).toEqual([]);
});

test("external links in entries are https and open in the same tab", () => {
  for (const file of sitePages()) {
    const html = readFileSync(file, "utf8");
    for (const [, value] of html.matchAll(/\shref="(http[^"]*)"/g)) {
      expect(value, pathOf(file)).toMatch(/^https:\/\//);
    }
    expect(html, pathOf(file)).not.toMatch(/target="_blank"/);
  }
});

test("every page has one h1, a title, a description and a canonical address", () => {
  for (const file of sitePages()) {
    const html = readFileSync(file, "utf8");
    if (html.includes('http-equiv="refresh"')) continue; // redirect pages
    // The temporary maintenance page answers at every address, so it has no
    // canonical address or Open Graph tags; tests/maintenance.spec.ts checks it.
    if (file.endsWith("maintenance.html")) continue;
    const p = pathOf(file);
    expect(html.match(/<h1[\s>]/g)?.length, `${p} h1`).toBe(1);
    expect(html, p).toMatch(/<title>[^<]+<\/title>/);
    expect(html, p).toMatch(/<meta name="description" content="[^"]+"/);
    expect(html, p).toMatch(/<link rel="canonical" href="https:\/\/domcaracappa\.com\//);
    expect(html, p).toMatch(/<meta property="og:title"/);
  }
});

for (const [from, to] of [["/projects/", "/work/"], ["/projects/docs-as-code-starter/", "/work/docs-as-code-starter/"]]) {
  test(`${from} sends the visitor to ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to.replace(/\//g, "\\/")}(#.*)?$`));
  });
}

test("index pages link to their entries and entries link back", async ({ page }) => {
  await page.goto("/practice/");
  await page.getByRole("link", { name: "Xenodochial Documentation" }).click();
  await expect(page).toHaveURL(/\/practice\/xenodochial-documentation\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Xenodochial Documentation");
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Practice" }).click();
  await expect(page).toHaveURL(/\/practice\/$/);
});

test("a practice area lists the work that names it", async ({ page }) => {
  await page.goto("/practice/technical-communication/");
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Work in this area" }) });
  await expect(section.getByRole("link", { name: /Pi-Hole Setup/ })).toHaveAttribute("href", "/work/pi-hole-setup/");
});

test("topic chips on an entry lead to the topic's page", async ({ page }) => {
  await page.goto("/practice/technical-communication/");
  await page.getByRole("list", { name: "Topics" }).first().getByRole("link").first().click();
  await expect(page).toHaveURL(/\/topics\/technical-documentation\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Technical documentation");
});

test("empty collections say so instead of showing nothing", async ({ page }) => {
  await page.goto("/journal/");
  await expect(page.locator(".empty")).toContainText("Nothing published yet");
});

test("without its script, the contact form still posts to Formspree, and nothing goes into the address (decision 0066)", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/contact/");
  await expect(page.locator("noscript")).toHaveCount(1);
  let request: { method: string; url: string; body: string } | undefined;
  await page.route("https://formspree.io/**", async (route) => {
    const r = route.request();
    request = { method: r.method(), url: r.url(), body: r.postData() ?? "" };
    await route.fulfill({ status: 200, contentType: "text/html", body: "<title>Sent</title>" });
  });
  await page.getByLabel("Name").fill("Test");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Message").fill("Hello there");
  await page.getByRole("button", { name: /send/i }).click();
  await expect(page).toHaveTitle("Sent");
  expect(request).toMatchObject({ method: "POST", url: "https://formspree.io/f/xovdbaze" });
  expect(request!.body).toContain("email=test%40example.com");
  expect(request!.body).toContain("message=Hello+there");
  expect(page.url()).not.toContain("example.com");
  await context.close();
});

test("the gallery's demo form posts too, so nothing typed goes into the address", async ({ page }) => {
  await page.goto("/design-system/");
  const form = page.locator(".ds-form");
  await expect(form).toHaveAttribute("method", "post");
  await expect(form).not.toHaveAttribute("action");
});

test("the contact form has labelled fields and posts to Formspree", async ({ page }) => {
  await page.goto("/contact/");
  for (const name of ["Name", "Email", "Message"]) await expect(page.getByLabel(name)).toBeVisible();
  let posted = "";
  await page.route("https://formspree.io/**", async (route) => {
    posted = route.request().url();
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true,"next":"/thanks"}' });
  });
  await page.getByLabel("Name").fill("Test");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Message").fill("Hello");
  await page.getByRole("button", { name: /send/i }).click();
  await expect(page.getByRole("status")).toContainText("Thanks");
  expect(posted).toContain("xovdbaze");
});
