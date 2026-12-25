// @ts-check
// Check every content entry at once (Phase 5 step P5-3a; workbench
// architecture §5.2, requirements R2 and R13–R16).
//
// The build stops at the first entry whose fields fail, and only checks
// bodies once every entry's fields pass (friction log C1, C4). This module
// reads every file in src/content/ and applies the same rules as the build
// in one pass: the schemas (src/lib/content/schemas.ts), that references and
// images exist, unique YAML ids (ids.ts), file names as slugs, and the
// Markdown checks (markdown-checks.mjs). It returns every problem with its
// file, field and line, so `pnpm content:check` and, later, the workbench
// can show them all together.
//
// It needs nothing beyond what Astro already installs: js-yaml and
// @astrojs/markdown-remark, the parsers Astro itself uses. It runs under
// Node with type stripping (for schemas.ts), under Vite and in the tests.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, resolve } from "node:path";
import { z } from "astro/zod";
import { duplicateIds, yamlDraftIds, yamlItemIds } from "./ids.ts";
import { ENTRY_COLLECTIONS } from "./collections.mjs";
import { checkTree, PLACEHOLDER } from "./markdown-checks.mjs";
import { isDraft, isSlug, isUnfinished, makeSchemas, SLUG_MAX } from "./schemas.ts";

const fromAstro = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const yaml = fromAstro("js-yaml");
const { createMarkdownProcessor } = await import(fromAstro.resolve("@astrojs/markdown-remark"));

/** Collections that are folders of Markdown files (collections.mjs). */
export const MARKDOWN_COLLECTIONS = ENTRY_COLLECTIONS;
/** Collections stored as one YAML list each. Kept in step with src/content.config.ts. */
export const DATA_COLLECTIONS = { topics: "topics.yaml", media: "media.yaml" };
/**
 * The names of DATA_COLLECTIONS, typed so each can pick its schema.
 * @type {(keyof typeof DATA_COLLECTIONS)[]}
 */
const DATA_NAMES = ["topics", "media"];

/** @typedef {import("./markdown-checks.mjs").MdNode} MdNode */
/** @typedef {import("./collections.mjs").EntryCollection} EntryCollection */
/** @typedef {import("astro/zod").ZodIssue} ZodIssue */
/** @typedef {Record<string, Set<string>>} Ids the ids in each collection, and draftMedia: the draft media items */
/** @typedef {{ render: (body: string) => Promise<unknown> }} MarkdownProcessor Astro's Markdown processor */

/**
 * @typedef {object} Problem
 * @property {"error" | "warning"} severity
 * @property {string} file    path from the project root, such as src/content/work/civicgrid-500.md
 * @property {string} [entry] the entry's id
 * @property {string} [field] the field, such as "title" or "works.0"
 * @property {number} [line]  1-based line in the file, where it is known
 * @property {string} message what is wrong and what to do, in plain words
 */

/** Split a Markdown file into its front matter and body, as the tests do. @param {string} source */
function splitFrontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) return { frontmatterText: "", body: source, bodyLine: 1, hasFrontmatter: false };
  const bodyLine = match[1].split("\n").length + 3;
  return { frontmatterText: match[1], body: match[2], bodyLine, hasFrontmatter: true };
}

/**
 * The 1-based line of a front-matter field, counting from `offset`. For an
 * item of a list written one item per line ("works:" then "  - …"), the
 * item's own line.
 * @param {string} text the front matter
 * @param {(string | number)[]} path the field's path, as a schema issue gives it
 * @param {number} offset the line the front matter starts on
 * @returns {number | undefined}
 */
function fieldLine(text, path, offset) {
  const [key, index] = path;
  if (typeof key !== "string") return undefined;
  const lines = text.split("\n");
  const at = lines.findIndex((line) => line.startsWith(`${key}:`));
  if (at === -1) return undefined;
  if (typeof index === "number") {
    let item = -1;
    for (let i = at + 1; i < lines.length && !/^\S/.test(lines[i]); i++) {
      if (/^\s+-\s/.test(lines[i]) && ++item === index) return i + offset;
    }
  }
  return at + offset;
}

/** The 1-based line of the YAML list item whose id is `id`. @param {string} text @param {string} id */
function itemLine(text, id) {
  const lines = text.split("\n");
  const pattern = new RegExp(`^-\\s+id:\\s*["']?${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']?\\s*(#.*)?$`);
  const at = lines.findIndex((line) => pattern.test(line));
  return at === -1 ? undefined : at + 1;
}

/**
 * The 1-based line of `key:` inside the YAML list item that starts on `start`.
 * @param {string} text @param {number} start @param {string} key
 */
function fieldLineInItem(text, start, key) {
  const lines = text.split("\n");
  for (let i = start; i < lines.length; i++) {
    if (/^-\s/.test(lines[i])) break;
    if (new RegExp(`^\\s+${key}:`).test(lines[i])) return i + 1;
  }
  return start;
}

/**
 * The value at an issue's path in the entry, if there is one.
 * @param {unknown} data
 * @param {(string | number)[]} path
 * @returns {unknown}
 */
function valueAt(data, path) {
  // Object() lets any value be read by key, as the entry's own lookups would.
  return path.reduce((value, key) => (value == null ? undefined : Object(value)[key]), data);
}

/**
 * The message for one schema issue, naming its field once. Some messages
 * already start with the field in backticks (the placeholder check, P5-0);
 * the rest get it in front. A placeholder left in a field that isn't text,
 * such as a date or true-or-false, otherwise fails as the wrong type, so
 * the message says it is a placeholder (friction log C2, C3).
 * @param {ZodIssue} issue
 * @param {unknown} data the entry's fields
 */
function issueMessage(issue, data) {
  const field = issue.path.join(".");
  if (!field || issue.message.startsWith(`\`${field}\``)) return issue.message;
  const value = valueAt(data, issue.path);
  if (value === undefined && issue.code === "invalid_type") return `\`${field}\` is missing. Add it`;
  const placeholder = typeof value === "string" ? PLACEHOLDER.exec(value) : null;
  if (placeholder) return `\`${field}\` still holds the placeholder ${placeholder[0]}. Replace it with your text`;
  return `${field}: ${issue.message}`;
}

/** Curly quotes and dashes back to the plain characters an author types. */
/** @param {string} text */
const plain = (text) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/–/g, "--").replace(/—/g, "---");

/**
 * Body messages quote placeholders as Markdown renders them, with curly
 * apostrophes, which can't be found in the file (C6). Quote each one as
 * written instead, and give the line it is on.
 * @param {string} message
 * @param {string} body
 * @param {number} bodyLine the line the body starts on
 * @returns {{ message: string, line?: number }}
 */
function asWritten(message, body, bodyLine) {
  const quoted = PLACEHOLDER.exec(message);
  if (!quoted) return { message };
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    for (const match of lines[i].matchAll(new RegExp(PLACEHOLDER, "g"))) {
      if (plain(match[0]) === plain(quoted[0])) {
        return { message: message.replace(quoted[0], match[0]), line: bodyLine + i };
      }
    }
  }
  return { message };
}

/**
 * The ids that exist in each collection, read from the files.
 * @param {string} contentDir
 * @returns {Ids}
 */
function existingIds(contentDir) {
  /** @type {Ids} */
  const ids = {};
  for (const collection of MARKDOWN_COLLECTIONS) {
    const folder = join(contentDir, collection);
    ids[collection] = new Set(
      existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".md")).map((name) => name.slice(0, -3)) : [],
    );
  }
  for (const [collection, fileName] of Object.entries(DATA_COLLECTIONS)) {
    const path = join(contentDir, fileName);
    ids[collection] = new Set(existsSync(path) ? yamlItemIds(readFileSync(path, "utf8")) : []);
  }
  const mediaFile = join(contentDir, DATA_COLLECTIONS.media);
  ids.draftMedia = new Set(existsSync(mediaFile) ? yamlDraftIds(readFileSync(mediaFile, "utf8")) : []);
  return ids;
}

/**
 * Schemas whose references and images are checked against the files, for an entry in `entryDir`.
 * @param {Ids} ids
 * @param {string} entryDir
 */
function schemasFor(ids, entryDir) {
  return makeSchemas({
    reference: (collection) =>
      z.string().superRefine((id, ctx) => {
        if (!ids[collection]?.has(id)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: `There is no "${id}" in ${collection}` });
        } else if (collection === "media" && ids.draftMedia.has(id)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: `"${id}" in media is a draft. Finish it, and set its draft to false, before using it` });
        }
      }),
    image: () =>
      z.string().superRefine((path, ctx) => {
        if (!existsSync(resolve(entryDir, path))) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: `There is no image file at ${path}` });
        }
      }),
  });
}

/**
 * The Markdown tree Astro produces for a body.
 * @param {MarkdownProcessor} processor
 * @param {{ tree: MdNode | undefined }} captured where the processor's plugin puts the tree
 * @param {string} body
 * @returns {Promise<MdNode>}
 */
async function treeOf(processor, captured, body) {
  await processor.render(body);
  if (!captured.tree) throw new Error("Astro's Markdown processor gave no tree.");
  return captured.tree;
}

/**
 * Where and why js-yaml couldn't read a file: its 0-based line, if it gives one.
 * @param {unknown} error
 * @returns {{ line: number | undefined, reason: string }}
 */
function yamlFailure(error) {
  /** @type {{ mark?: { line?: unknown }, reason?: unknown, message?: unknown }} */
  const e = typeof error === "object" && error !== null ? error : {};
  return { line: typeof e.mark?.line === "number" ? e.mark.line : undefined, reason: String(e.reason ?? e.message) };
}

/**
 * Every problem in one Markdown entry: its file name, its front matter
 * against the schemas, and its body against the Markdown checks.
 * @param {string} file the entry's absolute path
 * @param {EntryCollection} collection the collection it belongs to
 * @param {{ ids: Ids, processor: MarkdownProcessor, captured: { tree: MdNode | undefined }, add: (problem: Problem) => void }} context
 */
async function checkMarkdownEntry(file, collection, { ids, processor, captured, add }) {
  const folder = dirname(file);
  const entry = basename(file, ".md");
  const source = readFileSync(file, "utf8");

  if (!isSlug(entry)) {
    add({
      severity: "error",
      file,
      entry,
      message: `The file name must be lower-case words joined by hyphens, up to ${SLUG_MAX} characters (for example civicgrid-500.md).`,
    });
  }

  const { frontmatterText, body, bodyLine, hasFrontmatter } = splitFrontmatter(source);
  /** @type {Record<string, unknown>} */
  let frontmatter = {};
  if (!hasFrontmatter) {
    add({ severity: "error", file, entry, line: 1, message: "The file has no front matter. Start it with a line of three hyphens (---), as the templates do." });
  } else {
    try {
      frontmatter = yaml.load(frontmatterText) ?? {};
    } catch (error) {
      const { line, reason } = yamlFailure(error);
      add({ severity: "error", file, entry, line: line === undefined ? undefined : line + 2, message: `The front matter isn't valid YAML: ${reason}.` });
      return;
    }
  }

  // Every rule in full; in a draft, unfinished fields are warnings (H4).
  const schema = schemasFor(ids, folder).strict[collection];
  const result = schema.safeParse(frontmatter);
  if (!result.success) {
    for (const issue of result.error.issues) {
      add({
        severity: isDraft(frontmatter) && isUnfinished(issue, frontmatter) ? "warning" : "error",
        file,
        entry,
        field: issue.path.join(".") || undefined,
        line: fieldLine(frontmatterText, issue.path, 2),
        message: issueMessage(issue, frontmatter),
      });
    }
  }

  const tree = await treeOf(processor, captured, body);
  const { errors, warnings } = checkTree(tree, { collection, frontmatter });
  for (const message of errors) {
    const written = asWritten(message, body, bodyLine);
    add({ severity: "error", file, entry, line: written.line ?? (body.trim() ? bodyLine : undefined), message: written.message });
  }
  for (const message of warnings) {
    const written = asWritten(message, body, bodyLine);
    add({ severity: "warning", file, entry, line: written.line ?? bodyLine, message: written.message });
  }
}

/**
 * Every problem in one YAML collection file: duplicate ids, the YAML itself,
 * and each item against the schemas.
 * @param {string} file the file's absolute path
 * @param {keyof typeof DATA_COLLECTIONS} collection the collection it holds
 * @param {{ ids: Ids, add: (problem: Problem) => void }} context
 */
function checkDataFile(file, collection, { ids, add }) {
  const text = readFileSync(file, "utf8");

  for (const id of duplicateIds(yamlItemIds(text))) {
    add({
      severity: "error",
      file,
      entry: id,
      line: itemLine(text, id),
      message: `"${id}" is used as the id of more than one item. Each id must be unique (V9).`,
    });
  }

  /** @type {unknown} */
  let items;
  try {
    items = yaml.load(text) ?? [];
  } catch (error) {
    const { line, reason } = yamlFailure(error);
    add({ severity: "error", file, line: line === undefined ? undefined : line + 1, message: `The file isn't valid YAML: ${reason}.` });
    return;
  }
  if (!Array.isArray(items)) {
    add({ severity: "error", file, line: 1, message: "The file must be a list of items, each starting with \"- id:\"." });
    return;
  }

  const schema = schemasFor(ids, dirname(file)).strict[collection];
  for (const item of items) {
    const id = typeof item?.id === "string" ? item.id : undefined;
    const result = schema.safeParse(item);
    if (result.success) continue;
    const start = id ? itemLine(text, id) : undefined;
    for (const issue of result.error.issues) {
      const top = issue.path[0];
      add({
        severity: isDraft(item) && isUnfinished(issue, item) ? "warning" : "error",
        file,
        entry: id,
        field: issue.path.join(".") || undefined,
        line: start && typeof top === "string" ? fieldLineInItem(text, start, top) : start,
        message: issueMessage(issue, item),
      });
    }
  }
}

/**
 * Check every entry under `root`/src/content/.
 * @param {string} [root] the project root; the current folder by default
 * @returns {Promise<Problem[]>} every problem, errors and warnings, in file order
 */
export async function checkAll(root = process.cwd()) {
  const contentDir = join(root, "src", "content");
  /** @type {Problem[]} */
  const problems = [];
  /** @param {Problem} problem with `file` as an absolute path */
  const add = (problem) => problems.push({ ...problem, file: relative(root, problem.file) });
  const ids = existingIds(contentDir);

  /** @type {{ tree: MdNode | undefined }} */
  const captured = { tree: undefined };
  const processor = await createMarkdownProcessor({
    remarkPlugins: [() => (/** @type {MdNode} */ tree) => void (captured.tree = tree)],
    syntaxHighlight: false,
  });

  // Markdown collections, file by file in name order.
  for (const collection of MARKDOWN_COLLECTIONS) {
    const folder = join(contentDir, collection);
    if (!existsSync(folder)) continue;
    for (const name of readdirSync(folder).sort()) {
      if (name.endsWith(".md")) await checkMarkdownEntry(join(folder, name), collection, { ids, processor, captured, add });
    }
  }

  // YAML collections.
  for (const collection of DATA_NAMES) {
    const file = join(contentDir, DATA_COLLECTIONS[collection]);
    if (existsSync(file)) checkDataFile(file, collection, { ids, add });
  }

  return problems;
}

/** One problem as a line of text: "file:line  entry  message". @param {Problem} problem */
export function formatProblem(problem) {
  const where = problem.line ? `${problem.file}:${problem.line}` : problem.file;
  return `${where}  ${problem.severity === "warning" ? "warning: " : ""}${problem.message}`;
}

/**
 * @typedef {object} EntrySummary
 * @property {string} collection
 * @property {string} id
 * @property {string} file    path from the project root
 * @property {string} title   the title, or the id when there is none yet
 * @property {boolean} draft
 * @property {string} [address] where a Markdown entry will be published, such as /work/civicgrid-500/
 */

/**
 * Every entry and media item, for the workbench's entry list (R1). Reads
 * only what the list shows; `checkAll` does the checking.
 * @param {string} [root]
 * @returns {EntrySummary[]}
 */
export function listEntries(root = process.cwd()) {
  const contentDir = join(root, "src", "content");
  /** @type {EntrySummary[]} */
  const entries = [];
  for (const collection of MARKDOWN_COLLECTIONS) {
    const folder = join(contentDir, collection);
    if (!existsSync(folder)) continue;
    for (const name of readdirSync(folder).sort()) {
      if (!name.endsWith(".md")) continue;
      const file = join(folder, name);
      const id = name.slice(0, -3);
      /** @type {Record<string, unknown>} */
      let frontmatter = {};
      try {
        frontmatter = yaml.load(splitFrontmatter(readFileSync(file, "utf8")).frontmatterText) ?? {};
      } catch {
        // Unreadable front matter: listed by id; checkAll reports the problem.
      }
      const title = typeof frontmatter.title === "string" && frontmatter.title.trim() ? frontmatter.title : id;
      entries.push({ collection, id, file: relative(root, file), title, draft: frontmatter.draft === true, address: `/${collection}/${id}/` });
    }
  }
  const mediaFile = join(contentDir, DATA_COLLECTIONS.media);
  if (existsSync(mediaFile)) {
    /** @type {unknown} */
    let items = [];
    try {
      items = yaml.load(readFileSync(mediaFile, "utf8")) ?? [];
    } catch {
      items = [];
    }
    for (const item of Array.isArray(items) ? items : []) {
      if (typeof item?.id !== "string") continue;
      entries.push({ collection: "media", id: item.id, file: relative(root, mediaFile), title: item.id, draft: item.draft === true });
    }
  }
  return entries;
}
