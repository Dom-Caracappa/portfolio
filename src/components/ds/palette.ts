// Shared names for the design-system primitives (Phase 3 step P3-4).
// Maps palette and destination names to the tokens in src/styles/tokens.css.

/** Palette colours a primitive may use as a fill or shadow. Purple is decorative only (footer stripe) and never allowed here. */
export type PaletteName = "ink" | "cream" | "teal" | "yellow" | "pink" | "blue" | "leaf";
export type Destination = "practice" | "work" | "lab" | "journal";
export type Status = "in-development" | "dormant" | "planned" | "complete" | "archived";
export type ShadowStep = "none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

const PALETTE: readonly string[] = ["ink", "cream", "teal", "yellow", "pink", "blue", "leaf"];

/** CSS value for a palette name, or "accent" (the contextual accent set by [data-destination]). */
export function colourVar(name: PaletteName | "accent"): string {
  if (name === "accent") return "var(--accent)";
  if (!PALETTE.includes(name)) {
    throw new Error(`Design system: "${name}" is not an allowed colour (purple is decorative only).`);
  }
  return `var(--color-${name})`;
}

export function destinationVar(d: Destination): string {
  return `var(--dest-${d})`;
}

export function shadowVar(step: ShadowStep): string {
  return step === "none" ? "0px" : `var(--shadow-${step})`;
}

export const statusLabels: Record<Status, string> = {
  "in-development": "In development",
  dormant: "Dormant",
  planned: "Planned",
  complete: "Complete",
  archived: "Archived",
};
