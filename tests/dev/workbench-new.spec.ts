// The New entry screen (screen pattern S12): choosing a collection, the title
// and URL slug, the page address, the checks before sending and what the
// screen says after an answer, a refusal or no answer at all.
//
// These tests write no files. A request that would write one is answered by
// the test (page.route); the one real request asks for a slug that exists, so
// the endpoint refuses it. Creating a real entry, and the editor it opens, are
// covered in workbench-screens.spec.ts ("create, edit, check, save and
// preview an entry").
import { expect, test, type Page, type Request } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
async function axe(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => (window as any).axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }));
  return result.violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.join(" ")).join(", ")}`);
}

const title = (page: Page) => page.getByLabel(/^Title/);
const slug = (page: Page) => page.getByLabel(/^URL slug/);
const create = (page: Page) => page.getByRole("button", { name: "Create the draft" });
const radio = (page: Page, name: string) => page.getByRole("radio", { name, exact: true });
const address = (page: Page) => page.locator("#n-address");

/** Answer requests to create an entry, and keep what was sent. */
async function answerCreate(page: Page, reply: (request: Request) => Promise<{ status: number; body: unknown }> | { status: number; body: unknown }) {
  const sent: Record<string, unknown>[] = [];
  await page.route("**/_workbench/api/new", async (route) => {
    sent.push(route.request().postDataJSON());
    const { status, body } = await reply(route.request());
    await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  });
  return sent;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/_workbench/new/");
});

test("offers the four collections as one radio group, Work first and chosen", async ({ page }) => {
  const group = page.getByRole("group", { name: "Collection" });
  await expect(group.getByRole("radio")).toHaveCount(4);
  for (const name of ["Work", "Laboratory", "Journal", "Practice"]) await expect(radio(page, name)).toBeVisible();
  await expect(radio(page, "Work")).toBeChecked();
  // Each card's description is the radio's description, not part of its name.
  await expect(radio(page, "Laboratory")).toHaveAccessibleDescription(/Experiments, prototypes/);
});

test("a collection is chosen by clicking anywhere on its card", async ({ page }) => {
  await page.getByText("Essays, research pieces").click();
  await expect(radio(page, "Journal")).toBeChecked();
  await expect(radio(page, "Work")).not.toBeChecked();
  await expect(page.locator(".wb-card", { has: radio(page, "Journal") })).toContainText("Selected");
});

test("a collection is chosen with the keyboard: arrow keys move through the group", async ({ page }) => {
  await radio(page, "Work").focus();
  await page.keyboard.press("ArrowDown");
  await expect(radio(page, "Laboratory")).toBeChecked();
  await expect(radio(page, "Laboratory")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(radio(page, "Journal")).toBeChecked();
  // One Tab leaves the group for the title.
  await page.keyboard.press("Tab");
  await expect(title(page)).toBeFocused();
});

test("the title makes the slug, and the page address follows the collection", async ({ page }) => {
  await title(page).fill("CivicGrid 500: Operator’s Guide, Vol. 2!");
  await expect(slug(page)).toHaveValue("civicgrid-500-operator-s-guide-vol-2");
  await expect(address(page)).toContainText("https://domcaracappa.com/work/civicgrid-500-operator-s-guide-vol-2/");
  await expect(address(page)).toContainText("src/content/work/civicgrid-500-operator-s-guide-vol-2.md");
  await radio(page, "Laboratory").check();
  await expect(address(page)).toContainText("https://domcaracappa.com/lab/civicgrid-500-operator-s-guide-vol-2/");
  await expect(address(page)).toContainText("src/content/lab/civicgrid-500-operator-s-guide-vol-2.md");
  // Accents are dropped, and a long title makes a slug of 60 characters at most.
  await title(page).fill("Café " + "word ".repeat(30));
  const value = await slug(page).inputValue();
  expect(value.startsWith("cafe-word-")).toBe(true);
  expect(value.length).toBeLessThanOrEqual(60);
  expect(value).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
});

test("once the slug is edited, changing the title leaves it alone", async ({ page }) => {
  await title(page).fill("First title");
  await expect(slug(page)).toHaveValue("first-title");
  await slug(page).fill("my-own-slug");
  await title(page).fill("A different title");
  await expect(slug(page)).toHaveValue("my-own-slug");
  await expect(address(page)).toContainText("/work/my-own-slug/");
});

test("no error is shown before a field has been used", async ({ page }) => {
  await expect(page.locator(".wb-error:visible")).toHaveCount(0);
  await expect(title(page)).not.toHaveAttribute("aria-invalid");
  await expect(slug(page)).not.toHaveAttribute("aria-invalid");
  await expect(page.locator("#wb-message")).toHaveText("");
});

test("an invalid slug is explained in plain words, linked to the field, and marked invalid", async ({ page }) => {
  await slug(page).fill("My Guide_2");
  await slug(page).blur();
  await expect(slug(page)).toHaveAttribute("aria-invalid", "true");
  await expect(slug(page)).toHaveAccessibleDescription(/use lowercase letters, not capitals; put hyphens between words, not spaces; and remove “_”/);
  // The address waits for a valid slug rather than show this one.
  await expect(address(page)).not.toContainText("My Guide_2");
  await expect(address(page)).toContainText("(a valid slug)");

  // Once the field has been used, it's checked as the author types.
  await slug(page).fill("my--guide-");
  await expect(slug(page)).toHaveAccessibleDescription(/use single hyphens, not two in a row; and start and end with a letter or number, not a hyphen/);
  await slug(page).fill("my-guide");
  await expect(slug(page)).not.toHaveAttribute("aria-invalid");
  await expect(page.locator("#n-id-error")).toBeHidden();
  await expect(address(page)).toContainText("/work/my-guide/");
});

test("empty fields are refused before sending, and focus goes to the first", async ({ page }) => {
  const sent = await answerCreate(page, () => ({ status: 500, body: {} }));
  await create(page).click();
  await expect(title(page)).toBeFocused();
  await expect(title(page)).toHaveAttribute("aria-invalid", "true");
  await expect(title(page)).toHaveAccessibleDescription(/Give the entry a title/);
  await expect(slug(page)).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#wb-message")).toContainText("The draft wasn't created. Correct the fields marked above.");
  // A title alone fills the slug, and clears both errors.
  await title(page).fill("Only a title");
  await expect(title(page)).not.toHaveAttribute("aria-invalid");
  await expect(slug(page)).not.toHaveAttribute("aria-invalid");
  // An invalid slug with a good title: focus goes to the slug.
  await slug(page).fill("Not OK");
  await create(page).click();
  await expect(slug(page)).toBeFocused();
  expect(sent, "nothing was sent").toHaveLength(0);
});

test("the chosen collection, slug and title are what's sent, and success opens the editor", async ({ page }) => {
  const sent = await answerCreate(page, () => ({ status: 200, body: { file: "src/content/work/civicgrid-500.md", first: false } }));
  await radio(page, "Practice").focus();
  await page.keyboard.press("ArrowUp");
  await expect(radio(page, "Journal")).toBeChecked();
  await title(page).fill("  A Journal Piece  ");
  await create(page).click();
  await expect(page).toHaveURL(/\/_workbench\/edit\/\?file=src%2Fcontent%2Fwork%2Fcivicgrid-500\.md$/);
  expect(sent).toEqual([{ collection: "journal", id: "a-journal-piece", changes: { title: "A Journal Piece" } }]);
});

test("a second press while creating sends nothing more", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  const sent = await answerCreate(page, async () => {
    await held;
    return { status: 400, body: { error: "Refused by the test." } };
  });
  await title(page).fill("Pressed twice");
  await create(page).click();
  await expect(create(page)).toBeDisabled();
  await expect(page.locator("#wb-new")).toHaveAttribute("aria-busy", "true");
  await expect(page.locator("#wb-message")).toHaveText("Creating…");
  // Enter in a field submits the form too; the button being disabled doesn't stop that.
  await title(page).press("Enter");
  await page.locator("#wb-new").evaluate((f: HTMLFormElement) => f.requestSubmit());
  release();
  await expect(page.locator("#wb-message")).toContainText("Refused by the test.");
  expect(sent).toHaveLength(1);
  await expect(create(page)).toBeEnabled();
  await expect(page.locator("#wb-new")).not.toHaveAttribute("aria-busy");
});

test("the endpoint's refusal keeps everything typed, and a taken slug is shown on the slug field", async ({ page }) => {
  // A real request: civicgrid-500 exists in Work, so the endpoint refuses it
  // and writes nothing.
  await title(page).fill("Another CivicGrid");
  await slug(page).fill("civicgrid-500");
  await create(page).click();
  await expect(page.locator("#wb-message")).toContainText("The draft wasn't created.");
  await expect(page.locator("#wb-message")).toContainText("already exists");
  await expect(slug(page)).toBeFocused();
  await expect(slug(page)).toHaveAttribute("aria-invalid", "true");
  await expect(slug(page)).toHaveAccessibleDescription(/already exists in this collection/);
  await expect(title(page)).toHaveValue("Another CivicGrid");
  await expect(slug(page)).toHaveValue("civicgrid-500");
  await expect(radio(page, "Work")).toBeChecked();
  await expect(create(page)).toBeEnabled();
  // Changing the slug clears the refusal's mark.
  await slug(page).fill("civicgrid-500-notes");
  await expect(slug(page)).not.toHaveAttribute("aria-invalid");
});

test("any other refusal keeps everything typed and says why", async ({ page }) => {
  await answerCreate(page, () => ({ status: 500, body: { error: "Something went wrong in the test." } }));
  await radio(page, "Laboratory").check();
  await title(page).fill("Kept title");
  await slug(page).fill("kept-slug");
  await create(page).click();
  await expect(page.locator("#wb-message")).toContainText("The draft wasn't created. Something went wrong in the test.");
  await expect(title(page)).toHaveValue("Kept title");
  await expect(slug(page)).toHaveValue("kept-slug");
  await expect(radio(page, "Laboratory")).toBeChecked();
});

test("no answer at all doesn't claim the entry was or wasn't created, and keeps everything typed", async ({ page }) => {
  await page.route("**/_workbench/api/new", (route) => route.abort("connectionrefused"));
  await title(page).fill("Unanswered");
  await create(page).click();
  const message = page.locator("#wb-message");
  await expect(message).toContainText("The workbench didn't answer");
  await expect(message).toContainText("Check the Entry list to see whether the entry was created.");
  await expect(message).not.toContainText("wasn't created");
  await expect(message).not.toContainText("Created.");
  await expect(title(page)).toHaveValue("Unanswered");
  await expect(slug(page)).toHaveValue("unanswered");
  await expect(create(page)).toBeEnabled();
});

for (const width of [390, 1440]) {
  test(`at ${width}px: the cards fit, nothing scrolls sideways, and errors have no accessibility violations`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/_workbench/new/");
    const boxes = await page.locator(".wb-card").evaluateAll((cards) => cards.map((c) => c.getBoundingClientRect().left));
    const columns = new Set(boxes.map(Math.round)).size;
    expect(columns, "cards side by side").toBe(width < 640 ? 1 : 2);
    // Each card is the whole target for its radio, and at least 44px tall.
    for (const box of await page.locator(".wb-card").evaluateAll((cards) => cards.map((c) => c.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(44);
    await title(page).fill("A title long enough to make a long slug that wraps in the address box at phone width");
    await slug(page).fill("Bad Slug!");
    // Straight from a bad slug to Create: the slug's error mustn't appear as
    // the field loses focus and push the button away mid-click (it once did,
    // and the click missed).
    await create(page).click();
    await expect(slug(page)).toBeFocused();
    expect(await axe(page)).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "no sideways scrolling").toBeLessThanOrEqual(0);
  });
}
