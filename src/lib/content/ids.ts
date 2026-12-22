// Ids in the YAML collections (Phase 5 step P5-0; audit finding G1, rule V9).
// Kept apart from src/content.config.ts so the tests can check it without a
// build.

/**
 * The ids in a YAML list, in order. Only an `id` written as the first line of
 * an item ("- id: …") is found; the authoring guide and templates say to
 * write it that way.
 */
export function yamlItemIds(yaml: string): string[] {
  return [...yaml.matchAll(/^-\s+id:\s*["']?([^"'\s#]+)["']?\s*(?:#.*)?$/gm)].map((m) => m[1]);
}

/** Ids that appear more than once, each listed once, in order of first repeat. */
export function duplicateIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const repeated: string[] = [];
  for (const id of ids) {
    if (seen.has(id) && !repeated.includes(id)) repeated.push(id);
    seen.add(id);
  }
  return repeated;
}

/**
 * The ids of YAML list items marked `draft: true` (H4). A page can't use a
 * draft media item until it is finished (R12).
 */
export function yamlDraftIds(yaml: string): string[] {
  const drafts: string[] = [];
  let current: string | undefined;
  for (const line of yaml.split("\n")) {
    const id = /^-\s+id:\s*["']?([^"'\s#]+)["']?\s*(?:#.*)?$/.exec(line);
    if (id) current = id[1];
    else if (/^-\s/.test(line)) current = undefined;
    else if (current && /^\s+draft:\s*true\b/.test(line)) drafts.push(current);
  }
  return drafts;
}
