// Content collection schemas (Phase 4 step P4-2).
// The rules come from Claude/references/content-model.md; the "V" numbers
// are its validation checklist (§12) and the "A" numbers its accessibility
// requirements (§2). Astro's `reference()` and `image()` helpers are passed
// in, so tests can check these schemas without running a build.
import { z } from "astro/zod";

export interface SchemaHelpers {
  /** Astro's `reference(collection)`, or a stand-in in tests. */
  reference: (collection: string) => z.ZodType;
  /** Astro's `image()` from the schema context, or a stand-in in tests. */
  image: () => z.ZodType;
}

// ---------------------------------------------------------------------------
// Shared building blocks

/** Lower-case letters, numbers and single hyphens, up to 60 characters (Q13, V9). */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX = 60;

export function isSlug(value: string): boolean {
  return value.length <= SLUG_MAX && SLUG.test(value);
}

/**
 * A calendar date written "YYYY-MM-DD", kept as text so it is never shifted
 * through a time zone (Q6, V3, A14).
 *
 * It must be in quotes. Unquoted, the YAML parser turns 2026-12-21 into a
 * Date before this schema sees it, and silently rolls an impossible date
 * over (2026-02-30 becomes 2 March), so the check below could never run.
 */
export const plainDate = z
  .any()
  .superRefine((value, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: "custom", message });
    if (value instanceof Date) return issue('Put the date in quotes, for example date: "2026-12-21"');
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return issue('Use a date in quotes in the form "YYYY-MM-DD"');
    }
    const [y, m, d] = value.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
      issue(`${value} is not a real calendar date`);
    }
  })
  .transform((value) => value as string);

/** A BCP 47 language tag such as "en", "fr" or "es-MX" (V17, A15). */
export const languageTag = z.string().refine((value) => {
  try {
    return Intl.getCanonicalLocales(value).length === 1;
  } catch {
    return false;
  }
}, "Not a valid language tag (for example en, fr or es-MX)");

/** An absolute http(s) address. */
export const webAddress = z
  .url()
  .refine((value) => /^https?:\/\//.test(value), "Use an http or https address");

/** An absolute http(s) address, or a path on this site starting with "/". */
export const siteOrWebAddress = z
  .string()
  .refine(
    (value) => (value.startsWith("/") && !value.startsWith("//")) || webAddress.safeParse(value).success,
    "Use a path on this site (starting with /) or an http or https address",
  );

/** A placeholder left from a template, such as <<Title>> (W3; audit finding G4). No space just inside the brackets, so "x << 2 and y >> 3" isn't one. */
export const PLACEHOLDER = /<<(?!\s)[^<>]+(?<!\s)>>/;
/**
 * The start of the message for a value that still holds a placeholder. The
 * build names the field in front of it ("title: Still holds…"); the content
 * checker words it "`title` still holds…" (check-all.mjs).
 */
export const PLACEHOLDER_MESSAGE = "Still holds the placeholder";
/** Fails a value that still holds a placeholder. */
const noPlaceholder = (value: string, ctx: z.RefinementCtx) => {
  const match = PLACEHOLDER.exec(value);
  if (match) {
    ctx.addIssue({ code: "custom", message: `${PLACEHOLDER_MESSAGE} ${match[0]}. Replace it with your text` });
  }
};

const text = (max?: number) =>
  (max ? z.string().trim().min(1).max(max) : z.string().trim().min(1)).superRefine(noPlaceholder);
const textList = z.array(text());

// ---------------------------------------------------------------------------
// Value lists

export const destinations = ["practice", "work", "lab", "journal"] as const;
export const workKinds = ["case-study", "project", "publication", "research", "artifact"] as const;
export const labStatuses = ["in-development", "dormant", "planned", "complete", "archived"] as const;
export const journalFormats = ["essay", "research", "note"] as const;
export const practiceKinds = ["area", "discipline", "philosophy"] as const;
export const imageKinds = ["photo", "illustration", "diagram", "chart", "screenshot", "logo"] as const;
/** Kinds that carry substantive information and need a text equivalent (A3, V12). */
export const informationKinds = ["diagram", "chart", "screenshot"] as const;

/** Sections a case study's body must have, in this order (Q8, V7). */
export const caseStudySections = ["Problem", "My role", "Approach", "Work performed", "Artifact", "Outcomes"] as const;

// ---------------------------------------------------------------------------
// Drafts (workbench architecture H4, approved by Dom on 2026-12-22)
//
// A draft is still being written. It may hold <<placeholders>> and leave
// required fields out, so a copied template can be committed and merged
// without breaking the build (friction log C14). Every other rule still
// applies: unknown fields, wrong values that aren't placeholders, and
// aiGenerated: true all fail. A draft isn't built. Once `draft` is false,
// every rule applies in full, as before.

/** The value at a path in an entry. */
function valueAt(data: unknown, path: PropertyKey[]): unknown {
  return path.reduce<unknown>((value, key) => (value == null ? undefined : (value as Record<PropertyKey, unknown>)[key]), data);
}

/**
 * Whether a schema issue is only unfinished work: a field left out or
 * empty, a value that is still a placeholder, or a use of a draft media
 * item. Anything else is a real mistake, even in a draft.
 */
export function isUnfinished(issue: z.core.$ZodIssue, entry: unknown): boolean {
  const value = valueAt(entry, issue.path);
  if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) return true;
  if (typeof value === "string" && PLACEHOLDER.test(value)) return true;
  return issue.message.includes("is a draft");
}

/** Whether an entry is marked as a draft. */
export const isDraft = (entry: unknown): boolean =>
  typeof entry === "object" && entry !== null && (entry as { draft?: unknown }).draft === true;

/** A schema that lets a draft's unfinished fields through, and applies every other rule. */
function draftAware(schema: z.ZodType): z.ZodType {
  return z.unknown().transform((value, ctx) => {
    const result = schema.safeParse(value);
    if (result.success) return result.data;
    const draft = isDraft(value);
    const problems = result.error.issues.filter((issue) => !(draft && isUnfinished(issue, value)));
    if (problems.length === 0) return value;
    // Each problem is passed on with its own path and message, as the build
    // reports it ("title: …"). Its code becomes "custom": Zod 4 takes back
    // only issues it is building, not finished ones.
    for (const issue of problems) ctx.addIssue({ code: "custom", path: [...issue.path], message: issue.message });
    return z.NEVER;
  });
}

// ---------------------------------------------------------------------------
// Schemas

export function makeSchemas({ reference, image }: SchemaHelpers) {
  /**
   * One use of an image (§6.2): informative with alt text, or decorative
   * with no alt at all, rendered as alt="" (A1, A2, V10).
   */
  const imageUse = z.discriminatedUnion("purpose", [
    z
      .object({
        purpose: z.literal("informative"),
        media: reference("media"),
        alt: text(250),
        caption: text().optional(),
        showCredit: z.boolean().optional(),
        describedInText: z.boolean().optional(),
      })
      .strict(),
    z
      .object({
        purpose: z.literal("decorative"),
        media: reference("media"),
        caption: text().optional(),
        showCredit: z.boolean().optional(),
      })
      .strict(),
  ]);

  /** Fields shared by practice, work, lab and journal (§4). */
  const entryFields = {
    title: text(120),
    summary: text(240),
    updated: plainDate.optional(),
    draft: z.boolean().default(false),
    lang: languageTag.optional(),
    cover: imageUse.optional(),
    figures: z.array(imageUse).optional(),
  };

  const topicList = z.array(reference("topics"));

  /** `updated` may not be earlier than `date` (V3). */
  const datesInOrder = (data: { date?: string; updated?: string }, ctx: z.RefinementCtx) => {
    if (data.date && data.updated && data.updated < data.date) {
      ctx.addIssue({ code: "custom", path: ["updated"], message: "`updated` is earlier than `date`" });
    }
  };

  const artifact = z
    .object({
      label: text(),
      href: siteOrWebAddress,
      format: text(),
      size: text().optional(),
      lang: languageTag.optional(),
    })
    .strict()
    .superRefine((value, ctx) => {
      // A download says its format and size in the link text (A10).
      if (value.format.toUpperCase() !== "HTML" && !value.size) {
        ctx.addIssue({ code: "custom", path: ["size"], message: "A download needs its size, for example \"1.2 MB\"" });
      }
    });

  const work = z
    .object({
      ...entryFields,
      kind: z.enum(workKinds),
      date: plainDate,
      topics: topicList.min(1, "Give at least one topic"),
      role: text().optional(),
      context: text().optional(),
      practice: z.array(reference("practice")).optional(),
      tools: textList.optional(),
      linkTo: siteOrWebAddress.optional(),
      artifacts: z.array(artifact).optional(),
      featured: z.boolean().default(false),
      venue: text().optional(),
      citation: text().optional(),
    })
    .strict()
    .superRefine((data, ctx) => {
      datesInOrder(data, ctx);
      if (data.kind === "case-study" && !data.role) {
        ctx.addIssue({ code: "custom", path: ["role"], message: "A case study needs `role` (Charter §5.2)" });
      }
      if (data.kind === "publication" && !data.venue) {
        ctx.addIssue({ code: "custom", path: ["venue"], message: "A publication needs `venue`" });
      }
    });

  const lab = z
    .object({
      ...entryFields,
      date: plainDate,
      topics: topicList.min(1, "Give at least one topic"),
      status: z.enum(labStatuses),
      works: textList,
      planned: textList,
      limitations: textList,
      linkTo: siteOrWebAddress.optional(),
      repository: webAddress.optional(),
    })
    .strict()
    .superRefine((data, ctx) => {
      datesInOrder(data, ctx);
      // Empty only for planned work (Q12, V6).
      if (data.status !== "planned") {
        if (data.works.length === 0) {
          ctx.addIssue({ code: "custom", path: ["works"], message: "Say what works; only a planned entry may leave this empty" });
        }
        if (data.limitations.length === 0) {
          ctx.addIssue({ code: "custom", path: ["limitations"], message: "State the limitations; only a planned entry may leave this empty" });
        }
      }
    });

  const journal = z
    .object({
      ...entryFields,
      date: plainDate,
      topics: topicList.min(1, "Give at least one topic"),
      format: z.enum(journalFormats),
    })
    .strict()
    .superRefine(datesInOrder);

  const practice = z
    .object({
      ...entryFields,
      date: plainDate.optional(),
      topics: topicList.optional(),
      kind: z.enum(practiceKinds),
      order: z.number().int().min(1),
      competencies: textList.optional(),
      methods: textList.optional(),
    })
    .strict()
    .superRefine(datesInOrder);

  const topics = z
    .object({
      id: z.string().refine(isSlug, "Topic ids are lower-case words joined by hyphens"),
      label: text(),
      destination: z.enum(destinations).optional(),
      description: text().optional(),
    })
    .strict();

  /** Provenance every media file shares (§6.1, Charter §7, V11). */
  const provenance = {
    id: z.string().refine(isSlug, "Media ids are lower-case words joined by hyphens"),
    /** A media item still being written (H4). A page can't use it until it is finished (R12). */
    draft: z.boolean().default(false),
    creator: text(),
    ownWork: z.boolean(),
    credit: text().optional(),
    licence: text().optional(),
    sourceUrl: webAddress.optional(),
    aiGenerated: z.literal(false, { error: "Set `aiGenerated: false`. AI-generated media can't be used (Charter §7)" }),
  };

  const mediaPath = z
    .string()
    .regex(/^\/media\/[^\s]+$/, "Put video and audio in public/media/ and give the path as /media/…")
    .superRefine(noPlaceholder);

  const media = z
    .discriminatedUnion("kind", [
      ...imageKinds.map((kind) =>
        z
          .object({
            ...provenance,
            kind: z.literal(kind),
            file: image(),
            textEquivalent: text().optional(),
          })
          .strict(),
      ),
      z
        .object({
          ...provenance,
          kind: z.literal("video"),
          file: mediaPath,
          /** A video with no sound at all needs no captions or audio description, only a transcript (1.2.1). */
          silent: z.boolean().default(false),
          captions: mediaPath.optional(),
          transcript: text(),
          audioDescription: z.union([mediaPath, z.literal("visuals-in-audio")]).optional(),
        })
        .strict(),
      z
        .object({
          ...provenance,
          kind: z.literal("audio"),
          file: mediaPath,
          transcript: text(),
        })
        .strict(),
      // `as unknown as`: discriminatedUnion() needs a list TypeScript knows is
      // non-empty. This one starts with a spread array (one schema per image
      // kind), so TypeScript can't tell; without the cast it reports TS2345.
    ] as unknown as [z.core.$ZodTypeDiscriminable, ...z.core.$ZodTypeDiscriminable[]])
    .superRefine((value, ctx) => {
      // The cast above leaves the union's type unknown to TypeScript; every
      // option is an object, so its fields are read by name.
      const data = value as Record<string, unknown>;
      if (data.ownWork === false) {
        for (const field of ["credit", "licence"]) {
          if (!data[field]) {
            ctx.addIssue({ code: "custom", path: [field], message: `Media that isn't your own work needs \`${field}\`` });
          }
        }
      }
      if ((informationKinds as readonly string[]).includes(data.kind as string) && !data.textEquivalent) {
        ctx.addIssue({
          code: "custom",
          path: ["textEquivalent"],
          message: `A ${data.kind} needs \`textEquivalent\`: the information it shows, in words (A3)`,
        });
      }
      if (data.kind === "video" && data.silent !== true) {
        if (!data.captions) {
          ctx.addIssue({ code: "custom", path: ["captions"], message: "A video with sound needs captions (WebVTT)" });
        }
        if (!data.audioDescription) {
          ctx.addIssue({
            code: "custom",
            path: ["audioDescription"],
            message: "Give an audio-described version, or `visuals-in-audio` if the soundtrack already conveys everything shown",
          });
        }
      }
    });

  /** Every rule in full, whatever `draft` says. The content tests and `pnpm content:check` use these to list a draft's unfinished fields. */
  const strict = { work, lab, journal, practice, topics, media };

  return {
    work: draftAware(work),
    lab: draftAware(lab),
    journal: draftAware(journal),
    practice: draftAware(practice),
    topics,
    media: draftAware(media),
    imageUse,
    strict,
  };
}
