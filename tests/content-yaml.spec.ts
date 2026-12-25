// The content checker reads YAML as the build does (decision 0064).
// Astro 7 reads front matter and the YAML collections with its own helper,
// @astrojs/internal-helpers/yaml. The checker and the workbench use
// src/lib/content/yaml.mjs, which copies its parser and options. This test
// loads Astro's helper and checks that both read every content file, and
// some tricky values, the same way. If Astro changes how it reads YAML, it
// fails.
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { expect, test } from "@playwright/test";
import { parseYaml } from "../src/lib/content/yaml.mjs";

// Astro's helper is internal: it is reached through Astro's own dependencies,
// only here, to compare against.
const fromAstro = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const astro = (await import(fromAstro.resolve("@astrojs/internal-helpers/yaml"))) as { parseYaml: (text: string) => unknown };

const contentDir = join(process.cwd(), "src", "content");
const markdownFiles = readdirSync(contentDir, { recursive: true, encoding: "utf8" })
  // Entries are in the collections' folders; src/content/README.md isn't one.
  .filter((name) => name.endsWith(".md") && name.includes("/"))
  .sort();
const yamlFiles = readdirSync(contentDir).filter((name) => name.endsWith(".yaml")).sort();

/** The same value, Dates included (JSON writes a Date as its time). */
const same = (a: unknown, b: unknown) => expect(JSON.stringify(a)).toBe(JSON.stringify(b));

test.describe("YAML: the checker reads it as the build does (decision 0064)", () => {
  test("there are files to compare", () => {
    expect(markdownFiles.length).toBeGreaterThan(5);
    expect(yamlFiles).toEqual(["media.yaml", "topics.yaml"]);
  });

  for (const name of markdownFiles) {
    test(`front matter of ${name}`, () => {
      const source = readFileSync(join(contentDir, name), "utf8");
      // parseFrontmatter is the function the build uses on each entry.
      same(parseYaml(/^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1] ?? ""), parseFrontmatter(source).frontmatter);
    });
  }

  for (const name of yamlFiles) {
    test(name, () => {
      const source = readFileSync(join(contentDir, name), "utf8");
      same(parseYaml(source), astro.parseYaml(source));
    });
  }

  const tricky: [string, string][] = [
    ["an unquoted date", "date: 2026-12-21"],
    ["an impossible unquoted date", "date: 2026-02-30"],
    ["a quoted date", 'date: "2026-12-21"'],
    ["yes, no, on and off", "a: yes\nb: no\nc: on\nd: off"],
    ["numbers that look like text", "a: 0123\nb: 1e3\nc: 0x1F\nd: .5"],
    ["empty values", "a:\nb: ~\nc: null"],
    ["a merge key", "base: &b { x: 1 }\nitem:\n  <<: *b\n  y: 2"],
    ["a placeholder", 'title: "<<Title>>"'],
    ["an empty text", ""],
  ];
  for (const [what, text] of tricky) {
    test(`reads ${what} as Astro does`, () => {
      same(parseYaml(text), astro.parseYaml(text));
    });
  }

  test("refuses invalid YAML as Astro does", () => {
    const text = "title: [unclosed\nb: c: d";
    expect(() => astro.parseYaml(text)).toThrow();
    expect(() => parseYaml(text)).toThrow();
  });
});
