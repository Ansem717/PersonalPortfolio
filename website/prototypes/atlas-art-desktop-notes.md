# Desktop material study — original atlas preserved

This sibling is solely an artwork test. It is built from the original procedural atlas, not the rejected six-island region prototype. Desktop header markup, controls, labels, page and heading navigation, actual Full Atlas overview, geographic paths, content width, and reading behavior are inherited without redesign. No mobile work is included.

Open `http://127.0.0.1:4177/atlas-art-desktop.html#/Video%20Games` after running `node website/prototypes/preview-atlas-art-desktop.mjs`.

## Artistic change

`art-assets/terraced-landform-v1.png` is a newly generated transparent terrain asset, using `stills/winding-atlas.png` as the material reference. It introduces detailed eroded cliff surfaces, irregular thin strata, warm tobacco, an ivory terrace, a terracotta outcrop, directional illumination, and contact shadow. The renderer places this asset in world space at each generated page group. Routes and named controls remain live canvas/HTML elements, not baked into an image. The water gains a quiet warm lighting gradient. The original overview renderer is retained.

The built-in image-generation tool was used. This is a change in rendering strategy: the geography still comes from code, but this study's detailed local terrain is a raster art asset. It is not a claim that the old polygon renderer now generates these materials. A single asset repeats between areas for material evaluation; unique page geography would need a compatible asset family or a richer procedural material/mesh pipeline. The asset silhouette is not yet the collision envelope used by routing. That integration is deliberately not presented as complete.

This study evaluates material quality inside the existing desktop system. It does not promise that a single image recreates the reference's entire composition, atmosphere, or terrain diversity. The full original atlas remains available unchanged. The rejected `atlas-region.html` should not be used as the navigation baseline.

## Build and verification

- `node website/prototypes/build-atlas-art-desktop.mjs`
- `node website/prototypes/atlas-art-desktop-check.cjs`

The browser check compares the header's DOM exactly to the original and checks a named heading destination, parent return, Full Atlas, and return from Full Atlas, with no browser errors. Screenshot: `checks/art-desktop/desktop.png`.

## Final image prompt (built-in tool)

Use case: background-extraction / production game environment asset. Input image is the MATERIAL AND LIGHTING REFERENCE, not a UI to reproduce. Create a genuinely TRANSPARENT-BACKGROUND high resolution terrain asset: one majestic irregular archipelago landform, composed of a dominant broad asymmetrical mesa plateau with two subordinate connected terrace outcrops. Match the reference's extraordinary premium sculptural topographic material: warm walnut and tobacco eroded stone / layered handmade paper, irregular thin contour strata, deeply recessed rough cliff walls, minute grain, weathering, fine golden edge highlights, soft dramatic light from upper left. Shallow oblique overhead view, visible top surface and deep front cliffs. Organic silhouette with coves, sweeping bays and irregular shoulders; NOT an oval pancake, NOT uniformly stacked identical outlines. The top is mostly dark tobacco with an ivory upper terrace on the distant right and a small muted terracotta outcrop. Render the whole landform fully within canvas with generous transparent padding and soft contact shadow fading into actual alpha. Tallish composition, roughly 3:4. The lower silhouette should taper and break into subtle small rocky fragments. THIS IS AN ASSET TO DRAW IN A REAL BROWSER CANVAS, so no background landscape, no ground plane, no floor, no text, no letters, no numerals, no dots or pins, no paths, no interface, no frame, no vignette, no checkerboard. Do not include any of the reference's UI or words. Highest fine-art material polish; cinematic ambient occlusion and tactile fine detail, exquisite cartographic sculpture.
