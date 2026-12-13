# Xala visual language: project profile

Adopts the *Product visual language* standard (v1.0, reviewed 20 November 2026)
for the whole site: marketing pages, product and service pages, case studies,
legal pages, the English site, and the shared components. It is **not** scoped to
the portal / DigiList apps; those inherit the same layer.

## Where it lives

| Layer | File | Role |
|---|---|---|
| Reference tokens | `src/index.css` (`:root`, `.dark`) | The raw palette, type scale, shadows: HSL triples |
| Semantic tokens | `src/styles/visual-language.css` | Purpose-named `--vl-*` tokens that alias the reference layer |
| Global baseline | `src/styles/baseline.css` | Focus, reduced motion, touch targets, forced colours, print |
| Utilities | `tailwind.config.ts` | `z-layer-*`, `duration-short/panel`, `ease-standard`, `max-w-reading`, `min-h-control` |
| Enforcement | `src/styles/__tests__/visual-language.test.ts` | Contrast, token contract, baseline presence |

Screens and components consume the semantic tokens or the Tailwind utilities
mapped to them, never raw palette values. Every `--vl-*` colour aliases a
reference token, so the dark theme and the print overrides need no second
definition.

## Project profile (section 1)

| Decision | This project |
|---|---|
| Product and audience | Xala Technologies AS website. Public-sector and enterprise buyers, caseworkers, procurement; Norwegian and English |
| Brand character | Warm (bronze on paper/espresso), exact (plain claims, no filler), calm (quiet surfaces, one accent) |
| Colour | Bronze primary, warm neutrals; semantic success/warning/destructive/info; chart ramp bronze→brass |
| Typography | Inter, `cv05`; scale in `--ds-*` (`index.css`); Norwegian hyphenation on headings |
| Shape and depth | Radii 4/8/12/16/24; three shadow steps; borders carry separation in dark |
| Density | Comfortable (≈44px controls) |
| Themes | Light (warm paper), dark (espresso), system preference; print re-points tokens to a light set |
| Platforms | Evergreen browsers; embedded: none |
| Accessibility | WCAG 2.2 AA (Norwegian public-sector requirement: EN 301 549) |
| Internationalization | `nb-NO`, `en`; URL-prefixed (`/en`); LTR only |
| Implementation | Tailwind + shadcn/Radix, CSS custom properties; tokens in CSS |
| Ownership | Web team; exceptions reviewed quarterly |

## What changed when this was applied

**Added**

- The semantic layer: surfaces, text, borders, actions, selection, status, focus, type roles, geometry (4-based spacing, radii, control heights), layout, depth, motion, layers, data.
- One site-wide focus indicator (3px solid, 2px offset) and a coarse-pointer target floor of 44px (`data-compact` opts a dense control out).
- Print: tokens re-point to a light set, nav and footer hide, external URLs print after links.
- Forced-colours support using system colours for focus, selection and boundaries.

**Removed**

- The `prefers-contrast: high` block that put a 2px border on every link and button with `!important`. It overrode the user's palette, the opposite of what section 6 asks. The portal baseline file no longer carries focus, motion or contrast rules; they moved to `baseline.css`.

**Palette changes, found by checking section 11**

| Token | Theme | Before | After | Why |
|---|---|---|---|---|
| `--destructive` | light | 3.6:1 with white | 5.6:1 | Below 4.5:1 as button fill and as text |
| `--destructive`, `-foreground` | dark | 3.7:1 as text | 5.2:1, dark text on fill | Text and fill could not both pass with white |
| `--success` | light | 3.2:1 | 5.8:1 | Below 4.5:1 |
| `--success-foreground` | dark | 1.8:1 | 9.4:1 | White on light green |
| `--info` | light | 4.9:1 (4.45 on tint) | 5.8:1 | Failed on its own tint |
| `--info`, `-foreground` | dark | 3.8:1 with white | 5.1:1 with dark text | White on this blue |
| `--accent-foreground` | light | 4.2:1 | 4.8:1 | Below 4.5:1 on `--accent` |
| `--input` | both | 1.3:1 / 1.5:1 | ≥3:1 | A field boundary is a control cue (non-text contrast) |

## Known gaps and exceptions

Recorded rather than hidden (section 13). Review by **2027-02-28**.

1. **Component migration is incremental.** The baseline and tokens apply everywhere through the cascade, but many components still use shadcn names (`bg-card`, `text-muted-foreground`) or palette utilities directly. Those names resolve to the same reference tokens, so they are correct, not drifting; moving them to `--vl-*` happens when a component is next touched.
2. **`border-border` is decorative.** About 150 uses separate sections and cards at ~1.3:1. That is allowed because they are not the only cue for a control. Only `--input` (field boundaries) carries the 3:1 floor.
3. **Warning as text** uses `--warning-foreground` (light) or `--warning` (dark). Never put `--warning` text on a light surface.
4. **Not yet automated:** the raw-value check for components (§13 "Token use"), visual regression, and screen-reader journeys. The contrast and token-contract tests cover the foundation only.
5. **Right-to-left** is out of scope: Arabic is not enabled on the site.

## Review record (Appendix B)

```text
Surface or journey:        Whole site, both languages
Approved profile:          This document
Components and tokens:     --vl-* semantic layer; baseline.css; Tailwind aliases
States and recovery:       Not changed by this work
Themes, sizes inspected:   Light and dark; desktop and 390px
Automated checks:          visual-language.test.ts (contrast, contract, baseline)
Known issues:              See "Known gaps and exceptions"
Review outcome:            Foundation applied; component migration ongoing
```
