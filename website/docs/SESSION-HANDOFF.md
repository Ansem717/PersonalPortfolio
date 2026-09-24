# Start here: Winding Atlas portfolio handoff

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
