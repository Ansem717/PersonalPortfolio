# Start here: Winding Atlas portfolio handoff

## Latest responsiveness feedback fixes

Mobile atlas branches now pan/zoom through camera travel, branch labels omit Explore, and Menu slides/fades in. Back uses a left arrow; keep one parent up-arrow in the compact header and omit the duplicate menu Parent button. Desktop local island groups fit vertically. The entire desktop header must remain a SINGLE row, about 61px tall, including identity, title, breadcrumbs and every toolbar control. A permanent second toolbar row was explicitly rejected. Preserve the outgoing title's original rendered width until its fade completes. Title and breadcrumb text baselines are aligned within one pixel. Desktop toolbar controls must use their full label widths in that same row. Never truncate button labels or allocate equal-width cells. Use compact gaps, padding and responsive typography to fit. Only page-title fades, breadcrumb fades/translation, page-chooser text, and Back/Parent text follow travel duration. Hover, dropdown panels, Skip and menu animations must run on their own short clocks; never capture all `document.getAnimations()` into the travel timeline. Animate text inside its styled control rather than cloning buttons into the body. The shortcut is named Resumes; the decorative map title is removed. See `mobile-responsive-implementation.md` and `atlas-feedback-check.cjs` for verification.

## Latest scope and mobile implementation — September 25

Work only on **Mobile Responsiveness** until the user explicitly gives the **“OKAY”** to move on. Content Pass and Publishing follow later, after further discussion. There is no remaining rich art pass.

The user chose a generous island map above text on every mobile page. Normal document scrolling moves the map out of view; the reader can scroll to the top or use Back to map. Initial text fades toward black to indicate more reading, and the fade clears during scrolling. Desktop retains simultaneous map and content. This supersedes earlier prohibitions on document scrolling for mobile.

Implemented in the current `atlas-procedural` sources and locally served on port 4175. A compact mobile header offers Parent and Menu, local labels have 44px minimum targets and measured collision placement, and mobile Full Atlas reveals branches before their individual destinations. Camera travel, Skip, reduced motion, history and heading stops remain. See `mobile-responsive-implementation.md` for checks and remaining physical-device review. This is an implementation for user review, not approval to move to content or publishing.

## Latest decision: a fresh world on each visit/reload

The user prefers playful variation between visitors. `layoutAtlas(pages, worldSeed)` now accepts a world seed; the browser uses `crypto.getRandomValues` on each document load. Page placement, terrain and static decorations vary. The same in-memory world persists during navigation and history traversal; reload generates a new one. Direct page/heading URLs retain their meaning regardless of geography. Build-time layout remains a reproducible build validation artifact; the displayed world is generated on load. Earlier recommendations to keep one fixed world for all visitors are superseded.


## Latest decision: original Canvas portfolio with static decoration

The user scrapped the high-detail art, WebGL, sunlight, settlements simulation and animated-world/traversal experiments. Resume only from `atlas-procedural.html` at port 4175. The experimental siblings are historical and are not the product baseline.

The original Canvas portfolio now uses dark blue water, static shoreline foam outlines, tiny seeded cottages and sailboats. Decorations are generated once from independent seeds; terrain placement and original navigation remain intact. Boats avoid reading banks, terrain bounds and routes. Decorations are culled at overview scale. No shaders, time-of-day lighting, simulation, image assets, or new animation loop are involved. Only the original camera travel animates.

Original navigation checks passed, and `atlas-static-idle-check.cjs` verifies no further canvas drawing occurs after the scene settles. Static decoration adds small drawing cost during existing redraws; it is not literally zero-cost. Previously documented mobile shortcomings remain separate outstanding work.


## September 25: Markdown publishing and digest templates

This section supersedes conflicting historical instructions below. Continue from `website/prototypes/atlas-procedural.html`; do not revert to camera/content/water prototypes.

- 22 pages / 66 stops: five résumé digest pages under About Me (Producer, Game Developer, Full Stack Developer, Game Designer, Educator).
- ALL content.md and brief.md files now contain replaceable authoring templates. They are not factual portfolio copy. A later content pass will select evidence and write real descriptions. Do not research or infer achievements from templates.
- The runtime is generic: no digest type, named-project behavior, or prose-based layout rules. Each digest is an ordinary page with an authored résumé link.
- `website/docs/markdown-authoring.md` is the current content contract: first H1 display title; H2 stops; lower headings within stops; immediate-child double brackets; relative/root-relative Markdown page/heading links; explicit assets and downloads.
- Fragment URLs support page/heading deep links, refresh, Back/Forward, and Full Atlas return state. Direct/history arrivals are immediate; ordinary navigation retains camera travel.
- Geography regenerates deterministically from content. Saved positions, search, role filters, homepage role menus, and public deployment remain out of scope.
- Old title aliases, image double brackets, hidden prose substitutions, and automatic PDF bars are removed from the current loader. Build warnings include source files and line numbers.
- Verification: Markdown fixtures, layout stress checks, live rebuild, original interaction checks, publishing browser checks, and a 35-page/deep-tree/long-reading fixture. Reports and screenshots are in `website/prototypes/checks/procedural/`.

The historical sections below document prior decisions and rejected designs. Their page counts, content statements, suggested starting points, and next-work lists may be obsolete.


## Current work: first procedural-generation pass

Latest refinement: desktop reading content is 50% wide, and subsection islands have more horizontal separation. Skip is fixed in the upper-right camera-controls corner, not attached to the moving player. A one-time dismissible notice on the first animated journey explains Settings, speed, Camera Motion, Skip, and header redirection. Manual viewport dragging and arrow-key panning are removed; the user explicitly rejected them. These instructions supersede earlier moving-skip/panning notes below.

Subsection return refinement: the page-arrival island is labeled with its actual page name. While inside a heading subsection, the return target is the containing page (including the header Parent action), and the containing page's own parent label/route is hidden. Parent-return markers use a clay-red background and their route uses a brighter, thicker clay-red line, distinct from brass onward navigation.

Latest visual correction: the user rejected the column-like island spread and straight/angular paths. Restore the organic archipelago, not a tree diagram. The generator now uses seeded angular placement, collision-tested group footprints, varied terraced terrain, and broad clearance-tested winding curves. Wider resting framing fits the groups beside the content. The header dropdown is bounded to a modest width rather than filling the toolbar. These were the only requested changes in this correction; retain all other interactions.

The latest prototype is **`website/prototypes/atlas-procedural.html`**; retain `atlas-water.html` as the earlier visual reference. Read `atlas-procedural-notes.md` for the module architecture, live folder-watching preview, verification, and remaining layout limitations. Content was not changed during this pass.

Latest travel decision: **no Cancel button**. A small conspicuous `>>|` control sits beside the moving player marker. Header navigation can interrupt travel from its current position. Settings contains Camera Motion and a speed slider. The prior suggestion to cancel/reverse a journey is rejected.

The new model discovers folders recursively, assigns procedural page/heading geography without authored coordinates, reserves reading banks, and routes around them. Only heading stops produce nearby subsection islands; child pages have labeled paths to their actual page island. Content takes 55% of desktop space, on the horizontal side opposite arrival. World Atlas is a distinct camera state with Previous Area highlighting and Return to [name], and fades content out upon entry. The Stops dropdown is removed.

Structural and browser checks are in `checks/procedural/`. This first pass is deterministic but can reposition neighboring branches after additions, and its organic composition remains subject to user review. Do not confuse proven folder discovery/routing with final procedural composition approval.

## Latest iteration: full-screen atlas (subsequent user feedback)

Continue from **`website/prototypes/atlas-water.html`**, built with `build-atlas-water.mjs`. The user approved a new plan that supersedes the earlier scrolling and return-navigation details below: no outer vertical scroll or footer; compact persistent identity/header; map filling the remaining screen; transparent content containers with internal scrolling; parent-only navigation in both header and map; slower travel without zoom-out; slightly shorter geographic distances.

The user's explicit transition clarification is authoritative: content is locked to its island in world space. Leave it visible while the camera travels away. On arrival, fade the departed content out at its original location (usually off-screen) and fade the destination content in at its own location. Do not use a screen-fixed content cross-fade during travel.

This implementation follows that plan. Page and local-stop distances are reduced 10%; path travel is now 4.5–22 seconds depending on distance, at constant zoom. Content scroll positions persist per stop. The whole-atlas command still changes framing. The header includes a grouped page dropdown and a same-page Stop dropdown.

The user also authorized replacing source boilerplate with longer lorem ipsum and ensuring `Assets/`, `content.md`, and `brief.md` in every page folder. That work is complete for all 17 pages / 45 stops, with zero content-build warnings. Images and résumé assets remain. Earlier statements that the content directory is unchanged describe the previous iteration only.

See `website/prototypes/atlas-water-notes.md` and the `fullscreen-*` screenshots plus `report.json` in `website/prototypes/checks/water-atlas/` for current verification. The new layout and behavior were checked in a separate headless Opera GX instance. Earlier historical requirements below apply only where they do not conflict with this latest feedback.

## September 24 scheduled continuation

The local scheduled run produced **`website/prototypes/atlas-water.html`**, a sibling derived from the preferred continuous camera baseline. It includes all 17 pages / 45 stops, background-free content in water, inline images and résumé downloads, the geographic full overview, and a highlighted incoming route that can be clicked or followed using its nearby return button. The original baseline, rejected iteration, and content directory were preserved.

Read `website/prototypes/atlas-water-notes.md` for implementation choices and content compatibility limits. The build command is `node website/prototypes/build-atlas-water.mjs`; browser verification is `node website/prototypes/atlas-water-check.cjs`. Evidence is in `website/prototypes/checks/water-atlas/`. This new prototype has been functionally checked and visually inspected, but has not yet received user design feedback. The feedback and requirements below remain authoritative.

The original handoff below was written after the user's rejection of the full-content iteration. It supersedes conflicting prototype notes and earlier motion/layout suggestions. That earlier handoff was documentation only; the scheduled continuation above is subsequent implementation work.

## The next session's objective

Return to the continuous archipelago prototype in `website/prototypes/atlas-camera.fragment.html`, expand it to the **entire real content directory**, and add readable content in the open water near each destination. Preserve geographic exploration and the full-atlas zoomed-out view. Do **not** continue refining the latest opaque reading-panel design.

The user selected Winding Atlas as the preferred direction. Earlier Folded World and Cabinet concepts are retained as references, not competing directions to reopen.

## Latest user feedback — authoritative

The user called the latest iteration “MUCH worse.” Key statements:

> “The whole aesthetic of the map is blocked by the content, and the content is inconsistent and inaccurate to the markdown architecture I provided.”

> “A big concept of the failure here is you're too ‘zoomed in’.”

> “I want you to go back to the previous design, where a page or header would be a content stop. At the previous design you didn't have any text. My idea is that you just add text on the ‘water’ near the content stop. It doesn't need it's own background, so it won't mask the entire atlas.”

> “The camera pathing is TOO Short this time around, and also very symmetrical.”

> “No matter where I click, I'm always bouncing between the same two locations. I preferred the older design where I was actually traveling around an archipelago.”

> “You also removed the ‘Full Atlas Zoomed Out View’ which I LOVED that. I wanted to see that for the content directory.”

The user also rejected the arbitrary top-left return line. Going back must be obvious from the geography and from the actual route used to arrive.

## Requirements to carry forward

- **Map first:** keep the archipelago legible and visually dominant, with a wider view. No large opaque cards, sheets, sidebars, or backgrounds covering the landscape.
- **Content in the water:** place upright, readable text in open space near its stop, with no separate background. Content appears automatically on arrival, without a second open/read click. Images must also be shown; their exact placement needs exploration without obscuring the atlas.
- **Real continuous travel:** pages/sections occupy stable, distinct positions. The camera follows connected paths through the environment. Preserve asymmetry, bends, varied formations, and spatial orientation. No swapping local scenes with left/right bounce animations.
- **Comfort without removing travel:** the older prototype was too fast/far, but the replacement was far too short. Tune the older camera movement, probably with a wider framing and gentler speed. Do not treat the previously proposed 0.8–1.2 seconds or quarter-to-half-screen distance as approved final values; that interpretation produced the rejected result. Exact values remain to be tested.
- **Return along the actual path:** visibly retain the route into each area. Clicking the incoming path or its clear label travels back along it. Use generous hit targets and keyboard equivalents. Breadcrumbs are supplemental.
- **Full atlas overview:** restore the real zoomed-out geographic overview, encompassing Home and every branch of the content directory. A text Contents list is not a replacement.
- **Content structure:** pages are folders; headers are stops within pages; child-folder references lead to pages. Do not invent extra pages or turn every heading into a folder.
- **Readable hierarchy:** distinguish a same-page section from a child-page entrance without duplicating navigation into a confusing mixture of lists and cards.
- **Recruiter usability:** direct access, recognizable labels, easy About Me/résumé access, skippable motion, keyboard support, and reduced-motion handling remain useful.
- **Aesthetic:** darker warm colors, umber/walnut, tobacco, ivory, terracotta and sparse brass; strong asymmetry balanced by calm alignment. Golden-ratio proportions and fractal relationships may inform composition lightly. No neon-dark aesthetic.

## Markdown contract and current content truth

The repository contains 17 page folders: Home; About Me; Video Games and five children; Board Games and four children; Other Projects and three children.

```text
website/content/
  content.md, brief.md, site.md
  About Me/
  Video Games/
    WHITESPACE/
    Strike Arena Wasteland/
    The Maddening Mercy/
    Shellturr/
    PCGDungeon/
  Board Games/
    Ondoka/
    Helios/
    Dracing/
    Demon Daybreak/
  Other Projects/
    Wednesday Games/
    OKAY-i/
    Skill Exchange/
```

- Each page has `content.md`, usually `brief.md`, and optionally `Assets/` and child page folders. `Video Games/brief.md` is missing.
- The user changed folder names but explicitly said Markdown contents are irrelevant placeholders. Many H1s, briefs, images, and links use old names. Do not infer real accomplishments, project descriptions, or style/navigation requirements from this copy.
- Display titles must support characters forbidden in folder names, e.g. **Strike Arena: Wasteland**. Folder identity and display title are different. H1 titles are used by the prototype builder, with explicit preview overrides for stale headings; a production title convention is not irrevocably selected.
- `[[FOLDER NAME]]` references an immediate child directory and expands its brief with a link. Authored order and placement matter. Do not silently redefine all folders as automatic body references in production.
- Agreed section proposal: page opening content appears at the page's arrival stop; `## Heading` begins another content stop **within that same page**. Lower-level headings stay in their section. Ordinary Markdown paragraphs, images, lists, etc. belong to the surrounding stop. Code examples must stay literal.
- `Video Games/WHITESPACE/Reflection` is a page only if that folder with `content.md` exists. A `## Reflection` heading is not another page.
- The original files contain legacy `[[cover.svg]]`/`[[board.svg]]`/`[[portrait.svg]]` references. Those are not the desired child-page syntax; the builder temporarily resolves them as image assets. Normal Markdown image syntax should work.
- Some child references are stale and root references a nonexistent Contact page. Other Projects' placeholder content does not list its children. A full-directory overview should still expose every real page, while authored content references retain their own semantics.
- About Me contains five résumé PDFs. There are 13 SVG files, with repeated content; the latest embedded payload deduplicates them to 10 unique images.
- `site.md` is metadata, not another page. `Assets/` is not a page.
- Original `website/content` files have **not been modified** by these prototype iterations.

## What exists and what to reuse

All paths below are repository-relative.

| Artifact | Status and use |
| --- | --- |
| `website/docs/technical-spec.md`, `artistic-spec.md` | Original high-level agreement; this handoff supplies subsequent corrections. |
| `website/docs/folded-world.md`, `cabinet-of-worlds.md`, `winding-atlas.md` | Original concepts. Atlas is now preferred. |
| `website/prototypes/stills/winding-atlas.png` | Positively received artistic still; generated concept art, not verified project imagery. |
| `website/prototypes/index.html`, `portfolio-worlds.fragment.html` | Original three-way comparison. Superseded for Atlas motion. |
| **`website/prototypes/atlas-camera.fragment.html`** | **Preferred starting point for the next iteration.** Continuous canvas world, distinct geography, actual camera paths, full overview, but only Video Games plus a synthetic Design Notes page and no real content. |
| `website/prototypes/atlas-camera.html`, `atlas-camera-notes.md` | Runnable version and explanation of that preferred baseline. |
| `website/prototypes/atlas-check.cjs`, `checks/atlas/` | Baseline browser checks and screenshots. |
| **`website/prototypes/atlas-content.html`, `atlas-content.template.html`, `atlas-content.fragment.html`** | **Rejected visual/navigation design.** Do not use as the UX baseline. Retain as evidence of the failure and for content plumbing only. |
| `website/prototypes/build-atlas-content.mjs` | Potentially reusable recursive discovery, Markdown parsing, asset packing, and heading extraction. Audit compatibility shortcuts before reuse. |
| `website/prototypes/atlas-content-titles.json` | Explicit preview display-title overrides for all existing pages. |
| `website/prototypes/atlas-content-build-report.json` | Missing/stale references, legacy aliases, title overrides, counts. |
| `website/prototypes/atlas-content-check.cjs`, `checks/full-atlas/` | Functional checks and screenshots of rejected design. Passing tests do not mean design approval. |

### Preferred baseline implementation

`atlas-camera.fragment.html` contains a `regions` object with stable world coordinates. It builds seeded polygon terrain and curved connecting paths. `spline`, `measured`, and `sample` generate distance-sampled camera paths; `regionPath` follows hierarchy routes, including reverse travel. `areaCamera`, `focusCamera`, `mapCamera`, and `showMap` control framing. Canvas rendering projects world positions using the current camera. Region labels and destination buttons are native HTML controls.

Its seven regions demonstrate islands, a crescent, canyon, spiral, stepping stones, fractured tableland, and quarry. The seventh, Design Notes, is **synthetic** and must not be mistaken for a real folder. Its sample local stops are hard-coded, not Markdown-derived. Keep the spatial system and overview; replace the sample content model with the actual tree and headings.

### Why the latest iteration failed

The latest build integrated all 17 pages and 45 stops but replaced the continuous world with opaque reading panels, four grid layouts, a vertical trail list, and blended local-scene transitions. Travel was capped at 230 pixels with a repeated signed sideways displacement. The “return path” was drawn in a top gutter instead of being the geographic path used to arrive. The full map was replaced by a Contents list.

These were assistant implementation mistakes. They are **not** the user's desired interpretation of calm motion or visible content. Do not repeat them while trying to fix readability.

The content builder also adds every actual child as a trail even when absent from Markdown, handles unique old H1 aliases, overrides stale page titles, and hides obsolete tree-navigation instructions. These are preview compatibility measures, not an approved new Markdown architecture. Separate complete atlas discovery from authored `[[child]]` placement next time.

## Recommended next work, in order

1. Read this handoff and inspect/run the preferred `atlas-camera.html` and the rejected `atlas-content.html` to see the contrast. Do not begin with a new stylistic redesign.
2. Preserve the preferred baseline as a reference and build a sibling iteration.
3. Feed the real recursive page tree and Markdown section structure into the continuous world. Include all 17 real pages and Home; remove synthetic pages. Keep explicit display titles separate from IDs.
4. Assign stable, varied geographic positions to pages and same-page stops. Use unique placements and seed values, not a shared five-island stencil. Preserve coherent ancestor/child paths.
5. Restore Full Atlas for the entire content tree. Labels/level of detail may need decluttering, but the spatial world itself must remain available.
6. Add background-free text in water near the selected stop. Preserve generous open water for reading rather than laying a huge sheet across the map. Show the actual section content on arrival. Explore image placement with the same restraint. Long Markdown handling is an unresolved design detail; do not quietly solve it with an opaque scrolling panel.
7. Make incoming paths visibly bidirectional and clickable, with a clear parent/previous-stop label anchored to the real route. Confirm return routes are understandable without using a top-level Back button.
8. Tune camera framing and speed with the user: keep meaningful travel, wider environmental context, smooth acceleration, and minimal disruptive zoom. Avoid both the old excessive flight and the rejected two-position bounce.
9. Validate functionality and **visually judge the requested experience**, then present one focused prototype. Do not rely on passing browser tests as evidence that the design succeeded.

## Acceptance checks for the next iteration

- Full Atlas exposes every real directory branch, including About Me, Board Games, and Other Projects.
- Opening a page/heading changes camera position along an actual persistent path and reveals a recognizably different part of the environment.
- Returning follows that route in reverse, with an obvious clickable map affordance.
- Text appears automatically in nearby water and does not hide the geography; imagery is also available without another open step.
- Markdown order, heading grouping, child references, and display titles have clear, consistent semantics.
- Revisiting retains geography and reading context. No synthetic page is presented as real content.
- Different destinations do not all produce the same left/right animation or replace the same two formations.
- The view is sufficiently wide to feel like exploring an archipelago, and comfortable enough to assess without excessive speed or zoom.
- Keyboard, narrow screens, reduced motion, and direct recruiter navigation work without obscuring the map.

## Environment and verification notes

- Repository: `C:/Users/me/source/repos/PersonalPortfolio` (PowerShell on Windows).
- Node: `C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe`.
- Python: `C:/Users/me/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe`.
- Node modules: same runtime root, `dependencies/node/node_modules`; includes Playwright and Marked 17.0.5.
- Working browser executable: `C:/Program Files (x86)/Microsoft/Edge/Application/122.0.2365.80/msedge.exe`. The unversioned Edge launcher failed; launching the versioned executable directly worked. Recheck installed versions if that path changes.
- The older `atlas-camera.html` is a visualization wrapper with an iframe: scope Playwright to `frameLocator('iframe')`. The rejected `atlas-content.html` is a direct standalone document with no iframe.
- Both later prototypes passed relevant browser functionality checks. The full-content iteration passed all 17 pages/45 stops, image loading, actual path hit testing, standalone PDF download, return scroll position, mobile overflow, reduced motion, and an embedded preview smoke check. **It was still rejected on design and architecture grounds.**
- No production website deployment, final style guide, or production framework selection has been completed.
- Git status previously hit a repository ownership warning; no global Git configuration was changed to bypass it.
- If producing another inline visualization, read the full current visualize skill before writing it. Use the next session's writable visualization directory, not an assumed old task path. The repository copies are sufficient to resume.

## Suggested opening prompt for a fresh session

“Read `website/docs/SESSION-HANDOFF.md`. Continue from the continuous Winding Atlas prototype in `website/prototypes/atlas-camera.fragment.html`, not the rejected full-content layout. Keep the real archipelago, full zoomed-out overview, and geographically meaningful travel. Include the whole content directory, and add Markdown text directly in the water near each page/header stop without opaque backgrounds. Make incoming paths clearly navigable in reverse. Follow the latest feedback in the handoff.”
