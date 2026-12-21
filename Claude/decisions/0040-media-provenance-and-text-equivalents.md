# 0040: Media declares its provenance; informative images carry their information in text

- **Status:** Accepted (implemented in PR #19)
- **Date:** 2026-12-21
- **Decided by:** Dom Caracappa
- **Phase 4 register IDs:** Q7, Q27
- **Source:** Owner's reply "Approve as recommended" in the Claude Code session, 2026-12-21, to Claude's recommendations in the content model's decision register, reviewed in four groups (groups 1–3 approved)

## Decision
Every image, video or audio file is a `media` entry naming its creator and whether it's the owner's own work; other people's work needs a credit and a licence. Each entry declares it isn't AI-generated, and any other value stops the build. Each use of an image says whether it's informative (with alt text) or decorative (no alt, shown with empty alt). Diagrams, charts and screenshots need a text equivalent, shown in the page after the figure or in a "Text description" disclosure directly after it. Video needs captions, a transcript and audio description; audio needs a transcript.

## As built
- `media` and image-use schemas in `src/lib/content/schemas.ts`; [content model §6](../references/content-model.md#6-media-and-accessibility).
- `media.yaml` is empty until the CivicGrid diagram's details arrive (T4). Video and audio hosting (Q28) stays open until media exists.
