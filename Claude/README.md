# Project governance records

Durable records for the redesign of domcaracappa.com: the product charter, the owner's assignments, numbered decisions, and technical reports.

This folder is documentation only. Astro publishes only `src/pages/` and `public/`, so nothing here is deployed to the website.

> **This repository is public.** Everything in this folder is public. Never store secrets, credentials, environment-variable values, personal network details, or private correspondence here.

## Authority

Dom Caracappa is the product owner, designer, developer of record, and final decision-maker.

When records disagree, this order applies:

1. Dom's latest written instruction.
2. The [Product Vision & Design Charter v1.1](charter/charter-v1.1.md).
3. [Decision records](decisions/), the most recent first.
4. [Reports](reports/), which describe and recommend but do not decide.

**Visual design:** the Concept E boards on the Claude design canvas are the **approved visual authority**:
**https://claude.ai/artifact/DDND5LRA6WvfVLiC7M3C3m**

Changes to the design need Dom's explicit approval. See [decision 0002](decisions/0002-concept-e-approved.md), [decision 0003](decisions/0003-design-canvas-is-design-authority.md) and [the design canvas reference](references/design-canvas.md).

## Roles

- **Dom Caracappa:** owner. Authorizes every step; reviews, merges, and releases.
- **Claude Code:** technical analyst and implementation assistant.
- **ChatGPT:** product advisor, architecture reviewer, learning partner, and quality-control resource.

Neither assistant commits, merges, pushes, tags, deploys, installs dependencies, or changes configuration without Dom's explicit authorization for that specific step.

## Contents

| Folder | Holds | Rule |
|---|---|---|
| `charter/` | The Product Vision & Design Charter | Stored verbatim. A new version is a new file; earlier versions are kept. |
| `assignments/` | Dom's briefs and authorizations | Stored verbatim, named by date and topic. |
| `decisions/` | One numbered record per decision | Never deleted or renumbered. A reversal is a new record that supersedes the old one. |
| `reports/` | Plans, baselines, results, and status reports | Dated. Each one says what was verified and where: locally, on GitHub, or in Netlify. |
| `references/` | Stable facts: the design canvas and the production environment | Kept current. Names and identifiers only, never secret values. |

Conversation transcripts are not stored. Only durable assignments, decisions, and reports are.

**Redactions.** Assignments are verbatim except where Dom directs that private material be kept out of the public record. Each such passage is replaced in place by a bracketed note beginning "[Redacted at the owner's direction". The Charter is never redacted.

## Who verified what

Every report and reference says who verified each fact:

| Label | Meaning |
|---|---|
| **Verified by Claude (local)** | Claude Code checked it in the repository: reading files, or running installs and builds in its own environment. |
| **Verified by Claude (GitHub)** | Claude Code read it from GitHub: commits, tags, pull requests, and the deploy statuses Netlify reports there. |
| **Verified by Dom (Netlify)** | Dom checked it in the Netlify dashboard or a Netlify build log. Claude has no Netlify access ([decision 0005](decisions/0005-netlify-owner-verification.md)). |
| **Owner decision** | Dom decided it; nothing was measured. |

## Index

### Charter
- [Product Vision & Design Charter v1.1](charter/charter-v1.1.md) (December 2026)

### Decisions
- [0001: Keep Astro as the framework](decisions/0001-keep-astro.md)
- [0002: Concept E is the approved visual direction](decisions/0002-concept-e-approved.md)
- [0003: The design canvas is the design authority](decisions/0003-design-canvas-is-design-authority.md)
- [0004: Content Collections belong to Phase 4](decisions/0004-content-model-in-phase-4.md)
- [0005: Netlify is verified by the owner, without access tokens](decisions/0005-netlify-owner-verification.md)
- [0006: Production baseline tag](decisions/0006-production-baseline-tag.md)
- [0007: Pin Node and pnpm to the production versions](decisions/0007-pin-node-and-pnpm.md)
- [0008: Deny the esbuild and sharp install scripts](decisions/0008-deny-install-scripts.md)
- [0009: Site personality statement](decisions/0009-site-personality.md)

### Assignments
- [Phase 0 reconnaissance brief](assignments/2026-12-18-phase-0-reconnaissance-brief.md)
- [Design Assignment 01: homepage exploration](assignments/2026-12-18-design-assignment-01.md)
- [Design Iteration 02: refined direction](assignments/2026-12-18-design-iteration-02.md)
- [Design Iteration 03: colour, contrast and energy](assignments/2026-12-18-design-iteration-03.md)
- [Phase 2 plan brief](assignments/2026-12-18-phase-2-plan-brief.md)
- [E0 brief](assignments/2026-12-18-phase-2-e0-brief.md)
- [E0 Netlify production verification](assignments/2026-12-19-phase-2-e0-netlify-verification.md)
- [E2 authorization](assignments/2026-12-19-phase-2-e2-authorization.md)
- [E2 close-out brief](assignments/2026-12-19-phase-2-e2-close-out-brief.md)
- [Governance and E6 brief](assignments/2026-12-19-governance-and-e6-brief.md)
- [Governance revision and E6 brief](assignments/2026-12-19-governance-revision-and-e6-brief.md) (one item redacted)

### Reports
- [Phase 0 technical reconnaissance](reports/2026-12-18-phase-0-reconnaissance-report.md)
- [Homepage design exploration: Concepts A–E](reports/2026-12-18-design-concepts-a-to-e.md)
- [Phase 2 technical foundation plan](reports/2026-12-18-phase-2-plan.md)
- [E0: production baseline](reports/2026-12-19-phase-2-e0-baseline.md)
- [E1: local build baseline](reports/2026-12-19-phase-2-e1-build-baseline.md)
- [E2: toolchain pinning and PR #1 review](reports/2026-12-19-phase-2-e2-toolchain.md)
- [Phase 2 status](reports/2026-12-19-phase-2-status.md)

### References
- [Design canvas: Concept E, the approved visual authority](references/design-canvas.md)
- [Production environment](references/production-environment.md)

## Adding records

1. Claude drafts the record; Dom reviews it.
2. It is added in a pull request that Dom merges.
3. Assignments are copied exactly as written.
4. A decision record names who decided, when, and where the decision was given.
5. Update this index in the same pull request.
