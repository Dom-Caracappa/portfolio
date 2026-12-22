// The workbench's local endpoint (Phase 5 step P5-4a; architecture H6;
// requirements R7, R13, R23, R31). Added to the dev server only, by the
// workbench integration.
//
// Safety (H6):
// - The dev server listens on localhost, its default.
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
import { createHash, randomUUID } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { checkAll } from "../lib/content/check-all.mjs";
import { editEntry, newEntry, readEntry, WriteError } from "./write.mjs";

/** The only folders the workbench may write in (R7). */
export const WRITABLE = ["src/content", "src/assets", "public/media"];
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const MAX_BODY = 1024 * 1024;

export const hashOf = (text) => createHash("sha256").update(text).digest("hex");

/** A refusal: the status and a message in plain words. */
class Refusal extends Error {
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

/** The project's problems with `file` written as `text`, from a temporary copy. Writes nothing in the project. */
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

/** The fields the form shows, and those it leaves to hand edits. */
function describe(text) {
  const entry = readEntry(text);
  return {
    fields: Object.fromEntries(entry.fields.map((f) => [f.name, f.value])),
    lines: Object.fromEntries(entry.fields.map((f) => [f.name, f.start + 1])),
    body: entry.body,
  };
}

/** Reads a JSON body of at most 1 MB. */
function readJson(req) {
  return new Promise((done, fail) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        fail(new Refusal(413, "The request is larger than 1 MB."));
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
  if (req.method !== "POST") throw new Refusal(405, "Only POST is accepted.");
  const host = req.headers.host ?? "";
  const hostname = host.replace(/:\d+$/, "");
  if (!LOCAL_HOSTS.has(hostname)) throw new Refusal(403, "The workbench only answers on localhost.");
  if (req.headers.origin !== `http://${host}`) throw new Refusal(403, "The request didn't come from the workbench's own page.");
  if (!/^application\/json\b/.test(req.headers["content-type"] ?? "")) throw new Refusal(415, "The request must be JSON.");
  if (req.headers["x-workbench-token"] !== token) throw new Refusal(403, "The request's token is missing or out of date. Reload the page.");
}

/**
 * The endpoint as Connect middleware, for Vite's dev server.
 * @param {{ root: string, token?: string }} options
 */
export function createApi({ root, token = randomUUID() }) {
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
      return { problems: await problemsWith(root, rel, editEntry(current, changes, { body })) };
    },
    async save({ file, hash, changes = {}, body }) {
      const path = allowedPath(root, file);
      const rel = relative(realpathSync(root), path);
      if (!existsSync(path)) throw new Refusal(404, `"${file}" doesn't exist.`);
      const current = readFileSync(path, "utf8");
      if (hash !== hashOf(current)) throw new Refusal(409, `"${file}" changed since the form loaded it, perhaps by a hand edit. Reload to see the change; nothing was saved.`);
      const text = editEntry(current, changes, { body });
      if (text !== current) writeFileSync(path, text);
      return { hash: hashOf(text), problems: await problemsWith(root, rel, text) };
    },
    async new({ collection, id, changes = {}, body }) {
      if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
        throw new Refusal(400, "The id must be lower-case letters, digits and single hyphens, such as my-new-entry.");
      }
      const file = `src/content/${collection}/${id}.md`;
      const path = allowedPath(root, file);
      if (existsSync(path)) throw new Refusal(409, `"${file}" already exists. Choose another id.`);
      const text = newEntry(root, collection, changes, { body });
      writeFileSync(path, text, { flag: "wx" });
      return { file, hash: hashOf(text), problems: await problemsWith(root, file, text) };
    },
  };

  return async function workbenchApi(req, res, next) {
    const url = new URL(req.url ?? "/", "http://localhost");
    const name = url.pathname.replace(/^\/_workbench\/api\//, "").replace(/\/$/, "");
    if (!url.pathname.startsWith("/_workbench/api/")) return next();
    const send = (status, data) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(data));
    };
    try {
      if (!Object.hasOwn(routes, name)) throw new Refusal(404, "There's no such workbench action.");
      checkRequest(req, token);
      send(200, await routes[name](await readJson(req)));
    } catch (error) {
      if (error instanceof Refusal) send(error.status, { error: error.message });
      else if (error instanceof WriteError) send(422, { error: error.message });
      else send(500, { error: "Something went wrong in the workbench. The dev server's output has the details." });
      if (!(error instanceof Refusal) && !(error instanceof WriteError)) console.error("[workbench]", error);
    }
  };
}
