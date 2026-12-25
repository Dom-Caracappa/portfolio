// @ts-check
// The workbench form's fields (Portfolio V1; workbench screens S3–S7).
// One description per field the form can edit: what it is, an example and
// what kind of input it takes. The rules themselves stay in the schemas
// (src/lib/content/schemas.ts); this file only says how to ask for them.
// Fields not listed here (cover, figures, artifacts: they have nested
// values) are shown read-only, with the line to edit by hand.
//
// Input types:
//   text, textarea  one line, or several, of text
//   date            "YYYY-MM-DD"
//   boolean         true or false
//   number          a whole number
//   enum            one of `options`
//   list            a list of text, one item per line
//   refs            ids from another collection (`of`), chosen with checkboxes
//   url             an address

const common = {
  title: { type: "text", label: "Title", required: true, max: 120, help: "The page's name and its only top-level heading. Say what the page is; no two titles the same.", example: "CivicGrid 500 Documentation System" },
  summary: { type: "textarea", label: "Summary", required: true, max: 240, help: "One or two sentences. Shown on cards and in search results.", example: "One structured DITA source, two audience-specific WebHelp publications." },
  date: { type: "date", label: "Date", required: true, help: "When the work was done or the piece was written, as YYYY-MM-DD.", example: "2026-09-23" },
  updated: { type: "date", label: "Updated", help: "Only if the entry changed meaningfully after it was published. Not earlier than the date.", example: "2026-12-01" },
  draft: { type: "boolean", label: "Draft", help: "A draft isn't on the site. It may keep <<placeholders>>. Untick when every check passes, to publish.", example: "" },
  lang: { type: "text", label: "Language", help: "Only when the whole entry is in another language: a code such as fr or es.", example: "fr" },
  topics: { type: "refs", of: "topics", label: "Topics", help: "At least one, from the controlled list (src/content/topics.yaml). Each links to its topic page.", example: "" },
};

/** @type {Record<string, Record<string, object>>} */
export const FIELDS = {
  work: {
    title: common.title,
    summary: common.summary,
    kind: { type: "enum", label: "Kind", required: true, options: ["case-study", "project", "publication", "research", "artifact"], help: "A case study needs a role and six sections in its body; a publication needs a venue. Pick what the work really is.", example: "" },
    date: common.date,
    updated: common.updated,
    draft: common.draft,
    role: { type: "text", label: "Role", help: "Case studies: one sentence saying what you did.", example: "Sole author and information architect." },
    context: { type: "text", label: "Context", help: "The organization or setting, only as far as confidentiality allows.", example: "A clinical research group" },
    venue: { type: "text", label: "Venue", help: "Publications: where it was published.", example: "Journal of Technical Writing" },
    citation: { type: "textarea", label: "Citation", help: "Publications: how to cite it, written out in full.", example: "" },
    topics: common.topics,
    practice: { type: "refs", of: "practice", label: "Practice areas", help: "The practice areas this work shows. Its card then appears on those pages.", example: "" },
    tools: { type: "list", label: "Tools", help: "One per line, as each tool names itself.", example: "DITA\nOxygen XML Editor" },
    linkTo: { type: "url", label: "Link to", help: "Only if the work lives elsewhere (another site, or an existing page such as /civicgrid/). Then the body stays empty.", example: "https://example.github.io/project/" },
    featured: { type: "boolean", label: "Featured", help: "A case study ticked here leads the homepage's Selected work.", example: "" },
    lang: common.lang,
  },
  lab: {
    title: common.title,
    summary: common.summary,
    status: { type: "enum", label: "Status", required: true, options: ["in-development", "dormant", "planned", "complete", "archived"], help: "How far the work has got, honestly. The site always shows it in words.", example: "" },
    date: { ...common.date, help: "When the experiment started, as YYYY-MM-DD." },
    updated: common.updated,
    draft: common.draft,
    works: { type: "list", label: "What works", help: "What actually works today: specific and checkable. Required unless the status is planned.", example: "Converts a single Markdown file to accessible HTML" },
    planned: { type: "list", keepEmpty: true, label: "Planned", help: "What is planned but not built. Required, but may be empty: leave the box empty for none.", example: "Converting a whole folder at once" },
    limitations: { type: "list", label: "Limitations", help: "What doesn't work, or works only sometimes. Required unless the status is planned.", example: "Tables lose their header row" },
    topics: common.topics,
    repository: { type: "url", label: "Source code", help: "Where the code is, if it's public.", example: "https://github.com/…" },
    linkTo: { type: "url", label: "Link to", help: "Only if the experiment lives elsewhere. Then the body stays empty.", example: "" },
    lang: common.lang,
  },
  journal: {
    title: common.title,
    summary: common.summary,
    format: { type: "enum", label: "Format", required: true, options: ["essay", "research", "note"], help: "Reading time is worked out from the text.", example: "" },
    date: { ...common.date, help: "When it was published, as YYYY-MM-DD." },
    updated: common.updated,
    draft: common.draft,
    topics: common.topics,
    lang: common.lang,
  },
  practice: {
    title: common.title,
    summary: common.summary,
    kind: { type: "enum", label: "Kind", required: true, options: ["area", "discipline", "philosophy"], help: "area: one of the practice areas; discipline: runs across them (project management); philosophy: Xenodochial Documentation.", example: "" },
    order: { type: "number", label: "Order", required: true, help: "A whole number from 1: the order on the Practice page.", example: "3" },
    draft: common.draft,
    competencies: { type: "list", label: "What it covers", help: "Optional. One per line. Claim only what you can show.", example: "Docs-as-code pipelines" },
    methods: { type: "list", label: "How I work", help: "Optional. One per line.", example: "Audience and task analysis" },
    topics: { ...common.topics, help: "Optional. Topics from the controlled list." },
    date: { ...common.date, required: false, help: "Optional." },
    updated: common.updated,
    lang: common.lang,
  },
};

/** Fields the form never edits, with why. */
export const HAND_EDITED = {
  cover: "an image, with nested values (media, purpose, alt text)",
  figures: "images, with nested values",
  artifacts: "downloads and outputs, with nested values (label, href, format, size)",
};
