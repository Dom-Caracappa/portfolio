// Looks up topics in the controlled list (src/content/topics.yaml; Phase 4
// decision Q5). Used by TopicChip and the design-system gallery (P4-4).
import { readFileSync } from "node:fs";
import { getCollection, getEntry } from "astro:content";
import type { Destination } from "~/components/ds/palette";
import { yamlItemIds } from "./ids";

export interface Topic {
  id: string;
  label: string;
  destination?: Destination;
}

/** The topic with this id. Throws, stopping the build, if the id isn't in the list. */
export async function topicById(id: string): Promise<Topic> {
  const entry = await getEntry("topics", id);
  if (!entry) {
    throw new Error(`Topic "${id}" is not in src/content/topics.yaml. Use an id from that list, or add the topic there first.`);
  }
  return { id: entry.id, label: entry.data.label, destination: entry.data.destination };
}

/**
 * Every topic, in the order the list gives them. Astro 7 returns a YAML
 * collection sorted by id, so the order is read from the file itself
 * (decision 0064).
 */
export async function allTopics(): Promise<Topic[]> {
  const order = yamlItemIds(readFileSync("src/content/topics.yaml", "utf8"));
  const entries = await getCollection("topics");
  return entries
    .map((e) => ({ id: e.id, label: e.data.label, destination: e.data.destination }))
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}
