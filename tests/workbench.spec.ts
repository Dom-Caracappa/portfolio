// Tests for the local workbench (Phase 5 step P5-3d; workbench architecture
// H2; requirements R1, R3, R30). The workbench's pages exist only in
// `astro dev`: the integration adds nothing to a build, and the built site
// has no trace of them. The screens themselves were checked with axe in dev
// (see tests/README.md); the suite's server is a build, which has none.
import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import workbench from "../src/workbench/integration.mjs";
import { listEntries } from "../src/lib/content/check-all.mjs";

/** Runs the integration's setup hook as Astro would for `command`, and returns the routes it added. */
function routesFor(command: string): string[] {
  const routes: string[] = [];
  const hook = workbench().hooks["astro:config:setup"];
  hook({ command, injectRoute: (route: { pattern: string }) => routes.push(route.pattern), logger: { info() {} } } as never);
  return routes;
}

test.describe("workbench: development only (H2, R30)", () => {
  test("adds its pages in dev", () => {
    expect(routesFor("dev")).toEqual(["/_workbench", "/_workbench/problems", "/_workbench/edit", "/_workbench/new", "/_workbench/preview", "/_workbench/media", "/_workbench/changes"]);
  });

  for (const command of ["build", "preview", "sync"]) {
    test(`adds nothing in ${command}`, () => {
      expect(routesFor(command)).toEqual([]);
    });
  }

  test("the built site has no workbench pages", async ({ request }) => {
    const response = await request.get("/_workbench/");
    expect(response.status()).toBe(404);
  });

  test("no built file mentions the workbench", () => {
    const found: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(html|js|css|xml|txt)$/.test(name) && /_workbench|Workbench, local only/.test(readFileSync(path, "utf8"))) found.push(path);
      }
    };
    walk("dist");
    expect(found).toEqual([]);
  });
});

test.describe("workbench: the entry list (R1)", () => {
  test("lists every entry and media item, with its file and address", () => {
    const entries = listEntries();
    const civicgrid = entries.find((e) => e.collection === "work" && e.id === "civicgrid-500");
    expect(civicgrid).toMatchObject({ file: "src/content/work/civicgrid-500.md", address: "/work/civicgrid-500/", draft: false });
    const diagram = entries.find((e) => e.collection === "media" && e.id === "civicgrid-system-diagram");
    expect(diagram).toMatchObject({ file: "src/content/media.yaml", draft: true });
    expect(diagram?.address).toBeUndefined();
  });

  test("uses the title, and the id when there is no title yet", () => {
    for (const entry of listEntries()) expect(entry.title.trim()).not.toBe("");
    expect(listEntries().find((e) => e.id === "pi-hole-setup")?.title).toBe("Pi-Hole Setup");
  });
});
