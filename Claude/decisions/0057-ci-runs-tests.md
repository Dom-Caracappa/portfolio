# 0057: CI runs the content checker and the tests

- **Status:** Accepted. Branch `claude/ci-run-tests`; in effect once Dom merges it
- **Date:** 2026-12-24
- **Decided by:** Dom Caracappa (approved step 1 of the engineering assessment based on Holzmann's *Power of 10*); Claude Code (the method below)

## Decision

The "Install and build" check on pull requests into `main` also runs `pnpm content:check`, the main Playwright suite (`pnpm test`, against the built site) and the workbench suite (`pnpm test:workbench`, against the dev server). Until now it only installed and built, so the tests protected the project only when someone remembered to run them.

| Choice | Why |
|---|---|
| Steps added to the existing job, not a new workflow | The check keeps its name, so nothing that refers to "Install and build" changes |
| Playwright's own Chromium, installed in CI (`playwright install --with-deps chromium`) | Matches the pinned `@playwright/test` 1.63.0. No new dependency in `package.json` |
| The report and test results kept for 7 days, only on failure (`actions/upload-artifact`, pinned to the v7.0.2 commit like the other actions) | A failed screenshot comparison can be inspected without re-running it locally |
| Time limit raised from 10 to 20 minutes | The suite takes about 2 minutes on a fast machine; GitHub's runners are slower |
| Permissions, secrets and Netlify access unchanged | Read-only contents, no secrets, `persist-credentials: false` |

## Consequences

- A pull request that breaks a test, an accessibility check, the screenshots or the checker–build agreement shows a red check.
- The check blocks a merge only if `main` is protected on GitHub with "Install and build" required. That is a repository setting for Dom; this decision doesn't change it.
- The screenshot baselines were made outside GitHub's runners. If the runner renders differently, the baselines or a tolerance are settled with Dom; tests are not loosened just to pass.
- Each run takes a few minutes longer.
