// @ts-check
// Markdown checks for content entries (Phase 4 step P4-2; decisions R1–R3).
// Runs while Astro renders each Markdown entry in src/content/ and checks the
// body rules a schema can't see. The "V" numbers are the validation
// checklist in Claude/references/content-model.md §12.
//
//   V7   a case study has the six sections, in order (unless it uses linkTo)
//   V8   an entry with linkTo has no body
//   V14  no level-one heading in a body; no skipped heading levels
//   V15  no vague link text; no bare web address as link text
//   V16  images with empty alt are listed as a warning for editorial review
//   A11  no typed bullets: a line starting with •, ·, ▪, – or an emoji and a
//        space (Phase 5 step P5-0; audit finding G2)
//   W3   no <<placeholder>> left from a template (P5-0; audit finding G4)
//
// In a draft (draft: true), W3 and V7 are unfinished work, not mistakes, so
// they are warnings: a draft may hold placeholders and leave sections out
// (workbench architecture H4). The other rules apply to drafts too.
//
// Problems in V7, V8, V14, V15, A11 and W3 stop the build. Astro only logs an error
// thrown while it loads an entry, so each problem is also recorded, and the
// contentChecks() integration fails the build at the end if there were any.
// Plain JavaScript with no dependencies, so it needs nothing installed.

/**
 * A node of the Markdown tree (mdast), with the fields these checks read.
 * @typedef {{ type: string, value?: unknown, alt?: string | null, url?: unknown, depth?: number, children?: MdNode[] }} MdNode
 */

/**
 * The file remark passes to a plugin (a VFile), with the fields used here.
 * @typedef {{ path?: string, history?: string[], data?: { astro?: { frontmatter?: Record<string, unknown> } } }} MdFile
 */

/**
 * Problems found in this run, as "path: message" lines.
 * @type {string[]}
 */
const problems = [];

/** Sections a case study's body must have, in order (Q8). Kept in step with schemas.ts. */
export const CASE_STUDY_SECTIONS = ["Problem", "My role", "Approach", "Work performed", "Artifact", "Outcomes"];

/** Link text that says nothing on its own (R3). Compared whole, ignoring case and end punctuation. */
export const VAGUE_LINK_TEXT = ["click here", "here", "read more", "more", "learn more", "this link", "link", "this page"];

/**
 * A line that starts with a typed bullet: •, ·, ▪, – or an emoji, then a
 * space. A line starting "- ", "* " or "1. " is already a real Markdown list.
 * An em dash (—) is allowed, for attributions such as "— A. Writer", and so
 * are ©, ® and ™, which Unicode counts as emoji.
 */
export const TYPED_BULLET = /^[ \t]*([•·▪–]|(?![©®™])\p{Extended_Pictographic}\uFE0F?)[ \t]+\S/u;

/** A placeholder left from a template, such as <<Title>> (W3). */
export const PLACEHOLDER = /<<(?!\s)[^<>]+(?<!\s)>>/;

/**
 * Plain text of a Markdown node and its children.
 * @param {MdNode | undefined} node
 * @returns {string}
 */
export function textOf(node) {
  if (!node) return "";
  if (typeof node.value === "string" && node.type !== "html") return node.value;
  if (node.type === "image") return node.alt ?? "";
  return (node.children ?? []).map(textOf).join("");
}

/**
 * Text of a node and its children as written, raw HTML included and code left out.
 * @param {MdNode | undefined} node
 * @returns {string}
 */
function rawTextOf(node) {
  if (!node || node.type === "code" || node.type === "inlineCode") return "";
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map(rawTextOf).join("");
}

/**
 * Calls `visit` on a node and every node under it.
 * @param {MdNode} node
 * @param {(node: MdNode) => void} visit
 */
function walk(node, visit) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

/**
 * Which collection a file belongs to, from its path, or undefined outside src/content/.
 * @param {string | undefined} path
 */
export function collectionOf(path) {
  const match = /[\\/]src[\\/]content[\\/]([^\\/]+)[\\/][^\\/]+\.md$/.exec(path ?? "");
  return match?.[1];
}

/**
 * Check one Markdown tree. Returns { errors, warnings }, each a list of
 * messages. `frontmatter` is the entry's front matter.
 * @param {MdNode} tree
 * @param {{ collection?: string, frontmatter?: Record<string, unknown> }} [options]
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function checkTree(tree, { collection, frontmatter = {} } = {}) {
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];
  const hasBody = (tree.children ?? []).some((node) => node.type !== "yaml" && node.type !== "toml");

  // V8: an entry that lives elsewhere has no body.
  if (frontmatter.linkTo && hasBody) {
    errors.push("The entry has `linkTo`, so its content lives elsewhere and it can't also have a body (V8).");
  }

  // V14: the title is the page's h1; the body starts at h2 and never skips a level.
  let previous = 1;
  walk(tree, (node) => {
    if (node.type !== "heading") return;
    const label = textOf(node).trim();
    // Every heading node has a depth; 1 only satisfies the type.
    const depth = node.depth ?? 1;
    if (depth === 1) {
      errors.push(`Heading "${label}" is level 1. The title is the page's only level-1 heading; start the body at ## (V14).`);
    } else if (depth > previous + 1) {
      errors.push(`Heading "${label}" is level ${depth} after level ${previous}. Don't skip heading levels (V14).`);
    }
    previous = depth;
  });

  // V7: case-study sections, present and in order.
  if (collection === "work" && frontmatter.kind === "case-study" && !frontmatter.linkTo) {
    const sections = (tree.children ?? [])
      .filter((node) => node.type === "heading" && node.depth === 2)
      .map((node) => textOf(node).trim().toLowerCase());
    let from = 0;
    for (const required of CASE_STUDY_SECTIONS) {
      const at = sections.indexOf(required.toLowerCase(), from);
      if (at === -1) {
        errors.push(
          `A case study needs the sections ${CASE_STUDY_SECTIONS.map((s) => `"${s}"`).join(", ")} as ## headings, in that order. "${required}" is missing or out of order (V7).`,
        );
        break;
      }
      from = at + 1;
    }
  }

  // A11: typed bullets, line by line in each paragraph.
  walk(tree, (node) => {
    if (node.type !== "paragraph") return;
    for (const line of textOf(node).split("\n")) {
      const match = TYPED_BULLET.exec(line);
      if (match) {
        errors.push(`Line "${line.trim()}" starts with "${match[1]}" as a typed bullet. Use a Markdown list: start each item with "- " (A11).`);
      }
    }
  });

  // W3: placeholders left from a template. Markdown reads "<<Text here>>"
  // as "<", raw HTML "<Text here>" and ">", so each block's pieces are
  // joined before the check. Link addresses are checked too. Code may show a
  // placeholder, for example in a piece about templates.
  walk(tree, (node) => {
    const blockText = node.type === "paragraph" || node.type === "heading" || node.type === "tableCell" || node.type === "html" ? rawTextOf(node) : "";
    for (const value of [blockText, typeof node.url === "string" ? node.url : ""]) {
      const match = PLACEHOLDER.exec(value);
      if (match) errors.push(`The placeholder ${match[0]} is still in the body. Replace it with your text (W3).`);
    }
  });

  // V15 and V16: links and images.
  walk(tree, (node) => {
    if (node.type === "link") {
      const label = textOf(node).trim();
      const plain = label.toLowerCase().replace(/[.:!?…]+$/, "").trim();
      if (VAGUE_LINK_TEXT.includes(plain)) {
        errors.push(`Link text "${label}" doesn't say where it goes (${node.url}). Describe the destination (V15).`);
      } else if (/^(https?:\/\/|www\.)/i.test(label)) {
        errors.push(`Link text "${label}" is a bare web address. Describe the destination instead (V15).`);
      } else if (label === "" && !(node.children ?? []).some((child) => child.type === "image" && child.alt)) {
        errors.push(`A link to ${node.url} has no text (V15).`);
      }
    }
    if (node.type === "image" && !(node.alt ?? "").trim()) {
      warnings.push(`Image ${node.url} has empty alt text, so it is treated as decorative. Confirm that it is (V16).`);
    }
  });

  // H4: in a draft, placeholders and missing sections are unfinished work.
  if (frontmatter.draft === true) {
    const unfinished = errors.filter((message) => /\((W3|V7)\)\.$/.test(message));
    return { errors: errors.filter((message) => !unfinished.includes(message)), warnings: [...unfinished, ...warnings] };
  }
  return { errors, warnings };
}

/** The remark plugin registered in astro.config.mjs. */
export default function markdownChecks() {
  /** @param {MdNode} tree @param {MdFile} file */
  return (tree, file) => {
    const path = file.path ?? file.history?.[0];
    const collection = collectionOf(path);
    if (!collection) return;
    const frontmatter = file.data?.astro?.frontmatter ?? {};
    const { errors, warnings } = checkTree(tree, { collection, frontmatter });
    if (frontmatter.draft === true) {
      console.warn(`[content] ${path}: a draft, so it isn't built. Run \`pnpm content:check\` to see what is unfinished.`);
    }
    for (const warning of warnings) console.warn(`[content] ${path}: ${warning}`);
    if (errors.length) {
      for (const error of errors) problems.push(`${path}: ${error}`);
      throw new Error(`[content] ${path}:\n  - ${errors.join("\n  - ")}`);
    }
  };
}

/**
 * The integration registered in astro.config.mjs. Fails `astro build` when
 * the Markdown checks found problems; `astro dev` only logs them.
 * @returns {import("astro").AstroIntegration}
 */
export function contentChecks() {
  const failIfProblems = () => {
    if (problems.length) {
      throw new Error(`Content checks failed (${problems.length}):\n  - ${problems.join("\n  - ")}`);
    }
  };
  return {
    name: "content-checks",
    hooks: {
      "astro:build:start": failIfProblems,
      "astro:build:done": failIfProblems,
    },
  };
}
