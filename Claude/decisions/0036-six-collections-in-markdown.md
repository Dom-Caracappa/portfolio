# 0036: Six content collections, written in Markdown

- **Status:** Accepted (implemented in PR #19)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** Q1, Q2
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendations in the content model's decision register, reviewed in four groups (groups 1–3 approved)

## Decision
Content lives in six Astro collections: `practice`, `work` (case studies, projects, publications, research and artifacts, told apart by `kind`), `lab`, `journal`, `topics` and `media`. Entries are Markdown. MDX is a new dependency, to be approved on its own when a page needs components or complex tables in its body.

## As built
- `src/content.config.ts`, with the schemas in `src/lib/content/schemas.ts`. The four destination collections are folders of Markdown files; `topics` and `media` are YAML lists.
- Fields in the [content model §3–§5](../references/content-model.md#3-collections).
