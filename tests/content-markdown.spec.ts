// Markdown body checks (Phase 4 step P4-2): the rules a schema can't see,
// run on sample Markdown trees. Each sample is the tree remark produces for
// the Markdown shown beside it. The real build runs the same check on every
// entry in src/content/ (src/lib/content/markdown-checks.mjs).
import { expect, test } from "@playwright/test";
import { CASE_STUDY_SECTIONS, checkTree, collectionOf, PLACEHOLDER } from "../src/lib/content/markdown-checks.mjs";
import { caseStudySections, PLACEHOLDER as SCHEMA_PLACEHOLDER } from "../src/lib/content/schemas";

const text = (value: string) => ({ type: "text", value });
const heading = (depth: number, value: string) => ({ type: "heading", depth, children: [text(value)] });
const paragraph = (...children: unknown[]) => ({ type: "paragraph", children });
const link = (url: string, label: string) => ({ type: "link", url, children: label ? [text(label)] : [] });
const image = (url: string, alt: string) => ({ type: "image", url, alt });
const root = (...children: unknown[]) => ({ type: "root", children });
const caseStudy = (...extra: unknown[]) =>
  root(...CASE_STUDY_SECTIONS.flatMap((s) => [heading(2, s), paragraph(text("Text."))]), ...extra);

const work = { collection: "work", frontmatter: { kind: "case-study" } };

test.describe("content Markdown checks", () => {
  test("the two lists of case-study sections agree", () => {
    expect(CASE_STUDY_SECTIONS).toEqual([...caseStudySections]);
  });

  test("V7 a complete case study passes", () => {
    expect(checkTree(caseStudy(), work)).toEqual({ errors: [], warnings: [] });
  });

  test("V7 a missing or misplaced section fails", () => {
    const missing = root(...CASE_STUDY_SECTIONS.slice(0, 5).flatMap((s) => [heading(2, s)]));
    expect(checkTree(missing, work).errors.join()).toMatch(/"Outcomes" is missing or out of order/);
    const swapped = root(heading(2, "My role"), heading(2, "Problem"), ...CASE_STUDY_SECTIONS.slice(2).map((s) => heading(2, s)));
    expect(checkTree(swapped, work).errors.join()).toMatch(/out of order/);
  });

  test("V7 other kinds and linkTo entries don't need the sections", () => {
    expect(checkTree(root(heading(2, "Overview")), { collection: "work", frontmatter: { kind: "project" } }).errors).toEqual([]);
    expect(checkTree(root(), { collection: "work", frontmatter: { kind: "case-study", linkTo: "/civicgrid/" } }).errors).toEqual([]);
  });

  test("V8 an entry with linkTo has no body", () => {
    const result = checkTree(root(paragraph(text("Body."))), { collection: "work", frontmatter: { linkTo: "/civicgrid/" } });
    expect(result.errors.join()).toMatch(/linkTo/);
  });

  test("V14 no level-1 heading in a body", () => {
    expect(checkTree(root(heading(1, "Title")), { collection: "journal" }).errors.join()).toMatch(/level 1/);
  });

  test("V14 no skipped heading levels", () => {
    expect(checkTree(root(heading(2, "A"), heading(4, "B")), { collection: "journal" }).errors.join()).toMatch(/level 4 after level 2/);
    expect(checkTree(root(heading(2, "A"), heading(3, "B"), heading(2, "C"), heading(3, "D")), { collection: "journal" }).errors).toEqual([]);
  });

  test("V14 a body may not start below level 2", () => {
    expect(checkTree(root(heading(3, "A")), { collection: "journal" }).errors.join()).toMatch(/level 3 after level 1/);
  });

  test("V15 vague link text fails", () => {
    for (const label of ["click here", "Here", "Read more.", "learn more", "this link"]) {
      expect(checkTree(root(paragraph(link("/x/", label))), { collection: "journal" }).errors.join(), label).toMatch(/doesn't say where it goes/);
    }
  });

  test("V15 bare web addresses and empty links fail", () => {
    expect(checkTree(root(paragraph(link("https://example.org/", "https://example.org/"))), { collection: "journal" }).errors.join()).toMatch(/bare web address/);
    expect(checkTree(root(paragraph(link("/x/", ""))), { collection: "journal" }).errors.join()).toMatch(/has no text/);
  });

  test("V15 descriptive link text passes", () => {
    const tree = root(paragraph(link("/civicgrid/operator/", "the CivicGrid operator guide")));
    expect(checkTree(tree, { collection: "journal" }).errors).toEqual([]);
  });

  test("V15 a linked image is named by its alt text", () => {
    const tree = root(paragraph({ type: "link", url: "/x/", children: [image("/a.png", "CivicGrid architecture")] }));
    expect(checkTree(tree, { collection: "journal" }).errors).toEqual([]);
  });

  test("V16 empty alt is a warning, not an error", () => {
    const result = checkTree(root(paragraph(image("/a.png", ""))), { collection: "journal" });
    expect(result.errors).toEqual([]);
    expect(result.warnings.join()).toMatch(/empty alt text/);
  });

  test("A11 typed bullets fail, one error per line (P5-0, G2)", () => {
    for (const bullet of ["•", "·", "▪", "–", "✅", "🔧"]) {
      const tree = root(paragraph(text(`${bullet} First point\n${bullet} Second point`)));
      const { errors } = checkTree(tree, { collection: "journal" });
      expect(errors, bullet).toHaveLength(2);
      expect(errors[0]).toMatch(/typed bullet.*\(A11\)/);
    }
  });

  test("A11 ordinary lines, attributions and symbols pass", () => {
    for (const line of ["Plain text.", "— A. Writer", "© 2026 Example Corp", "1990 – 2000 was a decade.", "•no space after the bullet"]) {
      expect(checkTree(root(paragraph(text(line))), { collection: "journal" }).errors, line).toEqual([]);
    }
  });

  test("A11 a real Markdown list passes", () => {
    const list = { type: "list", ordered: false, children: [{ type: "listItem", children: [paragraph(text("First point"))] }] };
    expect(checkTree(root(list), { collection: "journal" }).errors).toEqual([]);
  });

  test("W3 a placeholder left in the body fails (P5-0, G4)", () => {
    expect(checkTree(root(paragraph(text("<<Write the problem here.>>"))), { collection: "journal" }).errors.join()).toMatch(/placeholder <<Write the problem here\.>>.*\(W3\)/);
    expect(checkTree(root(heading(2, "<<Heading>>")), { collection: "journal" }).errors).toHaveLength(1);
    expect(checkTree(root(paragraph(link("<<https://example.org>>", "The example site"))), { collection: "journal" }).errors.join()).toMatch(/W3/);
  });

  test("W3 a placeholder Markdown reads as raw HTML still fails", () => {
    // remark parses "<<Write the problem here.>>" as "<", raw HTML "<Write the problem here.>" and ">".
    const tree = root(paragraph(text("<"), { type: "html", value: "<Write the problem here.>" }, text(">")));
    expect(checkTree(tree, { collection: "journal" }).errors.join()).toMatch(/placeholder <<Write the problem here\.>>/);
  });

  test("W3 code may show a placeholder", () => {
    const tree = root({ type: "code", lang: "yaml", value: 'title: "<<Title>>"' }, paragraph({ type: "inlineCode", value: "<<Title>>" }));
    expect(checkTree(tree, { collection: "journal" }).errors).toEqual([]);
  });

  test("the two placeholder patterns agree", () => {
    expect(PLACEHOLDER.source).toBe(SCHEMA_PLACEHOLDER.source);
  });

  test("only files in src/content/ are checked", () => {
    expect(collectionOf("/site/src/content/work/civicgrid-500.md")).toBe("work");
    expect(collectionOf("C:\\site\\src\\content\\journal\\note.md")).toBe("journal");
    expect(collectionOf("/site/src/pages/about.md")).toBeUndefined();
    expect(collectionOf("/site/src/content/work/nested/entry.md")).toBeUndefined();
  });
});

// Drafts (workbench architecture H4): placeholders and missing case-study
// sections are warnings; every other body rule still fails a draft.
test.describe("content Markdown checks in a draft (H4)", () => {
  const draftWork = { collection: "work", frontmatter: { kind: "case-study", draft: true } };

  test("a placeholder and missing sections are warnings in a draft", () => {
    const result = checkTree(root(heading(2, "Problem"), paragraph(text("<<Write the problem here>>"))), draftWork);
    expect(result.errors).toEqual([]);
    expect(result.warnings.some((w) => /\(W3\)/.test(w))).toBe(true);
    expect(result.warnings.some((w) => /\(V7\)/.test(w))).toBe(true);
  });

  test("other rules still fail a draft", () => {
    const result = checkTree(caseStudy(paragraph(text("• Typed bullet")), paragraph(link("/x/", "click here"))), draftWork);
    expect(result.errors.some((e) => /\(A11\)/.test(e))).toBe(true);
    expect(result.errors.some((e) => /\(V15\)/.test(e))).toBe(true);
  });

  test("published, the same body fails", () => {
    const result = checkTree(root(heading(2, "Problem"), paragraph(text("<<Write the problem here>>"))), work);
    expect(result.errors.some((e) => /\(W3\)/.test(e))).toBe(true);
    expect(result.errors.some((e) => /\(V7\)/.test(e))).toBe(true);
  });
});
