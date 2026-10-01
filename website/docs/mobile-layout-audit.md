# Mobile layout investigation — September 25, 2026

## Scope and evidence

Investigation only: no runtime, content, or layout fixes in this pass. Added a repeatable audit script and this report. Tested current generated atlas in headless Chromium (installed Edge), with mobile/touch emulation and reduced motion. Nine CSS viewport sizes: 320×568, 360×640, 375×667, 390×844, 412×915, 430×932, 568×320, 667×375, and 844×390. At each size inspected About Me, Full Stack Developer Digest, and Video Games; additionally inspected two Full Atlas views. Measurements use rendered DOM rectangles. Screenshots were inspected for representative portrait, landscape, long-title, and overview cases.

- Script: `../prototypes/atlas-mobile-audit.cjs`
- Raw measurements: `../prototypes/checks/mobile-audit/report.json`
- Screenshots: `../prototypes/checks/mobile-audit/`
- Run: `node website/prototypes/atlas-mobile-audit.cjs`

This is not physical-device Safari/Chrome testing. Browser chrome, safe-area insets, text enlargement, and animated travel require follow-up. Reduced-motion snapshots isolate resting layout problems.

## Findings

### High: header consumes too much of the viewport

At widths 320–390, the header measures approximately 214px tall. Identity, breadcrumbs, buttons, Settings, and the page chooser occupy multiple rows. At 320×568 this consumes 38% of the entire viewport, leaving the reading area only 171px high. At 568×320, the About Me reading area is 78px; the digest's larger header reduces its reading area to 61px. Long breadcrumbs change the available space between pages.

Causes: multiple wrapping flex rows, duplicate/nested CSS breakpoint overrides, fixed control widths, and no compact mobile navigation design. At 568×320 the literal “Go to” label wraps into two lines. The main title is truncated rather than wrapped; breadcrumbs and controls wrap, while reading titles can occupy multiple lines. These are distinct issues, not one generic text-wrap bug.

Evidence: `568x320-About_Me.png`, `375x667-About_Me-Full_Stack_Developer_Digest.png`.

### High: navigation labels overlap or disappear

About Me has eight local markers (two heading stops, five digest entrances, one parent). Five are hidden at 320×568, three at 390×844, and all eight at 568×320. Visible labels still collide: one pair at 320×568, two pairs at 360×640. Video Games has up to three colliding pairs in the tested portrait sizes. This is not fixed by keeping the outer document inside the screen.

`positionElements()` hides labels based on projected center coordinates. This suppresses links instead of arranging them. The limited route-label separation logic uses fixed 170×44 distance assumptions and only handles markers with route edges; it does not resolve collisions with section markers or measure actual wrapped text. Full label bounds are not used for viewport fitting. No partially clipped visible marker rectangles were measured in these particular samples; the reproduced failures were hidden destinations and overlapping labels.

The header chooser offers an alternative path to pages, but it does not make missing island links or inaccessible section markers acceptable.

### High: Full Atlas labels collapse into an unreadable cluster

Measured 30 overlapping label pairs at 390×844 and 84 at 667×375. Overview fits geographic positions into the viewport, while HTML label sizes remain largely fixed. There is no overview label collision solver or level-of-detail policy. The overview route/terrain becomes tiny while labels crowd the center.

Evidence: `390x844-overview.png`, `667x375-overview.png`.

### High: reading space is not protected from terrain on mobile

Desktop reserves left/right reading banks in world coordinates. Mobile instead places text below the current stop (roughly 46% down the remaining world area), but retains the same terrain arrangement. Only routes are clipped above the reading region in `draw()`; the terrain rendering loop is not clipped or given a corresponding mobile exclusion region. Subsection formations can extend into the text region. The long-title screenshot shows terrain continuing toward/behind the reading area's top boundary.

The audit found zero visible HTML-marker/article rectangle intersections in the sampled resting states, consistent with the recently added marker cutoff. That does NOT establish separation from canvas terrain, which is not represented by DOM rectangles. The existing cutoff hides links but does not solve terrain composition.

### High: short landscape screens receive unsuitable framing

The mobile branch uses `W <= 600`. A 568px-wide phone receives the stacked layout with almost no reading height; a 667px-wide landscape phone switches to the desktop-style side-by-side framing despite being only 375px tall. Layout depends on width without adequately considering usable height or orientation. Mobile zoom also depends on `H/3000`, shrinking terrain sharply when the header consumes height.

### Medium: touch targets and hierarchy need deliberate mobile treatment

Local mobile markers have a minimum height of 30px and breadcrumbs 28px. Dense wrapped labels make these harder to distinguish and select. Identity, page title, breadcrumb, arrival label, and content heading repeat context while consuming limited space. Long digest titles expose this especially clearly.

## Why earlier checks passed

Earlier responsive tests mainly asserted `scrollWidth <= innerWidth` and `scrollHeight <= innerHeight`. The document and world use `overflow:hidden`, so those assertions can pass while essential controls are hidden, labels overlap, and reading space is impractically small. Screenshots existed, but the visual review did not adequately challenge those conditions. The previous claim that mobile checks passed was narrower than an actual mobile usability assessment and should not be treated as mobile design acceptance.

## Recommended implementation sequence (not executed)

1. Establish an explicit mobile composition with a compact header and deliberate expanded navigation, instead of shrinking/wrapping the full desktop toolbar. Preserve direct page and parent access.
2. Calculate usable map and reading regions from both width and available height. Decide a short-landscape arrangement explicitly. Keep the user's world-anchored travel semantics; do not silently replace them with a fixed opaque content panel.
3. Make terrain framing and label placement respect those regions. Measure real label rectangles, resolve all marker types together, and keep essential destinations reachable rather than just hiding them.
4. Add a deliberate Full Atlas detail policy: prioritize relevant branches/labels, revealing further detail through selection or closer framing. Preserve the geographic overview. Manual panning was previously rejected and is not assumed as the solution.
5. Consolidate conflicting breakpoint rules and size touch controls deliberately.
6. Replace overflow-only acceptance with label visibility/collision tests, usable reading-height checks, portrait/landscape screenshots, large text, browser UI changes, safe areas, touch interaction, and physical iOS/Android review.

## Island rendering and original concept feasibility

Current islands are procedural geometry drawn through Canvas 2D, not image files or SVG assets. The build-time generator places page/heading stops and routes deterministically. Browser rendering uses a seeded pseudo-random sequence per stop to generate irregular 16-vertex polygons, one central formation plus surrounding pieces, stacked flat-color layers, and simple contour strokes. This resembles vector drawing commands but is rasterized into a canvas; it is not a true 3D mesh or a collection of authored island PNGs. Existing content SVGs are separate illustrations.

The original `stills/winding-atlas.png` is an AI-generated raster concept image. It establishes an achievable direction—large layered landforms, warm material texture, oblique depth, stronger lighting/shadows, restrained brass routes, and typography—but is not a screenshot of implemented functionality. Its per-pixel generated details and hand-composed arrangement cannot be reproduced automatically for every possible content tree without a real rendering/composition system.

A credible path toward that look is to retain the content/route model, prototype one representative region with larger coherent terraced landforms, add material grain and lighting/depth, and project accessible HTML labels onto the scene. Canvas can improve substantially through layered geometry, textures, and shadows. A 3D renderer with extruded contour meshes and lighting would better support coherent perspective and depth during camera travel, at higher rendering/optimization complexity. Either approach needs mobile budgets and adaptive composition. Reusable texture images may contribute material detail without baking navigation or text into an image.

First validate one region against the concept still before applying the art treatment to the whole procedural world. The later requirement for background-free text in water differs from the concept's text-on-land layout, so the goal should be its visual quality and material language while retaining current navigation/content decisions, not blindly reproducing the still.
