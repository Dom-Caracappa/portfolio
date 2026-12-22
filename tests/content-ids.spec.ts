// Ids in the YAML collections (Phase 5 step P5-0; audit finding G1, rule V9).
// A repeated id stops the build; src/content.config.ts runs this check on
// topics.yaml and media.yaml.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { duplicateIds, yamlDraftIds, yamlItemIds } from "../src/lib/content/ids";

test("ids are read from lines written '- id: …'", () => {
  const yaml = `# A comment\n- id: first\n  label: First\n- id: "second" # quoted\n  label: Second\n-  id: 'third'\n  label: Third\n- label: No id first\n  id: hidden\n`;
  expect(yamlItemIds(yaml)).toEqual(["first", "second", "third"]);
});

test("V9 a repeated id is reported once", () => {
  expect(duplicateIds(["a", "b", "a", "c", "a", "b"])).toEqual(["a", "b"]);
  expect(duplicateIds(["a", "b", "c"])).toEqual([]);
});

for (const file of ["topics.yaml", "media.yaml"]) {
  test(`V9 the ids in src/content/${file} are unique`, () => {
    const yaml = readFileSync(new URL(`../src/content/${file}`, import.meta.url), "utf8");
    expect(duplicateIds(yamlItemIds(yaml))).toEqual([]);
  });
}

test("draft items are found by their draft: true line (H4)", () => {
  const yaml = `- id: finished\n  kind: photo\n- id: "unfinished" # still writing\n  kind: diagram\n  draft: true\n- id: explicit\n  draft: false\n- label: no id\n  draft: true\n`;
  expect(yamlDraftIds(yaml)).toEqual(["unfinished"]);
});
