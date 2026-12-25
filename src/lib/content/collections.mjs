// @ts-check
// The collections of Markdown entries: practice, work, lab and journal
// (content model §4). This is the one list; code that needs to know whether
// something is an entry collection imports it rather than spelling the names
// out again (engineering assessment, finding F8).
//
// Not everything uses it, on purpose:
// - src/content.config.ts and the workbench's form fields (fields.mjs)
//   define each collection on its own;
// - lists whose order changes what a page shows (related entries, topic
//   pages, the workbench's entry list) keep their own order;
// - the design system's destinations (palette.ts, schemas.ts) are colours
//   that happen to share these names;
// - the tests state what they expect rather than reuse this list.
// Plain JavaScript, so the workbench's .mjs files, the checker under Node and
// the TypeScript pages can all import it.

/** @type {readonly ["practice", "work", "lab", "journal"]} */
export const ENTRY_COLLECTIONS = ["practice", "work", "lab", "journal"];

/** @typedef {(typeof ENTRY_COLLECTIONS)[number]} EntryCollection */

/**
 * Whether `name` is one of the entry collections.
 * @param {unknown} name
 * @returns {name is EntryCollection}
 */
// The cast only lets includes() accept any value; includes() is the check.
export const isEntryCollection = (name) => ENTRY_COLLECTIONS.includes(/** @type {EntryCollection} */ (name));

/**
 * The collection and id of an entry file's path, such as
 * src/content/work/civicgrid-500.md; undefined for any other path.
 * @param {string} file a path relative to the project root
 * @returns {{ collection: EntryCollection, id: string } | undefined}
 */
export function entryFile(file) {
  const match = /^src\/content\/([a-z]+)\/([a-z0-9-]+)\.md$/.exec(file);
  return match && isEntryCollection(match[1]) ? { collection: match[1], id: match[2] } : undefined;
}
