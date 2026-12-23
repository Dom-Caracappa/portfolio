// Checker and build agree (Portfolio V1; the parity gap in decision 0050).
// The workbench and `pnpm content:check` use checkAll; Netlify uses
// `astro build`. For each case below, a copy of the project gets one
// deliberate change, then both run on it. Whenever the checker says there
// are no errors, the build must pass; whenever it reports an error, the
// build must fail. A new rule in either place needs a case here.
import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkAll } from "../src/lib/content/check-all.mjs";

test.describe.configure({ mode: "parallel", timeout: 180_000 });

const root = process.cwd();
const COPY = ["src", "public", "astro.config.mjs", "package.json", "tsconfig.json", "tailwind.config.mjs", "postcss.config.mjs"];

/** A copy of the project to change, with node_modules linked rather than copied. */
function copyProject(): string {
  const dir = mkdtempSync(join(tmpdir(), "parity-"));
  for (const name of COPY) cpSync(join(root, name), join(dir, name), { recursive: true });
  // Link each package, not node_modules itself: Astro and Vite keep caches
  // in node_modules/.astro and node_modules/.vite, and a shared cache would
  // carry this copy's test entries into the real project's next build.
  mkdirSync(join(dir, "node_modules"));
  for (const name of readdirSync(join(root, "node_modules"))) {
    if (name === ".astro" || name === ".vite") continue;
    symlinkSync(join(root, "node_modules", name), join(dir, "node_modules", name));
  }
  return dir;
}

function build(dir: string): { ok: boolean; output: string } {
  try {
    const output = execFileSync(join(root, "node_modules/.bin/astro"), ["build"], { cwd: dir, encoding: "utf8", stdio: "pipe", timeout: 150_000 });
    return { ok: true, output };
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string };
    return { ok: false, output: `${err.stdout ?? ""}\n${err.stderr ?? ""}` };
  }
}

const entry = (fields: string, body = "Some text.") => `---\n${fields}\n---\n\n${body}\n`;
const work = (extra = "", body?: string) =>
  entry(`title: Parity test\nsummary: A test entry.\nkind: project\ndate: "2026-01-02"\ntopics: [technical-documentation]\n${extra}`, body);

/** Each case: a name, whether the checker and build should find an error, and the change. */
const cases: { name: string; error: boolean; change: (dir: string) => void }[] = [
  { name: "the project as it is", error: false, change: () => {} },
  { name: "a new published entry that passes", error: false, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work()) },
  { name: "a draft with placeholders and missing fields", error: false, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), entry('title: "<<Title>>"\nsummary: "<<Summary>>"\nkind: case-study\ndraft: true\nrole: "<<Role>>"', "<<Body>>")) },
  {
    name: "a published journal entry and lab entry (the new templates render)",
    error: false,
    change: (d) => {
      writeFileSync(join(d, "src/content/journal/parity.md"), entry('title: Parity essay\nsummary: A test essay.\nformat: essay\ndate: "2026-01-02"\ntopics: [public-policy-and-technology]', "Text.\n\n## A section\n\nMore text."));
      writeFileSync(join(d, "src/content/lab/parity.md"), entry('title: Parity experiment\nsummary: A test experiment.\nstatus: in-development\ndate: "2026-01-02"\ntopics: [quire]\nworks: [One thing.]\nplanned: []\nlimitations: [Another thing.]'));
    },
  },
  { name: "a published entry with a placeholder", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work('role: "<<Role>>"')) },
  { name: "a published entry missing a required field", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), entry("title: Parity test\nsummary: A test entry.\nkind: project\ntopics: [technical-documentation]")) },
  { name: "an unknown topic", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work().replace("[technical-documentation]", "[no-such-topic]")) },
  { name: "an unknown practice area", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work("practice: [no-such-area]")) },
  { name: "an unknown media item as cover", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work("cover:\n  purpose: decorative\n  media: no-such-image")) },
  { name: "a draft media item used by a published entry", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work("cover:\n  purpose: informative\n  media: civicgrid-system-diagram\n  alt: A diagram.")) },
  { name: "a level-one heading in the body", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work("", "# Heading\n\nText.")) },
  { name: "vague link text", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work("", "Read [here](/work/).")) },
  { name: "a body on an entry that links elsewhere", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work("linkTo: https://example.com/", "Text.")) },
  { name: "a published case study without its sections", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work("role: Author.").replace("kind: project", "kind: case-study")) },
  { name: "a file name that isn't a slug", error: true, change: (d) => writeFileSync(join(d, "src/content/work/Parity_Test.md"), work()) },
  { name: "a duplicate topic id", error: true, change: (d) => writeFileSync(join(d, "src/content/topics.yaml"), readFileSync(join(d, "src/content/topics.yaml"), "utf8") + "\n- id: quire\n  label: QUIRE again\n") },
  {
    name: "a media item whose file is missing",
    error: true,
    change: (d) => writeFileSync(join(d, "src/content/media.yaml"), readFileSync(join(d, "src/content/media.yaml"), "utf8") + '\n- id: parity-missing\n  kind: photo\n  file: "../assets/no-such-file.png"\n  creator: Test\n  ownWork: true\n  aiGenerated: false\n'),
  },
  { name: "a lab entry without what works", error: true, change: (d) => writeFileSync(join(d, "src/content/lab/parity.md"), entry('title: Parity test\nsummary: A test entry.\nstatus: in-development\ndate: "2026-01-02"\ntopics: [quire]\nplanned: []\nlimitations: [Slow.]')) },
  { name: "an updated date before the date", error: true, change: (d) => writeFileSync(join(d, "src/content/work/parity.md"), work('updated: "2025-01-01"')) },
];

for (const c of cases) {
  test(`checker and build agree: ${c.name}`, async () => {
    const dir = copyProject();
    try {
      c.change(dir);
      const errors = (await checkAll(dir)).filter((p) => p.severity === "error");
      const result = build(dir);
      expect(errors.length > 0, `checker errors: ${errors.map((e) => e.message).join(" | ")}`).toBe(c.error);
      expect(result.ok, `build output:\n${result.output.slice(-3000)}`).toBe(!c.error);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}
