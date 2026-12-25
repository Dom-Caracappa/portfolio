// @ts-check
// The workbench's local endpoint (Phase 5 step P5-4a; architecture H6;
// requirements R7, R13, R23, R31). Added to the dev server only, by the
// workbench integration.
//
// Safety (H6):
// - The dev server listens on localhost, its default. Whatever it listens
//   on, the endpoint and the workbench's pages answer only connections from
//   this computer: the connection's own address must be a loopback address
//   (decision 0059). Headers can be forged by any program; the address can't.
// - Every request must come from the dev server's own page: its Origin must
//   be a localhost address on this server's port, and it must send JSON,
//   which a form on another website can't send without the browser asking.
// - Every request must carry the token made when the dev server started.
//   Only the workbench's pages know it.
// - Paths are resolved, symbolic links included, and refused outside
//   src/content/, src/assets/ and public/media/ (R7).
// - A save is refused if the file changed since it was loaded, so a hand
//   edit is never overwritten.
// - It runs no shell commands and no git (R23), and uses no network (R31).
//
// Routes, all POST with a JSON body:
// - /_workbench/api/load  { file }                    → { hash, fields, body }
// - /_workbench/api/check { file, changes, body? }    → { problems }   (writes nothing)
// - /_workbench/api/save  { file, hash, changes, body? } → { hash, problems }
// - /_workbench/api/new   { collection, id, changes, body? } → { file, hash, problems }
// - /_workbench/api/media { item, fileName, data }    → { file, problems }
//   Adds an image to src/assets/media/ and its record to media.yaml. Refuses
//   an item whose provenance or accessibility text is incomplete (R15).
import { createHash, randomUUID } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { checkAll } from "../lib/content/check-all.mjs";
import { addMedia } from "./media.mjs";
import { editEntry, isRecord, newEntry, readEntry, WriteError } from "./write.mjs";

/** The only folders the workbench may write in (R7). */
export const WRITABLE = ["src/content", "src/assets", "public/media"];
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const MAX_BODY = 1024 * 1024;
/** An image of up to 8 MB, sent as base64 text. */
const MAX_MEDIA_FILE = 8 * 1024 * 1024;
const MAX_MEDIA_BODY = Math.ceil(MAX_MEDIA_FILE * 1.4) + 64 * 1024;

/** @typedef {import("node:http").IncomingMessage} Request */
/** @typedef {import("node:http").ServerResponse} Response */

/**
 * A request's JSON body. Every field is checked before it is used.
 * @typedef {{ file?: unknown, hash?: unknown, changes?: unknown, body?: unknown, collection?: unknown, id?: unknown, item?: unknown, fileName?: unknown, data?: unknown }} Body
 */

/** @param {string | Buffer} text */
export const hashOf = (text) => createHash("sha256").update(text).digest("hex");

/**
 * True if a connection's address is this computer: 127.0.0.0/8, ::1, or an
 * IPv4 loopback address on an IPv6 socket (::ffff:127.x.x.x). Anything else,
 * a missing address included, is false (decision 0059).
 * @param {string | undefined} address the socket's remoteAddress
 */
export function isLoopback(address) {
  if (typeof address !== "string") return false;
  if (address === "::1") return true;
  const v4 = address.startsWith("::ffff:") ? address.slice(7) : address;
  return /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v4);
}

/**
 * Connect middleware for the workbench's pages: refuses /_workbench… to any
 * connection that isn't from this computer, so a phone or another computer
 * on the network never sees the token, the drafts or the Changes screen
 * when the dev server runs with --host (decision 0059).
 * @param {Request} req
 * @param {Response} res
 * @param {() => void} next
 */
export function localPagesOnly(req, res, next) {
  const path = (req.url ?? "/").split("?")[0];
  if (!/^\/_workbench(\/|$)/.test(path) || isLoopback(req.socket?.remoteAddress)) return next();
  res.statusCode = 403;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end("The workbench opens only on the computer running the dev server.");
}

/** A refusal: the status and a message in plain words. */
class Refusal extends Error {
  /** @param {number} status @param {string} message */
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * The absolute path for `file`, if it is inside a writable folder; otherwise
 * a refusal. Symbolic links are followed for the parts that exist.
 * @param {string} root
 * @param {unknown} file a path from the project root
 */
export function allowedPath(root, file) {
  if (typeof file !== "string" || file === "" || file.includes("\0")) throw new Refusal(400, "No file was given.");
  const realRoot = realpathSync(root);
  const path = resolve(realRoot, file);
  // Follow links in the deepest part that exists, so a link can't lead outside.
  let existing = path;
  while (!existsSync(existing)) existing = dirname(existing);
  const real = join(realpathSync(existing), relative(existing, path));
  const inside = WRITABLE.some((folder) => {
    const base = join(realRoot, folder);
    return real.startsWith(base + sep);
  });
  if (!inside) throw new Refusal(403, `The workbench only writes inside ${WRITABLE.join(", ")}. "${file}" is outside them.`);
  return real;
}

/**
 * The project's problems with `file` written as `text`, from a temporary copy. Writes nothing in the project.
 * @param {string} root
 * @param {string} file a path from the project root
 * @param {string} text
 */
async function problemsWith(root, file, text) {
  const copy = mkdtempSync(join(tmpdir(), "workbench-check-"));
  try {
    cpSync(join(root, "src", "content"), join(copy, "src", "content"), { recursive: true });
    if (existsSync(join(root, "src", "assets"))) cpSync(join(root, "src", "assets"), join(copy, "src", "assets"), { recursive: true });
    writeFileSync(join(copy, file), text);
    return (await checkAll(copy)).filter((p) => p.file === file);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
}

/** The fields the form shows, and those it leaves to hand edits. @param {string} text */
function describe(text) {
  const entry = readEntry(text);
  return {
    fields: Object.fromEntries(entry.fields.map((f) => [f.name, f.value])),
    lines: Object.fromEntries(entry.fields.map((f) => [f.name, f.start + 1])),
    body: entry.body,
  };
}

/**
 * Reads a JSON body of at most `limit` bytes (1 MB unless said otherwise).
 * @param {Request} req
 * @returns {Promise<unknown>}
 */
function readJson(req, limit = MAX_BODY) {
  return new Promise((done, fail) => {
    let size = 0;
    /** @type {Buffer[]} */
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        fail(new Refusal(413, `The request is larger than ${Math.round(limit / 1024 / 1024)} MB.`));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        done(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        fail(new Refusal(400, "The request isn't valid JSON."));
      }
    });
    req.on("error", fail);
  });
}

/**
 * Checks that a request comes from the workbench's own page (H6).
 * @param {import("node:http").IncomingMessage} req
 * @param {string} token
 */
export function checkRequest(req, token) {
  if (!isLoopback(req.socket?.remoteAddress)) throw new Refusal(403, "The workbench only answers requests from this computer.");
  if (req.method !== "POST") throw new Refusal(405, "Only POST is accepted.");
  const host = req.headers.host ?? "";
  const hostname = host.replace(/:\d+$/, "");
  if (!LOCAL_HOSTS.has(hostname)) throw new Refusal(403, "The workbench only answers on localhost.");
  if (req.headers.origin !== `http://${host}`) throw new Refusal(403, "The request didn't come from the workbench's own page.");
  if (!/^application\/json\b/.test(req.headers["content-type"] ?? "")) throw new Refusal(415, "The request must be JSON.");
  if (req.headers["x-workbench-token"] !== token) throw new Refusal(403, "The request's token is missing or out of date. Reload the page.");
}

/**
 * A request's field changes. JSON has no undefined: the form sends null for
 * a field to remove.
 * @param {unknown} changes
 * @returns {Record<string, unknown>}
 */
function removals(changes) {
  if (changes === undefined || changes === null) return {};
  if (!isRecord(changes)) throw new Refusal(400, "The changes must be a set of fields.");
  return Object.fromEntries(Object.entries(changes).map(([k, v]) => [k, v === null ? undefined : v]));
}

/**
 * A request's body text, or undefined if it sent none.
 * @param {unknown} body
 * @returns {string | undefined}
 */
function bodyText(body) {
  if (body === undefined) return undefined;
  if (typeof body !== "string") throw new Refusal(400, "The body must be text.");
  return body;
}

/**
 * The endpoint as Connect middleware, for Vite's dev server.
 * @param {{ root: string, token?: string }} options
 */
export function createApi({ root, token = randomUUID() }) {
  /** @type {Record<string, (request: Body) => Promise<object>>} */
  const routes = {
    async load({ file }) {
      const path = allowedPath(root, file);
      if (!existsSync(path)) throw new Refusal(404, `"${file}" doesn't exist.`);
      const text = readFileSync(path, "utf8");
      return { hash: hashOf(text), ...describe(text) };
    },
    async check({ file, changes = {}, body }) {
      const path = allowedPath(root, file);
      const rel = relative(realpathSync(root), path);
      const current = existsSync(path) ? readFileSync(path, "utf8") : undefined;
      if (current === undefined) throw new Refusal(404, `"${file}" doesn't exist.`);
      return { problems: await problemsWith(root, rel, editEntry(current, removals(changes), { body: bodyText(body) })) };
    },
    async save({ file, hash, changes = {}, body }) {
      const path = allowedPath(root, file);
      const rel = relative(realpathSync(root), path);
      if (!existsSync(path)) throw new Refusal(404, `"${file}" doesn't exist.`);
      const current = readFileSync(path, "utf8");
      if (hash !== hashOf(current)) throw new Refusal(409, `"${file}" changed since the form loaded it, perhaps by a hand edit. Reload to see the change; nothing was saved.`);
      const text = editEntry(current, removals(changes), { body: bodyText(body) });
      if (text !== current) writeFileSync(path, text);
      return { hash: hashOf(text), problems: await problemsWith(root, rel, text) };
    },
    async new({ collection, id, changes = {}, body }) {
      if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
        throw new Refusal(400, "The id must be lower-case letters, digits and single hyphens, such as my-new-entry.");
      }
      if (typeof collection !== "string") throw new Refusal(400, "No collection was given.");
      const file = `src/content/${collection}/${id}.md`;
      const path = allowedPath(root, file);
      if (existsSync(path)) throw new Refusal(409, `"${file}" already exists. Choose another id.`);
      const text = newEntry(root, collection, removals(changes), { body: bodyText(body) });
      // Astro's dev server doesn't notice the first file in a collection that
      // was empty when it started, so the preview needs a restart then.
      const folder = dirname(path);
      const first = !existsSync(folder) || !readdirSync(folder).some((n) => n.endsWith(".md"));
      writeFileSync(path, text, { flag: "wx" });
      return { file, hash: hashOf(text), first, problems: await problemsWith(root, file, text) };
    },
    async media({ item, fileName, data }) {
      const { imageFile, imageBytes, yamlText } = addMedia(root, item, fileName, data, MAX_MEDIA_FILE);
      const imagePath = allowedPath(root, imageFile);
      const listPath = allowedPath(root, "src/content/media.yaml");
      if (existsSync(imagePath)) throw new Refusal(409, `"${imageFile}" already exists. Choose another id.`);
      // Every check has passed: only now create the folder and write. The
      // image goes first; if the media list can't be written, the image is
      // removed again, so there's never an image without its record.
      mkdirSync(dirname(imagePath), { recursive: true });
      writeFileSync(imagePath, imageBytes, { flag: "wx" });
      try {
        writeFileSync(listPath, yamlText);
      } catch (error) {
        rmSync(imagePath, { force: true });
        throw error;
      }
      const problems = (await checkAll(root)).filter((p) => p.file === "src/content/media.yaml" && isRecord(item) && p.entry === item.id);
      return { file: imageFile, problems };
    },
  };

  /** @param {Request} req @param {Response} res @param {() => void} next */
  return async function workbenchApi(req, res, next) {
    const url = new URL(req.url ?? "/", "http://localhost");
    const name = url.pathname.replace(/^\/_workbench\/api\//, "").replace(/\/$/, "");
    if (!url.pathname.startsWith("/_workbench/api/")) return next();
    /** @param {number} status @param {unknown} data */
    const send = (status, data) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(data));
    };
    try {
      if (!Object.hasOwn(routes, name)) throw new Refusal(404, "There's no such workbench action.");
      checkRequest(req, token);
      const request = await readJson(req, name === "media" ? MAX_MEDIA_BODY : MAX_BODY);
      if (!isRecord(request)) throw new Refusal(400, "The request must be a JSON object.");
      send(200, await routes[name](request));
    } catch (error) {
      if (error instanceof Refusal) send(error.status, { error: error.message });
      else if (error instanceof WriteError) send(422, { error: error.message });
      else send(500, { error: "Something went wrong in the workbench. The dev server's output has the details." });
      if (!(error instanceof Refusal) && !(error instanceof WriteError)) console.error("[workbench]", error);
    }
  };
}
