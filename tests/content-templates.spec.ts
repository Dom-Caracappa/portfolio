// Content templates (Phase 4 step P4-5; decisions W2 and W3).
// The templates in Claude/templates/content/ must stay in step with the
// schemas: filled in, each one passes its schema and the Markdown checks;
// copied without editing, each one fails. Fields shown commented out must be
// real fields.
//
// The templates are read with the YAML parser and Markdown processor that
// Astro itself uses, loaded through Astro's own dependencies, so nothing
// extra is installed.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test } from "@playwright/test";
import { z, type ZodTypeAny } from "astro/zod";
import { checkTree } from "../src/lib/content/markdown-checks.mjs";
import { makeSchemas } from "../src/lib/content/schemas";

const fromAstro = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const yaml = fromAstro("js-yaml") as { load: (text: string) => unknown };
const { createMarkdownProcessor } = (await import(fromAstro.resolve("@astrojs/markdown-remark"))) as {
  createMarkdownProcessor: (options: unknown) => Promise<{ render: (body: string) => Promise<unknown> }>;
};

const schemas = makeSchemas({ reference: () => z.string(), image: () => z.string() });
const read = (name: string) => readFileSync(new URL(`../Claude/templates/content/${name}`, import.meta.url), "utf8");

const PLACEHOLDER = /<<[^>]*>>/;

/** Sample values for placeholders, by field name. */
const samples: Record<string, unknown> = {
  date: "2026-12-21",
  updated: "2026-12-22",
  topics: "docs-as-code",
  status: "in-development",
  format: "essay",
  destination: "work",
  id: "sample-id",
  sourceUrl: "https://example.org/",
  captions: "/media/sample.vtt",
};

/** The template's value with every placeholder replaced by a sample. */
function fill(value: unknown, key = "", kind?: string): unknown {
  if (Array.isArray(value)) return value.map((item) => fill(item, key, kind));
  if (value && typeof value === "object") {
    const object = value as Record<string, unknown>;
    const itemKind = typeof object.kind === "string" && !PLACEHOLDER.test(object.kind) ? object.kind : kind;
    return Object.fromEntries(Object.entries(object).map(([k, v]) => [k, fill(v, k, itemKind)]));
  }
  if (typeof value !== "string" || !PLACEHOLDER.test(value)) return value;
  if (key === "kind") return kind;
  if (key === "file") return kind === "video" || kind === "audio" ? "/media/sample.mp4" : "../assets/sample.png";
  return samples[key] ?? "Sample text";
}

function parse(source: string): { frontmatter: Record<string, unknown>; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error("No front matter");
  return { frontmatter: yaml.load(match[1]) as Record<string, unknown>, body: match[2] };
}

function issues(schema: ZodTypeAny, value: unknown): string[] {
  const result = schema.safeParse(value);
  return result.success ? [] : result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
}

/** Every field name a schema knows, at any depth. */
function fieldNames(schema: ZodTypeAny, names = new Set<string>()): Set<string> {
  const def = (schema as { _def: Record<string, any> })._def;
  if (def.shape) {
    for (const [name, inner] of Object.entries(def.shape() as Record<string, ZodTypeAny>)) {
      names.add(name);
      fieldNames(inner, names);
    }
  }
  for (const inner of [def.schema, def.innerType, def.type, def.in, def.out]) {
    if (inner && typeof inner === "object" && "_def" in inner) fieldNames(inner, names);
  }
  for (const option of def.options ?? []) fieldNames(option, names);
  return names;
}

const knownFields = new Set<string>();
for (const schema of [...Object.values(schemas.strict), schemas.imageUse]) fieldNames(schema as ZodTypeAny, knownFields);

/** Field names in lines that are commented out, such as "# venue: …" or "#   - label: …". */
function commentedFields(source: string): string[] {
  return [...source.matchAll(/^\s*#\s*(?:-\s+)?([A-Za-z]+):/gm)].map((m) => m[1]);
}

/** The Markdown tree Astro produces for a body. */
async function treeOf(body: string): Promise<unknown> {
  let tree: unknown;
  const capture = () => (t: unknown) => {
    tree = t;
  };
  const processor = await createMarkdownProcessor({ remarkPlugins: [capture], syntaxHighlight: false });
  await processor.render(body);
  return tree;
}

const markdownTemplates = [
  { file: "work-case-study.md", collection: "work", schema: "work", kinds: ["case-study"] },
  { file: "work.md", collection: "work", schema: "work", kinds: ["project", "research", "artifact"] },
  { file: "lab.md", collection: "lab", schema: "lab", kinds: [undefined] },
  { file: "journal.md", collection: "journal", schema: "journal", kinds: [undefined] },
  { file: "practice.md", collection: "practice", schema: "practice", kinds: ["area", "discipline", "philosophy"] },
] as const;

for (const template of markdownTemplates) {
  test.describe(`template ${template.file}`, () => {
    const source = read(template.file);
    const { frontmatter, body } = parse(source);
    const schema = schemas[template.schema];

    for (const kind of template.kinds) {
      test(`filled in${kind ? ` as ${kind}` : ""} and published, it passes the schema and the Markdown checks`, async () => {
        const filled = { ...(fill(frontmatter, "", kind) as Record<string, unknown>), draft: false };
        expect(issues(schema, filled)).toEqual([]);
        const tree = await treeOf(body.replace(new RegExp(PLACEHOLDER, "g"), "Sample text."));
        expect(checkTree(tree, { collection: template.collection, frontmatter: filled })).toEqual({ errors: [], warnings: [] });
      });
    }

    test("it starts as a draft (H4)", () => {
      expect(frontmatter.draft).toBe(true);
    });

    test("copied without editing, it passes as a draft, so it can be merged without breaking the build (H4, C14)", () => {
      expect(issues(schema, frontmatter)).toEqual([]);
    });

    test("copied without editing and set to draft: false, it fails", () => {
      expect(issues(schema, { ...frontmatter, draft: false })).not.toEqual([]);
    });

    test("its unedited body fails the placeholder check once published (P5-0, G4), and warns in a draft (H4)", async () => {
      const tree = await treeOf(body);
      const published = checkTree(tree, { collection: template.collection, frontmatter: { draft: false } });
      expect(published.errors.some((e) => /\(W3\)/.test(e))).toBe(true);
      const draft = checkTree(tree, { collection: template.collection, frontmatter: { draft: true } });
      expect(draft.errors.some((e) => /\(W3\)/.test(e))).toBe(false);
      expect(draft.warnings.some((e) => /\(W3\)/.test(e))).toBe(true);
    });

    test("every field shown commented out is a real field", () => {
      const unknown = commentedFields(source).filter((name) => !knownFields.has(name));
      expect(unknown).toEqual([]);
    });
  });
}

for (const template of [{ file: "topic.yaml", schema: "topics" }, { file: "media.yaml", schema: "media" }] as const) {
  test.describe(`template ${template.file}`, () => {
    const source = read(template.file);
    const items = yaml.load(source) as Record<string, unknown>[];
    const schema = schemas[template.schema];

    test("filled in, every item passes the schema", () => {
      for (const item of items) expect(issues(schema, { ...(fill(item) as Record<string, unknown>), ...(template.schema === "media" ? { draft: false } : {}) }), String(item.id)).toEqual([]);
    });

    test("copied without editing and not a draft, every item fails", () => {
      for (const item of items) expect(issues(schema, { ...item, ...(template.schema === "media" ? { draft: false } : {}) }), String(item.id)).not.toEqual([]);
    });

    if (template.schema === "media") {
      test("every media item starts as a draft, and passes as one (H4)", () => {
        for (const item of items) {
          expect(item.draft, String(item.id)).toBe(true);
          expect(issues(schema, item), String(item.id)).toEqual([]);
        }
      });
    }

    test("every field shown commented out is a real field", () => {
      expect(commentedFields(source).filter((name) => !knownFields.has(name))).toEqual([]);
    });
  });
}

test("the case-study template's sections are the six the checks require", () => {
  const headings = [...read("work-case-study.md").matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  expect(headings).toEqual(["Problem", "My role", "Approach", "Work performed", "Artifact", "Outcomes"]);
});
