// @ts-check
// Adding an image to the media list (Portfolio V1; requirements R14–R16;
// content model §6). Checks the record is complete before anything is
// written: who made it, whether it's your own work, credit and licence
// otherwise, a text equivalent for a diagram, chart or screenshot, and a
// confirmation that it isn't AI-generated. Returns what to write; the
// endpoint writes it.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isRecord, WriteError, yaml } from "./write.mjs";

export const IMAGE_KINDS = ["photo", "illustration", "diagram", "chart", "screenshot", "logo"];
const NEEDS_TEXT = ["diagram", "chart", "screenshot"];

/**
 * File types the site's images may use, with the bytes each starts with.
 * @type {Record<string, (bytes: Buffer) => boolean>}
 */
const SIGNATURES = {
  png: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  jpg: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  webp: (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP",
  gif: (b) => b.subarray(0, 4).toString("latin1") === "GIF8",
};

/** A field's text, trimmed; "" for anything that isn't text. @param {unknown} v */
const text = (v) => (typeof v === "string" ? v.trim() : "");

/**
 * @param {string} root
 * @param {unknown} item the record's fields
 * @param {unknown} fileName the uploaded file's name, for its type
 * @param {unknown} data the file, as base64
 * @param {number} maxBytes
 */
export function addMedia(root, item, fileName, data, maxBytes) {
  if (!isRecord(item)) throw new WriteError("No media record was given.");
  const id = text(item.id);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 60) throw new WriteError("The id must be lower-case letters, digits and single hyphens, up to 60 characters, such as civicgrid-diagram.");
  const kind = text(item.kind);
  if (!IMAGE_KINDS.includes(kind)) throw new WriteError(`Kind must be one of ${IMAGE_KINDS.join(", ")}. Video and audio are added by hand (authoring guide §7).`);

  const missing = [];
  if (!text(item.creator)) missing.push("who made it (creator)");
  if (typeof item.ownWork !== "boolean") missing.push("whether it's your own work");
  if (item.ownWork === false && !text(item.credit)) missing.push("the credit to show");
  if (item.ownWork === false && !text(item.licence)) missing.push("the licence");
  if (NEEDS_TEXT.includes(kind) && !text(item.textEquivalent)) missing.push(`a text equivalent (every ${kind} needs one)`);
  if (item.aiGenerated !== false) missing.push("confirmation that it isn't AI-generated");
  if (missing.length) throw new WriteError(`Nothing was added. The record still needs: ${missing.join("; ")}.`);
  if (text(item.sourceUrl) && !/^https:\/\//.test(text(item.sourceUrl))) throw new WriteError("The source address must start with https://.");

  const ext = String(fileName ?? "").toLowerCase().match(/\.(png|jpe?g|webp|gif)$/)?.[1]?.replace("jpeg", "jpg");
  if (!ext) throw new WriteError("The file must be a PNG, JPEG, WebP or GIF image.");
  const bytes = Buffer.from(String(data ?? ""), "base64");
  if (bytes.length === 0) throw new WriteError("The file is empty.");
  if (bytes.length > maxBytes) throw new WriteError(`The file is larger than ${Math.round(maxBytes / 1024 / 1024)} MB. Make it smaller first.`);
  if (!SIGNATURES[ext](bytes)) throw new WriteError(`The file's name says .${ext}, but its contents aren't a ${ext.toUpperCase()} image.`);

  const listPath = join(root, "src/content/media.yaml");
  const current = existsSync(listPath) ? readFileSync(listPath, "utf8") : "";
  const list = (current.trim() ? yaml.load(current) : []) ?? [];
  if (Array.isArray(list) && list.some((m) => m?.id === id)) throw new WriteError(`There's already a media item called "${id}". Choose another id.`);

  const record = {
    id,
    kind,
    ...(item.draft === true ? { draft: true } : {}),
    file: `../assets/media/${id}.${ext}`,
    creator: text(item.creator),
    ownWork: item.ownWork,
    ...(text(item.credit) ? { credit: text(item.credit) } : {}),
    ...(text(item.licence) ? { licence: text(item.licence) } : {}),
    ...(text(item.sourceUrl) ? { sourceUrl: text(item.sourceUrl) } : {}),
    aiGenerated: false,
    ...(text(item.textEquivalent) ? { textEquivalent: text(item.textEquivalent) } : {}),
  };
  const block = yaml.dump([record], { lineWidth: -1, quotingType: '"', forceQuotes: false });
  const yamlText = `${current.replace(/\s*$/, "\n")}\n# Added with the workbench.\n${block}`;

  return { imageFile: `src/assets/media/${id}.${ext}`, imageBytes: bytes, yamlText };
}
