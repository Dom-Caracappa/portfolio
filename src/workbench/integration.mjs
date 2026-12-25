// @ts-check
// The workbench integration (Phase 5 step P5-3d; workbench architecture H2).
// Adds the workbench's pages only when Astro runs in development
// (`astro dev`). A build, preview or sync gets nothing from it, so none of
// the workbench reaches the site or Netlify (K7, R30). A test checks the
// built files for it.
//
// The pages so far only read (the entry list and the problems). From P5-4a
// the dev server also has the local endpoint that writes files
// (src/workbench/api.mjs), with the safety rules in architecture H6. Its
// token is made here, at each dev start; the workbench's pages read it from
// globalThis.__workbenchToken to send with each request.
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

/** An injected page's file. @param {string} name */
const page = (name) => fileURLToPath(new URL(`./pages/${name}.astro`, import.meta.url));

/** @returns {import("astro").AstroIntegration} */
export default function workbench() {
  let root = process.cwd();
  return {
    name: "workbench",
    hooks: {
      "astro:config:setup": ({ command, config, injectRoute, logger }) => {
        if (command !== "dev") return;
        if (config?.root) root = fileURLToPath(config.root);
        injectRoute({ pattern: "/_workbench", entrypoint: page("list") });
        injectRoute({ pattern: "/_workbench/problems", entrypoint: page("problems") });
        injectRoute({ pattern: "/_workbench/edit", entrypoint: page("edit") });
        injectRoute({ pattern: "/_workbench/new", entrypoint: page("new") });
        injectRoute({ pattern: "/_workbench/preview", entrypoint: page("preview") });
        injectRoute({ pattern: "/_workbench/media", entrypoint: page("media") });
        injectRoute({ pattern: "/_workbench/changes", entrypoint: page("changes") });
        logger.info("Workbench at /_workbench/ (development only)");
      },
      // Only `astro dev` runs this hook; a build never starts a dev server.
      // The endpoint is imported here, not at the top, so a build never loads it.
      "astro:server:setup": async ({ server }) => {
        const { createApi, localPagesOnly } = await import("./api.mjs");
        const token = randomUUID();
        // The pages read it as globalThis.__workbenchToken.
        Object.assign(globalThis, { __workbenchToken: token });
        // Pages and endpoint answer only this computer, even with --host (decision 0059).
        server.middlewares.use(localPagesOnly);
        server.middlewares.use(createApi({ root, token }));
      },
    },
  };
}
