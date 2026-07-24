# Personal Portfolio: Complete Design & Style Guide

This is a self-contained spec: the full concept, navigation model, content architecture, and visual/motion style for a personal portfolio website. Treat this as the single source of truth. No other context should be assumed.

**Core implementation directive:** every color, timing value, icon, and piece of copy must live in an editable data/config layer (CSS custom properties, a `theme.js`/`motion.json`, and markdown content files). None of it should be hard-coded inline. Words must be editable by hand without touching animation or layout code. Visual values must be tweakable without touching content or navigation logic.

---

## 1. Concept

The site is themed as walking through a **tree-fractal** with a low fractal dimension (D ≈ 1.3–1.5). It should feel sparse, branching, organic but restrained. The entire navigation and information architecture is a metaphor for this fractal: pages are nodes, sections between branches are the "trunk" content, and moving to a new topic is literally moving to a new branch. This fractal is made real and visible as the site-hierarchy tree (Section 6.5), not as page background decoration; the page background itself is a flat, static color (Section 5.4).

The site must be in **dark mode**, with an **inverted color scheme used infrequently** to catch the eye (active states, key CTAs, branch highlights). It should never be used as a dominant surface.

---

## 2. Color Palette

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
| `--text-on-inverted` | `#0A0A0C` | Black text sitting on orange/steel fills |

Contrast check: `--text-gray` on `--bg-black` is approximately 12.6:1, and `--text-on-inverted` on `--bg-orange` is approximately 7.8:1. Both pass WCAG AA/AAA for body text. Re-check if hex values are tweaked.

**Rule of infrequency:** inverted backgrounds should cover no more than ~5% of visible surface area at any scroll position. Reserve them for the active branch marker, one CTA, or a momentary state change (for example, a "you've reached a branch" flash). All hex values above are a proposed starting palette. They are expected to be tweaked live (see Section 11).

---

## 3. Typography

Recommended pairing, chosen for a technical/generative feel without sacrificing readability:

- **Display / headings:** Space Grotesk. Geometric, slightly mechanical letterforms that echo branching/vector logic. Used for the animated name logo, page titles, and branch labels.
- **Body:** Inter. Neutral, highly legible at small sizes, and won't compete with the display face or the animated background.
- **Monospace (optional accent):** JetBrains Mono. Used for metadata, timestamps, or code snippets inside project briefs, reinforcing the "generated system" feel.

Type scale (rem, base 16px):

| Token | Size | Weight | Use |
|---|---|---|---|
| `--type-display` | 4.5rem / 2.5rem mobile | 500 | Logo animation, root hero |
| `--type-h1` | 2.5rem | 600 | Branch/page titles |
| `--type-h2` | 1.75rem | 600 | Section headers within a page |
| `--type-body` | 1rem | 400 | Paragraph copy |
| `--type-meta` | 0.85rem | 400 (mono) | Timestamps, tags, nav labels |

Line height: 1.5 for body, 1.1 to 1.2 for display/headings. Letter-spacing: slightly negative (-0.01em) on display sizes.

---

## 4. Iconography

Style: **geometric/angular**, single stroke weight, sharp vertices rather than rounded caps. This deliberately contrasts with the organic, curved fractal background so navigation elements always read as "UI" rather than "environment."

- Stroke width: 1.5–2px at a 24px grid, scales proportionally.
- Corners: hard or single-bevel, no rounded caps/joins.
- Nav arrows (branch direction indicators): a triangular chevron built from straight line segments, not a curved arrow glyph.
- Contact icons (LinkedIn, Discord, Email): official brand glyphs re-drawn at the same stroke weight/angularity as the rest of the icon set.
- Settings/hierarchy/jump icons: derive shapes from simplified branch-node motifs (a node plus two angled lines) rather than generic gear/menu icons. This keeps the fractal metaphor present even in chrome/UI.

---

## 5. Animation & Motion

The site is filled with animation throughout. Keep it easy on the eyes; use it mainly for transitions and to make the page feel alive. Nothing should be distracting or motion-sickness inducing.

### 5.1 Intro sequence
- On page load, a vector logo of the user's name is generated and animated entirely in code (no static image asset). **The letterforms themselves are the fractal:** each letter's shape is the endpoint of a branching-line growth process, not a normal letterform with decorative branches drawn behind or around it. The generation of the fractal branches IS the drawing of the letters; there is no separate "letter" layer and "tree" layer.
- Timing: the logo draws on over 1 second, then holds for 2 seconds with a soft idle animation (a gentle pulse or float on the fractal strokes, consistent with `--motion-float` in Section 5.2) before transitioning to the landing page over 1 second.
- The transition from logo to landing page: the logo scales down and translates to the bottom-left corner, where it remains as a persistent mark, while the rest of the page fades in around it.

### 5.2 Ambient / idle motion
- Many elements, both backgrounds and text, have soft floating animations so the page feels alive. Keep these subtle only; never distracting.

### 5.3 Scroll & page-transition motion
- **Within a page:** as the viewer scrolls up/down, new content entering the frame does a slight eased fade and slide.
- **Between pages/branches:** the camera zooms to the initial view of the new landing page, reinforcing the "moving through the fractal" metaphor.

### 5.4 Background
- The page background is a **single flat color** (one of the dark background tokens from Section 2), with no animation, no procedural generation, and no ambient motion of any kind.
- This is a deliberate correction from an earlier draft of this guide: there is no decorative, ever-animating background fractal. The only fractal rendered on screen is the actual site-hierarchy tree described in Section 6.5, which is a real visualization of the content structure, not ambient decoration.

### 5.5 Timing tokens (all editable in one place, e.g. CSS custom properties or a `motion.json`)

| Token | Duration | Easing | Use |
|---|---|---|---|
| `--motion-fast` | 200ms | `ease-out` | Hover feedback, arrow glow intensification |
| `--motion-medium` | 450ms | `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-quint) | Content fade/slide on scroll, branch-fade jump |
| `--motion-slow` | 900ms | `cubic-bezier(0.65, 0, 0.35, 1)` (ease-in-out) | Camera zoom into a branch, logo scale/translate |
| `--motion-float` | 4000–8000ms (randomized per element) | `ease-in-out`, alternating | Idle floating elements/text, including brief images (Section 9.2) |

Any animation longer than `--motion-slow`, or with unpredictable duration (for example, "Move" jump mode, below), should communicate progress via the hierarchy map so the viewer never feels stuck.

### 5.6 Reduced motion fallback

When `prefers-reduced-motion: reduce` is detected:

- Floating idle animations: disabled entirely; elements render at rest position.
- Scroll-triggered fade/slide: replaced with a simple opacity crossfade at `--motion-fast`, with no translate.
- Branch zoom / camera moves: replaced with an instant cut plus a brief (150ms) opacity crossfade, arriving at the same destination with no motion path.
- Logo intro animation: plays once, simplified to a fade-in rather than a full generative draw-on animation.
- Implemented as a single top-level config flag (`reducedMotion: true/false`) that all animation modules read, rather than a per-component reimplementation.

---

## 6. Navigation & Fractal Structure

The website itself should feel like walking through a tree-fractal with a low D value. The fractal is procedurally generated.

### 6.1 Root and free scroll
- The landing page starts at the **bottom**, and the viewer must scroll **up** to progress. On mobile landscape, this same progression is presented rotated to a left-to-right motion; see Section 8.4.
- A signifier on the root landing page informs the viewer they can scroll up.
- The viewer can scroll freely within a branch's content until they reach a branch point. A single branch is **not** a single screen. A branch's content can be arbitrarily long, and the viewer has full scroll freedom in between branch points.
- Branch points are not limited to the very end of a branch's content. A single trunk can generate multiple branch points along its length, wherever the content defines one. For example, a gallery of 20 projects can place a branch point at each project's brief as the viewer scrolls past it, per the content-driven branch labeling described in Section 6.4. The "end of a branch" is simply the last branch point on that trunk, not a special case.

### 6.2 Branch transitions
- When the viewer reaches a branch point, scrolling up moves the viewer to a specific child branch, determined by **mouse position at the screen edge**:
  - The mouse must be hovering over that branch's **acceptance area**, a large, clearly visible hover zone, not a pixel-precise target.
  - **Accidental-trigger protection:** if the viewer is already scrolling (reading content) while incidentally hovering near an edge, that must not trigger a branch swap. Only a **new** scroll action started while hovering over an acceptance area triggers the swap.
- Moving to a branch zooms the camera into the new landing page, visually reinforcing the sense of moving into the branch.
- Scrolling down at the bottom of a branch moves back up the hierarchy to the branch's parent/origin. A dedicated back-arrow points in the source angle the viewer originally came from.
- In addition to scrolling, the viewer can **click** any branch arrow to move in that direction directly.

### 6.3 Navigation signifiers and feedback
- The entire fractal is rendered visibly in place of a traditional scrollbar. This is the same real, content-driven tree described in Section 6.5, not a separate decorative element; the site has no ambient decorative background fractal (see Section 5.4).
- Screen edges show arrows pointing toward available branches, each with a large acceptance area:
  - The acceptance area glows and animates softly at rest.
  - When the mouse enters the acceptance area, it glows and animates more strongly.
- If the mouse is not near a screen edge, the scroll wheel will not trigger a branch zoom.
- **Hover prompt:** the following two feedback signals only fire when the viewer, already at the end of a page, initiates a new scroll up or down with no edge hover active; scrolling past a branch point in the middle of a page is treated as ordinary scrolling and never triggers either one. Both signals last exactly 1 second before dismissing.
  - All visible branch paths glow and animate more strongly for a moment, prompting the viewer to hover over one.
  - A themed notification/tooltip follows the mouse cursor, instructing the viewer to hover over the branch they want to enter.
- **Branch arrows are always visible on every device** (desktop and touch alike). They are never hidden entirely. Baseline (unhovered, not actively scrolling) is reduced opacity; hovering plus a new scroll brings an arrow to full glow per the rules above.

### 6.4 Branch labeling within procedural content
- While the fractal itself is procedurally generated, a branch's entrance can be labeled at a specific content location.
- Example: in a gallery of many projects, as the viewer scrolls through the list, each project's brief description can define a point where a branch forms, to the left or right. The same mechanic applies outside a gallery context too, such as a landing page's `content.md` linking out to `[[About Me]]`, `[[Contact]]`, `[[Video Games]]`, and `[[Board Games]]` as ordinary next-page branches.
- If the viewer isn't hovering over that page's branch point, scrolling simply continues down the gallery (or content) as normal.
- **Clustered branch points:** per Section 9.2, when a run of nested-page references appears without an intervening context blob (i.e. `brief.md` is missing), the navigation generator does not stack their arrows at a single edge location. Instead it distributes them as separate branching arrows curved across the nearby screen edge, each with its own acceptance area, so every referenced page remains individually hoverable and clickable even when several branch points fall close together on the trunk.

### 6.5 Hierarchy map (right side of screen)
- A persistent top-down view of the site's fractal hierarchy lives on the right side of the screen.
- It tracks the viewer's current "position" within the fractal in real time.
- Clicking it triggers a "swap": the current view shrinks to the left (remaining visible) while the camera zooms into the entire fractal tree on the right.
- The full tree is visible in this view, with every landing page rendered as a clickable circle, letting the viewer jump to anywhere in the entire website in one click.
- Hovering an endpoint reveals that page's name in a small panel (glassmorphism-style, per the panel tweakable in Section 11) and slightly dims the rest of the tree; clicking jumps directly to it. The visual behavior of this jump is governed by the Move/Fade setting (Section 7.1). This panel is local to the hierarchy map; it has no bearing on how brief/content text is displayed elsewhere (see Section 9.2).

---

## 7. Bottom Bar (persistent, "glued" to the viewport)

A fixed bar at the bottom of the screen stays visible no matter where the viewer is in the fractal. It contains:

### 7.1 Settings
- Toggle music on/off.
- Toggle SFX on/off.
- Toggle branch-jump behavior between **Move** and **Fade** (default: Fade). This setting only applies to **jumps**: deliberately moving across multiple hierarchy levels at once (for example, via the hierarchy map or dropup). It does not apply to adjacent scroll-driven branch transitions.
  - **Move:** the jump plays out as if the viewer scrolled there themselves. It scrolls down, zooms out as needed, scrolls back up, and zooms in as needed. Speed is a flat rate, not a fixed duration, so longer jumps take proportionally longer.
  - **Fade (default):** the current section fades out, the target section is set instantly (the viewer never sees the underlying data change), then it fades in. This always takes a short, fixed duration regardless of jump distance.

### 7.2 Root jump
- A button that jumps directly back to the root of the current branch.

### 7.3 Contact icons
- LinkedIn, Discord, and Email, rendered in the angular icon style from Section 4.

### 7.4 Hierarchy drop-up
- A "drop-up" menu (opens upward, not downward) that lets the viewer jump to any branch or leaf in the site, mirroring the full hierarchy structure.

---

## 8. Mobile / Touch Adaptation

Covers how every part of the experience above, both navigation and the bottom bar, adapts to touch devices.

### 8.1 Navigation
- **No hover on touch:** since a finger can't "hover," touch skips from baseline (reduced-opacity) straight to the tap action. Tapping a visible arrow performs the branch transition immediately. No acceptance-area dwell logic is needed, since there's no equivalent of accidental hover to guard against.
- **Accidental-trigger protection (touch equivalent):** a deliberate flick past the content's scroll boundary (not just momentum reaching zero) is required before the "reached the end, choose a branch" state activates. This mirrors the desktop "new scroll while hovering" rule (Section 6.3).
- **Hierarchy map:** repositioned as a collapsible drawer from the right edge, opened via tap, rather than a persistent side panel (Section 6.5), to preserve screen space.
- **Touch targets:** all interactive icons scale to a minimum 44×44px tap area.

### 8.2 Bottom bar
- All bottom bar controls (Section 7) remain in place and fully functional on touch; nothing is hidden or moved off-screen.
- The Move/Fade, music, and SFX toggles (Section 7.1) become simple tap targets, sized to the same 44×44px minimum as other touch targets.
- The Hierarchy drop-up (Section 7.4) opens via tap the same way it opens via click on desktop; there is no separate touch-only interaction for it.
- The bar respects device safe-area insets (notches, home indicators) so it never sits under OS chrome.

### 8.3 OS gesture conflicts
- Screen-edge branch arrows and their acceptance areas (Section 6.3) must stay clear of OS-reserved edge-swipe zones (e.g. iOS's edge-swipe-back gesture, Android's edge-swipe-back/forward gesture) so a viewer trying to tap a branch arrow doesn't accidentally trigger the OS/browser's own back navigation instead.

### 8.4 Orientation
- **Landscape re-orientation:** the underlying fractal model always grows along the same logical axis described in Section 6.1 (the viewer progresses from root toward branches in a single consistent direction through the hierarchy). In landscape, this progression is presented rotated 90 degrees: what reads as scrolling "up" in portrait is displayed as moving left to right in landscape. The tree's structure, branch order, and hierarchy are unchanged; only the visual mapping of that growth axis onto the screen rotates. Branch arrows, acceptance areas, and the hierarchy map (Section 6.5) rotate consistently with this mapping so navigation gestures still feel like "forward" and "back" rather than "up" and "down."
- Branch clusters that curve across "the upper half of the screen's edge" on desktop (Section 9.2) reflow onto whichever edge corresponds to the "forward" direction in the current orientation (top edge in portrait, right edge in landscape), so arcs never compress into an unusably tight cluster.
- **Bottom bar rotation:** the bottom bar (Section 7) rotates along with the rest of the navigation. In landscape, it becomes a left-edge bar rather than a bottom-edge bar, keeping it perpendicular to the "forward" progression direction the same way it sits perpendicular to it in portrait. All of its controls (Section 7.1 to 7.4) remain in the same relative order, just laid out vertically along the left edge instead of horizontally along the bottom.

### 8.5 Viewport
- **General rule:** never size full-page layout against a fixed `100vh`/`100vw`. Mobile browsers' toolbars (URL bar, tab bar) show and hide as the viewer scrolls, changing the actual visible viewport dimensions in real time; a fixed `100vh`/`100vw` is calculated against the largest possible viewport, so it can overflow or get cut off behind that chrome. Key all full-viewport sizing off the visual viewport (or a dynamic unit like `dvh`/`dvw`) instead. This applies to any full-viewport layout, including the root landing page's starting position (Section 6.1) and the bar's placement (Section 8.4).

### 8.6 Performance
- The continuous background fractal animation (Section 5.4) and ambient floating animations (Section 5.2) should scale down in complexity (lower line/particle density, reduced frame rate) on lower-power mobile devices to conserve battery and avoid dropped frames, while still holding to the D 1.3–1.5 constraint.

---

## 9. Content Architecture (data-driven, procedurally recursive)

The project directory structure must support easy, data-driven content authoring, and must be infinitely recursive since the site is procedurally generated from it.

### 9.1 Folder structure
Every folder (at any depth) follows the same shape:
- `content.md`: the page's main markdown content.
- `brief.md`: a short summary shown when this folder is referenced as a nested page from a parent page. If `brief.md` does not exist, the branch still generates, but loads without a context blob near it.
- `Assets/`: images/video referenced by this folder's content.
- Any other subfolders are treated as nested page folders, recursively following this same structure. For example, a landing page's `content.md` might contain `[[About Me]]`, `[[Contact]]`, `[[Video Games]]`, and `[[Board Games]]`.

### 9.2 Markdown-driven content
- `content.md` is rendered as standard markdown.
- **`[[Double Brackets]]` referencing a nested page folder name:**
  1. Loads that folder's `brief.md` (text and images) inline at the point of reference, if `brief.md` exists (see Section 9.1).
  2. Generates a branch in the fractal navigation near that injection point, leading into the referenced page folder.
- **Consecutive `[[Double Bracket]]` references without an intervening `brief.md` context blob:** when two or more nested-page references appear back to back with no brief content separating them, the generator treats this as a cluster of adjacent branch points rather than a single one. Each reference in the cluster procedurally generates its own branching arrow, and the cluster distributes those arrows around the curve of the branch's edge rather than stacking them at one location. For example, three consecutive `[[destination]]` references in a row generate three distinct branching arrows, arced across the upper half of the screen's edge, each leading to its own referenced page folder.
- **`[[Double Brackets]]` referencing an image or video filename inside the current folder's `Assets/`:** places that media inline at that point in the content. All images/videos must render at a consistent size across all locations they're used.

### 9.2.1 Brief/content blob layout
When a `brief.md` is injected inline (per 9.2 above), it renders as follows:
- **No panel:** the brief's text sits directly on the flat page background (Section 5.4), with no card, box, or glassmorphism panel behind it. This is distinct from the small hover panel on the hierarchy map (Section 6.5), which is unrelated.
- **Corner-pinned images:** any image referenced in the brief is pinned to one of the four corners of the content blob at a consistent size (per the sizing rule in 9.2), rather than placed freeform. Body text wraps around the image the way CSS `float` wraps text around a floated element.
- **Floating idle animation:** each corner-pinned image still gets the soft floating idle animation from Section 5.2/`--motion-float`, so the fixed corner position doesn't read as rigid or static; the float keeps the layout feeling organic despite being corner-constrained.
- **Flexible length:** a brief is not fixed to any particular number of paragraphs or images. Two paragraphs and one image is a typical/example case, not a hard rule; authors can write more of either in `brief.md`.
- **Branch divergence arrow:** the branch this brief generates (per 9.2) is represented by an arrow inside the content column itself, either to the left or right of the text (the generator's/author's choice), but always positioned left of the persistent hierarchy tree map (Section 6.5), never overlapping it. This arrow's acceptance area is large and generous, consistent with the acceptance-area sizing described in Section 6.2/6.3.

### 9.3 Content scale assumptions
Design and layout density should assume, at initial launch:
- **3–5 top-level branches** (e.g. About Me, Contact, Video Games, Board Games).
- **10–15 total leaf pages** across those branches.
- Nothing in the layout should hard-code these numbers. The fractal generator, hierarchy map, and gallery layouts must scale gracefully well beyond this range. These figures only inform default spacing, default branch angle spread, and gallery density for the initial build/content pass.

---

## 10. Audio

- Music and sound effects are not provided as audio files. All music and SFX are generated procedurally through **Strudel.js**, likely via a custom script (e.g. `audio_strudel.js`) rather than by loading external media.
- No specific composition/design decisions yet. The audio layer must still be data-driven for ease of development: a branch's config can reference which Strudel pattern or SFX cue to trigger, rather than that logic being hard-coded per component. This keeps composition changes to the Strudel script/config, not the navigation or content code.
- Governed by the Music/SFX toggles in the bottom bar (Section 7.1).

---

## 11. Tweakables (live, in-browser style controls)

Anything a human eye should judge live, rather than being locked at spec time, should be exposed as an editable control with a "lock in" action:

- Flat background color (Section 5.4): swatch picker across the dark background tokens in Section 2.
- Hierarchy map hover panel (Section 6.5): opacity and blur of that glassmorphism panel specifically; this does not affect brief/content text, which has no panel (Section 9.2.1).
- Exact hex values for all color tokens in Section 2 (sliders/swatches).
- Hierarchy tree rendering (Section 6.5): branch thickness, curve style, and glow intensity of the tree itself.
- Motion timing tokens (Section 5.5), as numeric sliders, not just CSS edits.
- Icon stroke width and glow intensity for nav-arrow acceptance zones, including the branch-divergence arrow's acceptance area (Section 9.2.1).
- Type scale multiplier (global font-size scale for accessibility/preference).

All content text (page briefs, names, nav labels) stays out of tweakables. That's edited directly via the `content.md` / `brief.md` files in Section 9, never through the visual tool.
