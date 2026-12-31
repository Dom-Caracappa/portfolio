# 0066: The contact form posts, and sends without its script

- **Status:** Accepted. Branch `claude/contact-form-post`; in effect once Dom merges it
- **Date:** 2026-12-31
- **Decided by:** Dom Caracappa ("Fix the contact form"), on Claude's finding below

## Context

The contact form (`ContactFormView`) was a `<form>` with no `method` and no `action`. Formspree's `useForm` sends it once the page's script has loaded. Submitted before then, or with JavaScript off, the browser did what a plain form does: it loaded the same page again with the fields in its address (`/contact/?name=…&email=…&message=…`). The message wasn't sent and nothing said so. The visitor's name, email address and message went into their browser history and the site's request logs. The page's no-JavaScript note said the form couldn't send.

## Decision

| Change | Why |
|---|---|
| The form always has `method="post"` | What a visitor types never goes into a page address |
| The Contact page's form has `action="https://formspree.io/f/<id>"` | Without the script, the browser posts it to Formspree itself, which delivers it and shows its own confirmation page. With the script, `useForm` sends it as before, and the site shows its own success panel. The security policy already allowed posting to Formspree (`form-action 'self' https://formspree.io`, decision 0062) |
| The gallery's demo form posts with no `action` | It still sends nothing anywhere else; a submission before its script loads goes back to the gallery page, with nothing in the address |
| The no-JavaScript note now says the form still sends, and Formspree shows its own confirmation page | It was no longer true that the form can't send |

## Consequences

- A visitor without JavaScript leaves the site for Formspree's confirmation page after sending. Formspree may ask them to confirm they're human first.
- Tests (`tests/site.spec.ts`): the Contact form, with JavaScript off, posts the fields to Formspree and puts nothing in the address; the gallery's form posts. Both tests fail on the previous code.
