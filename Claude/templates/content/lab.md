---
# Laboratory entry. Copy this file to src/content/lab/<slug>.md.
# The file name becomes the address /lab/<slug>/: lower-case words joined
# by hyphens, up to 60 characters. Don't rename it once published.
# Replace every <<placeholder>>, and delete any optional field you don't use.
# The authoring guide explains each field: Claude/references/authoring-guide.md

title: "<<Title, up to 120 characters>>"
summary: "<<One or two sentences, up to 240 characters>>"
date: "<<YYYY-MM-DD, in quotes>>"
topics: ["<<topic-id from src/content/topics.yaml>>"]
status: "<<in-development, dormant, planned, complete or archived>>"

# A draft isn't built, and may keep <<placeholders>> while you write.
# Set this to false when every placeholder is replaced (H4).
draft: true

# The three honesty lists. One item per line. Only a planned entry may
# leave works and limitations empty: write [] for an empty list.
works:
  - "<<Something that works today>>"
planned:
  - "<<Something planned but not built>>"
limitations:
  - "<<A known limitation>>"

# Optional, commented out. Remove the # to use one.
# repository: https://github.com/owner/repository
# linkTo: https://example.org/   (the content lives elsewhere; then delete everything below the closing ---)
# updated: "YYYY-MM-DD"
# lang: en
# cover:
#   purpose: informative
#   media: media-id
#   alt: "What the image tells the reader"
---

<<The body: what the experiment is, what you're testing and what you've learned. Start any headings at ##.>>
