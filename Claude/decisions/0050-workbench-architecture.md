# 0050: The workbench is a local browser tool, built as H1–H7

- **Status:** Accepted. H1–H4 and H6 are implemented; H5 partly (the writer, not the form); H7's first two screens
- **Date:** 2026-12-22
- **Decided by:** Dom Caracappa
- **Phase 5 register IDs:** H1–H7
- **Source:** Owner's reply "Approve H1 to H7" in the Claude Code session, 2026-12-22, to the [workbench architecture](../references/workbench-architecture.md) (#29), the H4 content-model changes included

## Decision
The detail is in the architecture document's §6. In short:

| ID | Decision |
|---|---|
| H1 | A local browser workbench (option B), with the checker as a shared module and a `pnpm content:check` command |
| H2 | An Astro integration adds the workbench's pages and endpoint only when the command is `dev`. A test confirms the built files don't change |
| H3 | The workbench's files are in `src/workbench/`; the checker is in `src/lib/content/check-all.mjs` |
| H4 | The placeholder is the unfinished marker. In a draft, text fields may hold `<<placeholders>>` and required fields may be left out; the checker lists them as warnings. With `draft: false` every rule applies. Templates start as drafts. Media items gain `draft`, and a published entry can't use a draft media item |
| H5 | No new dependency. An edit changes only the lines of the fields that changed; nested fields are left to hand edits. A new entry starts from its template |
| H6 | The local endpoint answers on localhost only, only to the dev server's own page, only with a token made at each dev start, and only for paths inside `src/content/`, `src/assets/` and `public/media/`. It runs no shell commands or git |
| H7 | Built from the design-system components and tokens; screens they don't cover are brought to Dom before they're built ([0051](0051-workbench-screen-patterns.md)) |

## As built
- H1, H3: `pnpm content:check` (#30).
- H4: #31. The T4 entries hold `<<placeholders>>` as drafts (see [0049](0049-p5-1-plan.md) on D1).
- H2: the integration and the read-only screens (#33); the endpoint (#34).
- H5, H6: `src/workbench/write.mjs` and `src/workbench/api.mjs` (#34). No page calls the endpoint yet.
- **"Drafts aren't built" holds today only because no page renders content-collection entries yet.** When Phase 6 pages read the collections, they must leave drafts out themselves.
- **The architecture said the content tests would run each rule through both the build and the checker (K9). They don't.** The checker uses the same schemas and Markdown checks as the build, and the tests run the checker; builds were run by hand at each step. The id, reference, slug and image-file checks are written twice, once for the build and once for the checker.
