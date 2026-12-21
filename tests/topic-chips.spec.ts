// Topic chips (Phase 4 step P4-4; decisions 0022, Q5 and U1–U4).
// On the design-system pages every topic chip takes its label and colour
// from the controlled topic list, src/content/topics.yaml.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

interface Topic { id: string; label: string; destination?: string }

/** Reads topics.yaml. The file is a flat list of id, label and optional destination. */
function readTopics(): Topic[] {
  const text = readFileSync(new URL("../src/content/topics.yaml", import.meta.url), "utf8");
  const topics: Topic[] = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^(-\s+|\s+)(id|label|destination):\s*(.+?)\s*$/);
    if (!m) continue;
    const [, lead, key, value] = m;
    if (lead.startsWith("-")) topics.push({ id: "", label: "" });
    topics[topics.length - 1][key as keyof Topic] = value;
  }
  return topics;
}

const topics = readTopics();
const byId = new Map(topics.map((t) => [t.id, t]));

/** The background colour a probe element gets from a CSS colour value, in this page. */
async function resolvedColour(page: Page, value: string): Promise<string> {
  return page.evaluate((v) => {
    const probe = document.createElement("span");
    probe.style.background = v;
    document.body.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  }, value);
}

async function expectChipsMatchList(page: Page) {
  const chips = page.locator("[data-topic]");
  const count = await chips.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const chip = chips.nth(i);
    const id = (await chip.getAttribute("data-topic"))!;
    const topic = byId.get(id);
    expect(topic, `topic "${id}" is in topics.yaml`).toBeDefined();
    await expect(chip).toHaveText(topic!.label);
    const expected = await resolvedColour(page, topic!.destination ? `var(--dest-${topic!.destination})` : "var(--color-yellow)");
    expect(await chip.evaluate((el) => getComputedStyle(el).backgroundColor), `colour of "${id}"`).toBe(expected);
  }
}

test("topics.yaml is read as twelve topics", () => {
  expect(topics).toHaveLength(12);
  expect(topics.every((t) => t.id && t.label)).toBe(true);
});

test("U4: the gallery's Topics section lists every topic, in list order", async ({ page }) => {
  await page.goto("/design-system/");
  const section = page.locator('section[aria-labelledby="chips"]');
  const ids = await section.locator("[data-topic]").evaluateAll((els) => els.map((el) => el.getAttribute("data-topic")));
  expect(ids).toEqual(topics.map((t) => t.id));
});

test("U1: the gallery's topic chips take label and colour from topics.yaml", async ({ page }) => {
  await page.goto("/design-system/");
  await expectChipsMatchList(page);
});

test("U1–U2: the homepage composition's topic chips take label and colour from topics.yaml", async ({ page }) => {
  await page.goto("/design-system/homepage/");
  const ids = await page.locator("[data-topic]").evaluateAll((els) => els.map((el) => el.getAttribute("data-topic")));
  expect(ids).toEqual([
    "structured-authoring",
    "ai-adoption-and-governance",
    "technical-documentation",
    "public-policy-and-technology",
    "quire",
  ]);
  await expectChipsMatchList(page);
});

test("U2: DITA is no longer shown as a topic", async ({ page }) => {
  await page.goto("/design-system/homepage/");
  await expect(page.locator(".chip--topic", { hasText: /^DITA$/ })).toHaveCount(0);
});
