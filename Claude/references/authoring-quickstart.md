# Authoring quick start

- **Status:** current, for Portfolio V1
- **Date:** 2026-12-23
- **For:** Dom, writing content. Every rule is in the [authoring guide](authoring-guide.md); the [maintainer handbook](maintainer-handbook.md) covers the rest.

## The loop

1. `pnpm dev`, then open `http://localhost:4321/_workbench/`.
2. **New entry** (or **Edit** on an existing one).
3. Fill the fields. Each has a description and an example under its name. Shaded fields still hold a template placeholder.
4. Write the body in Markdown. Headings start at `##`.
5. **Check without saving** as often as you like; **Save** when you want to keep it.
6. Read the preview at phone and desktop widths.
7. When the edit screen says **Ready to publish**, untick **Draft** and save.
8. Open **Changes** and follow the commands: branch, `pnpm build`, add, commit, push, pull request, merge.

## Your first tasks

These are already drafts, waiting for your words. Each takes a few minutes in the workbench.

| Entry | What it needs | Why it matters |
|---|---|---|
| `work/civicgrid-500.md` | **Role**: one sentence saying what you did | Your flagship case study isn't listed in Work or on the homepage until it's published. Tick **Featured** too, so it leads the homepage |
| `work/thermal-battery-docs.md` | **Date** the work was done | Then it's listed in Work |
| `lab/wireframe-globe.md` | What works, planned, limitations, topics, and the body | The Laboratory is empty until then |
| `media.yaml`: `civicgrid-system-diagram` | Who made it, own work, not AI-generated, the text equivalent (by hand in `src/content/media.yaml`) | Then the diagram can be used in entries |
| `practice/*.md` (seven) | Read them; change any wording that isn't yours; add competencies and methods you want to claim | They were written from your directive's positioning, not by you |
| `src/site/about.md` | Read it; add what you want to do next, if you want it said | It's your old About text with a short "What I do" section |

## Writing well for this site

- **Titles** say what the page is, up to 120 characters. **Summaries** are one or two sentences, up to 240.
- **Be specific and checkable**, especially in the Laboratory: "Converts one Markdown file to accessible HTML", not "Mostly works".
- **Claim only what you can show.** Context names the setting only as far as confidentiality allows.
- **Link text** makes sense on its own: never "here" or "read more".
- **Images:** alt text says what the image means here; diagrams, charts and screenshots also need a text equivalent. No AI-generated imagery.
- **Dates** are `YYYY-MM-DD`.
- **Drafts are public on GitHub** even though they're not on the site. Keep private writing out of the repository.

## When something's wrong

The edit screen lists each problem with its line and what to do. **Errors** stop the build; **To do** items are fine in a draft. If `pnpm build` fails on something the workbench didn't show, that's a bug: the parity test is meant to prevent it. Section 10 of the authoring guide explains the build's messages.
