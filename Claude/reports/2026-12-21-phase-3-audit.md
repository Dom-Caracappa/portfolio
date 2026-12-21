# Phase 3 audit: the design system as built (P3-7a)

- **Date:** 2026-12-21
- **Prepared by:** Claude Code, at Dom's authorization of P3-7a under the approved P3-7 plan
- **Scope:** the two pages that use the design system: the gallery `/design-system/` and the homepage composition `/design-system/homepage/`. The five older pages are out of scope; they don't use the system yet.
- **Code audited:** `main` at merge commit `6c64d10` (PR #14, P3-6)
- **Where verified:** locally, in a cloud container. The site was built with `pnpm build` and served with `astro preview`. Nothing here was checked on Netlify or on production.
- **Tools:** headless Chromium 158.0.8127.88, Playwright 1.63.0, axe-core 4.14.1 through `@axe-core/playwright` 4.14.1, Node 22. All were already installed; nothing new was added.
- **Status:** findings are recorded only. Under the approved plan, each fix is a separate step that needs Dom's authorization.

## Summary

The design-system pages pass every automated and manual check this environment can run at WCAG 2.2 AA. No finding blocks conformance. There are seven findings: one medium (layout shift while fonts load), five low and one informational. Checks that need a real screen reader, Firefox, Safari or a real device were not run; [Appendix A](#appendix-a-screen-reader-checklist) is the screen-reader checklist for Dom.

| Area | Result |
|---|---|
| axe-core (WCAG 2.0–2.2 A and AA rules) | **0 violations** in 32 runs: 2 pages × 8 widths × reduced motion on and off |
| Text contrast, measured from rendered pixels | **1,011 text elements, 0 below AA.** Lowest 5.66:1 (ink on pink), as calculated in the specification |
| Keyboard | Every tab stop reached in order; every stop has a visible ring; none covered by page content (2.4.11) |
| Focus-ring contrast | 99.1–99.9% of ring pixels at 3:1 or better on every sampled control |
| Structure | One `h1` per page, no skipped heading levels, all landmarks present and labelled, `lang="en"`, unique titles |
| Reflow (320px) | No sideways scrolling. One control clips by 8px (F2) |
| Text spacing (1.4.12) | No loss at 390 or 1440px; one display word clips at 320px (F3) |
| Target size (2.5.8) | Every pointer target is 24×24px or larger, or passes on spacing |
| Reduced motion | No transitions, animations, hover lift or smooth scrolling when reduced motion is requested; the globe starts paused |
| Forced colours | Frames, chips, rules, links and focus rings remain; decorative layers drop away as specified. One cosmetic loss (F5) |
| Fonts | 236 KiB of the 250 KiB budget; display face preloaded; `font-display: swap` |
| JavaScript | **0 bytes** on the homepage composition. The gallery loads none until its interactive sections scroll into view |
| Layout shift while fonts load | **0.10–0.13** when fonts are slow, above the 0.1 "good" threshold (F1) |

## Findings

**Severity:**
- **High:** fails a WCAG 2.2 AA criterion in normal use.
- **Medium:** noticeably affects some visitors, without failing AA.
- **Low:** an edge case, such as 400% zoom with text-spacing overrides, or a small departure from a project rule.
- **Info:** worth knowing; no action implied.

| ID | Severity | Area | Finding | Reproduce | Fix to consider later |
|---|---|---|---|---|---|
| **F1** | Medium | Performance (Core Web Vitals CLS; not a WCAG criterion) | Text and the hero picture shift when the web fonts arrive. With font downloads slowed by 1.5s, cumulative layout shift is 0.121 (gallery, 390px), 0.103 (composition, 390px) and 0.131 (composition, 1440px). The threshold for "good" is 0.1. At normal local speed it measured 0–0.09, depending on timing. The shifting nodes are the display headline, the lead paragraph, the hero actions and, at 1440px, the hero picture, which moves because the headline column changes height | Load either page with font requests delayed (Playwright `route` on `**/*.woff2`) and record `layout-shift` entries; see `evidence/…/layout-shift.json` | (a) The condensed display style (68% width) can't be matched by the one sans fallback face, so headlines rewrap; a second fallback face tuned for the condensed width would address it. (b) Literata isn't preloaded; preloading the roman face would let it arrive sooner. (c) The Literata fallback points to Georgia, which Android and Linux don't have, so those visitors get an unadjusted serif. This container also lacks Georgia, so the serif share of the shift is overstated for Mac and Windows |
| **F2** | Low | Reflow, WCAG 1.4.10 | At 320px width (a 1280px screen at 400% zoom), the globe exhibit's stage is 308px wide in a 280px column. It extends 28px and the page clips 8px of it, cutting off its right border. From 360px up it fits | `/design-system/` at 320×900; compare `.ds-exhibit-stage` with its parent. Screenshot: `f2-globe-stage-320.png` | The stage is a grid item, and the WebGL canvas inside it appears to hold it at its built-in size; `min-width: 0` on the stage is the likely fix, to be confirmed in the fix step |
| **F3** | Low | Text spacing, WCAG 1.4.12 | With the 1.4.12 overrides applied (letter-spacing 0.12em and so on) at 320px only, the display word "COMPLICATED" is 27px wider than its column and its last letter is clipped. The same happens in the gallery's type sample. There is no loss at 390px or wider | Apply the overrides at 320px; screenshot: `f3-text-spacing-320.png` | Allowing long display words to break (`overflow-wrap: anywhere` on the display roles) would stop the clipping. Breaking a word in a headline is a design decision, so this needs Dom |
| **F4** | Low | Focus visibility (not a failure of 2.4.11: no page content covers the ring) | When Tab brings a control in from below, the browser scrolls only until the control's edge meets the viewport, leaving the bottom 5–7px of its focus ring off-screen. Seen on 3 stops in the gallery at 390px, 2 at 1440px, and "See the work" at 390px | Tab down either page at 390×900; screenshot: `f4-ring-at-fold-390.png` | Scroll padding on the design-system surface (for example `scroll-padding-block` on the root) so focus scrolling leaves room for the ring; confirm in Chromium, Firefox and Safari |
| **F5** | Low | Forced colours | In a dark high-contrast theme, the wordmark's ink square takes the background colour and disappears, leaving only the yellow dot. The name stays readable, so the link still works | Emulate `forced-colors: active` with a dark colour scheme; screenshot: `f5-wordmark-forced-colours.png` | Give the square a border, or exempt it with `forced-color-adjust`, so the mark stays recognisable |
| **F6** | Low | Token rule (AR2) | `--space-11` (44px) and `--space-18` (72px) are used by no component; only the gallery's spacing chart shows them. AR2 says a token must be used by two or more components or be a deliberate global decision. All other 84 tokens are in use (the shadow and status tokens through names built in `palette.ts`) | Search `src/` for `var(--space-11` and `var(--space-18` | Remove them, or record them as deliberate steps of the scale. Dom's call |
| **F7** | Info | Bundle size | The globe exhibit downloads 846 KB of JavaScript (227 KB gzipped) when it scrolls into view. With the React runtime and the form, the gallery loads 1.05 MB (295 KB gzipped) after a full scroll. That suits an opt-in exhibit on a noindex page, but it would matter if the globe went on a live page | `performance.json` | None for the gallery. Decide before any live use |

**Checked and not counted as findings:**
- **Decorative shapes at 320px:** the hero disc (20px), panel (8px) and leaf (2px), and the feature disc (36px), are partly clipped. All are `aria-hidden` decoration; at 360px and up they fit as drawn (K6).
- **Repeated link name:** "Contact" in the gallery names both the masthead link and a specimen button that links to `#buttons`. That's intended on a specimen page; the composition has no repeated names.
- **Worst-pixel focus-ring contrast:** some rings measured as low as 1.25:1 at their worst pixel. Those pixels are where the ring crosses ink text or a border; at least 99.1% of every ring passes 3:1.
- **Footer tab order:** focus moves from the large Contact button up to the link box. That's the left column followed by the right column, matching the reading order.
- **axe "needs review" contrast items:** axe couldn't decide colour contrast for the two markers, the arrows and the hub label (up to 20 elements), because their backgrounds are gradients. The pixel measurement covers them: markers 10.4–10.8:1, arrows and hub 6.3–17.5:1.

## Method and detailed results

### Automated accessibility (axe-core)

- **Tags:** `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`.
- **Coverage:** both pages at 390, 760, 761, 880, 959, 960, 961 and 1440px, each with reduced motion requested and not.
- **Results:** 0 violations; 26–32 rules passed per run. The only "needs review" rule was colour contrast on gradient backgrounds, handled by the pixel measurement below.

### Contrast, measured

For each element that directly holds text:
1. Screenshot the element as rendered.
2. Screenshot it again with its text colour made transparent.
3. Treat the pixels that change as the letter shapes.
4. Compare the computed text colour with the real background pixels under them, and report the minimum.

This covers gradients, marker bands and text on images, which colour-pair calculations miss. Large text is 24px or more, or 18.66px or more at weight 700 or above.

- **Coverage:** both pages at 390 and 1440px; 1,011 elements, including `aria-hidden` ones.
- **Result:** none below its threshold.
- **Control:** grey #AAAAAA text on cream measured 2.22:1 and was flagged, which confirms the method detects failures.

### Keyboard and focus

Tabbed through every stop at 390 and 1440px (gallery 37–39 stops, composition 16–18). For each stop, the check confirmed:
- a visible outline;
- the ring inside the viewport (exceptions in F4);
- no page content covering the control;
- no ancestor clipping the ring;
- the visual order didn't jump backwards.

The ring's contrast against its surroundings was measured from pixels with and without the outline. The skip link is the first stop and leads to `main`. The phone Menu link moves focus to the topic-index heading. The Work quadrant's ring sits inside the quadrant.

### Structure as assistive technology sees it

From the accessibility tree:
- **Gallery:** one `h1` and 24 headings, with no skipped levels.
- **Composition:** one `h1` (the headline) and 10 headings, with no skipped levels.
- **Landmarks:** banner, "Primary" navigation, main, contentinfo and "Footer" navigation. Each section is a region named by its heading, and the gallery form is a form landmark.
- **Images:** the globe stage is `role="img"` with a description. The picture slots are labelled placeholders, so their real `alt` text belongs to Phase 6.

### Layout checks

- **Reflow at 320px:** no horizontal scrolling on either page; clipping as in F2 and the decorative shapes noted above.
- **Text spacing:** the 1.4.12 overrides at 320, 390 and 1440px; no text escaped its frame except F3.
- **Target size:** 39 and 18 targets at 390px. Those under 24px pass on spacing, apart from the desktop navigation links hidden at that width, which measure 0×0.
- **Reduced motion:** with reduced motion requested, 0 elements have transitions, 0 have animations, scrolling is `auto` and hovering a framed control doesn't move it. Without the request, 13 (gallery) and 8 (composition) controls use the specified 0.12s lift and scrolling is smooth.

### Forced colours

Emulated with `forced-colors: active` in light and dark schemes, at 390 and 1440px:
- **Kept:** frames, chip borders, section rules and the focus ring (drawn in the system highlight colour).
- **Distinguishable:** links stay distinguishable from plain text; for example Work vs. Practice in the footer.
- **Dropped as specified:** marker bands, decorative shapes, shadows and the footer sun.

Playwright's full-page screenshots don't show the forced system colours, so the review used viewport screenshots.

## Performance

Sizes are from the built files, raw with gzip in brackets. Netlify serves text compressed.

| Page | HTML | CSS (linked) | Fonts | JavaScript at load | JavaScript after a full scroll |
|---|---|---|---|---|---|
| `/design-system/homepage/` | 26.6 KB (5.1) | 47.8 KB (10.3) + 2.6 KB inline | 241.6 KB, 3 files | **0** | **0** |
| `/design-system/` | 59.3 KB (10.7) | 41.9 KB (9.3) + 2.6 KB inline | 166.0 KB, 2 files | **0** | 1,052.9 KB (294.6) |
| `/`, the current live homepage, for comparison | 18.1 KB (5.9) | 29.2 KB (6.5) | none | 192.5 KB (62.2) | +23.9 KB (9.7) |

- **Fonts:** 241,568 bytes (236 KiB) across the three files, inside the 250 KiB budget with 14 KiB to spare. Archivo is preloaded; the Literata faces are not (see F1).
- **CSS:** 29.2 KB of each design-system page's CSS is the shared stylesheet, which still carries Tailwind for the older pages. It should shrink when Phase 6 moves those pages to the design system.
- **JavaScript:** the static sections send none. The only scripts on design-system pages are the two gallery islands, loaded when they scroll into view.
- **Not measured:** Lighthouse scores. Running Lighthouse would mean installing it, which needs separate authorization.

## Not tested here

| Not tested | Why | What would cover it |
|---|---|---|
| Real screen readers (VoiceOver, NVDA) | None runs in this container | Dom runs [Appendix A](#appendix-a-screen-reader-checklist) |
| Firefox and Safari | Only Chromium is installed | Manual check in each browser, or adding those engines to the test setup (a dependency change) |
| Real phones and touch input | No devices here | Manual check on an iPhone and an Android phone |
| Contact form error and success states from Formspree | Formspree can't be reached from this container; a successful send would also go to Dom's inbox | Dom sends one test message from the gallery |
| Windows High Contrast on a real machine | Emulated only | Manual check on Windows |
| Text-only zoom at 200% | Can't be emulated; browser zoom is covered by the 320px reflow check | Manual check in Firefox or Safari with text-only zoom |
| Lighthouse | Needs installation | A separately authorized run, or PageSpeed Insights on the deploy preview |

## Appendix A: screen-reader checklist

Run on the deploy preview or production: VoiceOver with Safari on macOS or iOS, and NVDA with Firefox or Chrome on Windows if available. Note "pass", "fail" or what was heard.

| # | Page | Check | Expected | VoiceOver | NVDA |
|---|---|---|---|---|---|
| 1 | Both | Landmarks list (VO rotor / NVDA `D`) | Banner, navigation "Primary", main, content information, navigation "Footer"; on the composition also five named regions | | |
| 2 | Both | Headings list (VO rotor / NVDA `H`) | Composition: one level-1 headline, then level 2 "Four ways in", "Selected work", "In the laboratory", "From the journal", with level 3 items under them | | |
| 3 | Both | First Tab from page load | "Skip to content, link"; activating it moves to the main content | | |
| 4 | Composition | Read the hero from the top | The four coloured chips are **not** read (D18); the headline reads as one sentence, the highlighted words read normally | | |
| 5 | Composition | Topic index | Work is one link that reads its title, description and "See the work"; Practice, Laboratory and Journal read as text, not links, and their "Explore…" lines are not read | | |
| 6 | Composition | Narrow window (under 761px): Menu link | "Menu, link"; activating it moves to the "Four ways in" heading | | |
| 7 | Composition | Laboratory plates | Each status reads as its word (In development, Dormant, Planned) | | |
| 8 | Both | Footer | Practice, Laboratory and Journal read as text; Work, About, Contact and LinkedIn as links | | |
| 9 | Gallery | Contact form fields | Each field announces its label (Name, Email, Message) and that it is required | | |
| 10 | Gallery | Submit the form empty | The browser's required-field message is announced and focus goes to the first empty field | | |
| 11 | Gallery | Globe exhibit | The stage reads as an image with its description; the button reads "Pause globe, toggle button, pressed" (or "Play globe, not pressed" with reduced motion on); pressing it announces the new status line | | |

## Appendix B: evidence

Folder: [`evidence/2026-12-21-phase-3-audit/`](evidence/2026-12-21-phase-3-audit/)

| File | Contents |
|---|---|
| `axe-summary.json` | All 32 axe runs: violations, needs-review rules and passed-rule counts |
| `contrast-summary.json` | Method, per-page counts and minima, the 10 lowest ratios, the control result |
| `focus-ring-contrast.json` | Share of ring pixels at 3:1 or better for the controls with the lowest worst-pixel values |
| `keyboard-summary.json` | Tab stops, ring checks and the full tab sequence per page and width |
| `structure.json` | Headings, landmarks, link names and images from the accessibility tree |
| `layout-checks.json` | Reflow, text-spacing, target-size and motion results |
| `layout-shift.json` | Layout shift at normal and slowed font loading |
| `performance.json` | Bytes per page by type, font files, CSS files |
| `f2-globe-stage-320.png`, `f3-text-spacing-320.png`, `f4-ring-at-fold-390.png`, `f5-wordmark-forced-colours.png` | Screenshots of findings F2–F5 |
| `forced-colours-hero-1440.png` | The composition's first screen in a dark forced-colours theme |
