# Personal Portfolio — Supplemental Style Guide

This document supplements the functional/navigation spec already written. It fills in visual, typographic, motion, accessibility, and content-scale decisions so an implementer (or Claude Design) has no ambiguity left to guess at.

**Core directive for implementation:** every value in this guide (colors, timings, copy, icon set, content scale) must live in a single data/config layer (JSON, CSS custom properties, or a `theme.js`/`content.md` tree) — never hard-coded inline. The goal is that words can be edited by hand without touching animation or layout code, and style values can be tweaked without touching content. See "Tweakables" at the end.

---

## 1. Color Palette

All colors are defined as CSS custom properties so they can be swapped from one place. Values below are a proposed starting palette — treat every hex as a tweakable, not a final answer.

### Dark (primary) backgrounds
| Token | Hex | Use |
|---|---|---|
| `--bg-black` | `#0A0A0C` | Base page background |
| `--bg-gray` | `#1A1B1E` | Cards, panels, raised surfaces |
| `--bg-ocean` | `#0D1B2A` | Deep sections, hero/root background wash |

### Inverted (accent, sparing use) backgrounds
| Token | Hex | Use |
|---|---|---|
| `--bg-orange` | `#E0703A` | High-emphasis CTA fills, active branch highlight |
| `--bg-steel` | `#7C93A8` | Secondary inverted surface (hover states on orange elements) |

### Text (on dark backgrounds)
| Token | Hex | Use |
|---|---|---|
| `--text-gray` | `#D8D9DB` | Body copy |
| `--text-steel` | `#A9C2D9` | Secondary/meta text, links |
| `--text-orange` | `#F2A56D` | Emphasis, headings, active states |

### Text (on inverted backgrounds)
| Token | Hex | Use |
|---|---|---|
| `--text-on-inverted` | `#0A0A0C` | Text sitting on orange/steel fills |

Contrast check: `--text-gray` on `--bg-black` ≈ 12.6:1, `--text-on-inverted` on `--bg-orange` ≈ 7.8:1 — both pass WCAG AA/AAA for body text. Re-check if hex values are tweaked.

**Rule of infrequency:** inverted backgrounds should cover no more than ~5% of visible surface area at any scroll position — reserved for the active branch marker, one CTA, or a momentary state change (e.g., "you've reached a branch" flash).

---

## 2. Typography

Recommended pairing, chosen for a technical/generative feel without sacrificing readability:

- **Display / headings:** [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) — geometric, slightly mechanical letterforms that echo branching/vector logic. Used for the animated name logo, page titles, and branch labels.
- **Body:** [Inter](https://fonts.google.com/specimen/Inter) — neutral, highly legible at small sizes, won't compete with the display face or the animated background.
- **Monospace (optional accent):** [JetBrains Mono](https://www.jetbrains.com/lp/mono/) — for metadata, timestamps, or code snippets inside project briefs, reinforcing the "generated system" feel.

Type scale (rem, base 16px):

| Token | Size | Weight | Use |
|---|---|---|---|
| `--type-display` | 4.5rem / 2.5rem mobile | 500 | Logo animation, root hero |
| `--type-h1` | 2.5rem | 600 | Branch/page titles |
| `--type-h2` | 1.75rem | 600 | Section headers within a page |
| `--type-body` | 1rem | 400 | Paragraph copy |
| `--type-meta` | 0.85rem | 400 (mono) | Timestamps, tags, nav labels |

Line height: 1.5 for body, 1.1–1.2 for display/headings. Letter-spacing: slightly negative (-0.01em) on display sizes to keep the geometric font from feeling loose.

---

## 3. Iconography

Style: **geometric/angular**, single stroke weight, sharp vertices rather than rounded caps — deliberately contrasting with the organic, curved fractal background so navigation elements always read as "UI" rather than "environment."

- Stroke width: 1.5–2px at a 24px grid, scales proportionally.
- Corners: hard or single-bevel, no rounded caps/joins.
- Nav arrows (branch direction indicators): a triangular chevron built from straight line segments, not a curved arrow glyph.
- Contact icons (LinkedIn, Discord, Email): use official brand glyphs but re-drawn at the same stroke weight/angularity as the rest of the icon set so they don't feel like a different design system.
- Settings/hierarchy/jump icons: derive shapes from simplified branch-node motifs (a node + two angled lines) rather than generic gear/menu icons, to keep the fractal metaphor present even in chrome/UI.

---

## 4. Motion System

### 4.1 Timing tokens (all editable in one place, e.g. CSS custom properties or a `motion.json`)

| Token | Duration | Easing | Use |
|---|---|---|---|
| `--motion-fast` | 200ms | `ease-out` | Hover feedback, arrow glow intensification |
| `--motion-medium` | 450ms | `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-quint) | Content fade/slide on scroll, branch-fade jump |
| `--motion-slow` | 900ms | `cubic-bezier(0.65, 0, 0.35, 1)` (ease-in-out) | Camera zoom into a branch, logo scale/translate |
| `--motion-float` | 4000–8000ms (randomized per element) | `ease-in-out`, alternating | Idle floating elements/text |
| `--motion-fractal` | continuous, no fixed duration | linear/perlin-driven | Background fractal regeneration |

Rule: any animation longer than `--motion-slow` or with unpredictable duration (e.g., "Move" jump mode) should communicate progress via the hierarchy map or a subtle progress indicator so the viewer never feels stuck.

### 4.2 Reduced motion fallback

When `prefers-reduced-motion: reduce` is detected:

- Background fractal: freeze to a single static generated frame (still respects the D 1.3–1.5 constraint) instead of animating over time.
- Floating idle animations: disabled entirely (elements render at rest position).
- Scroll-triggered fade/slide: replaced with a simple opacity crossfade at `--motion-fast`, no translate.
- Branch zoom / camera moves: replaced with an instant cut plus a brief (150ms) opacity crossfade — same visual destination, no motion path.
- Logo intro animation: plays once, simplified to a fade-in rather than a full generative draw-on animation.
- This should be a single top-level flag in the config layer (`reducedMotion: true/false`) that all animation modules read, not a per-component reimplementation.

---

## 5. Mobile / Touch Adaptation

Full simplified touch mode (per your direction), not a stripped-down fallback:

- **Edge-hover zones → tap-to-reveal:** on touch devices, branch arrows are always visible at reduced opacity at screen edges (no hover state exists on touch). Tapping an arrow performs the branch transition immediately; no "acceptance area" hover logic needed.
- **Scroll-to-branch → swipe/tap distinction:** vertical swipe/scroll within a branch behaves as normal content scroll. Reaching the end of a branch's content surfaces the same "all visible branch paths glow" cue, but instead of requiring a hover, the viewer taps the desired arrow.
- **Accidental-trigger protection:** since there's no hover state, use a momentum threshold — a swipe must be a deliberate flick past the content's scroll boundary (not just reaching zero momentum) before the "you've reached the end" state activates, mirroring the "new scroll while hovering" protection from desktop.
- **Hierarchy map:** remains visible but repositioned (e.g., collapsible drawer from the right edge, opened via tap, rather than a persistent side panel) to preserve screen real estate.
- **Bottom bar:** unchanged in function; sizing/touch targets scale up to a minimum 44×44px tap area per icon.

---

## 6. Content Scale Assumptions

Design and layout density should assume, at initial launch:

- **3–5 top-level branches** (project categories / directories).
- **10–15 total project leaves** across those branches.
- Because the system is procedurally generated and data-driven, nothing in the layout should hard-code these numbers — the fractal generator and hierarchy map must scale gracefully well beyond this range. This figure is only meant to inform default spacing, default branch angle spread, and gallery density (e.g., how tightly project entries can be packed before scroll-fatigue sets in) for the initial build and content pass.

---

## 7. Tweakables (per your prior Claude Design workflow notes)

Anything a human eye should judge live in-browser (rather than being locked at spec time) should be exposed as an editable control with a "lock in" action, matching the workflow you found effective previously:

- Background/panel opacity and blur (glassmorphism-style content boxes over the fractal background).
- Exact hex values for all 7 color tokens above (sliders or swatches, not re-prompting Claude Design).
- Fractal background: D-value (clamped 1.3–1.5), animation speed, line density/opacity.
- Motion timing tokens (Section 4.1) — expose as numeric sliders, not just CSS edits.
- Icon stroke width and glow intensity for nav arrow acceptance zones.
- Type scale multiplier (global font-size scale for accessibility/preference).

All content text (project briefs, names, nav labels) stays out of tweakables entirely — that's edited directly via the `content.md` / `brief.md` data files described in the navigation spec, never through the visual tool.
