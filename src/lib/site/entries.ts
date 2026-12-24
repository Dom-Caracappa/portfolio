// Published content for the site's pages (Portfolio V1).
//
// Every page reads entries through these helpers, never through
// getCollection directly, so drafts are left out in one place. A draft may
// hold <<placeholders>> and leave fields out (decision 0050, H4); it never
// reaches a public page. The workbench's preview is the only place a draft
// is rendered, and it runs in `astro dev` only.
import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import type { Destination } from "~/components/ds/palette";
import { ENTRY_COLLECTIONS } from "~/lib/content/collections.mjs";

export type EntryCollection = (typeof ENTRY_COLLECTIONS)[number];

/** An image used by an entry (content model §6.2). */
export interface ImageUse {
  purpose: "informative" | "decorative";
  media: { collection: "media"; id: string };
  alt?: string;
  caption?: string;
  showCredit?: boolean;
  describedInText?: boolean;
}

/** Fields every entry has. Drafts may lack any of them, so pages that show drafts must not assume them. */
export interface EntryData {
  title: string;
  summary: string;
  date?: string;
  updated?: string;
  draft?: boolean;
  lang?: string;
  topics?: { collection: "topics"; id: string }[];
  cover?: ImageUse;
  figures?: ImageUse[];
  [field: string]: unknown;
}

export interface Entry {
  collection: EntryCollection;
  id: string;
  data: EntryData;
  body?: string;
  /** For render(). */
  raw: CollectionEntry<EntryCollection>;
}

export const collectionNames: Record<EntryCollection, { label: string; singular: string; path: string; destination: Destination }> = {
  practice: { label: "Practice", singular: "Practice area", path: "/practice/", destination: "practice" },
  work: { label: "Work", singular: "Work", path: "/work/", destination: "work" },
  lab: { label: "Laboratory", singular: "Experiment", path: "/lab/", destination: "lab" },
  journal: { label: "Journal", singular: "Journal entry", path: "/journal/", destination: "journal" },
};

const wrap = (collection: EntryCollection, e: CollectionEntry<EntryCollection>): Entry => ({
  collection,
  id: e.id,
  // `as unknown as`: the four collections have different data types, and
  // EntryData is the shared view pages use. It promises fields (title,
  // summary) that only a published entry is sure to have: entries() returns
  // published entries only, and entry() callers that may get a draft (the
  // workbench preview) must not assume them.
  data: e.data as unknown as EntryData,
  body: e.body,
  raw: e,
});

const newestFirst = (a: Entry, b: Entry) => String(b.data.date ?? "").localeCompare(String(a.data.date ?? "")) || a.data.title.localeCompare(b.data.title);

/** Whether an entry is published: anything not marked draft. */
export const isPublished = (data: { draft?: unknown }) => data.draft !== true;

/**
 * Published entries of a collection, newest first; practice by its `order`.
 * Never drafts: the sort relies on every entry having a title, which the
 * content rules guarantee only once an entry is published.
 */
export async function entries(collection: EntryCollection): Promise<Entry[]> {
  const all = await getCollection(collection, (e) => isPublished(e.data as { draft?: unknown }));
  const list = all.map((e) => wrap(collection, e));
  if (collection === "practice") return list.sort((a, b) => Number(a.data.order ?? 999) - Number(b.data.order ?? 999));
  return list.sort(newestFirst);
}

/** One entry, published or not. Returns undefined if it doesn't exist. */
export async function entry(collection: EntryCollection, id: string): Promise<Entry | undefined> {
  const e = await getEntry(collection, id);
  return e ? wrap(collection, e as CollectionEntry<EntryCollection>) : undefined;
}

/**
 * Where an entry is read. An entry with `linkTo` points there (an existing
 * page or another site); otherwise it has its own page.
 */
export function hrefFor(e: Pick<Entry, "collection" | "id" | "data">): string {
  const linkTo = e.data.linkTo;
  return typeof linkTo === "string" ? linkTo : `${collectionNames[e.collection].path}${e.id}/`;
}

/** Whether an entry links to another website. */
export const isExternal = (e: Pick<Entry, "data">) => typeof e.data.linkTo === "string" && /^https?:\/\//.test(e.data.linkTo);

/** Whether an entry has its own page on this site. */
export const hasOwnPage = (e: Pick<Entry, "data">) => typeof e.data.linkTo !== "string";

/** Topic ids of an entry. A draft's unfinished <<placeholder>> is left out, so its preview still renders. */
export const topicIds = (e: Pick<Entry, "data">): string[] =>
  (Array.isArray(e.data.topics) ? e.data.topics : []).map((t) => (typeof t === "string" ? t : t.id)).filter((t) => !t.includes("<<"));

/** Published entries in any collection that share a topic with `e`, most shared topics first. */
export async function related(e: Entry, limit = 3): Promise<Entry[]> {
  const mine = new Set(topicIds(e));
  if (mine.size === 0) return [];
  // This order decides ties, so it stays as it is (collections.mjs).
  const order: EntryCollection[] = ["work", "lab", "journal", "practice"];
  const pool = (await Promise.all(order.map((c) => entries(c)))).flat();
  return pool
    .filter((other) => !(other.collection === e.collection && other.id === e.id))
    .map((other) => ({ other, shared: topicIds(other).filter((t) => mine.has(t)).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || newestFirst(a.other, b.other))
    .slice(0, limit)
    .map((x) => x.other);
}

/** Published entries, in any collection, with this topic. */
export async function withTopic(topic: string): Promise<Entry[]> {
  const pool = (await Promise.all(ENTRY_COLLECTIONS.map((c) => entries(c)))).flat();
  return pool.filter((e) => topicIds(e).includes(topic));
}

/** Published work entries that name this practice area. */
export async function workForPractice(practiceId: string): Promise<Entry[]> {
  return (await entries("work")).filter((w) =>
    ((w.data.practice as { id: string }[] | undefined) ?? []).some((p) => (typeof p === "string" ? p : p.id) === practiceId),
  );
}

/** Minutes to read a body, at 220 words a minute; at least 1. */
export function readingMinutes(body: string | undefined): number {
  const words = (body ?? "").replace(/[#>*_`[\]()-]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
