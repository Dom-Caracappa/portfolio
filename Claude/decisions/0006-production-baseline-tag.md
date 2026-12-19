# 0006: Production baseline tag

- **Status:** Accepted
- **Date:** 2026-12-19
- **Decided by:** Dom Caracappa
- **Source:** [E0 brief](../assignments/2026-12-18-phase-2-e0-brief.md); [E0 report](../reports/2026-12-19-phase-2-e0-baseline.md)

## Decision
The annotated tag `baseline/pre-phase2` marks the production state before Phase 2:
- It points to commit `3b70135c911097466cdcf3259f92c768d6117376`, Netlify production deploy `6ae2ae3f72e3ecada1c1f71a`, published 2026-10-28.
- Dom created and pushed it, so Dom is the tagger.

The earlier tag `pre-overhaul-2026`, on `6a5fbd8` from 2025-07-30, is preserved unchanged.

## Consequences
- This tag is the restore point for any Phase 2 rollback.
- Tags are never moved or deleted without Dom's approval.
