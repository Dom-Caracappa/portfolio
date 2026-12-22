// Content collections (Phase 4 step P4-2).
// The model is specified in Claude/references/content-model.md. The schemas
// live in src/lib/content/schemas.ts so tests can check them on their own.
// No page reads these collections yet: pages come in Phase 6.
import { readdirSync, readFileSync } from "node:fs";
import { defineCollection, reference, z } from "astro:content";
import { file, glob } from "astro/loaders";
import { duplicateIds, yamlDraftIds, yamlItemIds } from "./lib/content/ids";
import { isSlug, makeSchemas, SLUG_MAX } from "./lib/content/schemas";

/**
 * Entry ids come from file names, which become URLs (Q13, V9). A name that
 * isn't a valid slug stops the build instead of being silently rewritten.
 */
function slugFromFileName({ entry }: { entry: string }): string {
  const id = entry.replace(/\.md$/, "");
  if (!isSlug(id)) {
    throw new Error(
      `Content file "${entry}": file names must be lower-case words joined by hyphens, up to ${SLUG_MAX} characters, with no folders (for example civicgrid-500.md).`,
    );
  }
  return id;
}

const markdownIn = (folder: string) =>
  glob({ base: `./src/content/${folder}`, pattern: "*.md", generateId: slugFromFileName });

/** Collections stored as one YAML list each; the rest are folders of Markdown files. */
const dataFiles: Record<string, string> = { topics: "src/content/topics.yaml", media: "src/content/media.yaml" };

/**
 * The ids that exist in a collection right now. Astro 5.6 doesn't check that
 * a reference points at a real entry until a page looks it up, so the
 * schemas check it here instead (V4).
 *
 * Markdown collections: the file names. YAML collections: every item's
 * `id:`, which must be written as the first key of each item ("- id: …").
 * An id written any other way isn't found, so the build fails loudly
 * rather than letting a broken reference through.
 */
function existingIds(collection: string): Set<string> {
  const dataFile = dataFiles[collection];
  if (dataFile) {
    return new Set(yamlItemIds(readFileSync(dataFile, "utf8")));
  }
  const ids = new Set<string>();
  try {
    for (const name of readdirSync(`src/content/${collection}`)) {
      if (name.endsWith(".md")) ids.add(name.slice(0, -3));
    }
  } catch {
    // The folder doesn't exist, so the collection is empty.
  }
  return ids;
}

/**
 * Ids in the YAML collections must be unique (V9). Astro's file loader keeps
 * the last item with a repeated id and drops the others without a word, so
 * a repeat stops the build here instead (audit finding G1).
 */
for (const dataFile of Object.values(dataFiles)) {
  const repeated = duplicateIds(yamlItemIds(readFileSync(dataFile, "utf8")));
  if (repeated.length) {
    throw new Error(
      `${dataFile}: ${repeated.map((id) => `"${id}"`).join(", ")} ${repeated.length === 1 ? "is" : "are"} used as the id of more than one item. Each id must be unique (V9).`,
    );
  }
}

/** Media items marked as drafts, which a page can't use yet (H4, R12). */
function draftMediaIds(): Set<string> {
  return new Set(yamlDraftIds(readFileSync(dataFiles.media, "utf8")));
}

/** Astro's reference(), after checking that the entry exists, and isn't a draft media item. */
const checkedReference = (collection: string) =>
  z
    .string()
    .superRefine((id, ctx) => {
      if (!existingIds(collection).has(id)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `There is no "${id}" in ${collection}` });
      } else if (collection === "media" && draftMediaIds().has(id)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `"${id}" in media is a draft. Finish it, and set its draft to false, before using it` });
      }
    })
    .pipe(reference(collection as any));

const schemasWith = (image: () => any) => makeSchemas({ reference: checkedReference, image });

export const collections = {
  practice: defineCollection({
    loader: markdownIn("practice"),
    schema: ({ image }) => schemasWith(image).practice,
  }),
  work: defineCollection({
    loader: markdownIn("work"),
    schema: ({ image }) => schemasWith(image).work,
  }),
  lab: defineCollection({
    loader: markdownIn("lab"),
    schema: ({ image }) => schemasWith(image).lab,
  }),
  journal: defineCollection({
    loader: markdownIn("journal"),
    schema: ({ image }) => schemasWith(image).journal,
  }),
  topics: defineCollection({
    loader: file("src/content/topics.yaml"),
    schema: ({ image }) => schemasWith(image).topics,
  }),
  media: defineCollection({
    loader: file("src/content/media.yaml"),
    schema: ({ image }) => schemasWith(image).media,
  }),
};
