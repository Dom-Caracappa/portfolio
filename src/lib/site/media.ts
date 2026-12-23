// Images from the media list, for pages (Portfolio V1; content model §6).
import { getEntry } from "astro:content";
import type { ImageUse } from "./entries";

export interface ResolvedImage {
  src: string;
  width: number;
  height: number;
  /** "" for a decorative image. */
  alt: string;
  caption?: string;
  ownWork: boolean;
  credit?: string;
  licence?: string;
  showCredit: boolean;
  /** The information a diagram, chart or screenshot shows, in words (A3). */
  textEquivalent?: string;
  describedInText: boolean;
}

/** The image an entry uses, with its provenance. Undefined if the media item has no image file. */
export async function resolveImage(use: ImageUse | undefined): Promise<ResolvedImage | undefined> {
  if (!use) return undefined;
  const id = typeof use.media === "string" ? (use.media as string) : use.media.id;
  const item = await getEntry("media", id);
  if (!item) throw new Error(`Media "${id}" isn't in src/content/media.yaml.`);
  const data = item.data as Record<string, unknown>;
  const file = data.file as { src: string; width: number; height: number } | string;
  if (typeof file === "string") return undefined;
  return {
    src: file.src,
    width: file.width,
    height: file.height,
    alt: use.purpose === "informative" ? (use.alt ?? "") : "",
    caption: use.caption,
    ownWork: data.ownWork === true,
    credit: data.credit as string | undefined,
    licence: data.licence as string | undefined,
    showCredit: use.showCredit !== false,
    textEquivalent: data.textEquivalent as string | undefined,
    describedInText: use.describedInText === true,
  };
}
