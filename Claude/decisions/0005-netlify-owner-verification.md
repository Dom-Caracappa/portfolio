# 0005: Netlify is verified by the owner, without access tokens

- **Status:** Accepted
- **Date:** 2026-12-19
- **Decided by:** Dom Caracappa
- **Source:** [E0 Netlify production verification](../assignments/2026-12-19-phase-2-e0-netlify-verification.md)

## Decision
- No Netlify personal access token is requested or used.
- Netlify configuration is not changed, and automatic publishing is not locked.
- Dom inspects the Netlify dashboard and supplies the facts.
- Netlify's earlier deploy history is recorded as unavailable. It is not described as failed, nor assumed never to have existed.
- GitHub's commit history is the authoritative record of source changes.

## Consequences
Netlify facts in these records are owner-verified. Claude can independently confirm only what Netlify reports to GitHub (deploy-preview statuses and checks).
