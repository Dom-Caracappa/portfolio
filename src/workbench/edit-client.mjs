// @ts-check
// The edit screen's script (Portfolio V1). Reads the form, sends changes
// to the local endpoint with the page's token, and shows the result: the
// entry's problems, its readiness, and a refreshed preview. Runs in the
// browser, on the workbench's own page only.

/**
 * One problem, as the endpoint sends it (check-all.mjs's Problem).
 * @typedef {import("../lib/content/check-all.mjs").Problem} Problem
 */

/**
 * The endpoint's answer. Each action sends some of these.
 * @typedef {{ error?: string, hash?: string, problems?: Problem[] }} Answer
 */

/**
 * The element `selector` finds in `scope`, of the kind the script needs. The
 * edit page always has it; if a change to the page lost it, the error says
 * which one.
 * @template {Element} T
 * @param {ParentNode} scope
 * @param {string} selector
 * @param {{ new (): T, prototype: T }} kind such as HTMLTextAreaElement
 * @returns {T}
 */
function find(scope, selector, kind) {
  const element = scope.querySelector(selector);
  if (!(element instanceof kind)) throw new Error(`The edit page has no ${kind.name} at "${selector}".`);
  return element;
}

/**
 * A field's text control: its input, text area or menu.
 * @param {ParentNode} field
 */
function controlOf(field) {
  const control = field.querySelector("input, textarea, select");
  if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement) return control;
  throw new Error("A field on the edit page has no input, text area or menu.");
}

/**
 * Posts to a workbench action; returns the JSON answer, or throws its message.
 * @param {string} action
 * @param {string} token
 * @param {object} data
 * @returns {Promise<Answer>}
 */
async function call(action, token, data) {
  const res = await fetch(`/_workbench/api/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-workbench-token": token },
    body: JSON.stringify(data),
  });
  /** @type {Answer} */
  const json = await res.json().catch(() => ({ error: "The workbench gave an answer that isn't JSON." }));
  if (!res.ok) throw new Error(json.error ?? `The workbench refused (${res.status}).`);
  return json;
}

/**
 * The form's values, as the writer takes them. An empty optional field is removed.
 * @param {ParentNode} form
 * @returns {Record<string, unknown>}
 */
export function readForm(form) {
  /** @type {Record<string, unknown>} */
  const changes = {};
  for (const field of form.querySelectorAll("[data-name]")) {
    if (!(field instanceof HTMLElement)) continue;
    const name = field.dataset.name ?? "";
    const type = field.dataset.type;
    if (type === "boolean") {
      const on = find(field, "input", HTMLInputElement).checked;
      changes[name] = name === "draft" ? on : on || undefined;
    } else if (type === "refs") {
      const ids = [...field.querySelectorAll("input:checked")].flatMap((i) => (i instanceof HTMLInputElement ? [i.value] : []));
      changes[name] = ids.length ? ids : undefined;
    } else if (type === "list") {
      const items = find(field, "textarea", HTMLTextAreaElement).value.split("\n").map((s) => s.trim()).filter(Boolean);
      changes[name] = items.length || field.dataset.keepEmpty ? items : undefined;
    } else {
      const value = controlOf(field).value.trim();
      if (value === "") changes[name] = undefined;
      else if (type === "number" && /^\d+$/.test(value)) changes[name] = Number(value);
      else changes[name] = value;
    }
  }
  // JSON has no undefined: null asks the endpoint to remove the field.
  for (const key of Object.keys(changes)) if (changes[key] === undefined) changes[key] = null;
  return changes;
}

/** @type {Record<string, string>} */
const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

/** Text made safe to put in HTML. @param {unknown} text */
function escape(text) {
  return String(text).replace(/[&<>"]/g, (c) => ENTITIES[c]);
}

/**
 * The entry's state: its kind, a label and what to do.
 * @param {Problem[]} problems
 * @param {boolean} draft
 * @returns {[string, string, string]}
 */
function readiness(problems, draft) {
  const errors = problems.filter((p) => p.severity === "error").length;
  const warnings = problems.length - errors;
  if (errors) return ["errors", `Not ready: ${errors} ${errors === 1 ? "error" : "errors"}`, "The build would stop on these. Fix each one; the message says how."];
  if (draft && warnings) return ["unfinished", `Unfinished: ${warnings} to do`, "Fine for a draft. Each of these becomes an error once Draft is unticked."];
  if (draft) return ["ready", "Ready to publish", "Every check passes. Untick Draft and save, then follow Changes to publish."];
  if (warnings) return ["unfinished", `Published, ${warnings} to review`, "The build allows these, but each needs an editorial look."];
  return ["published", "Published and passing", "This entry is on the site once it's merged into main."];
}

/** @param {HTMLElement} box @param {Problem[]} problems @param {boolean} draft */
function showProblems(box, problems, draft) {
  const [kind, label, detail] = readiness(problems, draft);
  box.innerHTML =
    `<p><span class="wb-state wb-state--${kind}">${escape(label)}</span> <span class="wb-ready-detail">${escape(detail)}</span></p>` +
    `<ul class="wb-problems">${problems
      .map(
        (p) =>
          `<li class="wb-problem wb-problem--${p.severity}"><span class="wb-problem-kind">${p.severity === "error" ? "▲ Error" : "○ To do"}</span>` +
          (p.line ? `<p class="wb-problem-where">Line ${p.line}${p.field ? ` · ${escape(p.field)}` : ""}</p>` : "") +
          `<p class="wb-problem-message">${escape(p.message)}</p></li>`,
      )
      .join("")}</ul>`;
}

export function initEdit() {
  const root = document.querySelector(".wb-edit");
  if (!(root instanceof HTMLElement)) return;
  // A function declared below can be called before this line, so the check
  // above doesn't carry into it; `page` holds the checked element.
  const page = root;
  const { file = "", token = "" } = root.dataset;
  const form = find(root, "#wb-form", HTMLFormElement);
  const message = find(root, "#wb-message", HTMLElement);
  const ready = find(root, "#wb-ready", HTMLElement);
  const body = find(root, "#f-body", HTMLTextAreaElement);
  const checkButton = find(form, '[data-action="check"]', HTMLButtonElement);
  let hash = "";
  let busy = false;

  /** @param {string} text @param {string} [kind] "ok", "error" or none */
  const say = (text, kind = "") => {
    message.textContent = text;
    message.dataset.kind = kind;
  };

  // Astro's dev server reloads the page when a content file changes, which
  // can happen while a save is still checking. The page then remembers the
  // save: a reload while one was pending means the file was written.
  const key = `wb-save:${file}`;
  const remembered = JSON.parse(sessionStorage.getItem(key) ?? "null");
  sessionStorage.removeItem(key);
  if (remembered && Date.now() - remembered.at < 30_000) {
    say(remembered.text ?? "Saved. The checks above are for the saved file.", remembered.kind ?? "ok");
  }
  /** @param {string | undefined} text @param {string} kind */
  const remember = (text, kind) => sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), text, kind }));

  call("load", token, { file })
    .then((r) => (hash = r.hash ?? ""))
    .catch((e) => say(e.message, "error"));

  /** @param {"save" | "check"} action */
  async function run(action) {
    if (busy) return;
    busy = true;
    form.setAttribute("aria-busy", "true");
    say(action === "save" ? "Saving…" : "Checking…");
    const changes = readForm(form);
    if (action === "save") {
      remember(undefined, "ok");
      dirty = false;
    }
    try {
      const result = await call(action, token, { file, hash, changes, body: body.value });
      if (result.hash) hash = result.hash;
      const problems = result.problems ?? [];
      showProblems(ready, problems, changes.draft === true);
      const errors = problems.filter((p) => p.severity === "error").length;
      if (action === "save") {
        const text = errors ? `Saved, with ${errors} ${errors === 1 ? "error" : "errors"} to fix before it can be published.` : "Saved.";
        say(text, errors ? "error" : "ok");
        // The dev server may still reload the page: keep the message for it.
        remember(text, errors ? "error" : "ok");
        for (const frame of page.querySelectorAll("iframe")) frame.src = frame.src;
      } else {
        say(errors ? `Checked: ${errors} ${errors === 1 ? "error" : "errors"}. Nothing was saved.` : "Checked: no errors. Nothing was saved yet.", errors ? "error" : "ok");
      }
      if (action !== "save") sessionStorage.removeItem(key);
    } catch (e) {
      sessionStorage.removeItem(key);
      if (action === "save") dirty = true;
      say(e instanceof Error ? e.message : String(e), "error");
    } finally {
      busy = false;
      form.removeAttribute("aria-busy");
    }
  }

  // Unsaved changes are protected: if anything would reload or leave the page
  // (a hand edit in another program makes the dev server reload it), the
  // browser asks first. Without unsaved changes the reload simply shows the
  // file as it is now.
  let dirty = false;
  form.addEventListener("input", () => (dirty = true));
  window.addEventListener("beforeunload", (e) => {
    if (dirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run("save");
  });
  checkButton.addEventListener("click", () => run("check"));
}
