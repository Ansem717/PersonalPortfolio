# Animated traversal proof

Open http://127.0.0.1:4180 after `node website/prototypes/preview-traversal-atlas.mjs`.

This desktop rendering study connects five actual Markdown pages in one persistent scene: Home, Video Games, WHITESPACE, Board Games, and About Me. Named island controls, the page chooser, parent navigation, heading stops, overview, Skip, direct fragment URLs and Back/Forward exercise traversal. Terrain is built once; camera travel does not reload or rebuild the world. Travel takes roughly 1.8–4.8 seconds and can be interrupted.

## More visible activity

- Directional, animated current streaks and faster overlapping water waves, in addition to shoreline foam and sunlight glints.
- Three low-poly sailboats follow small looping routes and bob in the water.
- Twenty tiny figures move along settlement paths.
- More frequent, larger drifting smoke puffs and fluttering flags.
- Local-clock sunlight and day/night windows retained. No location permission, analytics, assets, or external services.

All movement is simple formula-driven animation, not simulation. The animation toggle is visible in the header so a reduced-motion default cannot be mistaken for a broken water shader. Reduced motion starts ambient animation paused and makes travel immediate.

## Scope and tradeoffs

This is a five-page integration proof, not migration of the complete portfolio. It uses text and brief content from the existing Markdown loader; media/downloads are omitted in this rendering study. Cross-links outside the study point to the original atlas preview at port 4175. The production portfolio remains unchanged.

Positions and routes are a small authored test scene. General recursive geography, dedicated heading terrain, collision-free reading banks, and the full production header are not claimed complete here. In particular, background-free reading can overlap other distant landforms during some views; this is not a responsiveness approval. No mobile work is included.

Animation is capped near 24 updates/second, and rendering resolution is capped at 85% of CSS viewport dimensions while HTML text remains sharp. Procedural surface noise has fewer evaluations than the previous renderer. Static terrain and cached shadow maps are retained. Browser automation/software graphics performance is not a device performance guarantee.

## Verification

Run `node website/prototypes/traversal-atlas-check.cjs`. Evidence in `checks/traversal/` covers camera movement with continuing ambient time, arrival content, all five page destinations, Skip, heading parent return, Back, and overview. Screenshots show Home, an in-progress journey and Video Games.
