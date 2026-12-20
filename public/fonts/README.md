# Fonts

Self-hosted subsets of two typefaces under the SIL Open Font License 1.1. Each family's licence is in its folder as `OFL.txt`. The `@font-face` rules are in `src/styles/fonts.css`.

| File | Family | Axes kept | Size |
|---|---|---|---|
| `archivo/archivo-variable-latin.woff2` | Archivo 2.001 | `wght` 100–900, `wdth` 62–125 | 88,740 bytes |
| `literata/literata-roman-variable-latin.woff2` | Literata 3.103, roman | `opsz` 7–72, `wght` 400–600 | 77,280 bytes |
| `literata/literata-italic-variable-latin.woff2` | Literata 3.103, italic | `opsz` 7–72, `wght` 400–500 | 75,548 bytes |

Total: 241,568 bytes, within the 250 KB budget.

## Sources

| Family | Repository | Commit | Source file |
|---|---|---|---|
| Archivo | https://github.com/Omnibus-Type/Archivo | `211127690e8ff106c36c935f7e5e697114cff103` | `fonts/variable/Archivo[wdth,wght].ttf` |
| Literata | https://github.com/googlefonts/literata | `0c2761b727a1b3a7cffd313c37f0f5163dfc7a63` | `fonts/variable/Literata[opsz,wght].ttf`, `fonts/variable/Literata-Italic[opsz,wght].ttf` |

## How the files were made

Tools: fontTools 4.69.1 with Brotli 1.2.1 (decision D24), run outside the project. Nothing here is a project dependency.

Characters kept: Basic Latin and Latin-1 (U+0000–00FF), common Latin extras, General Punctuation (U+2000–206F, which includes · – — ’ “ ” …), €, ™, the arrows ← ↑ → ↓ (U+2190–2193), and the minus and division signs. Google Fonts' Latin subset leaves out → (U+2192), so these files are cut from the upstream sources instead.

Layout features kept: fontTools' defaults (including kerning and ligatures), plus `tnum`, `lnum` and `case`.

```bash
UNICODES="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD"
SUBSET=(--unicodes="$UNICODES" --flavor=woff2 --layout-features+=tnum,lnum,case)

# Literata: keep optical size; limit weight to the ranges the design uses.
fonttools varLib.instancer "Literata[opsz,wght].ttf" wght=400:600 -o literata-roman.ttf
fonttools varLib.instancer "Literata-Italic[opsz,wght].ttf" wght=400:500 -o literata-italic.ttf

pyftsubset "Archivo[wdth,wght].ttf" "${SUBSET[@]}" --output-file=archivo-variable-latin.woff2
pyftsubset literata-roman.ttf "${SUBSET[@]}" --output-file=literata-roman-variable-latin.woff2
pyftsubset literata-italic.ttf "${SUBSET[@]}" --output-file=literata-italic-variable-latin.woff2
```

SHA-256 of the results:

```
65bf55bdbc7e71ded966263aa0e97ef8f96a1dcce1756ad5b02e63eac598b086  archivo/archivo-variable-latin.woff2
2719b5ffc1c2ab5c2650006b826aa402101a099ab12a94a0446ac1fd470daf5f  literata/literata-roman-variable-latin.woff2
8f9b684bfd329bc1297252c9f879d593e4e00e9dde7b1d86c009b03ac08920fd  literata/literata-italic-variable-latin.woff2
```

## Fallback metrics

`fonts.css` defines "Archivo Fallback" (Arial, or Liberation Sans on Linux) and "Literata Fallback" (Georgia). Their overrides follow the usual method:

- `size-adjust` = web font's average character width ÷ fallback's (per em);
- each override = web font's metric ÷ units per em ÷ `size-adjust`.

| | Average width | Ascent | Descent | size-adjust | ascent-override | descent-override |
|---|---|---|---|---|---|---|
| Archivo (1000 units/em) | 440 | 878 | 210 | 98.7% | 88.96% | 21.28% |
| Arial (2048 units/em) | 913 | | | | | |
| Literata (1000 units/em) | 480 | 1177 | 308 | 107.67% | 109.31% | 28.61% |
| Georgia (2048 units/em) | 913 | | | | | |

Ascent and descent come from the subset files. Average widths are the letter-frequency-weighted values published in [`@capsizecss/metrics`](https://github.com/seek-oss/capsize) 4.5.0, the same source as the Arial and Georgia figures. The fallbacks match normal-width Archivo; no local font matches the 68% condensed display width.
