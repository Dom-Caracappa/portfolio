// Words shown for the controlled values (Portfolio V1).
import type { Entry } from "./entries";

export const workKindLabels: Record<string, string> = {
  "case-study": "Case study",
  project: "Project",
  publication: "Publication",
  research: "Research",
  artifact: "Artifact",
};
export const journalFormatLabels: Record<string, string> = { essay: "Essay", research: "Research", note: "Note" };
export const practiceKindLabels: Record<string, string> = { area: "Practice area", discipline: "Discipline", philosophy: "Philosophy" };

/** The kind of thing an entry is, in words, or undefined for lab entries (they show their status instead). */
export function kindLabel(e: Pick<Entry, "collection" | "data">): string | undefined {
  if (e.collection === "work") return workKindLabels[String(e.data.kind)];
  if (e.collection === "journal") return journalFormatLabels[String(e.data.format)];
  if (e.collection === "practice") return practiceKindLabels[String(e.data.kind)];
  return undefined;
}
