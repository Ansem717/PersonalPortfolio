# Procedural atlas — current publishing pass

Open `atlas-procedural.html`. The earlier `atlas-water.html` remains intact for visual comparison. The current publishing pass replaces every page and brief with authoring templates and adds five résumé digests beneath About Me. See [Markdown authoring](../docs/markdown-authoring.md).

## Updated travel plan

There is no Cancel control. Skip stays fixed in the upper-right camera-controls corner. On the first animated journey, a dismissible notice explains Camera Motion, travel speed, Skip, and header redirection; its seen state is remembered locally. Header navigation interrupts a journey from its current position without completing the old destination first. Settings contains Camera Motion and a persisted 0.5–2× speed slider. Duration grows sublinearly with route length, capped at 4.2 seconds at 1×; adjusting speed during a journey preserves progress. Overview flights have no misleading ground-level player marker; skip remains available near the center of that transition.

## Content → model → layout → interface

- `atlas-content-loader.mjs`: recursive page discovery, Markdown sections, child references, packed assets, missing-brief excerpts. Directories without `content.md` are traversed as containers; `Assets` is excluded. A root `content.md` is required. No source files are created or rewritten by a build.
- `atlas-procedural-layout.mjs`: pure deterministic angular placement and collision checks, keyed terrain seeds, section stops, and reserved reading banks. No hard-coded page identities or coordinates. Each page has one actual arrival island; headings have their own local islands. Child pages are connected by labeled routes, never by proxy islands.
- `atlas-procedural.js`: canvas terrain, connected-route travel, header interruption, world-anchored content, route/island controls, overview state, settings, and skip. The viewport cannot be dragged or manually panned; use labeled islands/routes and header navigation. There is no Stops dropdown.
- `build-atlas-procedural.mjs`: emits a standalone HTML prototype with embedded content/assets and generated geography.

Content occupies 50% of a desktop resting view. Both left and right reading banks are reserved before route generation. The arrival direction selects the opposite bank; an almost vertical approach uses the last meaningful horizontal route direction, then a deterministic branch-side fallback. A* finds a safe corridor around both banks; broad open-water bends and clearance-tested cubic curves produce the winding route used by both drawing and camera travel. Once displayed, content stays world-anchored throughout departure and fades only on arrival. Entering World Atlas is the exception: content starts fading immediately.

World Atlas stores the previous page/heading/reading position, highlights its page as Previous Area, and changes Parent to Return to [name]. Navigation out of the overview starts at the overview camera position, without drawing a traveler departing from the old island.

Mobile uses a generous map above naturally flowing reading content. Scrolling the document moves the map out of view; Back to map returns to the top. The initial reading fade clears with scrolling. The compact header expands navigation on demand. Mobile Full Atlas first shows branches, then their destinations. Desktop retains the two-bank layout and internal article scrolling. See `../docs/mobile-responsive-implementation.md` for the current responsive contract and verification.

## Build and seamless local preview

From the repository root:

```powershell
node website/prototypes/build-atlas-procedural.mjs
node website/prototypes/preview-atlas-procedural.mjs
```

The second command serves `http://127.0.0.1:4175`, watches the content directory recursively, rebuilds after edits, and reloads connected browsers. Add a folder with `content.md` anywhere beneath the root, and it becomes a generated page after the rebuild. `brief.md` and `Assets` are optional. A standalone HTML opened from disk needs a rebuild and manual refresh. Deployment is not part of this prototype.

## Checks

```powershell
node website/prototypes/atlas-procedural-layout-check.mjs
node website/prototypes/atlas-procedural-watch-check.mjs
node website/prototypes/atlas-procedural-check.cjs
```

Structural tests cover repeatability; 24 siblings; ten nesting levels; 40 heading stops; routes excluding every reading bank; new and renamed folders; removal from the model; nested pages under non-page containers; and missing-brief fallback. Temporary fixture folders are used, not the user's content.

The live-preview integration test adds a temporary page, checks the rebuild, and observes the browser-reload event. Browser checks exercise all 22 template pages, overview return and origin, header interruption, skip, and responsive viewport containment. Set `BROWSER_EXECUTABLE` to choose an installed Chromium browser. Reports/screenshots are in `checks/procedural/`.

## Deliberate first-pass limitations

This proves automatic recursive geography and interaction rules; it is not the finished artistic layout. Island groups now use collision-tested angular placement, varied terraced formations, and curved routes through protected open water. Route channels can still be long or shared. Adding a sibling can reposition nearby branches; there is no persistent placement cache yet. Labels in very dense views still need further decluttering, with recursive header navigation providing page access. The next layout iteration should improve asymmetry and growth stability without losing the verified reading-space guarantees.

## Publishing verification

The Markdown fixture check verifies literal code, authored child references, cross-branch and heading links, duplicate anchors, arbitrary display titles, and source diagnostics. The publishing browser check covers all 66 stops, direct URLs, refresh, Back/Forward, invalid destinations, heading focus, keyboard link activation, reduced motion, mobile containment, and a real PDF download. The scale check builds 35 temporary pages with ten nested levels and long reading content, checks scrolling/restoration, deep navigation, and overview. Timing in its report is specific to this machine and is not a device performance guarantee.

Historical prototypes use older content behavior and are preserved as references. The current loader only packs assets that are explicitly referenced by Markdown. The geography generator remains uncached.

## Static scenery

Dark blue water and two narrow shoreline strokes extend the palette. Seeded cottage groups use shared Path2D shapes. A small static boat per page is attempted in clear water, excluding reading banks, terrain bounds and sampled routes. These lists are generated once without consuming the terrain RNG. Tiny details are skipped at overview zoom. The existing draw calls handle them; there is no idle rendering loop. `atlas-static-idle-check.cjs` verifies the settled canvas remains idle.

The later high-detail and WebGL studies were rejected and remain historical siblings only.

## Roomier island groups and label clearance

Local heading spacing increased from approximately 480 to 710 world units vertically and 250–320 to 350–410 horizontally. Group collision envelopes expand accordingly. The layout's reading-bank exclusions still pass structural stress checks.

At rest, all local marker types are measured together using their rendered width and height. Nearby free space is selected with a 12px label gap, constrained to the map side outside the reading area. Displaced labels retain their geographic anchors through subtle leader lines. Placement runs when markers are rebuilt or the viewport resizes, not continuously during idle. The full overview uses its existing policy; very small/mobile views with insufficient room are not claimed solved by this desktop pass.

`atlas-spacing-check.cjs` checked About Me and Video Games at 1280, 1440, and 1920px widths in 12 freshly generated worlds (24 page views): no hidden labels, intersecting labels, or labels over the active reading area. Screenshots/report are in `checks/spacing/`. Original navigation and structural checks also pass.
