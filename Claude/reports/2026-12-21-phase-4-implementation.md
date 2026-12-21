# Phase 4 implementation report

- **Date:** 2026-12-21
- **Author:** Claude Code, under decisions X1–X5 ([0047](../decisions/0047-record-and-audit-phase-4.md))
- **Covers:** Phase 4 steps P4-0 to P4-6a: pull requests #17 to #23. This report and its decision records are P4-6b
- **Plan:** the Phase 4 plan ([0034](../decisions/0034-phase-4-plan.md)); the owner's [P4-1 approval](../assignments/2026-12-21-phase-4-p4-1-approval.md), which set WCAG 2.2 AA as the target ([0035](../decisions/0035-wcag-2-2-aa-target.md))
- **Results:** the [content model](../references/content-model.md) and [authoring guide](../references/authoring-guide.md) record what was built; the [Phase 4 audit](2026-12-21-phase-4-audit.md) records how it measures

## Summary

Phase 4 built the site's content architecture and stopped short of pages, as the plan set:

- **Content model:** an approved specification of six collections, their fields, accessibility requirements A1–A16 and validation rules V1–V25.
- **Collections:** Astro content collections with Zod schemas and Markdown checks that stop the build on a bad entry, and a controlled list of twelve topics.
- **Entries:** three work entries, copied unchanged from the old data file. Four more wait for Dom's text.
- **Design system:** topic chips take their label and colour from the topic list.
- **Authoring:** a practical guide and seven templates, checked against the schemas by a test.
- **Public site:** one change only. Work-card dates on `/` and `/projects/` no longer show a day early for visitors west of UTC.
- **Dependencies:** none added.

## Steps

| Step | Pull request | Merged | Decisions |
|---|---|---|---|
| P4-0 content inventory | #17 | `d707bf3` | |
| P4-1 content model specification | #18 | `b716f65` | A0, Q1–Q30 ([0035](../decisions/0035-wcag-2-2-aa-target.md)–[0042](../decisions/0042-existing-content.md)) |
| P4-2 collections and schemas | #19 | `0175bf9` | R1–R4 ([0038](../decisions/0038-controlled-topics-separate-from-tools.md), [0043](../decisions/0043-content-checks-in-the-build.md)) |
| P4-3 first entries and the date fix | #20 | `68216fd` | T1–T4 ([0038](../decisions/0038-controlled-topics-separate-from-tools.md), [0042](../decisions/0042-existing-content.md), [0044](../decisions/0044-tailwind-skips-content.md)) |
| P4-4 topic chips | #21 | `d0adaa6` | U1–U4 ([0045](../decisions/0045-topic-chips-by-id.md)) |
| P4-5 authoring guide and templates | #22 | `75cefdd` | W1–W5 ([0046](../decisions/0046-authoring-guide-and-templates.md)) |
| P4-6a audit | #23 | `5ce6154` | X1–X5 ([0047](../decisions/0047-record-and-audit-phase-4.md)) |

Dom merged every pull request. The build and GitGuardian checks passed on each one's final commit (verified by Claude on GitHub).

## What each step delivered

### P4-0: content inventory (#17)
`reports/2026-12-21-phase-4-content-inventory.md`: every piece of content in the repository, where it lives, and ten questions for Dom. No code.

### P4-1: content model (#18)
`references/content-model.md`: six collections, their fields, the accessibility requirements with how each is enforced, the validation checklist, and the decision register. Dom's approval, which added the WCAG 2.2 AA target, is stored verbatim in `assignments/`. Documentation only.

### P4-2: collections and schemas (#19)
- `src/content.config.ts` and `src/lib/content/schemas.ts`: the collections and their schemas. File names become slugs; references are checked to exist, because Astro 5.6 doesn't check them until a page looks one up.
- `src/lib/content/markdown-checks.mjs`: body checks run during the build, with an integration that fails the build, because Astro only logs errors raised while loading entries.
- `src/content/topics.yaml` with the twelve topics; an empty `media.yaml`.
- Found while building: an unquoted YAML date becomes a time-zone date and an impossible one rolls over silently, so dates must be quoted, and the schema says so.
- 64 tests. The built site was byte-identical to `main`.

### P4-3: first entries and the date fix (#20)
- Three `work` entries: Docs-as-Code Starter Kit, FastAPI Docs Example, Pi-Hole Setup.
- `src/lib/content/dates.ts`, and the old work card now uses it. The card had shown each date a day early west of UTC once its script loaded. **The only change to the public site in Phase 4.**
- Tailwind no longer scans the content folders (T3).
- `tests/dates.spec.ts`, which fails on the old code and passes on the new.

### P4-4: topic chips (#21)
`TopicChip.astro` and `src/lib/content/topics.ts`. The two design-system pages show real topics; the gallery's Topics section lists all twelve. An unknown topic id stops the build. `tests/topic-chips.spec.ts`.

### P4-5: authoring guide and templates (#22)
`references/authoring-guide.md`, seven templates in `templates/content/`, `src/content/README.md`, and `tests/content-templates.spec.ts`. Each template fails a real build unedited and passes filled in. The built site was byte-identical to `main`.

### P4-6a: audit (#23)
`reports/2026-12-21-phase-4-audit.md` and its evidence. Ten findings, G1–G10, recorded only.

## Measured at the end of Phase 4

From the [audit](2026-12-21-phase-4-audit.md), on `main` at `75cefdd`:

| Measure | Result |
|---|---|
| Built site compared with before Phase 4 | 255 files either way; real changes in the work-card script and the two design-system pages |
| Bad-entry builds | 23 cases: every rule tried stops the build, except the audit's G1 and G2 |
| Test suite | 233 passed, 4 failed (the known contrast failures on the old pages) |
| axe on the design-system pages | 0 violations in 16 runs |

## Not done in Phase 4

**Waiting for Dom (T4):**
- **CivicGrid case study:** a one-sentence role.
- **Thermal Battery:** the date of the work.
- **Wireframe Globe:** `works` and `limitations`.
- **CivicGrid diagram:** its creator and a text equivalent.

**Open decisions (X4):**
- **Q17:** is the contact form live?
- **Q18:** keep the PowerPoint file?
- **Q19:** keep `.history/`, and stop committing new snapshots?
- **Q23:** material outside the repository. Provisional: the model covers all the Charter's types whether or not material exists.
- **Q28:** video and audio hosting. Not needed until media exists.

**Audit findings, each a separate step if Dom authorises it:** G1 (duplicate YAML ids), G2 (typed-bullet check), G3 (one guide message), G4 (placeholders in text fields), G5 (reference and file-name checks not in the tests), G6 (an unclear error message), and the informational G7–G10.

**Elsewhere:**
- Phase 3 findings F1–F7.
- D25 (tests in CI).
- E7, E9 and E10.
- Dom's screen-reader pass from the Phase 3 checklist.

**Note on the content model:** §3's "Day one" column describes the planned first entries (four work entries, one Laboratory entry, one media entry). Three work entries exist; the rest wait for T4.

**Next phases:** Phase 5 (the workbench) and Phase 6 (public pages, built from these collections) each need their own plan and authorization.
