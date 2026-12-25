// Tests for the workbench's field writer and local endpoint (Phase 5 step
// P5-4a; architecture H5 and H6; requirements R7, R8, R26, R27). No browser
// needed: the endpoint is called as the dev server would call it, on a
// temporary copy of the project's content.
import { test, expect } from "@playwright/test";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { Readable } from "node:stream";
import { editEntry, newEntry, readEntry } from "../src/workbench/write.mjs";
import { createApi, hashOf, isLoopback, localPagesOnly } from "../src/workbench/api.mjs";
import { addMedia } from "../src/workbench/media.mjs";

const fromAstro = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const yaml = fromAstro("js-yaml");

const MARKDOWN = ["work", "lab", "journal", "practice"];
const entryFiles = MARKDOWN.flatMap((c) =>
  existsSync(`src/content/${c}`) ? readdirSync(`src/content/${c}`).filter((n) => n.endsWith(".md")).map((n) => `src/content/${c}/${n}`) : [],
);
const templateFiles = MARKDOWN.map((c) => `Claude/templates/content/${c}.md`);
const frontmatterOf = (text: string) => yaml.load(/^---\n([\s\S]*?)\n---/.exec(text)![1]);

test.describe("field writer: keeps files as they are (R8)", () => {
  for (const file of [...entryFiles, ...templateFiles]) {
    test(`${file}: saving every field unchanged gives the same bytes`, () => {
      const text = readFileSync(file, "utf8");
      const { data, body } = readEntry(text);
      expect(editEntry(text, data, { body })).toBe(text);
    });
  }

  test("changing one field changes only its line", () => {
    const text = readFileSync("src/content/work/civicgrid-500.md", "utf8");
    const after = editEntry(text, { role: "Wrote the operator and installer guides." });
    const [a, b] = [text.split("\n"), after.split("\n")];
    expect(b.length).toBe(a.length);
    const changed = a.map((line, i) => (line === b[i] ? -1 : i)).filter((i) => i >= 0);
    expect(changed).toEqual([a.findIndex((l) => l.startsWith("role:"))]);
    expect((frontmatterOf(after) as Record<string, unknown>).role).toBe("Wrote the operator and installer guides.");
  });

  test("a list keeps its style: one line stays one line, one item per line stays so", () => {
    const work = readFileSync("src/content/work/civicgrid-500.md", "utf8");
    expect(editEntry(work, { tools: ["DITA", "Oxygen XML Editor", "Git"] })).toContain("tools: [DITA, Oxygen XML Editor, Git]\n");
    const lab = readFileSync("src/content/lab/wireframe-globe.md", "utf8");
    const after = editEntry(lab, { works: ["Rotates", "Pauses: on request"] });
    expect(after).toContain('works:\n  - Rotates\n  - "Pauses: on request"\n');
    expect(after).toContain('planned:\n  - "<<Something planned but not built>>"');
  });

  test("values are written so YAML reads them back exactly", () => {
    const text = readFileSync("src/content/work/civicgrid-500.md", "utf8");
    const values = {
      title: "Docs: a case study",
      summary: "yes",
      role: "Line # not a comment",
      date: "2026-12-22",
      kind: "case-study",
      draft: false,
      tools: ["no", "3.14", "a, b"],
    };
    const after = editEntry(text, values);
    expect(after).toContain('date: "2026-12-22"\n');
    expect(after).toContain("draft: false\n");
    expect(frontmatterOf(after)).toMatchObject(values);
  });

  test("a new field goes after the last one; removing an optional field takes its lines", () => {
    const text = readFileSync("src/content/work/fastapi-docs-example.md", "utf8");
    const added = editEntry(text, { updated: "2026-12-23" });
    expect((frontmatterOf(added) as Record<string, unknown>).updated).toBe("2026-12-23");
    expect(editEntry(added, { updated: undefined })).toBe(text);
  });

  test("the body can be replaced; the front matter is unchanged", () => {
    const text = readFileSync("src/content/lab/wireframe-globe.md", "utf8");
    const after = editEntry(text, {}, { body: "\nA new body.\n" });
    expect(after.endsWith("---\n\nA new body.\n")).toBe(true);
    expect(after.slice(0, text.indexOf("\n---\n") + 5)).toBe(text.slice(0, text.indexOf("\n---\n") + 5));
  });

  test("nested fields are refused, with the line to edit by hand", () => {
    const text = readFileSync("src/content/work/civicgrid-500.md", "utf8");
    const line = text.split("\n").findIndex((l) => l.startsWith("artifacts:")) + 1;
    expect(() => editEntry(text, { artifacts: [] })).toThrow(`Edit it by hand at line ${line}`);
  });

  test("a field with a comment in it is refused, so the comment isn't lost", () => {
    const text = "---\ntitle: A # keep this note\nworks:\n  # why\n  - one\n---\n";
    expect(() => editEntry(text, { title: "B" })).toThrow("has a comment in it");
    expect(() => editEntry(text, { works: ["two"] })).toThrow("has a comment in it");
  });

  for (const collection of MARKDOWN) {
    test(`a new ${collection} entry starts from its template, as a draft (R27)`, () => {
      const template = readFileSync(`Claude/templates/content/${collection}.md`, "utf8");
      const text = newEntry(process.cwd(), collection, { title: "A new entry" });
      const data = frontmatterOf(text) as Record<string, unknown>;
      expect(data.title).toBe("A new entry");
      expect(data.draft).toBe(true);
      // Everything but the title line is the template's own text.
      const differs = template.split("\n").filter((line, i) => line !== text.split("\n")[i]);
      expect(differs.every((line) => line.startsWith("title:"))).toBe(true);
    });
  }
});

// ── The endpoint ─────────────────────────────────────────────────────────
const roots: string[] = [];
test.afterAll(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

/** A temporary project: content, assets, templates, and a file outside the writable folders. */
function project(): string {
  const root = mkdtempSync(join(tmpdir(), "workbench-api-"));
  roots.push(root);
  cpSync("src/content", join(root, "src/content"), { recursive: true });
  cpSync("src/assets", join(root, "src/assets"), { recursive: true });
  cpSync("Claude/templates", join(root, "Claude/templates"), { recursive: true });
  writeFileSync(join(root, "package.json"), "{}\n");
  return root;
}

/** Every file's hash, to show what a request changed. */
function snapshot(root: string): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else out[relative(root, path)] = createHash("sha256").update(readFileSync(path)).digest("hex");
    }
  };
  walk(root);
  return out;
}

const TOKEN = "test-token";
type Reply = { status: number; data: { error?: string; [key: string]: unknown } };

/** Calls the endpoint as the dev server would. */
async function call(root: string, action: string, body: unknown, headers: Record<string, string | undefined> = {}, method = "POST", remoteAddress: string | null = "127.0.0.1"): Promise<Reply> {
  const api = createApi({ root, token: TOKEN });
  const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]), {
    method,
    // null stands for a connection with no address (a default parameter would replace undefined).
    socket: { remoteAddress: remoteAddress ?? undefined },
    url: `/_workbench/api/${action}`,
    headers: { host: "localhost:4321", origin: "http://localhost:4321", "content-type": "application/json", "x-workbench-token": TOKEN, ...headers },
  });
  return new Promise((done) => {
    const res = {
      statusCode: 200,
      setHeader() {},
      end(text: string) {
        done({ status: res.statusCode, data: JSON.parse(text) });
      },
    };
    api(req, res, () => done({ status: 0, data: { error: "passed on" } }));
  });
}

test.describe("endpoint: only the workbench's own page (H6)", () => {
  const file = "src/content/work/pi-hole-setup.md";

  test("loads an entry with the right origin and token", async () => {
    const reply = await call(project(), "load", { file });
    expect(reply.status).toBe(200);
    expect((reply.data.fields as Record<string, unknown>).title).toBe("Pi-Hole Setup");
  });

  const refusals: [string, Record<string, string | undefined>, number, string?][] = [
    ["another website's origin", { origin: "http://evil.example" }, 403],
    ["no origin", { origin: undefined }, 403],
    ["a host that isn't localhost", { host: "192.168.1.5:4321", origin: "http://192.168.1.5:4321" }, 403],
    ["no token", { "x-workbench-token": undefined }, 403],
    ["an old token", { "x-workbench-token": "old" }, 403],
    ["a form post", { "content-type": "application/x-www-form-urlencoded" }, 415],
  ];
  for (const [name, headers, status] of refusals) {
    test(`refuses ${name}`, async () => {
      const root = project();
      const before = snapshot(root);
      const reply = await call(root, "save", { file, hash: "", changes: { title: "Changed" } }, headers);
      expect(reply.status).toBe(status);
      expect(snapshot(root)).toEqual(before);
    });
  }

  // Decision 0059: the connection's own address decides, not the headers.
  const addresses: [string, string | null, Record<string, string | undefined>, number][] = [
    ["a network address, with honest headers", "192.168.1.5", { host: "192.168.1.5:4321", origin: "http://192.168.1.5:4321" }, 403],
    ["a network address with forged Host, Origin and the right token", "192.168.1.5", {}, 403],
    ["an IPv6 network address with forged headers", "fe80::1", {}, 403],
    ["a mapped network address with forged headers", "::ffff:192.168.1.5", {}, 403],
    ["a connection with no address", null, {}, 403],
  ];
  for (const [name, address, headers, status] of addresses) {
    test(`refuses ${name}`, async () => {
      const root = project();
      const before = snapshot(root);
      const reply = await call(root, "save", { file, hash: "", changes: { title: "Changed" } }, headers, "POST", address);
      expect(reply.status).toBe(status);
      expect(reply.data.error).toContain("from this computer");
      expect(snapshot(root)).toEqual(before);
    });
  }
  for (const address of ["127.0.0.1", "127.0.0.2", "::1", "::ffff:127.0.0.1"]) {
    test(`accepts this computer as ${address}`, async () => {
      expect((await call(project(), "load", { file }, {}, "POST", address)).status).toBe(200);
    });
  }

  test("isLoopback accepts only loopback addresses", () => {
    for (const a of ["127.0.0.1", "127.255.0.9", "::1", "::ffff:127.0.0.1"]) expect(isLoopback(a), a).toBe(true);
    for (const a of ["192.168.1.5", "10.0.0.1", "0.0.0.0", "::", "fe80::1", "::ffff:10.0.0.1", "127.0.0.1.example", "", undefined]) expect(isLoopback(a), String(a)).toBe(false);
  });

  test("the workbench's pages answer only this computer", () => {
    const visit = (url: string, remoteAddress: string | undefined) => {
      const res = { statusCode: 200, body: "", setHeader() {}, end(text: string) { res.body = text; } };
      let passed = false;
      localPagesOnly({ url, socket: { remoteAddress } }, res, () => (passed = true));
      return { passed, status: res.statusCode, body: res.body };
    };
    expect(visit("/_workbench/edit/?file=x", "127.0.0.1").passed).toBe(true);
    expect(visit("/_workbench", "::1").passed).toBe(true);
    const refused = visit("/_workbench/edit/?file=x", "192.168.1.5");
    expect(refused.passed).toBe(false);
    expect(refused.status).toBe(403);
    expect(refused.body).toContain("only on the computer running the dev server");
    expect(visit("/_workbench", undefined).passed).toBe(false);
    // The site's own pages stay available to a phone when the dev server runs with --host.
    expect(visit("/work/", "192.168.1.5").passed).toBe(true);
    expect(visit("/_workbenchy/", "192.168.1.5").passed).toBe(true);
  });

  test("refuses GET", async () => {
    expect((await call(project(), "load", { file }, {}, "GET")).status).toBe(405);
  });

  test("passes other addresses on to the site", async () => {
    const api = createApi({ root: project(), token: TOKEN });
    let passed = false;
    api({ url: "/work/" }, {}, () => (passed = true));
    expect(passed).toBe(true);
  });
});

test.describe("endpoint: writes only where it may (R7)", () => {
  for (const file of ["package.json", "../outside.md", "src/lib/content/schemas.ts", "Claude/templates/content/work.md", "src/contentx/a.md", "/etc/hosts"]) {
    test(`refuses ${file}`, async () => {
      const reply = await call(project(), "load", { file });
      expect(reply.status).toBe(403);
      expect(reply.data.error).toContain("only writes inside");
    });
  }

  test("refuses a link inside src/content/ that leads outside", async () => {
    const root = project();
    symlinkSync(join(root, "package.json"), join(root, "src/content/work/link.md"));
    expect((await call(root, "load", { file: "src/content/work/link.md" })).status).toBe(403);
  });

  test("a save changes only the entry's file, and only its changed line", async () => {
    const root = project();
    const file = "src/content/work/civicgrid-500.md";
    const before = snapshot(root);
    const loaded = await call(root, "load", { file });
    const reply = await call(root, "save", { file, hash: loaded.data.hash, changes: { role: "Wrote the guides." } });
    expect(reply.status).toBe(200);
    const after = snapshot(root);
    const changed = Object.keys(after).filter((path) => after[path] !== before[path]);
    expect(changed).toEqual([file]);
    expect(reply.data.hash).toBe(hashOf(readFileSync(join(root, file), "utf8")));
    expect(reply.data.problems).toEqual([]);
  });

  test("a save is refused if the file changed since it was loaded", async () => {
    const root = project();
    const file = "src/content/work/civicgrid-500.md";
    const loaded = await call(root, "load", { file });
    const handEdit = readFileSync(join(root, file), "utf8").replace("draft: true", "draft: true\n# a hand edit");
    writeFileSync(join(root, file), handEdit);
    const reply = await call(root, "save", { file, hash: loaded.data.hash, changes: { role: "Overwrite?" } });
    expect(reply.status).toBe(409);
    expect(readFileSync(join(root, file), "utf8")).toBe(handEdit);
  });

  test("a check reports problems and writes nothing (R13)", async () => {
    const root = project();
    const before = snapshot(root);
    const reply = await call(root, "check", { file: "src/content/work/pi-hole-setup.md", changes: { title: "" } });
    expect(reply.status).toBe(200);
    expect((reply.data.problems as { field?: string }[]).some((p) => p.field === "title")).toBe(true);
    expect(snapshot(root)).toEqual(before);
  });

  test("a new entry is created from its template, as a draft, and nothing else changes", async () => {
    const root = project();
    const before = snapshot(root);
    const reply = await call(root, "new", { collection: "journal", id: "first-note", changes: { title: "First note" } });
    expect(reply.status).toBe(200);
    expect(reply.data.file).toBe("src/content/journal/first-note.md");
    const after = snapshot(root);
    expect(Object.keys(after).filter((path) => after[path] !== before[path])).toEqual(["src/content/journal/first-note.md"]);
    expect((reply.data.problems as { severity: string }[]).every((p) => p.severity === "warning")).toBe(true);
  });

  test("a new entry is refused if its id is taken, or isn't a slug, or its collection is unknown", async () => {
    const root = project();
    expect((await call(root, "new", { collection: "work", id: "pi-hole-setup", changes: {} })).status).toBe(409);
    expect((await call(root, "new", { collection: "work", id: "Bad Id", changes: {} })).status).toBe(400);
    expect((await call(root, "new", { collection: "../../x", id: "a", changes: {} })).status).toBe(403);
    expect((await call(root, "new", { collection: "topics", id: "a", changes: {} })).status).toBe(422);
  });

  test("a request with the wrong kinds of value is refused, and changes nothing", async () => {
    const root = project();
    const file = "src/content/work/pi-hole-setup.md";
    const { hash } = (await call(root, "load", { file })).data;
    const before = snapshot(root);
    const cases: [unknown, string][] = [
      [["a list, not an object"], "The request must be a JSON object."],
      [{ file, hash, changes: "title: X" }, "The changes must be a set of fields."],
      [{ file, hash, changes: {}, body: 5 }, "The body must be text."],
    ];
    for (const [body, error] of cases) {
      const reply = await call(root, "save", body);
      expect(reply.status).toBe(400);
      expect(reply.data.error).toBe(error);
    }
    const reply = await call(root, "new", { collection: 7, id: "a", changes: {} });
    expect(reply.status).toBe(400);
    expect(reply.data.error).toBe("No collection was given.");
    expect(snapshot(root)).toEqual(before);
  });
});

test.describe("endpoint: adding an image writes nothing until every check passes", () => {
  // A valid 1×1 PNG.
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  const complete = { id: "test-photo", kind: "photo", creator: "Dom Caracappa", ownWork: true, aiGenerated: false };
  /** A project with no src/assets/media/ yet, as in a fresh clone before the first image. */
  const withoutMediaFolder = () => {
    const root = project();
    rmSync(join(root, "src/assets/media"), { recursive: true, force: true });
    return root;
  };

  test("addMedia only checks and returns what to write: it touches nothing on disk", () => {
    const root = withoutMediaFolder();
    const before = snapshot(root);
    const result = addMedia(root, complete, "photo.png", png, 8 * 1024 * 1024);
    expect(result.imageFile).toBe("src/assets/media/test-photo.png");
    expect(existsSync(join(root, "src/assets/media"))).toBe(false);
    expect(snapshot(root)).toEqual(before);
  });

  for (const [name, item] of [
    ["an incomplete record", { ...complete, creator: "" }],
    ["an id already in the media list", { ...complete, id: "civicgrid-system-diagram" }],
  ] as [string, Record<string, unknown>][]) {
    test(`refuses ${name}, and changes nothing`, async () => {
      const root = withoutMediaFolder();
      const before = snapshot(root);
      expect((await call(root, "media", { item, fileName: "photo.png", data: png })).status).toBe(422);
      expect(snapshot(root)).toEqual(before);
    });
  }

  test("a complete record creates the folder, the image and its record", async () => {
    const root = withoutMediaFolder();
    const reply = await call(root, "media", { item: complete, fileName: "photo.png", data: png });
    expect(reply.status).toBe(200);
    expect(reply.data.file).toBe("src/assets/media/test-photo.png");
    expect(existsSync(join(root, "src/assets/media/test-photo.png"))).toBe(true);
    expect(readFileSync(join(root, "src/content/media.yaml"), "utf8")).toContain("id: test-photo");
  });
});
