# 0039: Dates are plain calendar dates in quotes; the site language is en

- **Status:** Accepted (implemented in PR #19 (schema), #20 (date fix))
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** Q6, Q25, Q26
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendations in the content model's decision register, reviewed in four groups (groups 1–3 approved)

## Decision
Dates are stored as `YYYY-MM-DD` with no time or time zone, and treated as calendar days, never converted through a time zone. They're shown with the month as a word, "December 21, 2026", and marked up with `<time datetime>`. The site's language tag stays `en`; an entry wholly in another language sets `lang`.

## As built
- `plainDate` in `src/lib/content/schemas.ts`. Dates must be **written in quotes**: unquoted, the YAML parser turns them into time-zone dates and silently rolls impossible dates over, so the schema refuses them with a message saying so (found in P4-2).
- `src/lib/content/dates.ts` formats dates in UTC. Used by the old work card (#20), which fixed dates showing a day early west of UTC. `<time datetime>` markup comes with the Phase 6 templates.
