// The workbench integration (Phase 5 step P5-3d; workbench architecture H2).
// Adds the workbench's pages only when Astro runs in development
// (`astro dev`). A build, preview or sync gets nothing from it, so none of
// the workbench reaches the site or Netlify (K7, R30). A test checks the
// built files for it.
//
// The pages so far only read (the entry list and the problems). Writing
// files comes in P5-4, through a local endpoint with the safety rules in
// architecture H6.
import { fileURLToPath } from "node:url";

const page = (name) => fileURLToPath(new URL(`./pages/${name}.astro`, import.meta.url));

export default function workbench() {
  return {
    name: "workbench",
    hooks: {
      "astro:config:setup": ({ command, injectRoute, logger }) => {
        if (command !== "dev") return;
        injectRoute({ pattern: "/_workbench", entrypoint: page("list") });
        injectRoute({ pattern: "/_workbench/problems", entrypoint: page("problems") });
        logger.info("Workbench at /_workbench/ (development only)");
      },
    },
  };
}
