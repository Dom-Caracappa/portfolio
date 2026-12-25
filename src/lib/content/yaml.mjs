// @ts-check
// YAML, read the way Astro reads it (decision 0064).
//
// Astro 7 reads front matter and the YAML collections with the `yaml`
// package and the options below (its internal helper,
// @astrojs/internal-helpers/yaml). The content checker and the workbench use
// the same package and options, so they see exactly what the build sees.
// tests/content-yaml.spec.ts compares the two on every content file.
import { parseDocument, stringify, YAMLParseError } from "yaml";

/**
 * The value a YAML text holds, as Astro reads it. Throws the first error if
 * the text isn't valid YAML.
 * @param {string} text
 * @param {{ dates?: boolean }} [options] `dates: false` keeps unquoted dates
 *   as text instead of turning them into Dates, for showing them as written
 * @returns {unknown} undefined for an empty text
 */
export function parseYaml(text, { dates = true } = {}) {
  const document = parseDocument(text, { customTags: dates ? ["timestamp"] : [], merge: true, schema: "core" });
  if (document.errors.length > 0) throw document.errors[0];
  if (document.contents === null) return undefined;
  return document.toJS();
}

/**
 * Front matter as Astro takes it: the value parseYaml read, or no fields if
 * it isn't an object or a list (Astro's parseFrontmatter). A list then fails
 * the schemas, as it does in the build.
 * @param {unknown} parsed
 * @returns {Record<string, unknown>}
 */
export function asFrontmatter(parsed) {
  if (typeof parsed !== "object" || parsed === null) return {};
  // An object or a list: its fields are read by name, and the schemas check them.
  return /** @type {Record<string, unknown>} */ (parsed);
}

/**
 * Where and why a text couldn't be read as YAML: its 1-based line, if the
 * error gives one, and the reason in a sentence, without the position.
 * @param {unknown} error what parseYaml threw
 * @returns {{ line: number | undefined, reason: string }}
 */
export function yamlFailure(error) {
  if (error instanceof YAMLParseError) {
    const reason = error.message.split("\n")[0].replace(/ at line \d+, column \d+:?$/, "");
    return { line: error.linePos?.[0].line, reason };
  }
  return { line: undefined, reason: error instanceof Error ? error.message : String(error) };
}

/**
 * A value written as YAML: one field per line, never folded, and quoted
 * with double quotes only where YAML needs quotes.
 * @param {unknown} value
 */
export function toYaml(value) {
  return stringify(value, { lineWidth: 0, singleQuote: false });
}
