// The workbench's screens in the dev server (Portfolio V1; requirements
// R2–R23). Creates, edits, checks, previews and removes a real entry and a
// real image, then puts everything back. Run with: pnpm test:workbench
import { expect, test, type Frame, type Page } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

const root = process.cwd();
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const id = "workbench-test-entry";
const file = `src/content/work/${id}.md`;
const mediaList = join(root, "src/content/media.yaml");
const mediaListBefore = readFileSync(mediaList, "utf8");
const imageId = "workbench-test-image";
const imageFile = join(root, `src/assets/media/${imageId}.png`);
// A 1×1 PNG.
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const labFile = "src/content/lab/workbench-test-lab.md";

test.afterAll(() => {
  rmSync(join(root, file), { force: true });
  rmSync(join(root, labFile), { force: true });
  rmSync(imageFile, { force: true });
  writeFileSync(mediaList, mediaListBefore);
});

async function axe(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => (window as any).axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }));
  return result.violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.join(" ")).join(", ")}`);
}

/**
 * Run `action`, which writes to src/content/, and wait for the reload that
 * follows. Astro tells every open page to reload when content changes, so the
 * workbench's own page reloads about half a second after a create or a save
 * (decision 0061). Anything filled in before that reload would be lost, so the
 * tests wait for it instead of racing it.
 */
async function withReload(page: Page, action: () => Promise<void>, loads: number) {
  let seen = 0;
  const count = (frame: Frame) => { if (frame === page.mainFrame()) seen++; };
  page.on("framenavigated", count);
  try {
    await action();
    await expect.poll(() => seen, { message: "the dev server's reload after the write", timeout: 15000 }).toBeGreaterThanOrEqual(loads);
    await page.waitForLoadState("load");
  } finally {
    page.off("framenavigated", count);
  }
}

/** The token the page was given, to send with a direct request. */
const tokenOf = (page: Page) => page.locator("[data-token]").first().getAttribute("data-token");

for (const path of ["/_workbench/", "/_workbench/new/", "/_workbench/media/", "/_workbench/problems/", "/_workbench/changes/", "/_workbench/edit/?file=src/content/work/civicgrid-500.md"]) {
  for (const width of [390, 1440]) {
    test(`${path} at ${width}px loads and has no accessibility violations`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await axe(page)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "no sideways scrolling").toBeLessThanOrEqual(0);
    });
  }
}

// Changes lists real file paths, and its Git commands repeat them. A long path
// with no spaces once widened the page at 390px, but only while such a file
// was uncommitted, so a clean checkout (CI) never saw it. This test makes one:
// an untracked file under public/media/, which Changes lists but nothing
// builds or checks, then removes it.
test("Changes doesn't scroll sideways with a long uncommitted path, and has no accessibility violations", async ({ page }) => {
  const mediaDir = join(root, "public/media");
  const madeMediaDir = !existsSync(mediaDir);
  const longDir = join(mediaDir, "workbench-test-a-very-long-folder-name-without-any-spaces-in-it");
  const longFile = join(longDir, "workbench-test-an-equally-long-file-name-without-spaces-1440-linux.png");
  mkdirSync(longDir, { recursive: true });
  writeFileSync(longFile, Buffer.from(PNG, "base64"));
  try {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/_workbench/changes/");
      const shown = "public/media/workbench-test-a-very-long-folder-name-without-any-spaces-in-it/workbench-test-an-equally-long-file-name-without-spaces-1440-linux.png";
      await expect(page.locator(".wb-rows")).toContainText(shown);
      await expect(page.locator(".wb-commands")).toContainText(`git add ${shown}`);
      expect(await axe(page), `axe at ${width}px`).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `no sideways scrolling at ${width}px`).toBeLessThanOrEqual(0);
    }
  } finally {
    rmSync(longDir, { recursive: true, force: true });
    if (madeMediaDir) rmSync(mediaDir, { recursive: true, force: true });
  }
});

test("create, edit, check, save and preview an entry", async ({ page }) => {
  rmSync(join(root, file), { force: true });
  await page.goto("/_workbench/new/");
  await page.getByRole("radio", { name: "Work", exact: true }).check();
  await page.getByLabel(/^Title/).fill("Workbench Test Entry");
  await expect(page.getByLabel(/^URL slug/)).toHaveValue(id);
  // Two loads: the edit screen, then the reload the new file causes.
  await withReload(page, () => page.getByRole("button", { name: "Create the draft" }).click(), 2);
  await expect(page).toHaveURL(/\/_workbench\/edit\/\?file=/);
  expect(readFileSync(join(root, file), "utf8")).toContain("title: Workbench Test Entry");
  expect(readFileSync(join(root, file), "utf8")).toContain("draft: true");

  // A new draft is unfinished, not broken.
  await expect(page.locator("#wb-ready")).toContainText("Unfinished");

  await page.getByLabel(/^Summary/).fill("A test entry written by the workbench's own tests.");
  await page.getByLabel(/^Kind/).selectOption("project");
  await page.getByLabel(/^Date/).first().fill("2026-12-23");
  await page.getByRole("group", { name: /Topics/ }).getByLabel("Technical documentation").check();
  await page.getByLabel(/^Tools/).fill("Markdown");
  await page.locator("#f-body").fill("A short note.\n\n## A heading\n\nMore text.");

  // Check writes nothing.
  const before = readFileSync(join(root, file), "utf8");
  await page.getByRole("button", { name: "Check without saving" }).click();
  await expect(page.locator("#wb-message")).toContainText("Nothing was saved");
  expect(readFileSync(join(root, file), "utf8")).toBe(before);

  await withReload(page, async () => {
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("#wb-message")).toContainText("Saved");
  }, 1);
  const saved = readFileSync(join(root, file), "utf8");
  expect(saved).toContain("kind: project");
  expect(saved).toContain('date: "2026-12-23"');
  expect(saved).toContain("## A heading");
  // After the reload, the screen reads the saved file afresh.
  await expect(page.locator("#wb-ready")).toContainText("Ready to publish");

  // The preview renders the real template, with the draft marked.
  await page.goto(`/_workbench/preview/?file=${encodeURIComponent(file)}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Workbench Test Entry");
  await expect(page.getByRole("note")).toContainText("Draft");
  await expect(page.getByRole("heading", { name: "A heading" })).toBeVisible();

  // Changes lists the new file and the commands, and runs none of them.
  await page.goto("/_workbench/changes/");
  await expect(page.locator(".wb-rows")).toContainText(file);
  await expect(page.locator(".wb-commands")).toContainText("git add");
});

test("a save after a hand edit is refused, and nothing is overwritten", async ({ page }) => {
  await page.goto(`/_workbench/edit/?file=${encodeURIComponent(file)}`);
  await page.waitForTimeout(800); // the page loads the file's hash
  // Unsaved changes in the form: the page must not reload them away.
  page.on("dialog", (dialog) => dialog.dismiss());
  await page.getByLabel(/^Summary/).click();
  await page.keyboard.type(" Changed in the form.");
  const handEdited = readFileSync(join(root, file), "utf8").replace("A short note.", "Edited by hand.");
  writeFileSync(join(root, file), handEdited);
  await page.waitForTimeout(2000); // the dev server notices the change and asks the page to reload
  await expect(page.getByLabel(/^Summary/)).toHaveValue(/Changed in the form\.$/);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("#wb-message")).toContainText("changed since the form loaded it");
  expect(readFileSync(join(root, file), "utf8")).toBe(handEdited);
});

test("the endpoint refuses requests without the token or from another origin", async ({ page, request }) => {
  await page.goto("/_workbench/new/");
  const token = await tokenOf(page);
  const body = { file };
  const noToken = await request.post("/_workbench/api/load", { data: body, headers: { Origin: "http://localhost:4331" } });
  expect(noToken.status()).toBe(403);
  const otherOrigin = await request.post("/_workbench/api/load", { data: body, headers: { Origin: "https://example.com", "x-workbench-token": token! } });
  expect(otherOrigin.status()).toBe(403);
  const outside = await request.post("/_workbench/api/load", { data: { file: "package.json" }, headers: { Origin: "http://localhost:4331", "x-workbench-token": token! } });
  expect(outside.status()).toBe(403);
  const ok = await request.post("/_workbench/api/load", { data: body, headers: { Origin: "http://localhost:4331", "x-workbench-token": token! } });
  expect(ok.status()).toBe(200);
});

test("an image with incomplete provenance is refused; a complete one is added", async ({ page }) => {
  await page.goto("/_workbench/media/");
  const png = Buffer.from(PNG, "base64");
  await page.getByLabel(/^Image file/).setInputFiles({ name: "test.png", mimeType: "image/png", buffer: png });
  await page.getByLabel(/^Id/).fill(imageId);
  await page.getByLabel(/^Kind/).selectOption("diagram");
  await page.getByRole("button", { name: "Add the image" }).click();
  await expect(page.locator("#wb-message")).toContainText("Nothing was added");
  await expect(page.locator("#wb-message")).toContainText("text equivalent");
  await expect(page.locator("#wb-message")).toContainText("isn't AI-generated");
  expect(existsSync(imageFile)).toBe(false);
  expect(readFileSync(mediaList, "utf8")).toBe(mediaListBefore);

  await page.getByLabel(/^Made by/).fill("Workbench tests");
  await page.getByLabel("Yes, I made it").check();
  await page.getByLabel(/^Text equivalent/).fill("A single pixel.");
  await page.getByLabel(/It isn't AI-generated/).check();
  await page.getByRole("button", { name: "Add the image" }).click();
  await expect(page.locator("#wb-message")).toContainText("Added");
  expect(existsSync(imageFile)).toBe(true);
  const list = readFileSync(mediaList, "utf8");
  expect(list).toContain(`id: ${imageId}`);
  expect(list).toContain("aiGenerated: false");
});

test("an empty Planned list is saved as empty, not removed (lab entries need the field)", async ({ page }) => {
  rmSync(join(root, labFile), { force: true });
  // The test before this one writes an image, and the dev server reloads open
  // pages when files change. That reload can clear the form while it's being
  // filled in, so Create sends nothing; or arrive just after the draft is
  // written, before the edit screen opens. Try again as a person would: fill
  // in and create, or open the draft if it was written.
  await expect(async () => {
    if (existsSync(join(root, labFile))) {
      await page.goto(`/_workbench/edit/?file=${encodeURIComponent(labFile)}`);
    } else {
      await page.goto("/_workbench/new/");
      await page.getByRole("radio", { name: "Laboratory", exact: true }).check();
      await page.getByLabel(/^Title/).fill("Workbench Test Lab");
      await page.getByLabel(/^URL slug/).fill("workbench-test-lab");
      await page.getByRole("button", { name: "Create the draft" }).click();
    }
    await expect(page).toHaveURL(/\/_workbench\/edit\/\?file=/, { timeout: 5000 });
  }).toPass({ timeout: 30000 });
  expect(readFileSync(join(root, labFile), "utf8")).toContain("title: Workbench Test Lab");
  // The new file makes the dev server reload the edit screen too, which can
  // put the list back after it's emptied, so the retry checks the file itself.
  await expect(async () => {
    await page.getByLabel(/^Planned/).fill("");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("#wb-message")).toContainText("Saved", { timeout: 2000 });
    expect(readFileSync(join(root, labFile), "utf8")).toMatch(/^planned: \[\]$/m);
  }).toPass({ timeout: 20000 });
});

/**
 * Fill in a form and submit it until `message` shows `expected`.
 *
 * Vite reloads open pages when content files change. The tests above write and
 * remove entries and images, so that reload can arrive just after the page
 * opens and clear what was typed or chosen (the form then says "Choose an
 * image file first."). Filling in again after such a reload is what a person
 * would do; the assertions that follow still check the real behaviour.
 */
async function submitUntil(page: Page, fill: () => Promise<void>, button: string, expected: string) {
  await expect(async () => {
    await fill();
    await page.getByRole("button", { name: button }).click();
    await expect(page.locator("#wb-message")).toContainText(expected, { timeout: 2000 });
  }).toPass({ timeout: 20000 });
}

// When the dev server doesn't answer (it stopped, or the connection dropped),
// the forms say so and can be used again, instead of waiting forever.
test("New entry says so when the workbench doesn't answer, and can be used again", async ({ page }) => {
  const unanswered = "workbench-test-unanswered";
  await page.goto("/_workbench/new/");
  await page.route("**/_workbench/api/new", (route) => route.abort("connectionrefused"));
  await submitUntil(page, () => page.getByLabel(/^Title/).fill("Workbench Test Unanswered"), "Create the draft", "The workbench didn't answer");
  await expect(page.getByRole("button", { name: "Create the draft" })).toBeEnabled();
  await expect(page.locator("#wb-new")).not.toHaveAttribute("aria-busy");
  expect(existsSync(join(root, `src/content/work/${unanswered}.md`))).toBe(false);
});

test("Add an image says so when the workbench doesn't answer, and can be used again", async ({ page }) => {
  const listBefore = readFileSync(mediaList, "utf8");
  await page.goto("/_workbench/media/");
  await page.route("**/_workbench/api/media", (route) => route.abort("connectionrefused"));
  await submitUntil(page, async () => {
    await page.getByLabel(/^Image file/).setInputFiles({ name: "test.png", mimeType: "image/png", buffer: Buffer.from(PNG, "base64") });
    await page.getByLabel(/^Id/).fill("workbench-test-unanswered");
  }, "Add the image", "The workbench didn't answer");
  await expect(page.getByRole("button", { name: "Add the image" })).toBeEnabled();
  await expect(page.locator("#wb-media")).not.toHaveAttribute("aria-busy");
  expect(readFileSync(mediaList, "utf8")).toBe(listBefore);
});

test("Add an image says so when the browser can't read the file", async ({ page }) => {
  // Make every file read fail, as it does when a file is moved or its
  // permissions change after it was chosen.
  await page.addInitScript(() => {
    FileReader.prototype.readAsDataURL = function () {
      setTimeout(() => this.onerror?.(new ProgressEvent("error") as ProgressEvent<FileReader>), 0);
    };
  });
  let asked = false;
  await page.route("**/_workbench/api/media", (route) => { asked = true; return route.continue(); });
  await page.goto("/_workbench/media/");
  await submitUntil(page, () => page.getByLabel(/^Image file/).setInputFiles({ name: "test.png", mimeType: "image/png", buffer: Buffer.from(PNG, "base64") }),
    "Add the image", "The file couldn't be read. Choose it again.");
  await expect(page.getByRole("button", { name: "Add the image" })).toBeEnabled();
  expect(asked).toBe(false);
});
