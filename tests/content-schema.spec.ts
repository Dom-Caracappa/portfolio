// Content schemas (Phase 4 step P4-2): valid and invalid sample entries
// against the rules in Claude/references/content-model.md §12. The samples
// live only here, so none of them is ever published. Astro's reference()
// and image() helpers are replaced with plain strings: the real build checks
// that references exist (src/content.config.ts) and that images exist.
import { expect, test } from "@playwright/test";
import { z } from "astro/zod";
import { isSlug, makeSchemas } from "../src/lib/content/schemas";

const schemas = makeSchemas({ reference: () => z.string(), image: () => z.string() });

const base = { title: "Sample", summary: "A sample entry.", date: "2026-12-21", topics: ["docs-as-code"] };
const workBase = { ...base, kind: "project" };
const labBase = { ...base, status: "in-development", works: ["Renders"], planned: [], limitations: ["Desktop only"] };

/** Issues for a value, as "path: message" lines, or [] when it's valid. */
function issues(schema: z.ZodTypeAny, value: unknown): string[] {
  const result = schema.safeParse(value);
  return result.success ? [] : result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
}

const cases: { rule: string; schema: keyof typeof schemas; value: unknown; error?: RegExp }[] = [
  // V1, V2: required fields and lengths
  { rule: "V1 valid work entry", schema: "work", value: workBase },
  { rule: "V1 missing title", schema: "work", value: { ...workBase, title: undefined }, error: /^title:/ },
  { rule: "V1 unknown field", schema: "work", value: { ...workBase, colour: "pink" }, error: /Unrecognized key/ },
  { rule: "V2 title over 120 characters", schema: "work", value: { ...workBase, title: "x".repeat(121) }, error: /^title:/ },
  { rule: "V2 summary over 240 characters", schema: "work", value: { ...workBase, summary: "x".repeat(241) }, error: /^summary:/ },
  { rule: "V1 work needs a topic", schema: "work", value: { ...workBase, topics: [] }, error: /at least one topic/ },
  // V3: dates
  { rule: "V3 unquoted YAML date", schema: "work", value: { ...workBase, date: new Date("2026-12-21") }, error: /in quotes/ },
  { rule: "V3 impossible date", schema: "work", value: { ...workBase, date: "2026-02-30" }, error: /not a real calendar date/ },
  { rule: "V3 wrong date format", schema: "work", value: { ...workBase, date: "21/12/2026" }, error: /YYYY-MM-DD/ },
  { rule: "V3 leap day", schema: "work", value: { ...workBase, date: "2028-02-29" } },
  { rule: "V3 updated before date", schema: "work", value: { ...workBase, updated: "2026-12-20" }, error: /^updated:.*earlier/ },
  // V5: value lists
  { rule: "V5 unknown work kind", schema: "work", value: { ...workBase, kind: "blog" }, error: /^kind:/ },
  { rule: "V5 unknown lab status", schema: "lab", value: { ...labBase, status: "paused" }, error: /^status:/ },
  { rule: "V5 unknown journal format", schema: "journal", value: { ...base, format: "tweet" }, error: /^format:/ },
  // Work rules
  { rule: "Case study needs a role", schema: "work", value: { ...workBase, kind: "case-study" }, error: /^role:/ },
  { rule: "Publication needs a venue", schema: "work", value: { ...workBase, kind: "publication" }, error: /^venue:/ },
  { rule: "linkTo accepts a site path", schema: "work", value: { ...workBase, linkTo: "/civicgrid/" } },
  { rule: "linkTo refuses another scheme", schema: "work", value: { ...workBase, linkTo: "ftp://example.org/" }, error: /^linkTo:/ },
  { rule: "A10 download needs its size", schema: "work", value: { ...workBase, artifacts: [{ label: "SOP", href: "/sop.pdf", format: "PDF" }] }, error: /size/ },
  { rule: "A10 HTML artifact needs no size", schema: "work", value: { ...workBase, artifacts: [{ label: "Operator guide", href: "/civicgrid/operator/", format: "HTML" }] } },
  // V6: Laboratory honesty fields
  { rule: "V6 valid lab entry", schema: "lab", value: labBase },
  { rule: "V6 dormant entry must say what works", schema: "lab", value: { ...labBase, status: "dormant", works: [] }, error: /^works:/ },
  { rule: "V6 complete entry must state limitations", schema: "lab", value: { ...labBase, status: "complete", limitations: [] }, error: /^limitations:/ },
  { rule: "V6 planned entry may leave lists empty", schema: "lab", value: { ...labBase, status: "planned", works: [], limitations: [] } },
  { rule: "V6 lists are required", schema: "lab", value: { ...labBase, planned: undefined }, error: /^planned:/ },
  // V10: image purpose and alt (A1, A2)
  { rule: "V10 informative image with alt", schema: "work", value: { ...workBase, cover: { purpose: "informative", media: "x", alt: "System diagram." } } },
  { rule: "V10 informative image without alt", schema: "work", value: { ...workBase, cover: { purpose: "informative", media: "x" } }, error: /^cover\.alt:/ },
  { rule: "V10 decorative image with alt", schema: "work", value: { ...workBase, cover: { purpose: "decorative", media: "x", alt: "A pattern" } }, error: /Unrecognized key.*alt/ },
  { rule: "V10 decorative image", schema: "work", value: { ...workBase, cover: { purpose: "decorative", media: "x" } } },
  { rule: "V10 purpose is required", schema: "work", value: { ...workBase, cover: { media: "x", alt: "Diagram" } }, error: /^cover\.purpose:/ },
  // V17: language tags (A15)
  { rule: "V17 valid language tag", schema: "journal", value: { ...base, format: "essay", lang: "es-MX" } },
  { rule: "V17 invalid language tag", schema: "journal", value: { ...base, format: "essay", lang: "spanish!" }, error: /^lang:/ },
  // W3: placeholders left from a template (P5-0, audit finding G4)
  { rule: "W3 placeholder in a title", schema: "work", value: { ...workBase, title: "<<Title, up to 120 characters>>" }, error: /^title: `title` still holds the placeholder <<Title, up to 120 characters>>/ },
  { rule: "W3 placeholder in a list item", schema: "work", value: { ...workBase, tools: ["<<A tool>>"] }, error: /^tools\.0:.*placeholder/ },
  { rule: "W3 placeholder in a topic label", schema: "topics", value: { id: "sample", label: "<<As shown on the chip>>" }, error: /^label:.*placeholder/ },
  { rule: "W3 placeholder in a video path", schema: "media", value: { id: "v", kind: "video", file: "/media/<<file-name.mp4>>", creator: "Me", ownWork: true, aiGenerated: false, silent: true, transcript: "Words." }, error: /^file:.*placeholder/ },
  { rule: "W3 angle brackets that aren't a placeholder", schema: "work", value: { ...workBase, summary: "Shifts x << 2 and y >> 3, then compares a << b with b >> a." } },
  // Practice and topics
  { rule: "Practice needs no date or topics", schema: "practice", value: { title: "Area", summary: "An area.", kind: "area", order: 1 } },
  { rule: "Practice order is a whole number", schema: "practice", value: { title: "Area", summary: "An area.", kind: "area", order: 1.5 }, error: /^order:/ },
  { rule: "Topic with a destination", schema: "topics", value: { id: "quire", label: "QUIRE", destination: "lab" } },
  { rule: "Topic with an unknown destination", schema: "topics", value: { id: "quire", label: "QUIRE", destination: "about" }, error: /^destination:/ },
  { rule: "Topic id must be a slug", schema: "topics", value: { id: "Quire Project", label: "QUIRE" }, error: /^id:/ },
];

const image = { id: "civicgrid-diagram", file: "a.png", creator: "Dom Caracappa", ownWork: true, aiGenerated: false };
const video = { id: "talk", kind: "video", file: "/media/talk.mp4", creator: "Dom Caracappa", ownWork: true, aiGenerated: false, transcript: "Transcript." };

cases.push(
  // V11: provenance (Charter §7)
  { rule: "V11 own photo", schema: "media", value: { ...image, kind: "photo" } },
  { rule: "V11 AI-generated refused", schema: "media", value: { ...image, kind: "photo", aiGenerated: true }, error: /aiGenerated/ },
  { rule: "V11 declaration required", schema: "media", value: { ...image, kind: "photo", aiGenerated: undefined }, error: /aiGenerated/ },
  { rule: "V11 others' work needs credit and licence", schema: "media", value: { ...image, kind: "photo", ownWork: false }, error: /credit|licence/ },
  // V12: text equivalents (A3)
  { rule: "V12 diagram needs a text equivalent", schema: "media", value: { ...image, kind: "diagram" }, error: /textEquivalent/ },
  { rule: "V12 diagram with a text equivalent", schema: "media", value: { ...image, kind: "diagram", textEquivalent: "Three parts, connected in a line." } },
  { rule: "V12 photo needs none", schema: "media", value: { ...image, kind: "photo" } },
  // V13: video and audio (A6, A7)
  { rule: "V13 video needs captions and description", schema: "media", value: video, error: /captions|audioDescription/ },
  { rule: "V13 video with captions and description", schema: "media", value: { ...video, captions: "/media/talk.vtt", audioDescription: "visuals-in-audio" } },
  { rule: "V13 silent video needs only a transcript", schema: "media", value: { ...video, silent: true } },
  { rule: "V13 video needs a transcript", schema: "media", value: { ...video, silent: true, transcript: undefined }, error: /^transcript:/ },
  { rule: "V13 audio needs a transcript", schema: "media", value: { ...video, kind: "audio", file: "/media/talk.mp3", transcript: undefined }, error: /^transcript:/ },
);

test.describe("content schemas", () => {
  for (const c of cases) {
    test(c.rule, () => {
      const found = issues(schemas[c.schema], c.value);
      if (c.error) {
        expect(found.length, "expected the entry to be refused").toBeGreaterThan(0);
        expect(found.join("\n")).toMatch(c.error);
      } else {
        expect(found).toEqual([]);
      }
    });
  }

  test("V9 slugs", () => {
    for (const good of ["civicgrid-500", "pi-hole-setup", "a"]) expect(isSlug(good), good).toBe(true);
    for (const bad of ["CivicGrid", "pi_hole", "-start", "end-", "two--hyphens", "x".repeat(61), "has space"]) {
      expect(isSlug(bad), bad).toBe(false);
    }
  });
});

// Drafts (workbench architecture H4, approved by Dom on 2026-12-22). A draft
// may hold placeholders and leave required fields out; every other rule
// still applies; once draft is false, every rule applies in full.
test.describe("drafts (H4)", () => {
  const draftCases: { rule: string; schema: "work" | "lab" | "media"; value: unknown; error?: RegExp }[] = [
    { rule: "a draft may keep placeholders", schema: "work", value: { ...workBase, draft: true, title: "<<Title, up to 120 characters>>", date: "<<YYYY-MM-DD, in quotes>>" } },
    { rule: "a draft may leave required fields out", schema: "work", value: { draft: true, kind: "case-study", topics: ["<<topic-id>>"] } },
    { rule: "a draft lab entry may leave its lists empty", schema: "lab", value: { ...labBase, draft: true, status: "dormant", works: [], limitations: [] } },
    { rule: "a draft media item may keep placeholders, aiGenerated included", schema: "media", value: { ...image, kind: "diagram", draft: true, creator: "<<Who made it>>", ownWork: "<<true or false>>", aiGenerated: "<<false: confirm>>", textEquivalent: "<<Parts>>" } },
    { rule: "a draft still refuses an unknown field", schema: "work", value: { ...workBase, draft: true, colour: "pink" }, error: /Unrecognized key/ },
    { rule: "a draft still refuses a real date that doesn't exist", schema: "work", value: { ...workBase, draft: true, date: "2026-02-30" }, error: /not a real calendar date/ },
    { rule: "a draft still refuses a wrong value that isn't a placeholder", schema: "work", value: { ...workBase, draft: true, kind: "blog" }, error: /^kind:/ },
    { rule: "a draft media item still refuses aiGenerated: true", schema: "media", value: { ...image, kind: "photo", draft: true, aiGenerated: true }, error: /aiGenerated/ },
    { rule: "published, a placeholder fails", schema: "work", value: { ...workBase, draft: false, title: "<<Title>>" }, error: /still holds the placeholder <<Title>>/ },
    { rule: "published, a missing field fails", schema: "work", value: { ...workBase, title: undefined }, error: /^title:/ },
    { rule: "published media, a placeholder fails", schema: "media", value: { ...image, kind: "photo", creator: "<<Who made it>>" }, error: /still holds the placeholder/ },
  ];
  for (const c of draftCases) {
    test(c.rule, () => {
      const found = issues(schemas[c.schema], c.value);
      if (c.error) {
        expect(found.length, "expected the entry to be refused").toBeGreaterThan(0);
        expect(found.join("\n")).toMatch(c.error);
      } else {
        expect(found).toEqual([]);
      }
    });
  }

  test("the strict schemas apply every rule to a draft, for listing what's unfinished", () => {
    expect(issues(schemas.strict.work, { ...workBase, draft: true, title: "<<Title>>" })).not.toEqual([]);
  });
});
