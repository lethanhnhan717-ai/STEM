# STEM Simulation Studio: Multi-Theme Design System

Dial: ENERGY 2 / RHYTHM 3 / MOTION 1

## 1. Design Read & Identity

STEM Simulation Studio is an interactive computational physics and probability laboratory for high-school students and STEM teachers. Instead of a dashboard filled with nested cards and decorative chrome, the interface acts as a quiet architectural frame around live physical phenomena (2D/3D particle chambers, Markov street lattices, TP.HCM Navier-Stokes air-quality maps, and wildfire SPDE fronts).

The system ships four selectable design themes, each implementing its full material language (canvas temperature, typographic voice, border-radius hierarchy, button press physics, elevation model, and dark showcase surface) across both Light and Dark modes:

1. **Claude (`data-palette="claude"`, default)**: Warm editorial cream canvas (`#faf9f5`), literary serif display headlines (`Cormorant Garamond`, weight 500, `-0.025em` tracking), humanist sans body (`Inter`), calibrated terracotta-coral CTAs (`#b35b3f`, active `#944830`), and dark charcoal product stages (`#181715`). Depth comes from cream-to-dark color blocking rather than drop shadows.
2. **Notion (`data-palette="notion"`)**: Warm paper-calm canvas (`#f6f5f4`) with pure white surfaces (`#ffffff`), tight heavy `Inter` display headings (weight 700, `-0.034em` tracking), one structural Notion Blue accent (`#0075de`, active `#005bab`), deep indigo showcase island (`#213183`), pill primary CTAs contrasted against `8px` utility buttons and `4px` inputs, and whisper-faint multi-layer elevation.
3. **Pinterest (`data-palette="pinterest"`)**: Soft cream discovery wash (`#fbfbf9`) and warm tile cream (`#f6f6f3`), bold geometric sans headings (`Manrope` / `Inter`, weight 700, `-0.028em` tracking), single-accent Pinterest Red (`#e60023`, pressed `#cc001f`), double-ring focus (`#435ee5`), flat zero-shadow content surfaces, and a strict two-radius shape vocabulary (`16px` interactive controls and panels, `32px` large showcases and dialogs).
4. **Starbucks (`data-palette="starbucks"`)**: Café warm neutral canvas (`#f2f0eb`) and ceramic wash (`#edebe9`), four-tier green hierarchy (`#006241` Starbucks Green headings, `#00754a` Green Accent CTAs, `#1e3932` House Green showcase band and footer, `#d4e9e2` mint tint) with ceremonial Gold (`#cba258`) highlights, editorial serif display (`Lora`), universal `50px` full-pill buttons with `scale(0.95)` press feedback, `4px` outlined inputs, and `12px` content surfaces.

## 2. WCAG AA Contrast Calibrations

Every text and control boundary pairing was verified with `contrast-check.py` against WCAG 2.2 AA (4.5:1 normal text, 3.0:1 large text and interactive boundaries):

- **Claude coral CTA calibration**: White text (`#ffffff`) on raw `#cc785c` yields `3.28:1`, which fails 4.5:1 at 14px button size. Primary filled buttons use calibrated terracotta `#b35b3f` (`4.68:1` with white) and active `#944830` (`6.50:1`), while `#cc785c` remains the non-text brand coral for vector strokes and large graphical accents. Secondary muted text on `#efe9de` cream surfaces uses `#5d5b55` (`5.62:1`) instead of `#6c6a64` (`4.48:1`).
- **Interactive control boundaries**: Subtle decorative section dividers retain each palette's quiet hairline (`#e6dfd8`, `#e6e6e6`, `#dadad3`, `#dedbd4`), while interactive inputs, selects, and secondary button outlines use `--border-strong` calibrated above `3.2:1` against every light and dark surface.

## 3. Architectural Decisions (One-Line Reasons)

- **Palette & Theme Switcher**: Exposing all four design systems plus Light/Dark mode in the shared topbar lets teachers match classroom projector lighting while keeping charts, canvases, and embedded iframes synchronized via `localStorage` and `postMessage`.
- **De-carded Portal Composition (RHYTHM 3)**: Replacing 17 nested hero/Bento boxes with an unboxed asymmetric hero, one dark interactive 4-scale showcase stage, two split flagship showcases, and a 4-row hairline curriculum ledger creates clear visual hierarchy without card clutter.
- **De-carded Simulation Rails**: Flattening floating cards inside simulation sidebars into a continuous hairline-divided control rail keeps student attention on the active WebGL, Leaflet, or Canvas phenomenon.
- **Typography Pairing**: Pairing Vietnamese-complete editorial serifs (`Cormorant Garamond`, `Lora`) for Claude/Starbucks display headings with `Inter`/`Manrope` UI copy and `JetBrains Mono` numerical readouts gives each theme its authentic typographic voice without broken diacritics.
- **Restrained Motion (MOTION 1)**: Limiting motion to tactile button press states, smooth tab/panel transitions, and explicit user-driven physics simulations keeps classroom projection calm and respects `prefers-reduced-motion: reduce`.
