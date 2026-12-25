# 0063: The design-system gallery's contact form sends nothing

- **Status:** Accepted. In effect once Dom merges the pull request
- **Date:** 2026-12-25
- **Decided by:** Dom Caracappa (approved the fix and the gallery's wording); Claude Code (the split below)

## Context

Finding F11 of the engineering assessment. The design-system gallery (`/design-system/`) showed the contact form wired to the real Formspree form, and its note said "a message sent here is a real message". The page is unlinked and noindexed, but anyone with the address could send a message through it, testing included, using up the Formspree quota.

## Decision

The form's markup moves to `src/components/ds/ContactFormView.tsx`, which shows the state it is given and sends nothing. Two wrappers supply the state:

| Component | State from | Used by |
|---|---|---|
| `ContactForm` | Formspree's `useForm` | The Contact page. Unchanged for visitors |
| `ContactFormDemo` | Local state; submitting shows the success panel, with the line "This is the design-system gallery, so nothing was sent." | The gallery |

Two wrappers rather than a `demo` option on one component, because React calls `useForm` on every render: with a switch, the gallery would still load Formspree. The gallery's bundle now has no Formspree code.

The gallery's note now reads: "This copy sends nothing: submitting it shows the success message. The form on the Contact page sends through Formspree."

The content security policy keeps `formspree.io` (decision 0062), because the Contact page needs it.

## Checks

- `tests/home.spec.ts`: submitting the gallery's form shows the success panel and sends no request to Formspree.
- `tests/site.spec.ts` (unchanged): the Contact page posts to the real form (intercepted).
- The Contact page's screenshot baselines are unchanged.

## Not done

- A gallery control to show the error styles: a design addition, left for Dom to decide.
- Formspree's own settings, such as allowing only `domcaracappa.com`. They're in Dom's Formspree account, outside the repository.
