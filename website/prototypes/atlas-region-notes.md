# Representative region: art and responsive layout

Open `http://127.0.0.1:4176/atlas-region.html` after running:

```powershell
node website/prototypes/preview-atlas-region.mjs
```

To build without serving: `node website/prototypes/build-atlas-region.mjs`.

This is a separate, bounded study of About Me and its five digest children. The existing full atlas and source content are unchanged. The content loader supplies actual template Markdown; no accomplishments have been added. Links outside this region open the complete atlas.

## What to assess

- Coherent terraced landforms with 24 contour layers, seeded silhouettes, directional color variation, fine material grain, contact shadows, and restrained connecting paths. All terrain is generated in Canvas; small offscreen canvases cache the procedural material drawings. No island image files, external textures, or rendering library are required.
- Compact navigation: desktop 84px, phone portrait 64px, short landscape 56px. Long page titles belong in the reading area and Destinations menu, rather than expanding the header.
- Desktop separates reading and map horizontally. Phone portrait gives the map 46% of the space below the header, with reading below. Short landscape uses side-by-side space based on height as well as width. Transparent reading and map share the warm water background.
- Six minimum-44px island controls remain present. Small screens use numbers, matched to full names in the Destinations menu; this is a deliberate tradeoff to review, not an assumption that numbers are as informative as visible names. Desktop displays names beside the controls.
- Markdown reading, long titles, section selection, scroll restoration, reduced motion, direct fragment addresses, and history are included. Departing reading content transforms with the camera, and destination content appears on arrival. Skip and interruption are supported.

## Scope limits

This is an art/layout comparison, not migration of the entire generated archipelago. Six positions are art-directed for this study; their shapes are seeded procedurally. The production collision/path generator remains unchanged. Applying this material treatment to arbitrary recursive trees requires a subsequent generalization pass after visual review.

Camera travel is a short regional framing transition, not the full atlas's long-distance geographic journey. Heading sections are available through the Read selector; this study does not replace production heading islands with that selector. Region overview fits these six destinations only. The original complete overview remains available through the menu link.

The image-generation concept remains a quality direction, not a claimed pixel match: this pass improves layering, texture and shadows but does not implement physically lit 3D terrain. Stronger perspective, material realism and more irregular regional composition may require another art pass. Review this result before choosing a heavier rendering architecture.

## Verification

`node website/prototypes/atlas-region-check.cjs` tests nine desktop/tablet/phone viewports, including short landscape; all six pin bounds, touch-target collisions, map/reading separation, outer overflow, long digest titles, menu navigation, section URLs, refresh and history. Reports/screenshots are in `checks/region/`.

At 320×568, reading space is approximately 272px tall (previous audit: 171px), and header height is 64px (previous: 214px). At 568×320, reading space is 264px tall (previous About Me: 78px). Measurements are browser emulation, not physical-device certification. Full-name discoverability on mobile and perceived visual quality still need user review.
