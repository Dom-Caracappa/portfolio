// @ts-check
// The workbench's field writer (Phase 5 step P5-4a; architecture H5;
// requirements R7, R8, R26, R27). No new dependency.
//
// An edit replaces only the lines of the fields that changed. Comments,
// field order, blank lines, quoting and the body are kept byte for byte
// otherwise (R8). A new entry starts from its collection's template, with
// the given fields filled in, as a draft (R26, R27).
//
// The writer handles top-level text, dates, true-or-false, choices and
// lists of plain values, and the body. Nested fields (artifacts, figures,
// cover) aren't written: `editEntry` refuses them and says which line to
// edit by hand.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { isEntryCollection } from "../lib/content/collections.mjs";

const fromAstro = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const yaml = fromAstro("js-yaml");

/** Fields written as quoted dates, as the content model asks. */
const DATE_FIELDS = new Set(["date", "updated"]);

/**
 * @typedef {object} Field
 * @property {string} name
 * @property {number} start  index of the field's first line in the file's lines
 * @property {number} end    index after its last line (its own lines only; comments and blank lines after it are left alone)
 * @property {unknown} value the value as YAML reads it
 */

/**
 * The file's front matter, field by field.
 * @param {string} text the whole file
 */
export function readEntry(text) {
  const lines = text.split("\n");
  if (lines[0].replace(/\r$/, "") !== "---") throw new WriteError("The file has no front matter: its first line isn't ---.");
  const close = lines.findIndex((line, i) => i > 0 && line.replace(/\r$/, "") === "---");
  if (close === -1) throw new WriteError("The front matter has no closing --- line.");
  /** @type {Field[]} */
  const fields = [];
  for (let i = 1; i < close; i++) {
    const match = /^([A-Za-z][\w-]*):(?:\s|$)/.exec(lines[i]);
    if (!match) continue;
    let end = i + 1;
    // The field's own lines: those indented under it, and list items at column 0.
    while (end < close && (/^\s+\S/.test(lines[end]) || /^- /.test(lines[end]))) end++;
    // A comment line after the field's last value belongs to the gap before the next field.
    while (end > i + 1 && /^\s*#/.test(lines[end - 1])) end--;
    fields.push({ name: match[1], start: i, end, value: undefined });
  }
  const data = yaml.load(lines.slice(1, close).join("\n")) ?? {};
  for (const field of fields) field.value = data[field.name];
  return { lines, close, fields, data, body: lines.slice(close + 1).join("\n") };
}

/** A refusal the author can act on, in plain words. */
export class WriteError extends Error {}

/**
 * True for a plain object (not null, not a list), such as a JSON object.
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
export const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * True for a value the writer can write: text, a date, true or false, or a list of text.
 * @param {unknown} value
 */
function isSimple(value) {
  if (value === undefined || value === null) return true;
  if (["string", "boolean", "number"].includes(typeof value)) return true;
  return Array.isArray(value) && value.every((item) => typeof item === "string" || typeof item === "number");
}

/**
 * True if any of the field's lines carries a comment: a whole-line one, or one after the value.
 * @param {string[]} fieldLines
 * @param {unknown} value the field's value as read
 */
function hasComment(fieldLines, value) {
  if (fieldLines.slice(1).some((line) => /^\s*#/.test(line))) return true;
  return fieldLines.some((line, i) => {
    if (!/\s#/.test(line)) return false;
    const without = fieldLines.map((l, j) => (j === i ? l.replace(/\s+#.*$/, "") : l));
    try {
      const back = yaml.load(without.join("\n"));
      return back && sameValue(Object.values(back)[0], value);
    } catch {
      return false;
    }
  });
}

/** @param {unknown} a @param {unknown} b */
const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * A scalar as YAML text: plain when YAML reads it back unchanged, otherwise
 * double-quoted. `flow` checks it as an item of a one-line list, where a
 * comma or bracket would split it.
 * @param {unknown} value
 * @param {{ quote?: boolean, flow?: boolean }} [options]
 */
function scalar(value, { quote = false, flow = false } = {}) {
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  const text = String(value);
  if (!quote && text === text.trim() && text !== "" && !/[\n"'\\]/.test(text)) {
    try {
      const back = yaml.load(flow ? `v: [${text}]` : `v: ${text}`);
      if (back && (flow ? sameValue(back.v, [text]) : back.v === text)) return text;
    } catch {
      // Not plain YAML: quote it.
    }
  }
  return JSON.stringify(text);
}

/**
 * The lines for one field. `like` is the field's current lines, to keep their list style.
 * @param {string} name
 * @param {unknown} value
 * @param {string[]} [like]
 */
function fieldLines(name, value, like = []) {
  if (Array.isArray(value)) {
    const flow = like.length === 1 && /:\s*\[/.test(like[0]);
    if (flow || value.length === 0) return [`${name}: [${value.map((item) => scalar(item, { flow: true })).join(", ")}]`];
    const indent = like.map((line) => /^(\s*)- /.exec(line)?.[1]).find((s) => s !== undefined) ?? "  ";
    return [`${name}:`, ...value.map((item) => `${indent}- ${scalar(item)}`)];
  }
  return [`${name}: ${scalar(value, { quote: DATE_FIELDS.has(name) })}`];
}

/**
 * The file with `changes` applied. Only changed fields' lines are touched.
 * A value of `undefined` removes an optional field. `body`, if given,
 * replaces everything after the front matter.
 * @param {string} text the whole file
 * @param {Record<string, unknown>} changes field name to new value
 * @param {{ body?: string }} [options]
 */
export function editEntry(text, changes, { body } = {}) {
  const entry = readEntry(text);
  const lines = [...entry.lines];
  // Work from the bottom up, so earlier line numbers stay valid.
  const edits = [];
  for (const [name, value] of Object.entries(changes)) {
    if (!/^[A-Za-z][\w-]*$/.test(name)) throw new WriteError(`"${name}" isn't a field name.`);
    const field = entry.fields.find((f) => f.name === name);
    if (field && sameValue(field.value, value)) continue;
    if (field && hasComment(lines.slice(field.start, field.end), field.value)) {
      throw new WriteError(`\`${name}\` has a comment in it, which saving would lose. Edit it by hand at line ${field.start + 1}, or move the comment above the field.`);
    }
    if (field && !isSimple(field.value)) {
      throw new WriteError(`\`${name}\` has nested values, which the workbench doesn't edit. Edit it by hand at line ${field.start + 1}.`);
    }
    if (!isSimple(value)) throw new WriteError(`\`${name}\` can only be text, a date, true or false, or a list of text.`);
    if (field) {
      const replacement = value === undefined ? [] : fieldLines(name, value, lines.slice(field.start, field.end));
      edits.push({ start: field.start, end: field.end, replacement });
    } else if (value !== undefined) {
      // A new field goes after the last field, before any comments that close the front matter.
      const last = entry.fields.at(-1);
      const at = last ? last.end : entry.close;
      edits.push({ start: at, end: at, replacement: fieldLines(name, value) });
    }
  }
  edits.sort((a, b) => b.start - a.start || b.end - a.end);
  for (const edit of edits) lines.splice(edit.start, edit.end - edit.start, ...edit.replacement);
  let result = lines.join("\n");
  if (body !== undefined && body !== entry.body) {
    const after = readEntry(result);
    result = [...after.lines.slice(0, after.close + 1), body].join("\n");
  }
  return result;
}

/**
 * A new entry's text: the collection's template, with `changes` applied,
 * as a draft (R26, R27).
 * @param {string} root the project root
 * @param {string} collection work, lab, journal or practice
 * @param {Record<string, unknown>} changes
 * @param {{ body?: string }} [options]
 */
export function newEntry(root, collection, changes, options) {
  if (!isEntryCollection(collection)) throw new WriteError(`"${collection}" isn't a collection with entries.`);
  const template = readFileSync(join(root, "Claude", "templates", "content", `${collection}.md`), "utf8");
  return editEntry(template, { ...changes, draft: true }, options);
}
export { yaml };
