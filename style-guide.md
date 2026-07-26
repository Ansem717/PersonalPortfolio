# Personal Portfolio: Complete Design & Style Guide

This is a self-contained spec: the full concept, navigation model, content architecture, and visual/motion style for a personal portfolio website. Treat this as the single source of truth. No other context should be assumed.

**Core implementation directive:** every color, timing value, icon, and piece of copy must live in an editable data/config layer (CSS custom properties, a `theme.js`/`motion.json`, and markdown content files). None of it should be hard-coded inline. Words must be editable by hand without touching animation or layout code. Visual values must be tweakable without touching content or navigation logic.

**Tweakables must use the design tool's native tweakable feature.** Anywhere this document says a value should be "tweakable," implement it using the design tool's own built-in tweakable/control feature (the one that lets a value be adjusted live via a slider, swatch, or toggle and then locked in). Do not build custom in-app settings panels, sliders, or admin UI inside the website itself to achieve this. The website's own UI should contain none of these controls; they live entirely in the design tool.

---

## 1. Concept

The site is themed as walking through a **tree-fractal** with a low fractal dimension (D ≈ 1.3–1.5). It should feel sparse, branching, organic but restrained. The entire navigation and information architecture is a metaphor for this fractal: pages are nodes, sections between branches are the "trunk" content, and moving to a new topic is literally moving to a new branch. This fractal is made real and visible as the site-hierarchy Map (Section 6.5) and in the logo animation (Section 5.1). The page background itself is a flat, static color (Section 5.4); there is no decorative animated background.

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
- **Body:** Inter. Neutral, highly legible at small sizes, and won't compete visually with the display face.
- **Monospace (optional accent):** JetBrains Mono. Used for metadata, timestamps, or code snippets inside project briefs, reinforcing the "generated system" feel.

**Type is intentionally large.** Because every brief/content section must fill a full screen's worth of vertical space regardless of how little text it contains (Section 9.2.1), font sizes across the entire site are significantly larger than a typical content-dense site would use. The goal is for even sparse content to occupy the intended space through generous type size, not through artificial padding or centering tricks. Apply the same type scale everywhere; briefs must not look visually distinct from any other page content.

Type scale (rem, base 16px):

| Token | Size | Weight | Use |
|---|---|---|---|
| `--type-display` | 6rem / 3.5rem mobile | 500 | Logo animation, root hero |
| `--type-h1` | 3.5rem | 600 | Branch/page titles |
| `--type-h2` | 2.5rem | 600 | Section headers within a page |
| `--type-body` | 1.35rem | 400 | Paragraph copy |
| `--type-meta` | 1.1rem | 400 (mono) | Timestamps, tags, nav labels |

Line height: 1.5 for body, 1.1 to 1.2 for display/headings. Letter-spacing: slightly negative (-0.01em) on display sizes. The type scale multiplier (Section 11) lets these all be scaled up or down together live.

---

## 4. Iconography

Style: **geometric/angular**, single stroke weight, sharp vertices rather than rounded caps. This deliberately contrasts with the organic, jagged branch lines of the hierarchy Map (Section 6.5), so navigation UI elements (arrows, buttons, icons) always read as distinct "UI" rather than being mistaken for part of the Map itself.

- Stroke width: 1.5–2px at a 24px grid, scales proportionally.
- Corners: hard or single-bevel, no rounded caps/joins.
- Nav arrows (branch direction indicators): a simple straight chevron/arrowhead built from straight line segments, with no jagged or curved styling. It points in a single clean direction (see Section 6.2 for what determines that direction). Any jagged, organic branching visual belongs only to the Map (Section 6.5), never to this arrow icon itself.
- Contact icons (LinkedIn, Discord, Email): no official brand glyphs are provided yet. Use simple single-letter placeholders ("L" for LinkedIn, "D" for Discord, "E" for Email), styled in the same type/icon treatment as the rest of the icon set, until real icon assets (PNGs) are supplied to replace them.
- Settings/hierarchy/jump icons: derive shapes from simplified branch-node motifs (a node plus two angled lines) rather than generic gear/menu icons. This keeps the fractal metaphor present even in chrome/UI.

---

## 5. Animation & Motion

The site is filled with animation throughout. Keep it easy on the eyes; use it mainly for transitions and to make the page feel alive. Nothing should be distracting or motion-sickness inducing.

### 5.1 Intro sequence (logo)
- On page load, a single fractal tree grows across the screen from the **left edge to the right edge**. As it grows, its branches form the letters of the user's name: the letterforms are not drawn separately from the tree, they emerge as part of the tree's branching shape as it grows left to right. There is no static logo image asset; it is generated and animated entirely in code.
- The tree's branch styling during this growth uses the same organic, jagged, randomly-generated branch line style as the hierarchy Map (Section 6.5): irregular jointed segments, not smooth curves.
- **Timing:**
  1. The tree grows and spells out the name over **3 seconds**.
  2. It then holds stationary for **0.5 seconds**, with a soft idle animation (a gentle pulse or float on the strokes, consistent with `--motion-float` in Section 5.2).
  3. It then slides into its permanent resting position inside the bottom bar (Section 7.5) over **0.5 seconds**.
- Once docked in the bottom bar, the logo remains visible there as a persistent mark for the rest of the session, at a small scale appropriate to the bar.

### 5.2 Ambient / idle motion
- Many elements, both UI and content, have soft floating animations so the page feels alive. Keep these subtle only; never distracting.

### 5.3 Scroll & page-transition motion
- **Within a page:** as the viewer scrolls up/down, new content entering the frame does a slight eased fade and slide.
- **Between pages/branches:** the camera zooms to the initial view of the new landing page, reinforcing the "moving through the fractal" metaphor.

### 5.4 Background
- The page background is a **single flat color** (one of the dark background tokens from Section 2), with no animation, no procedural generation, and no ambient motion of any kind.
- The only fractal rendered on screen is the site-hierarchy Map (Section 6.5) and the logo growth animation (Section 5.1). Neither of these is page-background decoration; both are meaningful, content-driven visuals.

### 5.5 Timing tokens (all editable in one place, e.g. CSS custom properties or a `motion.json`)

| Token | Duration | Easing | Use |
|---|---|---|---|
| `--motion-fast` | 200ms | `ease-out` | Hover feedback, arrow glow intensification |
| `--motion-medium` | 450ms | `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-quint) | Content fade/slide on scroll, branch-fade jump |
| `--motion-slow` | 900ms | `cubic-bezier(0.65, 0, 0.35, 1)` (ease-in-out) | Camera zoom into a branch |
| `--motion-float` | 4000–8000ms (randomized per element) | `ease-in-out`, alternating | Idle floating elements/text, including brief images (Section 9.2.1) |
| `--motion-logo-grow` | 3000ms (fixed) | `ease-in-out` | Logo tree growth/name spell-out (Section 5.1) |
| `--motion-logo-hold` | 500ms (fixed) | n/a (static hold with idle float) | Logo pause before docking (Section 5.1) |
| `--motion-logo-dock` | 500ms (fixed) | `ease-in-out` | Logo sliding into the bottom bar (Section 5.1) |

Any animation longer than `--motion-slow`, or with unpredictable duration (for example, "Move" jump mode, Section 7.1), should communicate progress via the hierarchy Map so the viewer never feels stuck.

### 5.6 Reduced motion fallback

When `prefers-reduced-motion: reduce` is detected:

- Floating idle animations: disabled entirely; elements render at rest position.
- Scroll-triggered fade/slide: replaced with a simple opacity crossfade at `--motion-fast`, with no translate.
- Branch zoom / camera moves: replaced with an instant cut plus a brief (150ms) opacity crossfade, arriving at the same destination with no motion path.
- Logo intro animation: skips the 3-second growth entirely; the completed logo fades in over `--motion-fast`, holds briefly, then cuts directly to its docked position in the bottom bar.
- Implemented as a single top-level config flag (`reducedMotion: true/false`) that all animation modules read, rather than a per-component reimplementation.

---

## 6. Navigation & Fractal Structure

The website itself should feel like walking through a tree-fractal with a low D value. The fractal is procedurally generated.

### 6.1 Root and free scroll
- The landing page starts at the **bottom**, and the viewer must scroll **up** to progress. On mobile landscape, this same progression is presented rotated to a left-to-right motion; see Section 8.4.
- **Root page content:** the root landing page's content consists solely of a description of the website itself and instructions for how to use it (how navigation, scrolling, and branching work), and nothing else. These usage instructions are what tell the viewer they can scroll up to begin.
- The viewer can scroll freely within a branch's content until they reach a branch point. A single branch is **not** a single screen. A branch's content can be arbitrarily long, and the viewer has full scroll freedom in between branch points.
- Branch points are not limited to the very end of a branch's content. A single trunk can generate multiple branch points along its length, wherever the content defines one. For example, a gallery of 20 projects can place a branch point at each project's brief as the viewer scrolls past it, per the content-driven branch labeling described in Section 6.4. The "end of a branch" is simply the last branch point on that trunk, not a special case.

### 6.2 Branch transitions
- All scroll-triggered behavior described in this section can be turned off entirely via the scroll-based traversal setting in Section 7.1; when off, only clicking an arrow or using a jump moves the viewer between branches.
- When the viewer reaches a branch point, scrolling up moves the viewer to a specific child branch, determined by **mouse position at the screen edge**:
  - The mouse must be hovering over that branch's **acceptance area**, a large, clearly visible hover zone, not a pixel-precise target. Acceptance areas are sized generously (Section 6.6), not tightly fitted to the arrow icon.
  - **Accidental-trigger protection:** if the viewer is already scrolling (reading content) while incidentally hovering near an edge, that must not trigger a branch swap. Only a **new** scroll action started while hovering over an acceptance area triggers the swap. This must work correctly the very first time a viewer hovers an acceptance area; a fresh hover must never be required to have had prior "focus" (for example, from having previously navigated back into that area) before it registers.
- **Arrow direction:** every branch arrow points in a specific direction that is randomly generated but constrained to a cone of **135 degrees centered on straight up** (that is, up to 67.5 degrees to either side of vertical). A branch arrow must never point exactly horizontal (directly left or right) or downward. Where multiple branch arrows exit near the same point (Section 6.4), their angles are spaced so they don't visually overlap or crowd one another. This exact angle must match the angle of this same branch's corresponding line in the hierarchy Map (Section 6.5).
- Moving to a branch zooms the camera into the new landing page, visually reinforcing the sense of moving into the branch.
- **Exiting a branch (scroll down):** scrolling down at the bottom of a branch moves back up the hierarchy to the branch's parent/origin.
  - **Accidental-trigger protection (exit):** this exit must only fire if the scroll gesture that triggers it started while the viewer was already at the bottom of the page. If the viewer was scrolling down mid-content and only reaches the bottom partway through that same continuous scroll motion, it must not exit; only a scroll motion that begins at the bottom can trigger the exit.
  - **No double-exit per gesture:** once a single continuous scroll motion has triggered one zoom-out/exit, no further exit can be triggered by that same motion, even if the viewer keeps scrolling in the same direction without releasing/restarting the gesture. A new, separate scroll motion is required to exit again.
  - **Landing position on exit:** when an exit places the viewer back in the parent branch, they land at the specific point in the parent's content where the child branch they just left was referenced (its exit/entry point), not at the very bottom of the parent page.
  - A dedicated back-arrow points in the source angle the viewer originally came from.
- In addition to scrolling, the viewer can **click** any branch arrow to move in that direction directly.

### 6.3 Navigation signifiers and feedback
- The site-hierarchy Map (Section 6.5) is rendered visibly in place of a traditional scrollbar.
- Screen edges show arrows pointing toward available branches (per the angle rule in Section 6.2), each with a large acceptance area:
  - The acceptance area glows and animates softly at rest.
  - When the mouse enters the acceptance area, it glows and animates more strongly.
- If the mouse is not near a screen edge, the scroll wheel will not trigger a branch zoom.
- **Hover prompt:** the following two feedback signals only fire when the viewer, already at the end of a page, initiates a new scroll up or down with no edge hover active; scrolling past a branch point in the middle of a page is treated as ordinary scrolling and never triggers either one. Both signals last exactly 1 second before dismissing.
  - All visible branch paths glow and animate more strongly for a moment, prompting the viewer to hover over one.
  - A themed notification/tooltip follows the mouse cursor, instructing the viewer to hover over the branch they want to enter.
- **Branch arrows are always visible on every device** (desktop and touch alike). They are never hidden entirely. Baseline (unhovered, not actively scrolling) is reduced opacity; hovering plus a new scroll brings an arrow to full glow per the rules above.
- **Labels are always visible, not hover-revealed.** Every branch arrow displays its destination page's name as a permanently visible label next to it; the label does not appear only on hover. Hovering the arrow or its acceptance area simply highlights the already-visible label (for example, brightening it or giving it the active glow state), it does not make previously-hidden text appear. This same always-visible-label rule applies to the hierarchy Map's endpoints (Section 6.5).

### 6.4 Branch labeling within procedural content
- While the fractal itself is procedurally generated, a branch's entrance can be labeled at a specific content location.
- Example: in a gallery of many projects, as the viewer scrolls through the list, each project's brief description can define a point where a branch forms. The same mechanic applies outside a gallery context too, such as a landing page's `content.md` linking out to `[[About Me]]`, `[[Contact]]`, `[[Video Games]]`, and `[[Board Games]]` as ordinary next-page branches.
- If the viewer isn't hovering over that page's branch point, scrolling simply continues down the gallery (or content) as normal.
- **Clustered branch points:** per Section 9.2, when a run of nested-page references appears without an intervening context blob (i.e. `brief.md` is missing), the navigation generator does not stack their arrows at a single edge location. Instead it distributes them as separate branching arrows, each angled per the 135-degree cone rule in Section 6.2, each with its own acceptance area, so every referenced page remains individually hoverable and clickable even when several branch points fall close together on the trunk. There is exactly one exit arrow for each nested page referenced in the cluster.

### 6.5 Hierarchy Map (right side of screen)
The Map is a persistent, real-time visualization of the site's actual content hierarchy. It lives on the right side of the screen at all times.

- **Growth direction and shape:** the Map draws a tree starting from a root point at the bottom of its display area and growing upward. Trunks and branches are rendered as jagged, randomly-generated jointed line segments (not smooth curves), giving the tree an organic, irregular look. This jagged path is freshly randomized every time the page loads; it is not required to look identical between visits.
- **Regenerating on every load** means the exact wiggle of every trunk and branch segment is recomputed fresh each time, while the underlying structure (how many branches, how they connect, how many endpoints) always reflects the real content hierarchy exactly.
- **Intermediate branch points:** at each point in the real content hierarchy where a brief generates a branch (Section 6.4), the Map does two things simultaneously: (1) the main trunk continues straight upward, visually implying the viewer can keep scrolling up along the current page, and (2) a new branch line splits off from that same point at the same angle as that brief's arrow (Section 6.2), within the 135-degree upward cone.
- **Branch termination:** where a trunk or branch ends, one of two things happens:
  1. **Hard stop:** the line simply ends. Nothing further is drawn and nothing else happens at that point.
  2. **Multiple exits:** if the corresponding content location has multiple nested-page references without briefs (a clustered branch point, Section 6.4), the Map draws one exit line per nested page. These exit lines fan out across the 135-degree upward cone, each at its own angle, organically arranged so they don't overlap and remain visually distinct from their neighbors. These are the exact same angles used by the corresponding in-content branch arrows (Section 6.2); the Map and the in-content arrows must always agree on angle for the same branch.
- **Tapering:** trunks and branches are thickest near the root of the Map and progressively taper to a thinner line the further they extend from the root, mimicking how a real tree's branches thin out toward their tips. This tapering applies only to the Map itself; the simple UI arrow icons used in-content (Section 4) do not taper and have no jagged styling of their own, they are plain arrowheads pointing at the angle the Map defines.
- **Position tracking:** the Map tracks the viewer's current "position" within the fractal in real time.
- **Swap interaction:** clicking the Map triggers a "swap": the current view shrinks to the left (remaining visible) while the camera zooms into the entire tree on the right.
- **Full-tree visibility:** the full tree is visible in this view, with every landing page rendered as a clickable circle, letting the viewer jump to anywhere in the entire website in one click.
- **Endpoint labels:** every endpoint's page name is shown as a permanently visible label next to it, per the always-visible-label rule in Section 6.3; hovering an endpoint highlights its label and slightly dims the rest of the tree. Clicking jumps directly to it. The visual behavior of this jump is governed by the Move/Fade setting (Section 7.1).
- **Hover panel:** the endpoint highlight described above may use a small glassmorphism-style panel behind the label for legibility (its opacity/blur is tweakable, Section 11). This panel is local to the Map only; it has no bearing on how brief/content text is displayed elsewhere (Section 9.2.1), which never uses a panel.

### 6.6 Labels and hit targets
- Every clickable navigation element, including branch arrows, the back-arrow, and Map endpoints, shows its label at all times (Section 6.3), and its clickable/hoverable bounding area is significantly larger than the visible icon or line itself, so neither hovering nor clicking requires pixel-level precision.
- Hovering any of these elements highlights its already-visible label and glows/intensifies the element itself; it never reveals text that was previously hidden.

---

## 7. Bottom Bar (persistent, "glued" to the viewport)

A fixed bar at the bottom of the screen stays visible no matter where the viewer is in the fractal. It contains:

### 7.1 Settings
- Toggle music on/off.
- Toggle SFX on/off.
- Toggle branch-jump behavior between **Move** and **Fade** (default: Fade). This setting only applies to **jumps**: deliberately moving across multiple hierarchy levels at once (for example, via the hierarchy Map or dropup). It does not apply to adjacent scroll-driven branch transitions.
  - **Move:** the jump plays out as if the viewer scrolled there themselves. It scrolls down, zooms out as needed, scrolls back up, and zooms in as needed. Speed is a flat rate, not a fixed duration, so longer jumps take proportionally longer.
  - **Fade (default):** the current section fades out, the target section is set instantly (the viewer never sees the underlying data change), then it fades in. This always takes a short, fixed duration regardless of jump distance.
- **Toggle scroll-based traversal on/off** (default: on). When switched off, scrolling can no longer trigger a branch transition at all, even while hovering a branch's acceptance area (Section 6.2); the viewer can only move between branches by clicking a branch arrow directly or by using a jump (root jump, hierarchy Map, or hierarchy drop-up, Sections 7.2 to 7.4). Ordinary scrolling to read a branch's own content (Section 6.1) is unaffected either way; this toggle only disables scroll as a way of moving to a different branch.

### 7.2 Root jump
- A button that jumps directly back to the root of the current branch.

### 7.3 Contact icons
- LinkedIn, Discord, and Email, rendered in the angular icon style from Section 4.

### 7.4 Hierarchy drop-up
- A "drop-up" menu (opens upward, not downward) that lets the viewer jump to any branch or leaf in the site, mirroring the full hierarchy structure.

### 7.5 Logo dock
- A designated slot in the bottom bar holds the name logo once its intro animation completes (Section 5.1). The logo animates into this slot at the end of the intro sequence and remains visible there, at a small scale appropriate to the bar, for the rest of the session.

---

## 8. Mobile / Touch Adaptation

Covers how every part of the experience above, both navigation and the bottom bar, adapts to touch devices.

### 8.1 Navigation
- **No hover on touch:** since a finger can't "hover," touch skips from baseline (reduced-opacity) straight to the tap action. Tapping a visible arrow performs the branch transition immediately. No acceptance-area dwell logic is needed, since there's no equivalent of accidental hover to guard against.
- **Accidental-trigger protection (touch equivalent):** a deliberate flick past the content's scroll boundary (not just momentum reaching zero) is required before the "reached the end, choose a branch" state activates. This mirrors the desktop "new scroll while hovering" rule (Section 6.3).
- **Hierarchy Map:** repositioned as a collapsible drawer from the right edge, opened via tap, rather than a persistent side panel (Section 6.5), to preserve screen space.
- **Touch targets:** all interactive icons scale to a minimum 44×44px tap area, consistent with the generous hit-target rule in Section 6.6.

### 8.2 Bottom bar
- All bottom bar controls (Section 7) remain in place and fully functional on touch; nothing is hidden or moved off-screen.
- The Move/Fade, music, and SFX toggles (Section 7.1) become simple tap targets, sized to the same 44×44px minimum as other touch targets.
- The Hierarchy drop-up (Section 7.4) opens via tap the same way it opens via click on desktop; there is no separate touch-only interaction for it.
- The bar respects device safe-area insets (notches, home indicators) so it never sits under OS chrome.

### 8.3 OS gesture conflicts
- Screen-edge branch arrows and their acceptance areas (Section 6.3) must stay clear of OS-reserved edge-swipe zones (e.g. iOS's edge-swipe-back gesture, Android's edge-swipe-back/forward gesture) so a viewer trying to tap a branch arrow doesn't accidentally trigger the OS/browser's own back navigation instead.

### 8.4 Orientation
- **Landscape re-orientation:** the underlying fractal model always grows along the same logical axis described in Section 6.1 (the viewer progresses from root toward branches in a single consistent direction through the hierarchy). In landscape, this progression is presented rotated 90 degrees: what reads as scrolling "up" in portrait is displayed as moving left to right in landscape. The tree's structure, branch order, and hierarchy are unchanged; only the visual mapping of that growth axis onto the screen rotates. Branch arrows, acceptance areas, and the hierarchy Map (Section 6.5) rotate consistently with this mapping so navigation gestures still feel like "forward" and "back" rather than "up" and "down."
- Clustered branch exits (Section 6.4) reflow onto whichever edge corresponds to the "forward" direction in the current orientation (top edge in portrait, right edge in landscape), keeping their fanned angles proportionally spaced regardless of orientation.
- **Bottom bar rotation:** the bottom bar (Section 7) rotates along with the rest of the navigation. In landscape, it becomes a left-edge bar rather than a bottom-edge bar, keeping it perpendicular to the "forward" progression direction the same way it sits perpendicular to it in portrait. All of its controls (Section 7.1 to 7.5) remain in the same relative order, just laid out vertically along the left edge instead of horizontally along the bottom.

### 8.5 Viewport
- **General rule:** never size full-page layout against a fixed `100vh`/`100vw`. Mobile browsers' toolbars (URL bar, tab bar) show and hide as the viewer scrolls, changing the actual visible viewport dimensions in real time; a fixed `100vh`/`100vw` is calculated against the largest possible viewport, so it can overflow or get cut off behind that chrome. Key all full-viewport sizing off the visual viewport (or a dynamic unit like `dvh`/`dvw`) instead. This applies to any full-viewport layout, including the root landing page (Section 6.1), the full-screen brief sizing rule (Section 9.2.1), and the bar's placement (Section 8.4).

### 8.6 Performance
- Regenerating the hierarchy Map's jagged path (Section 6.5) on every load, and the ambient floating animations (Section 5.2), should scale down in complexity (lower segment density, reduced frame rate for any continuous idle motion) on lower-power mobile devices to conserve battery and avoid dropped frames.

---

## 9. Content Architecture (data-driven, procedurally recursive)

The project directory structure must support easy, data-driven content authoring, and must be infinitely recursive since the site is procedurally generated from it.

### 9.1 Folder structure
Every folder (at any depth) follows the same shape:
- `content.md`: the page's main markdown content.
- `brief.md`: a short summary shown when this folder is referenced as a nested page from a parent page. If `brief.md` does not exist, the branch still generates, but loads without a context blob near it.
- `Assets/`: images/video referenced by this folder's content.
- Any other subfolders are treated as nested page folders, recursively following this same structure. For example, a landing page's `content.md` might contain `[[About Me]]`, `[[Contact]]`, `[[Video Games]]`, and `[[Board Games]]`.
- The root folder's `content.md` is the exception described in Section 6.1: it contains only a description of the site and usage instructions, not project links or other content.

### 9.2 Markdown-driven content
- `content.md` is rendered as standard markdown.
- **Headers render outside the normal text flow.** Any markdown header (`#`, `##`, etc.) is not displayed inline within the body copy. Instead, its text is displayed to the left side of the section of content it labels, and it stays aligned with the viewer's current scroll position (i.e., it behaves like a sticky/pinned label that tracks alongside the content as the viewer scrolls through that section), so the viewer can always see which header they're currently reading under, even if they've scrolled well past where the header would normally appear inline.
- **`[[Double Brackets]]` referencing a nested page folder name:**
  1. Loads that folder's `brief.md` (text and images) inline at the point of reference, if `brief.md` exists (see Section 9.1).
  2. Generates a branch in the fractal navigation near that injection point, leading into the referenced page folder, angled per the rule in Section 6.2.
- **Consecutive `[[Double Bracket]]` references without an intervening `brief.md` context blob:** when two or more nested-page references appear back to back with no brief content separating them, the generator treats this as a cluster of adjacent branch points rather than a single one. Each reference in the cluster procedurally generates its own branching arrow, per the clustered-exit rules in Sections 6.4 and 6.5. For example, three consecutive `[[destination]]` references in a row generate three distinct branching arrows, each leading to its own referenced page folder.
- **`[[Double Brackets]]` referencing an image or video filename inside the current folder's `Assets/`:** places that media inline at that point in the content. All images/videos must render at a consistent size across all locations they're used.

### 9.2.1 Brief/content blob layout
When a `brief.md` is injected inline (per 9.2 above), it renders as follows:
- **Full-screen height, regardless of content:** each brief occupies one full screen's worth of vertical space when it comes into view, even if its actual text and image content would naturally take up far less room. Do not shrink or auto-fit this space to the amount of content present; instead, rely on the large type scale (Section 3) to help fill the space naturally, and use generous spacing/margins as needed to reach the full screen height.
- **Same styling as normal content:** a brief must not look visually distinct from ordinary `content.md` copy. It uses the same type scale, the same header treatment (Section 9.2), and the same "no panel" background treatment described below. The only things that distinguish a brief are that it was injected via a `[[Double Bracket]]` reference and that it generates a branch.
- **No panel:** the brief's text sits directly on the flat page background (Section 5.4), with no card, box, or glassmorphism panel behind it. This is distinct from the small hover panel on the hierarchy Map (Section 6.5), which is unrelated.
- **Corner-pinned images:** any image referenced in the brief is pinned to one of the four corners of the content blob at a consistent size (per the sizing rule in 9.2), rather than placed freeform. Body text wraps around the image the way CSS `float` wraps text around a floated element.
- **Floating idle animation:** each corner-pinned image still gets the soft floating idle animation from Section 5.2/`--motion-float`, so the fixed corner position doesn't read as rigid or static; the float keeps the layout feeling organic despite being corner-constrained.
- **Flexible length:** a brief is not fixed to any particular number of paragraphs or images. Two paragraphs and one image is a typical/example case, not a hard rule; authors can write more of either in `brief.md`. Regardless of length, the full-screen-height rule above still applies.
- **Branch divergence arrow:** the branch this brief generates (per 9.2) is represented by a plain arrow icon (Section 4) inside the content column itself, either to the left or right of the text (the generator's/author's choice of which side of the text column it sits on), but always positioned left of the persistent hierarchy Map (Section 6.5), never overlapping it. The direction the arrow visually points follows the 135-degree upward-cone rule in Section 6.2, and its acceptance area is large and generous per Section 6.6.

### 9.3 Content scale assumptions
Design and layout density should assume, at initial launch:
- **3–5 top-level branches** (e.g. About Me, Contact, Video Games, Board Games).
- **10–15 total leaf pages** across those branches.
- Nothing in the layout should hard-code these numbers. The fractal generator, hierarchy Map, and gallery layouts must scale gracefully well beyond this range. These figures only inform default spacing, default branch angle spread, and gallery density for the initial build/content pass.

---

## 10. Audio

- Music and sound effects are not provided as audio files. All music and SFX are generated procedurally through **Strudel.js**, likely via a custom script (e.g. `audio_strudel.js`) rather than by loading external media.
- No specific composition/design decisions yet. The audio layer must still be data-driven for ease of development: a branch's config can reference which Strudel pattern or SFX cue to trigger, rather than that logic being hard-coded per component. This keeps composition changes to the Strudel script/config, not the navigation or content code.
- Governed by the Music/SFX toggles in the bottom bar (Section 7.1).

---

## 11. Tweakables

Anything a human eye should judge live, rather than being locked at spec time, should be exposed as a tweakable control using the design tool's native tweakable feature (see the directive at the top of this document), with a way to lock in a value once satisfied:

- Flat background color (Section 5.4): swatch picker across the dark background tokens in Section 2.
- Hierarchy Map hover panel (Section 6.5): opacity and blur of that glassmorphism panel specifically; this does not affect brief/content text, which has no panel (Section 9.2.1).
- Exact hex values for all color tokens in Section 2 (sliders/swatches).
- Hierarchy Map rendering: branch thickness/taper curve, jaggedness intensity, and glow intensity of the tree itself.
- Motion timing tokens (Section 5.5), as numeric sliders, not just CSS edits.
- Icon stroke width and glow intensity for nav-arrow acceptance zones, including the branch-divergence arrow's acceptance area (Section 9.2.1).
- Type scale multiplier (global font-size scale, Section 3).

All content text (page briefs, names, nav labels) stays out of tweakables. That's edited directly via the `content.md` / `brief.md` files in Section 9, never through the visual tool.
