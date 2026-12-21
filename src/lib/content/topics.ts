// Looks up topics in the controlled list (src/content/topics.yaml; Phase 4
// decision Q5). Used by TopicChip and the design-system gallery (P4-4).
import { getCollection, getEntry } from "astro:content";
import type { Destination } from "~/components/ds/palette";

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

/** Every topic, in the order the list gives them. */
export async function allTopics(): Promise<Topic[]> {
  const entries = await getCollection("topics");
  return entries.map((e) => ({ id: e.id, label: e.data.label, destination: e.data.destination }));
}
