// Tests for the check-everything module and `pnpm content:check` (Phase 5
// step P5-3a; workbench requirements R2 and R13–R16). Each test copies
// src/content/ to a temporary folder, plants a problem, and checks that the
// checker reports it, with the file, field and line, in one pass.
import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkAll } from "../src/lib/content/check-all.mjs";

type Problem = { severity: "error" | "warning"; file: string; entry?: string; field?: string; line?: number; message: string };

const roots: string[] = [];

/** A copy of the site's content, with `files` written over it. */
function contentWith(files: Record<string, string> = {}): string {
  const root = mkdtempSync(join(tmpdir(), "content-check-"));
  roots.push(root);
  cpSync("src/content", join(root, "src/content"), { recursive: true });
  if (existsSync("src/assets")) cpSync("src/assets", join(root, "src/assets"), { recursive: true });
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

test.afterAll(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

const errorsIn = (problems: Problem[]) => problems.filter((p) => p.severity === "error");

// The four T4 entries as P5-1a first prepared them, placeholders and all.
// The build needed six runs to report everything in these (friction log C1).
const preparedEntries = {
  "src/content/work/civicgrid-500.md": `---
title: CivicGrid 500 Documentation System
summary: DITA-based technical documentation prototype.
kind: case-study
date: "2026-09-23"
topics: [structured-authoring, technical-documentation]
role: "<<What you did, in one sentence>>"
linkTo: /civicgrid/
---
`,
  "src/content/work/thermal-battery-docs.md": `---
title: Thermal Battery Assembly Docs
summary: Operator-friendly work instructions.
kind: artifact
date: "<<YYYY-MM-DD, in quotes>>"
topics: [technical-documentation]
linkTo: /projects/thermal-battery-docs/
---
`,
  "src/content/lab/wireframe-globe.md": `---
title: Wireframe Globe
summary: "<<One or two sentences, up to 240 characters>>"
date: "<<YYYY-MM-DD, in quotes>>"
topics: ["<<topic-id from src/content/topics.yaml>>"]
status: dormant
works:
  - "<<Something that works today>>"
planned:
  - "<<Something planned but not built>>"
limitations:
  - "<<A known limitation>>"
---

<<The body: what the experiment is, what you're testing and what you've learned. Start any headings at ##.>>
`,
  "src/content/media.yaml": `- id: civicgrid-system-diagram
  kind: diagram
  file: "../assets/civicgrid/civicgrid-system-diagram.png"
  creator: "<<Who made it>>"
  ownWork: "<<true or false>>"
  aiGenerated: "<<false: confirm it isn't AI-generated>>"
  textEquivalent: "<<The parts and how they connect>>"
`,
};

/** The prepared entries, with the diagram's image file present, as it was in P5-1a. */
function preparedRoot(): string {
  const root = contentWith(preparedEntries);
  mkdirSync(join(root, "src/assets/civicgrid"), { recursive: true });
  writeFileSync(join(root, "src/assets/civicgrid/civicgrid-system-diagram.png"), "");
  return root;
}

test.describe("checkAll", () => {
  test("the site's content passes", async () => {
    expect(errorsIn(await checkAll(process.cwd()))).toEqual([]);
  });

  test("reports every problem in every entry in one pass (R2; C1, C4)", async () => {
    const errors = errorsIn(await checkAll(preparedRoot()));

    const byFile = (file: string) => errors.filter((e) => e.file === file).map((e) => e.field ?? "body");
    expect(byFile("src/content/work/civicgrid-500.md")).toEqual(["role"]);
    expect(byFile("src/content/work/thermal-battery-docs.md")).toEqual(["date"]);
    // Field problems and the body problem together, in one run.
    expect(byFile("src/content/lab/wireframe-globe.md")).toEqual(["summary", "date", "topics.0", "works.0", "planned.0", "limitations.0", "body"]);
    expect(byFile("src/content/media.yaml")).toEqual(["creator", "ownWork", "aiGenerated", "textEquivalent"]);
    expect(errors).toHaveLength(13);
  });

  test("names the field, says it is a placeholder, and gives the line (R14; C2, C3)", async () => {
    const root = preparedRoot();
    const errors = errorsIn(await checkAll(root));
    const date = errors.find((e) => e.file.endsWith("thermal-battery-docs.md"));
    expect(date).toMatchObject({ field: "date", line: 5 });
    expect(date!.message).toBe("`date` still holds the placeholder <<YYYY-MM-DD, in quotes>>. Replace it with your text");
    const ownWork = errors.find((e) => e.field === "ownWork");
    expect(ownWork).toMatchObject({ line: 5 });
    expect(ownWork!.message).toMatch(/^`ownWork` still holds the placeholder <<true or false>>/);
    for (const error of errors) {
      expect(error.line, `${error.file} ${error.message}`).toBeGreaterThan(0);
      // The line given is the line the problem is on.
      const line = readFileSync(join(root, error.file), "utf8").split("\n")[error.line! - 1];
      const quoted = /<<[^<>]+>>/.exec(error.message)?.[0];
      if (quoted) expect(line).toContain(quoted);
    }
  });

  test("quotes the body as written, so it can be found in the file (R16; C6)", async () => {
    const root = preparedRoot();
    const body = errorsIn(await checkAll(root)).find((e) => e.field === undefined && e.file.endsWith("wireframe-globe.md"))!;
    expect(body.message).toContain("what you're testing and what you've learned");
    expect(body.line).toBe(15);
  });

  test("reports each problem once, with no stack trace (R14, R15; C5, C9)", async () => {
    const errors = errorsIn(await checkAll(preparedRoot()));
    const keys = errors.map((e) => `${e.file}|${e.field}|${e.message}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const error of errors) expect(error.message).not.toMatch(/\n\s+at |node_modules/);
  });
});

test.describe("checkAll: the same rules as the build (R13)", () => {
  const cases: { rule: string; files: Record<string, string>; expected: RegExp }[] = [
    {
      rule: "V9 a repeated topic id",
      files: { "src/content/topics.yaml": readFileSync("src/content/topics.yaml", "utf8") + '\n- id: quire\n  label: "Duplicate QUIRE"\n' },
      expected: /"quire" is used as the id of more than one item/,
    },
    {
      rule: "V9 a file name that isn't a slug",
      files: { "src/content/work/Bad_Name.md": "---\ntitle: T\nsummary: S\nkind: project\ndate: \"2025-01-01\"\ntopics: [quire]\nlinkTo: /x/\n---\n" },
      expected: /file name must be lower-case words/,
    },
    {
      rule: "V4 a topic that doesn't exist",
      files: { "src/content/work/no-topic.md": "---\ntitle: T\nsummary: S\nkind: project\ndate: \"2025-01-01\"\ntopics: [no-such-topic]\nlinkTo: /x/\n---\n" },
      expected: /^topics\.0: There is no "no-such-topic" in topics/,
    },
    {
      rule: "an image file that doesn't exist",
      files: { "src/content/media.yaml": "- id: photo\n  kind: photo\n  file: ../assets/missing.png\n  creator: Dom Caracappa\n  ownWork: true\n  aiGenerated: false\n" },
      expected: /^file: There is no image file at \.\.\/assets\/missing\.png/,
    },
    {
      rule: "A11 a typed bullet",
      files: { "src/content/lab/bullets.md": "---\ntitle: T\nsummary: S\ndate: \"2025-01-01\"\ntopics: [quire]\nstatus: planned\nworks: []\nplanned: [\"P\"]\nlimitations: []\n---\n\n• One\n• Two\n" },
      expected: /starts with "•" as a typed bullet/,
    },
    {
      rule: "V7 a case study without its sections",
      files: { "src/content/work/thin-case.md": "---\ntitle: T\nsummary: S\nkind: case-study\ndate: \"2025-01-01\"\ntopics: [quire]\nrole: R\n---\n\n## Problem\n\nText.\n" },
      expected: /A case study needs the sections/,
    },
    {
      rule: "V8 linkTo with a body",
      files: { "src/content/work/link-and-body.md": "---\ntitle: T\nsummary: S\nkind: project\ndate: \"2025-01-01\"\ntopics: [quire]\nlinkTo: /x/\n---\n\nA body.\n" },
      expected: /can't also have a body \(V8\)/,
    },
    {
      rule: "front matter that isn't valid YAML",
      files: { "src/content/work/broken.md": "---\ntitle: [unclosed\n---\n" },
      expected: /front matter isn't valid YAML/,
    },
  ];

  for (const { rule, files, expected } of cases) {
    test(rule, async () => {
      const messages = errorsIn(await checkAll(contentWith(files))).map((e) => e.message);
      expect(messages.some((m) => expected.test(m)), messages.join("\n")).toBe(true);
    });
  }
});

test.describe("pnpm content:check", () => {
  const run = (cwd: string) => {
    try {
      return { code: 0, out: execFileSync("node", ["--experimental-strip-types", "--disable-warning=ExperimentalWarning", join(process.cwd(), "scripts/content-check.mjs")], { cwd, encoding: "utf8" }) };
    } catch (error) {
      const e = error as { status: number; stdout: string };
      return { code: e.status, out: e.stdout };
    }
  };

  test("passes on the site's content", () => {
    const { code, out } = run(process.cwd());
    expect(code).toBe(0);
    expect(out).toMatch(/✓ 0 errors/);
  });

  test("lists every problem and fails when there are errors", () => {
    const { code, out } = run(preparedRoot());
    expect(code).toBe(1);
    expect(out).toMatch(/✗ 13 errors/);
    expect(out).toContain("src/content/work/thermal-battery-docs.md\n  line 5  `date` still holds the placeholder");
  });
});

test.describe("checkAll: drafts (H4)", () => {
  const asDrafts = Object.fromEntries(
    Object.entries(preparedEntries).map(([path, text]) => [
      path,
      path.endsWith(".yaml") ? text.replace("  kind: diagram\n", "  kind: diagram\n  draft: true\n") : text.replace(/\n---\n/, "\ndraft: true\n---\n"),
    ]),
  );

  test("a draft's unfinished fields are warnings, at their lines, and nothing fails", async () => {
    const root = contentWith(asDrafts);
    mkdirSync(join(root, "src/assets/civicgrid"), { recursive: true });
    writeFileSync(join(root, "src/assets/civicgrid/civicgrid-system-diagram.png"), "");
    const problems = await checkAll(root);
    expect(errorsIn(problems)).toEqual([]);
    const warnings = problems.filter((p) => p.severity === "warning" && !/a draft, so/.test(p.message));
    expect(warnings).toHaveLength(13);
    for (const warning of warnings) expect(warning.line).toBeGreaterThan(0);
  });

  test("a published entry can't use a draft media item; a draft entry can, with a warning (R12)", async () => {
    const media = "- id: sketch\n  kind: photo\n  draft: true\n  file: ../assets/sketch.png\n  creator: Dom Caracappa\n  ownWork: true\n  aiGenerated: false\n";
    const entry = (draft: boolean) =>
      `---\ntitle: T\nsummary: S\nkind: project\ndate: "2025-01-01"\ntopics: [quire]\ndraft: ${draft}\ncover:\n  purpose: decorative\n  media: sketch\n---\n\nBody.\n`;
    const root = contentWith({ "src/content/media.yaml": media, "src/content/work/published.md": entry(false), "src/content/work/still-draft.md": entry(true) });
    mkdirSync(join(root, "src/assets"), { recursive: true });
    writeFileSync(join(root, "src/assets/sketch.png"), "");
    const problems = await checkAll(root);
    const about = (file: string) => problems.filter((p) => p.file.endsWith(file) && /is a draft/.test(p.message));
    expect(about("published.md").map((p) => p.severity)).toEqual(["error"]);
    expect(about("still-draft.md").map((p) => p.severity)).toEqual(["warning"]);
  });

  test("a draft still fails on a real mistake", async () => {
    const root = contentWith({ "src/content/work/draft-mistake.md": "---\ntitle: T\nsummary: S\nkind: blog\ndate: \"2025-01-01\"\ntopics: [quire]\ndraft: true\nlinkTo: /x/\n---\n" });
    const errors = errorsIn(await checkAll(root));
    expect(errors.map((e) => e.field)).toEqual(["kind"]);
  });
});
