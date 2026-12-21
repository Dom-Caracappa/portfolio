# 0031: A one-off subsetting tool produces the font files

- **Status:** Accepted (implemented in PR #8)
- **Date:** 2026-12-20
- **Decided by:** Dom Caracappa
- **Phase 3 register ID:** D24
- **Source:** Owner's reply "approved" in the Claude Code session, 2026-12-20, to the D24 recommendation

## Context
Google's subsets omit → (U+2192), so a correct subset had to be cut from the upstream fonts (contradiction K4).

## Decision
fontTools `pyftsubset` with Brotli is run once, outside the project, to produce the committed WOFF2 subsets. It adds no project dependency. The tool version, command and upstream source commit are recorded next to the fonts.

## As built
- Recorded in `public/fonts/README.md`.
