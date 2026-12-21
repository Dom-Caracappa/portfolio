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
//
// Problems in V7, V8, V14 and V15 stop the build. Astro only logs an error
// thrown while it loads an entry, so each problem is also recorded, and the
// contentChecks() integration fails the build at the end if there were any.
// Plain JavaScript with no dependencies, so it needs nothing installed.

/** Problems found in this run, as "path: message" lines. */
const problems = [];

/** Sections a case study's body must have, in order (Q8). Kept in step with schemas.ts. */
export const CASE_STUDY_SECTIONS = ["Problem", "My role", "Approach", "Work performed", "Artifact", "Outcomes"];

/** Link text that says nothing on its own (R3). Compared whole, ignoring case and end punctuation. */
export const VAGUE_LINK_TEXT = ["click here", "here", "read more", "more", "learn more", "this link", "link", "this page"];

/** Plain text of a Markdown node and its children. */
export function textOf(node) {
  if (!node) return "";
  if (typeof node.value === "string" && node.type !== "html") return node.value;
  if (node.type === "image") return node.alt ?? "";
  return (node.children ?? []).map(textOf).join("");
}

function walk(node, visit) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

/** Which collection a file belongs to, from its path, or undefined outside src/content/. */
export function collectionOf(path) {
  const match = /[\\/]src[\\/]content[\\/]([^\\/]+)[\\/][^\\/]+\.md$/.exec(path ?? "");
  return match?.[1];
}

/**
 * Check one Markdown tree. Returns { errors, warnings }, each a list of
 * messages. `frontmatter` is the entry's front matter.
 */
export function checkTree(tree, { collection, frontmatter = {} } = {}) {
  const errors = [];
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
    if (node.depth === 1) {
      errors.push(`Heading "${label}" is level 1. The title is the page's only level-1 heading; start the body at ## (V14).`);
    } else if (node.depth > previous + 1) {
      errors.push(`Heading "${label}" is level ${node.depth} after level ${previous}. Don't skip heading levels (V14).`);
    }
    previous = node.depth;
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

  return { errors, warnings };
}

/** The remark plugin registered in astro.config.mjs. */
export default function markdownChecks() {
  return (tree, file) => {
    const path = file.path ?? file.history?.[0];
    const collection = collectionOf(path);
    if (!collection) return;
    const frontmatter = file.data?.astro?.frontmatter ?? {};
    const { errors, warnings } = checkTree(tree, { collection, frontmatter });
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
